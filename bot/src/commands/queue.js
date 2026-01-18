import { SlashCommandBuilder } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Show the current music queue'),

    async execute(interaction, distube) {
        const queue = distube.getQueue(interaction.guild);

        if (!queue || queue.songs.length === 0) {
            return interaction.reply({
                embeds: [{
                    color: 0xf59e0b,
                    title: '📋 Queue Empty',
                    description: 'No songs in the queue. Use `/play` to add some!'
                }]
            });
        }

        const songs = queue.songs;
        const currentSong = songs[0];
        const upcomingSongs = songs.slice(1, 11); // Show next 10 songs

        let queueList = upcomingSongs
            .map((song, index) => `\`${index + 1}.\` **${song.name}** - \`${song.formattedDuration}\``)
            .join('\n');

        if (songs.length > 11) {
            queueList += `\n\n*...and ${songs.length - 11} more songs*`;
        }

        await interaction.reply({
            embeds: [{
                color: 0x7c3aed,
                title: '📋 Music Queue',
                fields: [
                    {
                        name: '🎵 Now Playing',
                        value: `**${currentSong.name}** - \`${currentSong.formattedDuration}\``,
                        inline: false
                    },
                    {
                        name: '📜 Up Next',
                        value: queueList || '*No upcoming songs*',
                        inline: false
                    }
                ],
                footer: {
                    text: `${songs.length} song${songs.length > 1 ? 's' : ''} in queue • Total: ${queue.formattedDuration}`
                },
                thumbnail: { url: currentSong.thumbnail }
            }]
        });
    }
};
