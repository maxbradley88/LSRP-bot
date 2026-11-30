'use strict';

const { PermissionFlagsBits } = require('discord.js');
const { logMessageCommand } = require('../utils/commandLogger');

const ALLOWED_ROLE_ID = '1576081558383886480'; // LSRP Foundership
const PREFIX = '!post';

module.exports = function setupSendMessage(client) {
    client.on('messageCreate', async message => {
        if (!message.guild || message.author.bot || !message.content) return;
        if (message.guild.id !== '1576074104279273542') return;

        // Match !post on its own, or !post followed by whitespace.
        // Do not intercept messages beginning with e.g. !poster.
        if (!/^!post(?=\s|$)/i.test(message.content)) return;

        const content = message.content.replace(/^!post/i, '').trimStart();
        const attachments = [...message.attachments.values()];
        const permitted = Boolean(
            message.member?.roles.cache.has(ALLOWED_ROLE_ID) ||
            message.member?.permissions.has(PermissionFlagsBits.Administrator)
        );

        void logMessageCommand(message, PREFIX).catch(error => {
            console.warn('[!POST LOG]', error?.message || error);
        });

        if (!permitted) return;
        if (!content.trim() && attachments.length === 0) return;

        try {
            // Send exactly what was typed, including Markdown and mentions.
            // Preserve every attached image/file and its original filename.
            const repost = await message.channel.send({
                content: content || undefined,
                files: attachments.map(file => ({
                    attachment: file.url,
                    name: file.name || 'attachment'
                })),
                allowedMentions: {
                    parse: ['users', 'roles', 'everyone']
                }
            });

            // Only delete the original AFTER the repost has succeeded.
            try {
                await message.delete();
            } catch (error) {
                console.warn(`[!POST] Reposted ${repost.id} but could not delete original ${message.id}:`, error?.message || error);
            }
        } catch (error) {
            console.error('[!POST ERROR] Failed to repost. Original message was preserved:', error);
        }
    });
};
