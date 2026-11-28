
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
        .setDescription('Repair the copied server role hierarchy.'),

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
                content: 'Role repair is already running.',
                flags: MessageFlags.Ephemeral
            });
        }

        running = true;

        await interaction.deferReply({
            flags: MessageFlags.Ephemeral
        });

        try {
            const source = interaction.guild;

            const destination =
                await interaction.client.guilds.fetch(
                    DESTINATION_ID
                );

            const bot =
                await destination.members.fetchMe();

            if (!bot.permissions.has(
                PermissionFlagsBits.ManageRoles
            )) {
                throw new Error(
                    'Bot needs Manage Roles in the new server.'
                );
            }

            const [sourceRoles, destinationRoles] =
                await Promise.all([
                    source.roles.fetch(),
                    destination.roles.fetch()
                ]);

            const original = [...sourceRoles.values()]
                .filter(role =>
                    role &&
                    role.id !== source.id &&
                    !role.managed
                )
                .sort((a, b) =>
                    a.position - b.position
                );

            const existing = [...destinationRoles.values()]
                .filter(role =>
                    role &&
                    role.id !== destination.id &&
                    !role.managed
                );

            const warnings = [];
            const used = new Set();
            const matched = [];

            // Match each role by unique name.
            for (const oldRole of original) {
                const candidates = existing.filter(role =>
                    role.name === oldRole.name &&
                    !used.has(role.id)
                );

                if (candidates.length !== 1) {
                    warnings.push(
                        `${oldRole.name}: ${
                            candidates.length === 0
                                ? 'missing'
                                : 'duplicate names'
                        }`
                    );

                    continue;
                }

                const current = candidates[0];
                used.add(current.id);

                matched.push({
                    original: oldRole,
                    current
                });
            }

            const botPosition =
                bot.roles.highest.position;

            // Only move roles that the bot can manage.
            const movable = matched.filter(item =>
                item.current.position < botPosition &&
                item.current.editable
            );

            const blocked = matched.filter(item =>
                !movable.includes(item)
            );

            // Keep unmatched destination roles as well.
            const unmatched = existing.filter(role =>
                !used.has(role.id) &&
                role.position < botPosition &&
                role.editable
            );

            const desiredOrder = [
                ...unmatched.sort(
                    (a, b) => a.position - b.position
                ),
                ...movable.map(item => item.current)
            ];
console.log('[ROLE ORDER DIAGNOSTICS]', {
    botHighestRole: bot.roles.highest.name,
    botHighestPosition: botPosition,
    rolesToMove: desiredOrder.length,
    roles: desiredOrder.map(role => ({
        name: role.name,
        position: role.position,
        editable: role.editable,
        managed: role.managed
    }))
});
        const rolePositions = desiredOrder.map(
    (role, index) => ({
        role: role.id,
        position: index + 1
    })
);

console.log('[ROLE ORDER DIAGNOSTICS]', {
    botHighestRole: bot.roles.highest.name,
    botHighestPosition: botPosition,
    rolesToMove: rolePositions.length,
    highestRequestedPosition:
        rolePositions.length
            ? Math.max(...rolePositions.map(r => r.position))
            : 0,
    rolesAboveBot: existing
        .filter(r => r.position >= botPosition)
        .map(r => ({
            name: r.name,
            position: r.position
        }))
});

            let reordered = 0;
            let orderingError = null;

            try {
                if (rolePositions.length) {
                    await destination.roles.setPositions(
                        rolePositions
                    );
                    reordered = rolePositions.length;
                }
            } catch (error) {
                orderingError = error.message;
                console.error(
                    '[ROLE ORDER ERROR]',
                    error
                );
            }

            // Verify actual role order afterwards.
            const freshRoles =
                await destination.roles.fetch();

            const freshBot =
                await destination.members.fetchMe();

            const actual = movable
                .map(item => freshRoles.get(item.current.id))
                .filter(Boolean)
                .sort((a, b) =>
                    a.position - b.position
                );

            const expectedIds =
                movable.map(item => item.current.id);

            const actualIds =
                actual.map(role => role.id);

            const orderVerified =
                expectedIds.length === actualIds.length &&
                expectedIds.every(
                    (id, index) => id === actualIds[index]
                );

            const stillAboveBot = matched
                .filter(item => {
                    const role = freshRoles.get(
                        item.current.id
                    );

                    return role &&
                        role.position >=
                        freshBot.roles.highest.position;
                })
                .map(item => item.original.name);

            const report = [
                '**MSRP Role Hierarchy Repair**',
                '',
                `Existing roles matched: ${matched.length}/${original.length}`,
                `Roles included in reorder: ${reordered}`,
                `Roles unable to move: ${blocked.length}`,
                `Original role order verified: ${
                    orderVerified ? 'Yes' : 'No'
                }`,
                '',
                orderingError
                    ? `Ordering error: ${orderingError}`
                    : 'Ordering request completed.',
                '',
                stillAboveBot.length
                    ? `Roles still at/above bot:\n${
                        stillAboveBot.slice(0, 10).join('\n')
                    }`
                    : 'No matched roles above the bot.',
                '',
                warnings.length
                    ? `Missing/ambiguous roles:\n${
                        warnings.slice(0, 10).join('\n')
                    }`
                    : 'No role matching warnings.',
                '',
                'No roles, channels or messages were deleted.'
            ].join('\n');

            console.log(
                '[MSRP ROLE REPAIR REPORT]\n',
                report
            );

            await interaction.editReply(
                report.slice(0, 1900)
            );

        } catch (error) {
            console.error(
                '[MSRP ROLE REPAIR ERROR]',
                error
            );

            await interaction.editReply(
                `Role repair stopped: ${error.message}`
            );

        } finally {
            running = false;
        }
    }
};
