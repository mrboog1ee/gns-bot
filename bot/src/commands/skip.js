import { SlashCommandBuilder } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Skip the current song'),

    async execute(interaction, distube) {
        const voiceChannel = interaction.member?.voice?.channel;

        if (!voiceChannel) {
            return interaction.reply({
                embeds: [{
                    color: 0xef4444,
                    title: '❌ Not in Voice Channel',
                    description: 'You need to be in a voice channel!'
                }],
                ephemeral: true
            });
        }

        const queue = distube.getQueue(interaction.guild);

        if (!queue) {
            return interaction.reply({
                embeds: [{
                    color: 0xf59e0b,
                    title: '⚠️ No Music Playing',
                    description: 'There is no music playing right now.'
                }],
                ephemeral: true
            });
        }

        try {
            const currentSong = queue.songs[0];
            await distube.skip(interaction.guild);

            await interaction.reply({
                embeds: [{
                    color: 0x10b981,
                    title: '⏭️ Skipped',
                    description: `Skipped: **${currentSong.name}**`
                }]
            });
        } catch (error) {
            await interaction.reply({
                embeds: [{
                    color: 0xf59e0b,
                    title: '⚠️ Cannot Skip',
                    description: 'No more songs in the queue to skip to.'
                }]
            });
        }
    }
};
