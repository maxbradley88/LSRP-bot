
'use strict';

const {
  SlashCommandBuilder,
  MessageFlags,
  ChannelType,
  PermissionFlagsBits,
  Routes
} = require('discord.js');

// CONFIGURATION
const ALLOWED_USER_ID = '997445860893937667';
const DESTINATION_SERVER_ID = '1576074104279273542';

const REVIEW_CATEGORY_IDS = [
  '1547544167452774450',
  '1550837113979674694',
  '1564924459335426109'
];

const TYPES = new Set([
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildCategory,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildStageVoice,
  ChannelType.GuildForum,
  ChannelType.GuildMedia
]);

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cleanup-bot-messages')
    .setDescription('Copy server structure into the new server (no deletion)'),

  async execute(interaction) {
    if (
      !interaction.inGuild() ||
      interaction.user.id !== ALLOWED_USER_ID
    ) {
      return interaction.reply({
        content: 'Not authorised.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const report = [];

    const issue = (part, error) => {
      const entry = `${part}: ${error?.message || error}`;
      report.push(entry);
      console.warn('[SERVER CLONE]', entry);
    };

    try {
      const source = await interaction.guild.fetch();

const botMember = await interaction.guild.members.fetchMe();

if (!botMember.permissions.has(
  PermissionFlagsBits.Administrator
)) {
  throw new Error(
    'The bot needs Administrator permissions.'
  );
}

      if (source.id === DESTINATION_SERVER_ID) {
        throw new Error(
          'Source and destination must be different servers.'
        );
      }

      const target = await interaction.client.guilds.fetch(
        DESTINATION_SERVER_ID
      );

      if (target.ownerId !== interaction.user.id) {
        throw new Error(
          'The authorised account must own the destination server.'
        );
      }

      const sourceMember = await source.members.fetchMe();
      const targetMember = await target.members.fetchMe();

      if (
        !sourceMember.permissions.has(PermissionFlagsBits.ViewChannel) ||
        !targetMember.permissions.has(PermissionFlagsBits.Administrator)
      ) {
        throw new Error(
          'Bot needs source channel access and Administrator in the destination.'
        );
      }

      const [
        sourceRoles,
        sourceChannels,
        destinationRoles,
        destinationChannels
      ] = await Promise.all([
        source.roles.fetch(),
        source.channels.fetch(),
        target.roles.fetch(),
        target.channels.fetch()
      ]);

      const existingRoles = [...destinationRoles.values()]
        .filter(r => r.id !== target.id && !r.managed);

      if (existingRoles.length || destinationChannels.size) {
        throw new Error(
          'Destination must be empty. Remove default channels and custom roles first.'
        );
      }

      const roleMap = new Map([[source.id, target.id]]);
      const channelMap = new Map();

      let rolesCreated = 0;
      let channelsCreated = 0;

      // COPY ROLES
      const eligibleRoles = [...sourceRoles.values()]
        .filter(r =>
          r.id !== source.id &&
          !r.managed &&
          r.position < sourceMember.roles.highest.position
        )
        .sort((a, b) => a.position - b.position);

      const skippedRoles = [...sourceRoles.values()]
        .filter(r =>
          r.id !== source.id &&
          (
            r.managed ||
            r.position >= sourceMember.roles.highest.position
          )
        );

      if (skippedRoles.length) {
        report.push(
          `${skippedRoles.length} managed or inaccessible roles skipped.`
        );
      }

      try {
        await target.roles.everyone.setPermissions(
          source.roles.everyone.permissions
        );
      } catch (e) {
        issue('@everyone permissions', e);
      }

      for (const oldRole of eligibleRoles) {
        try {
          const created = await target.roles.create({
            name: oldRole.name,
            color: oldRole.color,
            permissions: oldRole.permissions,
            hoist: oldRole.hoist,
            mentionable: oldRole.mentionable,
            reason: 'Server structure copy'
          });

          roleMap.set(oldRole.id, created.id);
          rolesCreated++;
        } catch (e) {
          issue(`Role ${oldRole.name}`, e);
        }
      }

      try {
        await target.roles.setPositions(
          eligibleRoles
            .filter(r => roleMap.has(r.id))
            .map((r, index) => ({
              role: roleMap.get(r.id),
              position: index + 1
            }))
        );
      } catch (e) {
        issue('Role hierarchy', e);
      }

      // MAP CHANNEL PERMISSIONS
      function overwrites(old) {
        return [...old.permissionOverwrites.cache.values()]
          .flatMap(x => {
            const mapped = x.id === source.id
              ? target.id
              : roleMap.get(x.id);

            return mapped
              ? [{
                  id: mapped,
                  allow: x.allow.bitfield,
                  deny: x.deny.bitfield
                }]
              : [];
          });
      }

      // COPY CATEGORIES AND CHANNELS
const categories = [...sourceChannels.values()].filter(Boolean)
    .filter(Boolean)
        .filter(c => c.type === ChannelType.GuildCategory)
        .sort((a, b) => a.rawPosition - b.rawPosition);

const regular = [...sourceChannels.values()].filter(Boolean)
    .filter(Boolean)
        .filter(c =>
          TYPES.has(c.type) &&
          c.type !== ChannelType.GuildCategory
        )
        .sort((a, b) => a.rawPosition - b.rawPosition);

      for (const old of [...categories, ...regular]) {
        try {
          const options = {
            name: old.name,
            type: old.type,
            permissionOverwrites: overwrites(old),
            reason: 'Server structure copy'
          };

          if (old.parentId) {
            if (!channelMap.has(old.parentId)) {
              issue(
                `Channel ${old.name}`,
                'Parent category was not copied'
              );
              continue;
            }

            options.parent = channelMap.get(old.parentId);
          }

          if ('topic' in old && old.topic != null) {
            options.topic = old.topic;
          }

          if ('nsfw' in old) {
            options.nsfw = old.nsfw;
          }

          if ('rateLimitPerUser' in old) {
            options.rateLimitPerUser = old.rateLimitPerUser;
          }

          if (
            'defaultAutoArchiveDuration' in old &&
            old.defaultAutoArchiveDuration
          ) {
            options.defaultAutoArchiveDuration =
              old.defaultAutoArchiveDuration;
          }

          if (
            old.type === ChannelType.GuildVoice ||
            old.type === ChannelType.GuildStageVoice
          ) {
            options.bitrate = Math.min(
              old.bitrate || 64000,
              target.maximumBitrate || 96000
            );

            if ('userLimit' in old) {
              options.userLimit = old.userLimit;
            }

            if (old.rtcRegion) {
              options.rtcRegion = old.rtcRegion;
            }
          }

          if (
            old.type === ChannelType.GuildForum ||
            old.type === ChannelType.GuildMedia
          ) {
            options.availableTags = [
              ...(old.availableTags || [])
            ].map(tag => ({
              name: tag.name,
              moderated: tag.moderated,
              emoji: tag.emoji || undefined
            }));

            if (old.defaultSortOrder != null) {
              options.defaultSortOrder = old.defaultSortOrder;
            }

            if (
              old.type === ChannelType.GuildForum &&
              old.defaultForumLayout != null
            ) {
              options.defaultForumLayout =
                old.defaultForumLayout;
            }
          }

          const created = await target.channels.create(options);

          channelMap.set(old.id, created.id);
          channelsCreated++;

        } catch (e) {
          issue(`Channel ${old.name}`, e);
        }
      }

      // RESTORE CHANNEL ORDER
      try {
        const positions = [...sourceChannels.values()].filter(Boolean)
          .filter(c => channelMap.has(c.id))
          .map(c => ({
            channel: channelMap.get(c.id),
            position: c.rawPosition
          }));

        await target.channels.setPositions(positions);
      } catch (e) {
        issue('Channel ordering', e);
      }

      const mappedChannel = id =>
        id ? (channelMap.get(id) || null) : null;

      // COPY GENERAL SERVER SETTINGS
      const settings = {
        name: source.name,
        verificationLevel: source.verificationLevel,
        defaultMessageNotifications:
          source.defaultMessageNotifications,
        explicitContentFilter: source.explicitContentFilter,
        afkTimeout: source.afkTimeout,
        preferredLocale: source.preferredLocale,
        systemChannelFlags: source.systemChannelFlags,
        systemChannel: mappedChannel(source.systemChannelId),
        afkChannel: mappedChannel(source.afkChannelId)
      };

      try {
        await target.edit(settings);
      } catch (e) {
        issue('General server settings', e);
      }

      // COPY SERVER ICON
      try {
        const icon = source.iconURL({
          extension: 'png',
          size: 1024
        });

        if (icon) {
          await target.setIcon(icon);
        }
      } catch (e) {
        issue('Server icon', e);
      }

      // COPY SERVER BANNER
      try {
        const banner = source.bannerURL({
          extension: 'png',
          size: 1024
        });

        if (banner) {
          await target.setBanner(banner);
        }
      } catch (e) {
        issue('Server banner', e);
      }

      // COPY COMMUNITY SETTINGS
      if (source.features.includes('COMMUNITY')) {
        const rules = mappedChannel(source.rulesChannelId);
        const updates = mappedChannel(
          source.publicUpdatesChannelId
        );

        if (rules && updates) {
          try {
            await target.edit({
              features: [
                ...new Set([
                  ...target.features,
                  'COMMUNITY'
                ])
              ],
              rulesChannel: rules,
              publicUpdatesChannel: updates,
              verificationLevel: Math.max(
                1,
                source.verificationLevel
              ),
              explicitContentFilter: Math.max(
                2,
                source.explicitContentFilter
              )
            });
          } catch (e) {
            issue('Community configuration', e);
          }
        } else {
          report.push(
            'Community setup skipped: rules or updates channel missing.'
          );
        }
      }

      // COPY SERVER DESCRIPTION
      if (source.description) {
        try {
          await target.edit({
            description: source.description
          });
        } catch (e) {
          issue('Community description', e);
        }
      }

      // COPY WELCOME SCREEN
      try {
        const welcome = await source.fetchWelcomeScreen();

        if (welcome) {
          const welcomeChannels = welcome.welcomeChannels
            .flatMap(c => {
              const mapped = mappedChannel(c.channelId);

              return mapped
                ? [{
                    channel: mapped,
                    description: c.description,
                    emoji: c.emoji || undefined
                  }]
                : [];
            });

          await target.editWelcomeScreen({
            description: welcome.description || '',
            welcomeChannels,
            enabled: source.features.includes(
              'WELCOME_SCREEN_ENABLED'
            )
          });
        }
      } catch (e) {
        issue('Welcome screen', e);
      }

      // COPY ONBOARDING
      try {
        const oldOnboarding =
          await interaction.client.rest.get(
            Routes.guildOnboarding(source.id)
          );

        const prompts = (oldOnboarding.prompts || [])
          .map(prompt => ({
            type: prompt.type,
            title: prompt.title,
            single_select: prompt.single_select,
            required: prompt.required,
            in_onboarding: prompt.in_onboarding,
            options: (prompt.options || []).map(option => {
              const emoji = option.emoji || {};

              const obj = {
                title: option.title,
                description: option.description,
                role_ids: (option.role_ids || [])
                  .map(id => roleMap.get(id))
                  .filter(Boolean),
                channel_ids: (option.channel_ids || [])
                  .map(id => channelMap.get(id))
                  .filter(Boolean)
              };

              if (emoji.name && !emoji.id) {
                obj.emoji_name = emoji.name;
              }

              return obj;
            })
          }));

        const defaultChannels =
          (oldOnboarding.default_channel_ids || [])
            .map(id => channelMap.get(id))
            .filter(Boolean);

        await interaction.client.rest.put(
          Routes.guildOnboarding(target.id),
          {
            body: {
              prompts,
              default_channel_ids: defaultChannels,
              mode: oldOnboarding.mode,
              enabled: Boolean(
                oldOnboarding.enabled &&
                target.features.includes('COMMUNITY')
              )
            }
          }
        );
      } catch (e) {
        issue('Onboarding', e);
      }

      // VERIFY THE COPY
      const [verifiedRoles, verifiedChannels] =
        await Promise.all([
          target.roles.fetch(),
          target.channels.fetch()
        ]);

      const roleVerifiedCount =
        [...roleMap.values()].filter(id =>
          id !== target.id &&
          verifiedRoles.has(id)
        ).length;

      const channelVerifiedCount =
        [...channelMap.values()].filter(id =>
          verifiedChannels.has(id)
        ).length;

      // REVIEW ORIGINAL CATEGORIES
      const review = [...sourceChannels.values()].filter(Boolean)
        .filter(c =>
          REVIEW_CATEGORY_IDS.includes(c.id) ||
          REVIEW_CATEGORY_IDS.includes(c.parentId)
        );

      console.log('[CLONE REPORT]', {
        source: source.id,
        destination: target.id,
        rolesCreated,
        rolesVerified: roleVerifiedCount,
        channelsCreated,
        channelsVerified: channelVerifiedCount,
        reviewChannels: review.map(c => ({
          name: c.name,
          id: c.id
        })),
        issues: report
      });

      const summary = [
        '**Server structure copy finished**',
        `Destination: ${target.name}`,
        `Roles: ${roleVerifiedCount}/${rolesCreated} verified`,
        `Channels/categories: ${channelVerifiedCount}/${channelsCreated} verified`,
        `Original channels flagged for review: ${review.length}`,
        `Warnings: ${report.length}`,
        '',
        'Original messages and channels were **not deleted**.',
        'Review onboarding and permissions before inviting members.',
        report.length
          ? 'Warnings:\n' + report.slice(0, 5).join('\n')
          : 'No API warnings reported.'
      ].join('\n');

      await interaction.editReply(
        summary.slice(0, 1900)
      );

    } catch (e) {
      console.error('[CLONE FAILED]', e);

      await interaction.editReply(
        `Copy stopped: ${e.message}\nOriginal server unchanged.`
      );
    }
  }
};
