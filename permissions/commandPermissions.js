
const { MessageFlags } = require('discord.js');

// LSRP Staff Roles
const FOUNDERSHIP_ROLE_ID = '1576081558383886480';
const SESSION_CONTROL_ROLE_ID = '1576081521595645952';
const EVENT_TEAM_ROLE_ID = '1576081410945450185';
const GIVEAWAY_MANAGER_ROLE_ID = '1576081409628708915';
const MANAGEMENT_ROLE_ID = '1576081521595645952';
const SENIOR_STAFF_ROLE_ID = '1576081482584166581';
const STAFF_SUPERVISOR_ROLE_ID = '1576081507078897694';
const INFRACTION_REVIEWER_ROLE_ID = '1576081527077339308';
const STAFF_TRAINER_ROLE_ID = '1576081470718738475';

const commandPermissions = {
    'update-server-dashboards': [FOUNDERSHIP_ROLE_ID],
    'send-dashboard': [FOUNDERSHIP_ROLE_ID],
    'send-role-dashboard': [FOUNDERSHIP_ROLE_ID, '1576081559998431375'],
    'send-staff-dashboard': [FOUNDERSHIP_ROLE_ID],
    'sticky-message': [FOUNDERSHIP_ROLE_ID],
    'set-session-times': [FOUNDERSHIP_ROLE_ID],
    'reaction-role-message': [FOUNDERSHIP_ROLE_ID],

    'session-vote': [SESSION_CONTROL_ROLE_ID],
    'cancel-session-vote': [SESSION_CONTROL_ROLE_ID],
    'force-session': [SESSION_CONTROL_ROLE_ID],
    'session-shutdown': [SESSION_CONTROL_ROLE_ID],
    'force-shutdown': [SESSION_CONTROL_ROLE_ID],

    // Main dashboard configuration
    'add-dashboard-role': [FOUNDERSHIP_ROLE_ID],
    'remove-dashboard-role': [FOUNDERSHIP_ROLE_ID],
    'config-partnership-conditions': [FOUNDERSHIP_ROLE_ID],
    'set-rules': [FOUNDERSHIP_ROLE_ID],
    'departments-add': [FOUNDERSHIP_ROLE_ID],
    'departments-remove': [FOUNDERSHIP_ROLE_ID],
    'partnership-add': [FOUNDERSHIP_ROLE_ID],
    'partnership-remove': [FOUNDERSHIP_ROLE_ID],
    'application-manage': [FOUNDERSHIP_ROLE_ID],
    'server-advert-manage': [FOUNDERSHIP_ROLE_ID],
    'social-media-manage': [FOUNDERSHIP_ROLE_ID],
    'form-manage': [FOUNDERSHIP_ROLE_ID],
    'coc-team-add': [FOUNDERSHIP_ROLE_ID],
    'coc-team-remove': [FOUNDERSHIP_ROLE_ID],

    // Event system
    'create-event': [EVENT_TEAM_ROLE_ID],

    // Giveaways
    'create-giveaway': [GIVEAWAY_MANAGER_ROLE_ID],

    // Staff infractions
    'infract': [
        MANAGEMENT_ROLE_ID,
        FOUNDERSHIP_ROLE_ID,
        SENIOR_STAFF_ROLE_ID,
        STAFF_SUPERVISOR_ROLE_ID
    ],

    'revoke-infraction': [
        MANAGEMENT_ROLE_ID,
        FOUNDERSHIP_ROLE_ID,
        INFRACTION_REVIEWER_ROLE_ID
    ],

    // Promotions
    'promote': [
        MANAGEMENT_ROLE_ID,
        FOUNDERSHIP_ROLE_ID,
        STAFF_SUPERVISOR_ROLE_ID
    ],

    // Anyone may submit a review, but the review handler restricts the channel.
    'review': [],

    // Staff guides
    'add-staff-guide': [FOUNDERSHIP_ROLE_ID],
    'remove-staff-guide': [FOUNDERSHIP_ROLE_ID],

    // Staff training dashboards (founders only)
    'send-request-dashboard': [FOUNDERSHIP_ROLE_ID],
    'send-result-dashboard': [FOUNDERSHIP_ROLE_ID],

    // Staff training
    'host-training': [STAFF_TRAINER_ROLE_ID],

    // Staff resignations
    'resignation-log': [
        MANAGEMENT_ROLE_ID,
        FOUNDERSHIP_ROLE_ID
    ]
};

const settings = {
    administratorsBypass: true,
    noPermissionMessage: '❌ You do not have permission to use this command.'
};

function canUseCommand(interaction) {
    const commandName = interaction.commandName;

    if (!Object.prototype.hasOwnProperty.call(commandPermissions, commandName)) {
        console.warn(`[COMMAND PERMISSIONS] ${commandName} is not configured.`);
        return false;
    }

    const allowedRoles = commandPermissions[commandName];
    if (allowedRoles.length === 0) return true;

    if (
        settings.administratorsBypass &&
        interaction.memberPermissions?.has('Administrator')
    ) {
        return true;
    }

    const memberRoles = interaction.member?.roles?.cache;
    if (!memberRoles) return false;

    return allowedRoles.some(roleId => memberRoles.has(roleId));
}

async function checkCommandPermission(interaction) {
    if (canUseCommand(interaction)) return true;

    await interaction.reply({
        content: settings.noPermissionMessage,
        flags: MessageFlags.Ephemeral
    });

    return false;
}

module.exports = {
    commandPermissions,
    EVENT_TEAM_ROLE_ID,
    checkCommandPermission
};
