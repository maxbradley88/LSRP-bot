
'use strict';

require('dotenv').config();

const { REST, Routes } = require('discord.js');

const OLD_SERVER = '1547522469122805891';
const NEW_SERVER = '1576074104279273542';

async function migrate() {
    const token = process.env.DISCORD_TOKEN;

    if (!token) {
        throw new Error('DISCORD_TOKEN is missing.');
    }

    const rest = new REST({ version: '10' })
        .setToken(token);

    // Get the bot application's ID.
    const application = await rest.get(
        Routes.oauth2CurrentApplication()
    );

    const applicationId = application.id;

    console.log('Fetching old server commands...');

    const oldCommands = await rest.get(
        Routes.applicationGuildCommands(
            applicationId,
            OLD_SERVER
        )
    );

    // Exclude the temporary cleanup command.
    const commands = oldCommands
        .filter(c => c.name !== 'cleanup-bot-messages')
        .map(c => {
            const command = {
                name: c.name,
                type: c.type,
                description: c.description,
                options: c.options || [],
                default_member_permissions:
                    c.default_member_permissions,
                nsfw: c.nsfw || false
            };

            if (c.name_localizations) {
                command.name_localizations =
                    c.name_localizations;
            }

            if (c.description_localizations) {
                command.description_localizations =
                    c.description_localizations;
            }

            return command;
        });

    if (commands.length === 0) {
        throw new Error(
            'No commands found. Old server was not changed.'
        );
    }

    console.log(
        `Found ${commands.length} commands to migrate.`
    );

    // STEP 1: Register in new server.
    console.log('Registering commands in new server...');

    await rest.put(
        Routes.applicationGuildCommands(
            applicationId,
            NEW_SERVER
        ),
        { body: commands }
    );

    // STEP 2: Verify.
    const verified = await rest.get(
        Routes.applicationGuildCommands(
            applicationId,
            NEW_SERVER
        )
    );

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
            'Verification failed. Old commands preserved.'
        );
    }

    console.log(
        `Verified ${verified.length} new-server commands.`
    );

    // STEP 3: Unregister old server commands.
    console.log('Removing old server commands...');

    await rest.put(
        Routes.applicationGuildCommands(
            applicationId,
            OLD_SERVER
        ),
        { body: [] }
    );

    console.log('MIGRATION COMPLETE!');
    console.log('Old server commands: removed.');
    console.log('New server commands: registered.');
}

migrate().catch(error => {
    console.error('[MIGRATION FAILED]', error);
    process.exitCode = 1;
});
