import { SlashCommandBuilder } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('nowplaying')
        .setDescription('Show the currently playing song'),

    async execute(interaction, distube) {
        const queue = distube.getQueue(interaction.guild);

        if (!queue || !queue.songs[0]) {
            return interaction.reply({
                embeds: [{
                    color: 0xf59e0b,
                    title: '🎵 Nothing Playing',
                    description: 'No music is currently playing. Use `/play` to start!'
                }]
            });
        }

        const song = queue.songs[0];
        const progress = Math.round((queue.currentTime / song.duration) * 100);
        const progressBar = createProgressBar(progress);

        await interaction.reply({
            embeds: [{
                color: 0x7c3aed,
                title: '🎵 Now Playing',
                description: `**${song.name}**`,
                fields: [
                    {
                        name: 'Progress',
                        value: `${progressBar}\n\`${formatDuration(queue.currentTime)} / ${song.formattedDuration}\``,
                        inline: false
                    },
                    {
                        name: 'Requested by',
                        value: song.user?.tag || 'Unknown',
                        inline: true
                    },
                    {
                        name: 'Volume',
                        value: `${queue.volume}%`,
                        inline: true
                    }
                ],
                thumbnail: { url: song.thumbnail },
                footer: { text: `Source: ${song.uploader?.name || 'Unknown'}` }
            }]
        });
    }
};

function createProgressBar(percent) {
    const filled = Math.round(percent / 5);
    const empty = 20 - filled;
    return `${'▓'.repeat(filled)}${'░'.repeat(empty)}`;
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
