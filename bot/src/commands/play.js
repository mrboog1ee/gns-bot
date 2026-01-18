import { SlashCommandBuilder } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Play a song from YouTube or other sources')
        .addStringOption(option =>
            option
                .setName('query')
                .setDescription('Song name or URL')
                .setRequired(true)
        ),

    async execute(interaction, distube) {
        const query = interaction.options.getString('query');
        const voiceChannel = interaction.member?.voice?.channel;

        if (!voiceChannel) {
            return interaction.reply({
                embeds: [{
                    color: 0xef4444,
                    title: '❌ Not in Voice Channel',
                    description: 'You need to be in a voice channel to play music!'
                }],
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            await distube.play(voiceChannel, query, {
                member: interaction.member,
                textChannel: interaction.channel
            });

            await interaction.editReply({
                embeds: [{
                    color: 0x7c3aed,
                    title: '🔍 Searching...',
                    description: `Looking for: **${query}**`
                }]
            });
        } catch (error) {
            console.error('Play error:', error);
            await interaction.editReply({
                embeds: [{
                    color: 0xef4444,
                    title: '❌ Error',
                    description: `Failed to play: ${error.message}`
                }]
            });
        }
    }
};
