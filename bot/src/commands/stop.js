import { SlashCommandBuilder } from 'discord.js';
import { clearCurrentSong } from '../lib/supabase.js';

export default {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Stop the music and clear the queue'),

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
            await distube.stop(interaction.guild);
            await clearCurrentSong();

            await interaction.reply({
                embeds: [{
                    color: 0x6b7280,
                    title: '⏹️ Stopped',
                    description: 'Music stopped and queue cleared.'
                }]
            });
        } catch (error) {
            console.error('Stop error:', error);
            await interaction.reply({
                embeds: [{
                    color: 0xef4444,
                    title: '❌ Error',
                    description: 'Failed to stop the music.'
                }]
            });
        }
    }
};
