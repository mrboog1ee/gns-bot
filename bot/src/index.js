import {
    Client,
    GatewayIntentBits,
    Collection,
    Events
} from 'discord.js';
import DisTube from 'distube';
import { YtDlpPlugin } from '@distube/yt-dlp';
import { getBotSettings, updateCurrentSong, clearCurrentSong } from './lib/supabase.js';
import 'dotenv/config';

// Import commands
import playCommand from './commands/play.js';
import skipCommand from './commands/skip.js';
import stopCommand from './commands/stop.js';
import queueCommand from './commands/queue.js';
import nowplayingCommand from './commands/nowplaying.js';

let client = null;
let distube = null;

async function startBot() {
    // Fetch settings from Supabase
    const settings = await getBotSettings();

    if (!settings || !settings.bot_token) {
        console.error('❌ No bot token found in database!');
        console.log('Please add your bot token via the dashboard.');
        process.exit(1);
    }

    if (!settings.status) {
        console.log('⏸️  Bot is disabled in settings. Waiting...');
        return null;
    }

    // Create Discord client
    client = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMessages,
            GatewayIntentBits.GuildVoiceStates,
            GatewayIntentBits.MessageContent
        ]
    });

    // Setup commands collection
    client.commands = new Collection();
    const commands = [playCommand, skipCommand, stopCommand, queueCommand, nowplayingCommand];

    for (const command of commands) {
        client.commands.set(command.data.name, command);
    }

    // Setup DisTube
    distube = new DisTube(client, {
        plugins: [new YtDlpPlugin()],
        emitNewSongOnly: true,
        emitAddSongWhenCreatingQueue: false,
        emitAddListWhenCreatingQueue: false
    });

    // DisTube events
    distube.on('playSong', async (queue, song) => {
        console.log(`🎵 Playing: ${song.name}`);
        await updateCurrentSong(song.name, queue.textChannel?.guild?.name || 'Unknown Server');

        queue.textChannel?.send({
            embeds: [{
                color: 0x7c3aed,
                title: '🎵 Now Playing',
                description: `**${song.name}**`,
                fields: [
                    { name: 'Duration', value: song.formattedDuration, inline: true },
                    { name: 'Requested by', value: song.user?.tag || 'Unknown', inline: true }
                ],
                thumbnail: { url: song.thumbnail }
            }]
        });
    });

    distube.on('addSong', (queue, song) => {
        queue.textChannel?.send({
            embeds: [{
                color: 0x10b981,
                title: '✅ Added to Queue',
                description: `**${song.name}** - \`${song.formattedDuration}\``,
                footer: { text: `Queue position: ${queue.songs.length}` }
            }]
        });
    });

    distube.on('finish', async (queue) => {
        await clearCurrentSong();
        queue.textChannel?.send({
            embeds: [{
                color: 0x6b7280,
                title: '⏹️ Queue Finished',
                description: 'No more songs in the queue.'
            }]
        });
    });

    distube.on('disconnect', async () => {
        await clearCurrentSong();
    });

    distube.on('error', (channel, error) => {
        console.error('DisTube Error:', error);
        channel?.send({
            embeds: [{
                color: 0xef4444,
                title: '❌ Error',
                description: error.message || 'An error occurred while playing music.'
            }]
        });
    });

    // Client events
    client.on(Events.ClientReady, () => {
        console.log(`✅ Bot logged in as ${client.user.tag}`);
        console.log(`📡 Serving ${client.guilds.cache.size} servers`);

        // Set custom status
        client.user.setPresence({
            activities: [{ name: settings.bot_description || '/play to start music', type: 0 }],
            status: 'online'
        });
    });

    client.on(Events.InteractionCreate, async (interaction) => {
        if (!interaction.isChatInputCommand()) return;

        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction, distube);
        } catch (error) {
            console.error('Command error:', error);
            const reply = {
                content: '❌ An error occurred while executing this command.',
                ephemeral: true
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(reply);
            } else {
                await interaction.reply(reply);
            }
        }
    });

    // Login
    try {
        await client.login(settings.bot_token);
        return client;
    } catch (error) {
        console.error('❌ Failed to login:', error.message);
        process.exit(1);
    }
}

// Graceful shutdown
async function shutdown() {
    console.log('🛑 Shutting down...');
    await clearCurrentSong();
    if (distube) {
        distube.voices.forEach(voice => voice.leave());
    }
    if (client) {
        client.destroy();
    }
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Export for manager
export { startBot, shutdown, client };

// Direct execution
if (process.argv[1].endsWith('index.js')) {
    startBot();
}
