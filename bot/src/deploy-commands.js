import { REST, Routes } from 'discord.js';
import { getBotSettings } from './lib/supabase.js';
import 'dotenv/config';

// Import all commands
import playCommand from './commands/play.js';
import skipCommand from './commands/skip.js';
import stopCommand from './commands/stop.js';
import queueCommand from './commands/queue.js';
import nowplayingCommand from './commands/nowplaying.js';

const commands = [
    playCommand.data.toJSON(),
    skipCommand.data.toJSON(),
    stopCommand.data.toJSON(),
    queueCommand.data.toJSON(),
    nowplayingCommand.data.toJSON()
];

async function deployCommands() {
    console.log('╔════════════════════════════════════════╗');
    console.log('║    Deploying Slash Commands...         ║');
    console.log('╚════════════════════════════════════════╝\n');

    // Get bot token from database
    const settings = await getBotSettings();

    if (!settings?.bot_token) {
        console.error('❌ No bot token found in database!');
        console.log('Please configure your bot via the dashboard first.');
        process.exit(1);
    }

    const clientId = process.env.DISCORD_CLIENT_ID;

    if (!clientId) {
        console.error('❌ DISCORD_CLIENT_ID not set in environment!');
        console.log('Please add your Discord Application ID to the .env file.');
        process.exit(1);
    }

    const rest = new REST({ version: '10' }).setToken(settings.bot_token);

    try {
        console.log(`📤 Registering ${commands.length} commands globally...`);
        console.log('Commands:', commands.map(c => c.name).join(', '));

        const data = await rest.put(
            Routes.applicationCommands(clientId),
            { body: commands }
        );

        console.log(`\n✅ Successfully registered ${data.length} commands!`);
        console.log('\n💡 Note: Global commands may take up to 1 hour to appear.');
        console.log('   For instant updates, consider using guild-specific commands during development.');

    } catch (error) {
        console.error('❌ Failed to register commands:', error);
        process.exit(1);
    }
}

deployCommands();
