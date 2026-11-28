
'use strict';

const {
    SlashCommandBuilder,
    ModalBuilder,
    LabelBuilder,
    TextInputBuilder,
    TextInputStyle,
    PermissionFlagsBits,
    MessageFlags
} = require('discord.js');

const SOURCE_SERVER_ID = '1547522469122805891';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cleanup-bot-messages')
        .setDescription('Manage bot messages.'),

    async execute(interaction) {
        if (
            !interaction.inGuild() ||
            interaction.guildId !== SOURCE_SERVER_ID
        ) {
            return interaction.reply({
                content: 'This command is only available in MSRP.',
                flags: MessageFlags.Ephemeral
            });
        }

        const channel = interaction.channel;

        if (!channel?.messages?.fetch) {
            return interaction.reply({
                content: 'Please use this command in a text channel.',
                flags: MessageFlags.Ephemeral
            });
        }

        const userPermissions =
            channel.permissionsFor(interaction.user);

        if (!userPermissions?.has(
            PermissionFlagsBits.ManageMessages
        )) {
            return interaction.reply({
                content:
                    'You need Manage Messages permission ' +
                    'in this channel.',
                flags: MessageFlags.Ephemeral
            });
        }

        // Open a popup without adding slash-command options.
        const modalId = `cleanup_one:${interaction.id}`;

        const modal = new ModalBuilder()
            .setCustomId(modalId)
            .setTitle('Delete Bot Message');

        const messageInput = new TextInputBuilder()
            .setCustomId('message_id')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Paste the Discord message ID')
            .setRequired(true)
            .setMinLength(17)
            .setMaxLength(20);

        modal.addLabelComponents(
            new LabelBuilder()
                .setLabel('Message ID')
                .setDescription(
                    'Enter the ID of a bot message in this channel.'
                )
                .setTextInputComponent(messageInput)
        );

        await interaction.showModal(modal);

        // Wait for the user to submit the popup.
        let submission;

        try {
            submission = await interaction.awaitModalSubmit({
                filter: i =>
                    i.customId === modalId &&
                    i.user.id === interaction.user.id,
                time: 120000
            });
        } catch {
            // Popup was closed or timed out.
            return;
        }

        await submission.deferReply({
            flags: MessageFlags.Ephemeral
        });

        const messageId = submission.fields
            .getTextInputValue('message_id')
            .trim();

        if (!/^\d{17,20}$/.test(messageId)) {
            return submission.editReply(
                '❌ Invalid Discord message ID.'
            );
        }

        try {
            // Recheck permissions before deletion.
            const member = await interaction.guild.members.fetch(
                submission.user.id
            );

            if (!channel.permissionsFor(member)?.has(
                PermissionFlagsBits.ManageMessages
            )) {
                return submission.editReply(
                    '❌ You no longer have permission ' +
                    'to manage messages in this channel.'
                );
            }

            const message =
                await channel.messages.fetch(messageId);

            if (
                message.author?.id !==
                interaction.client.user.id
            ) {
                return submission.editReply(
                    '❌ This message was not sent by this bot.'
                );
            }

            await message.delete();

            console.log('[BOT MESSAGE CLEANUP]', {
                server: interaction.guildId,
                channel: channel.id,
                message: messageId,
                requestedBy: submission.user.id
            });

            await submission.editReply(
                `✅ Successfully deleted bot message ` +
                `\`${messageId}\` from <#${channel.id}>.`
            );

        } catch (error) {
            console.error(
                '[BOT MESSAGE CLEANUP ERROR]',
                error
            );

            await submission.editReply(
                `❌ Could not delete message: ${error.message}`
            );
        }
    }
};
