
'use strict';

const {
    SlashCommandBuilder,
    MessageFlags,
    PermissionFlagsBits
} = require('discord.js');

const SOURCE_ID = '1547522469122805891';
const DESTINATION_ID = '1576074104279273542';
const ALLOWED_USER_ID = '997445860893937667';

let running = false;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cleanup-bot-messages')
        .setDescription('Fix copied server role ordering.'),

    async execute(interaction) {
        if (
            !interaction.inGuild() ||
            interaction.guildId !== SOURCE_ID ||
            interaction.user.id !== ALLOWED_USER_ID
        ) {
            return interaction.reply({
                content: 'Command unavailable.',
                flags: MessageFlags.Ephemeral
            });
        }

        if (running) {
            return interaction.reply({
                content: 'Role ordering is already running.',
                flags: MessageFlags.Ephemeral
            });
        }

        running = true;

        try {
            await interaction.deferReply({
                flags: MessageFlags.Ephemeral
            });

            const source = interaction.guild;
            const target = await interaction.client.guilds.fetch(
                DESTINATION_ID
            );

            if (target.ownerId !== ALLOWED_USER_ID) {
                throw new Error(
                    'Destination server ownership does not match.'
                );
            }

            const bot = await target.members.fetchMe();

            if (!bot.permissions.has(
                PermissionFlagsBits.ManageRoles
            )) {
                throw new Error(
                    'Bot needs Manage Roles in the destination.'
                );
            }

            const [sourceRoles, targetRoles] =
                await Promise.all([
                    source.roles.fetch(),
                    target.roles.fetch()
                ]);

            // Original roles, highest to lowest.
            const original = [...sourceRoles.values()]
                .filter(role =>
                    role &&
                    role.id !== source.id &&
                    !role.managed
                )
                .sort((a, b) =>
                    b.position - a.position
                );

            const destination = [...targetRoles.values()]
                .filter(role =>
                    role &&
                    role.id !== target.id &&
                    !role.managed
                );

            const warnings = [];
            const matched = [];
            const used = new Set();

            // Match existing destination roles by name.
            for (const oldRole of original) {
                const matches = destination.filter(role =>
                    role.name === oldRole.name &&
                    !used.has(role.id)
                );

                if (matches.length !== 1) {
                    warnings.push(
                        `${oldRole.name}: ${
                            matches.length === 0
                                ? 'missing'
                                : 'ambiguous role name'
                        }`
                    );
                    continue;
                }

                matched.push({
                    original: oldRole,
                    current: matches[0]
                });

                used.add(matches[0].id);
            }

            console.log('[ROLE FIX] Starting', {
                matched: matched.length,
                missing: warnings.length,
                botRole: bot.roles.highest.name,
                botPosition: bot.roles.highest.position
            });

            let moved = 0;
            let alreadyCorrect = 0;
            let failed = 0;
            let permissionBlocked = false;

            // Move one role at a time.
            // Highest original role goes directly below the bot.
            // All remaining roles follow in descending order.

            for (let i = 0; i < matched.length; i++) {
                const item = matched[i];

                const refreshedBot =
                    await target.members.fetchMe();

                const currentRoles =
                    await target.roles.fetch();

                const role =
                    currentRoles.get(item.current.id);

                if (!role) {
                    failed++;
                    warnings.push(
                        `${item.original.name}: role disappeared`
                    );
                    continue;
                }

                const botPosition =
                    refreshedBot.roles.highest.position;

                const desiredPosition =
                    botPosition - 1 - i;

                if (desiredPosition < 1) {
                    failed++;
                    warnings.push(
                        'No more manageable positions available.'
                    );
                    break;
                }

                if (!role.editable || role.managed) {
                    failed++;
                    warnings.push(
                        `${role.name}: role cannot be edited`
                    );
                    continue;
                }

                if (role.position === desiredPosition) {
                    alreadyCorrect++;
                    continue;
                }

                try {
                    await role.setPosition(
                        desiredPosition,
                        'Restore original MSRP role hierarchy'
                    );

                    moved++;

                    console.log(
                        `[ROLE FIX] ${moved} moved: ` +
                        `${role.name} -> ${desiredPosition}`
                    );

                } catch (error) {
                    failed++;

                    warnings.push(
                        `${role.name}: ${error.message}`
                    );

                    console.error(
                        '[ROLE FIX ERROR]',
                        role.name,
                        error.message
                    );

                    if (error.code === 50013) {
                        permissionBlocked = true;
                        break;
                    }
                }
            }

            // Verify the final relative ordering.
            const finalRoles = await target.roles.fetch();

            const actualOrder = matched
                .map(item =>
                    finalRoles.get(item.current.id)
                )
                .filter(Boolean)
                .sort((a, b) =>
                    b.position - a.position
                )
                .map(role => role.id);

            const expectedOrder = matched
                .map(item => item.current.id);

            const verified =
                actualOrder.length === expectedOrder.length &&
                expectedOrder.every(
                    (id, index) =>
                        id === actualOrder[index]
                );

            const summary = [
                '**MSRP Role Ordering Report**',
                '',
                `Roles matched: ${matched.length}/${original.length}`,
                `Roles moved: ${moved}`,
                `Already in position: ${alreadyCorrect}`,
                `Failed moves: ${failed}`,
                `Correct relative order: ${verified ? 'YES' : 'NO'}`,
                '',
                permissionBlocked
                    ? 'Discord rejected an individual role move with Missing Permissions. Processing stopped.'
                    : 'Role ordering pass completed.',
                '',
                warnings.length
                    ? `Warnings:\n${warnings.slice(0, 8).join('\n')}`
                    : 'No role matching warnings.',
                '',
                'Original server unchanged.'
            ].join('\n');

            console.log(
                '[ROLE FIX REPORT]\n' + summary
            );

            await interaction.editReply(
                summary.slice(0, 1900)
            );

        } catch (error) {
            console.error(
                '[ROLE FIX FAILED]',
                error
            );

            if (interaction.deferred) {
                await interaction.editReply(
                    `Role ordering stopped: ${error.message}`
                );
            } else {
                await interaction.reply({
                    content: `Role ordering stopped: ${error.message}`,
                    flags: MessageFlags.Ephemeral
                });
            }

        } finally {
            running = false;
        }
    }
};
