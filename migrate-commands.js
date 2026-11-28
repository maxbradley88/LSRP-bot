
'use strict';

require('dotenv').config();

const { REST, Routes } = require('discord.js');

// ==========================================
// SERVER CONFIGURATION
// ==========================================

const OLD_SERVER = '1547522469122805891';
const NEW_SERVER = '1576074104279273542';

const EXCLUDED_COMMANDS = [
    'cleanup-bot-messages'
];

// ==========================================
// MIGRATION
// ==========================================

async function migrate() {
    const token = process.env.DISCORD_TOKEN;

    if (!token) {
        throw new Error('DISCORD_TOKEN is missing.');
    }

    const rest = new REST({ version: '10' })
        .setToken(token);

    const application = await rest.get(
        Routes.oauth2CurrentApplication()
    );

    const applicationId = application.id;

    console.log('[MIGRATION] Starting...');
    console.log(`[MIGRATION] Old: ${OLD_SERVER}`);
    console.log(`[MIGRATION] New: ${NEW_SERVER}`);

    const oldRoute = Routes.applicationGuildCommands(
        applicationId,
        OLD_SERVER
    );

    const newRoute = Routes.applicationGuildCommands(
        applicationId,
        NEW_SERVER
    );

    // ==========================================
    // FETCH EXISTING COMMANDS
    // ==========================================

    const oldCommands = await rest.get(oldRoute);
    const newCommands = await rest.get(newRoute);

    const isAllowed = command =>
        !EXCLUDED_COMMANDS.includes(command.name);

    const oldAllowed = oldCommands.filter(isAllowed);
    const newAllowed = newCommands.filter(isAllowed);

    console.log(
        `[MIGRATION] Old commands: ${oldCommands.length}`
    );

    console.log(
        `[MIGRATION] New commands: ${newCommands.length}`
    );

    // ==========================================
    // PREPARE COMMAND DEFINITIONS
    // ==========================================

    function prepare(command) {
        const output = {
            name: command.name,
            type: command.type,
            nsfw: command.nsfw || false
        };

        // Chat-input commands require descriptions.
        if (command.type === 1) {
            output.description = command.description;
            output.options = command.options || [];
        }

        if (command.default_member_permissions != null) {
            output.default_member_permissions =
                command.default_member_permissions;
        }

        if (command.name_localizations) {
            output.name_localizations =
                command.name_localizations;
        }

        if (
            command.type === 1 &&
            command.description_localizations
        ) {
            output.description_localizations =
                command.description_localizations;
        }

        if (command.contexts) {
            output.contexts = command.contexts;
        }

        if (command.integration_types) {
            output.integration_types =
                command.integration_types;
        }

        return output;
    }

    // ==========================================
    // CHOOSE COMMAND SOURCE
    // ==========================================

    let commands;

    if (oldAllowed.length > 0) {
        console.log(
            '[MIGRATION] Using original server commands.'
        );

        commands = oldAllowed.map(prepare);

    } else if (newAllowed.length > 0) {
        console.log(
            '[MIGRATION] Old commands already removed.'
        );

        console.log(
            '[MIGRATION] Preserving new server commands.'
        );

        commands = newAllowed.map(prepare);

    } else {
        throw new Error(
            'No commands found in either server. ' +
            'Nothing was changed.'
        );
    }

    // ==========================================
    // REGISTER COMMANDS IN NEW SERVER
    // ==========================================

    console.log(
        `[MIGRATION] Registering ${commands.length} commands...`
    );

    await rest.put(newRoute, {
        body: commands
    });

    // ==========================================
    // VERIFY NEW SERVER
    // ==========================================

    const verified = await rest.get(newRoute);

    const expected = new Set(
        commands.map(c => `${c.type}:${c.name}`)
    );

    const actual = new Set(
        verified.map(c => `${c.type}:${c.name}`)
    );

    const complete =
        expected.size === actual.size &&
        [...expected].every(name => actual.has(name));

    if (!complete) {
        throw new Error(
            'New server verification failed. ' +
            'Old commands have not been removed.'
        );
    }

    console.log(
        `[MIGRATION] Verified ${verified.length} commands.`
    );

    // ==========================================
    // REMOVE COMMANDS FROM ORIGINAL SERVER
    // ==========================================

    if (oldCommands.length > 0) {
        console.log(
            '[MIGRATION] Removing old server commands...'
        );

        await rest.put(oldRoute, {
            body: []
        });
    }

    const remaining = await rest.get(oldRoute);

    if (remaining.length !== 0) {
        throw new Error(
            'Old server still has registered commands.'
        );
    }

    // ==========================================
    // SUCCESS
    // ==========================================

    console.log('================================');
    console.log('MSRP COMMAND MIGRATION COMPLETE');
    console.log('================================');

    console.log(
        `New server: ${verified.length} commands`
    );

    console.log('Old server: 0 commands');
    console.log('Cleanup command: excluded');
    console.log('Migration successful!');
}

migrate().catch(error => {
    console.error('[MIGRATION FAILED]', error);
    process.exitCode = 1;
});
