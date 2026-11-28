
'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    MessageFlags
} = require('discord.js');

// ============================================
// CONFIGURATION
// ============================================

const OLD_SERVER_ID = '1547522469122805891';

let cleanupRunning = false;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cleanup-bot-messages')
        .setDescription('Remove bot messages from the old MSRP server.'),

    async execute(interaction) {

        // ============================================
        // SERVER RESTRICTION
        // ============================================

        if (
            !interaction.inGuild() ||
            interaction.guildId !== OLD_SERVER_ID
        ) {
            return interaction.reply({
                content: 'This command is restricted to the old MSRP server.',
                flags: MessageFlags.Ephemeral
            });
        }

        // ============================================
        // 🔒 AUTHORISATION CHECK — START
        // ============================================

        // ============================================
        // 🔒 AUTHORISATION CHECK — END
        // ============================================

        if (cleanupRunning) {
            return interaction.reply({
                content: 'A cleanup is already running.',
                flags: MessageFlags.Ephemeral
            });
        }

        cleanupRunning = true;

        try {
            await interaction.deferReply({
                flags: MessageFlags.Ephemeral
            });

            const guild = interaction.guild;
            const botId = interaction.client.user.id;

            let deleted = 0;
            let failed = 0;
            let channelsScanned = 0;
            let messagesScanned = 0;

            const visited = new Set();
            const errors = [];

            // ============================================
            // SCAN AND DELETE BOT MESSAGES
            // ============================================

            async function cleanChannel(channel) {
                if (!channel?.messages?.fetch) return;

                if (visited.has(channel.id)) return;
                visited.add(channel.id);

                channelsScanned++;

                console.log(
                    `[CLEANUP] Scanning ${channel.name}`
                );

                let before;

                while (true) {
                    let batch;

                    try {
                        batch = await channel.messages.fetch({
                            limit: 100,
                            ...(before ? { before } : {}),
                            cache: false
                        });
                    } catch (error) {
                        failed++;

                        errors.push(
                            `Cannot scan ${channel.name}: ${error.message}`
                        );

                        break;
                    }

                    if (!batch.size) break;

                    const messages = [...batch.values()];

                    // Save pagination cursor before deleting.
                    before = messages[messages.length - 1].id;

                    for (const message of messages) {
                        messagesScanned++;

                        // ONLY delete messages authored by this bot.
                        if (message.author?.id !== botId) {
                            continue;
                        }

                        try {
                            await message.delete();
                            deleted++;

                            console.log(
                                `[CLEANUP] Deleted ${message.id}`
                            );

                        } catch (error) {
                            failed++;

                            errors.push(
                                `${message.id}: ${error.message}`
                            );
                        }
                    }

                    if (batch.size < 100) break;
                }
            }

            // ============================================
            // SCAN SERVER CHANNELS
            // ============================================

            const channels = await guild.channels.fetch();

            for (const channel of channels.values()) {
                if (!channel) continue;

                await cleanChannel(channel);

                // Scan active threads.
                if (channel.threads?.fetchActive) {
                    try {
                        const active =
                            await channel.threads.fetchActive();

                        for (const thread of active.threads.values()) {
                            await cleanChannel(thread);
                        }
                    } catch (error) {
                        errors.push(
                            `Active threads ${channel.name}: ${error.message}`
                        );
                    }
                }

                // Scan archived public threads.
                if (channel.threads?.fetchArchived) {
                    try {
                        const archived =
                            await channel.threads.fetchArchived({
                                type: 'public',
                                fetchAll: true
                            });

                        for (const thread of archived.threads.values()) {
                            await cleanChannel(thread);
                        }
                    } catch (error) {
                        errors.push(
                            `Archived threads ${channel.name}: ${error.message}`
                        );
                    }
                }
            }

            // ============================================
            // COMPLETION REPORT
            // ============================================

            const report = [
                '**MSRP Bot Message Cleanup Complete**',
                '',
                `Messages scanned: ${messagesScanned}`,
                `Bot messages deleted: ${deleted}`,
                `Channels/threads scanned: ${channelsScanned}`,
                `Failures: ${failed}`,
                '',
                'Only messages authored by this bot were targeted.',
                'No channels, roles or scripts were deleted.',
                '',
                errors.length
                    ? `First errors:\n${errors.slice(0, 5).join('\n')}`
                    : 'No deletion errors reported.'
            ].join('\n');

            console.log('[CLEANUP REPORT]', {
                guild: guild.id,
                requestedBy: interaction.user.id,
                messagesScanned,
                channelsScanned,
                deleted,
                failed,
                errors
            });

            await interaction.editReply(
                report.slice(0, 1900)
            );

        } catch (error) {
            console.error('[CLEANUP FAILED]', error);

            if (interaction.deferred) {
                await interaction.editReply(
                    `Cleanup stopped: ${error.message}`
                );
            }

        } finally {
            cleanupRunning = false;
        }
    }
};
