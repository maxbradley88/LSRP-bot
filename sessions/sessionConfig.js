
module.exports = {
    // Channel used for all session vote/start announcements.
    announcementChannelId: '1579092301119094788',
    sessionChannelId: '1579092301119094788',

    // Session Ping role + @here (handled by sessionVote.js).
    pingRoleIds: [
        '1579092298967285792'
    ],
    announcementRoleIds: [
        '1579092298967285792'
    ],

    // Role allowed to run session control commands.
    sessionControlRoleId: '1579092298921152609',

    // General staff role.
    staffRoleId: '1579092299013554321',

    // ER:LC server isn't ready yet.
joinUrl: 'https://erlc.gg/join/LSSRPB',
fallbackJoinCode: 'LSSRPB',
serverCode: 'LSSRPB',

    // Server information.
    serverName: 'LSRP | Strict | VC | New',
serverOwner: '[Jimmy638459](https://www.roblox.com/users/profile?username=Jimmy638459)',

    dashboardRefreshMs: 30_000,
    refreshIntervalMs: 30_000,
    maxPlayers: 50,

    // Melonly session-start integration.
    attemptMelonlyStart: false,

    // Shutdown flow.
    shutdownCountdownSeconds: 180,
    shutdownAnnouncementLifetimeMs: 60 * 60 * 1000,
    shutdownLockdownRefreshMs: 15_000,
    shutdownGameMessage:
        'The LSRP server will be shutting down in 3 minutes. Please wrap up your role-plays.'
};
