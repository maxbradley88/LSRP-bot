
'use strict';

const {
  SlashCommandBuilder,
  MessageFlags,
  ChannelType,
  PermissionFlagsBits,
  Routes
} = require('discord.js');

const SOURCE_ID = '1547522469122805891';
const DESTINATION_ID = '1576074104279273542';
const ALLOWED_USER_ID = '997445860893937667';

const SUPPORTED = new Set([
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildStageVoice,
  ChannelType.GuildForum,
  ChannelType.GuildMedia
].filter(x => x !== undefined));

let running = false;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cleanup-bot-messages')
    .setDescription(
      'Resume copying roles, channels, settings and onboarding to the new server'
    ),

  async execute(interaction) {
    if (
      !interaction.inGuild() ||
      interaction.guildId !== SOURCE_ID ||
      interaction.user.id !== ALLOWED_USER_ID
    ) {
      return interaction.reply({
        content: 'This command is not available here.',
        flags: MessageFlags.Ephemeral
      });
    }

    if (running) {
      return interaction.reply({
        content: 'A copy is already running.',
        flags: MessageFlags.Ephemeral
      });
    }

    running = true;

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const warnings = [];

    const warn = (name, error) => {
      const msg = `${name}: ${error?.message || error}`;
      warnings.push(msg);
      console.warn('[CLONE RESUME]', msg);
    };

    let createdChannels = 0;
    let reusedChannels = 0;
    let mappedRoles = 0;

    try {
      const source = await interaction.guild.fetch();

      const dest = await interaction.client.guilds.fetch(
        DESTINATION_ID
      );

      if (dest.id === source.id) {
        throw new Error(
          'Source and destination must be different.'
        );
      }

      const [sourceBot, destBot] = await Promise.all([
        source.members.fetchMe(),
        dest.members.fetchMe()
      ]);

      if (
        !sourceBot.permissions.has(
          PermissionFlagsBits.Administrator
        ) ||
        !destBot.permissions.has(
          PermissionFlagsBits.Administrator
        )
      ) {
        throw new Error(
          'The bot needs Administrator in both servers.'
        );
      }

      const [sr, dr, sc, dc] = await Promise.all([
        source.roles.fetch(),
        dest.roles.fetch(),
        source.channels.fetch(),
        dest.channels.fetch()
      ]);

      const srcRoles = [...sr.values()]
        .filter(r =>
          r &&
          r.id !== source.id &&
          !r.managed
        )
        .sort((a, b) => a.position - b.position);

      const destRoles = [...dr.values()]
        .filter(r =>
          r &&
          r.id !== dest.id &&
          !r.managed
        );

      const srcChannels = [...sc.values()]
        .filter(Boolean);

      const destChannels = [...dc.values()]
        .filter(Boolean);

      // ========================================
      // MAP EXISTING ROLES
      // ========================================

      // No new roles are created.
      // Existing roles are matched by unique name.

      const roleMap = new Map([
        [source.id, dest.id]
      ]);

      const matched = [];

      for (const old of srcRoles) {
        const matches = destRoles.filter(
          r => r.name === old.name
        );

        if (matches.length === 1) {
          roleMap.set(old.id, matches[0].id);

          matched.push({
            old,
            current: matches[0]
          });

          mappedRoles++;
        } else {
          warn(
            `Role ${old.name}`,
            matches.length
              ? 'ambiguous duplicate names'
              : 'missing from destination'
          );
        }
      }

      // ========================================
      // RESTORE ROLE ORDER
      // ========================================

      try {
        const movable = matched.filter(
          x =>
            x.current.position <
            destBot.roles.highest.position
        );

        if (movable.length) {
          await dest.roles.setPositions(
            movable.map((x, i) => ({
              role: x.current.id,
              position: i + 1
            }))
          );
        }

        const unmovable =
          matched.length - movable.length;

        if (unmovable) {
          warn(
            'Role ordering',
            `${unmovable} roles are above or equal to the bot role and cannot be moved`
          );
        }
      } catch (e) {
        warn('Role ordering', e);
      }

      // ========================================
      // MAP CHANNEL PERMISSIONS
      // ========================================

      function overwrites(channel) {
        return [
          ...channel.permissionOverwrites.cache.values()
        ].flatMap(ow => {
          const newId =
            ow.id === source.id
              ? dest.id
              : roleMap.get(ow.id);

          return newId
            ? [{
                id: newId,
                allow: ow.allow.bitfield,
                deny: ow.deny.bitfield
              }]
            : [];
        });
      }

      // ========================================
      // COPY OR REUSE CHANNELS
      // ========================================

      const channelMap = new Map();
      const planned = new Map();

      const ordered = [
        ...srcChannels.filter(
          c => c.type === ChannelType.GuildCategory
        ),
        ...srcChannels.filter(
          c => SUPPORTED.has(c.type)
        )
      ];

      ordered.sort((a, b) => {
        const ca =
          a.type === ChannelType.GuildCategory
            ? 0
            : 1;

        const cb =
          b.type === ChannelType.GuildCategory
            ? 0
            : 1;

        return ca - cb ||
          a.rawPosition - b.rawPosition;
      });

      for (const old of ordered) {
        let parent = null;

        if (old.parentId) {
          parent = channelMap.get(old.parentId);

          if (!parent) {
            warn(
              `Channel ${old.name}`,
              'source category not mapped'
            );
            continue;
          }
        }

        try {
          // Match by channel type, name and category.

          const matches = destChannels.filter(
            c =>
              c.type === old.type &&
              c.name === old.name &&
              (c.parentId || null) ===
                (parent || null) &&
              !planned.has(c.id)
          );

          let current;

          if (matches.length === 1) {
            current = matches[0];
            reusedChannels++;

          } else if (matches.length > 1) {
            warn(
              `Channel ${old.name}`,
              'multiple matching channels exist; skipped'
            );

            continue;

          } else {
            const options = {
              name: old.name,
              type: old.type,
              permissionOverwrites:
                overwrites(old),
              reason:
                'Resume server structure duplication'
            };

            if (parent) {
              options.parent = parent;
            }

            if (
              'topic' in old &&
              old.topic != null
            ) {
              options.topic = old.topic;
            }

            if ('nsfw' in old) {
              options.nsfw = old.nsfw;
            }

            if ('rateLimitPerUser' in old) {
              options.rateLimitPerUser =
                old.rateLimitPerUser;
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
                dest.maximumBitrate || 96000
              );

              if ('userLimit' in old) {
                options.userLimit =
                  old.userLimit;
              }
            }

            if (
              old.type === ChannelType.GuildForum ||
              old.type === ChannelType.GuildMedia
            ) {
              options.availableTags =
                (old.availableTags || []).map(
                  t => ({
                    name: t.name,
                    moderated: t.moderated,
                    ...(
                      t.emoji?.name &&
                      !t.emoji?.id
                        ? {
                            emoji: {
                              name: t.emoji.name
                            }
                          }
                        : {}
                    )
                  })
                );
            }

            current =
              await dest.channels.create(options);

            destChannels.push(current);
            createdChannels++;
          }

          channelMap.set(old.id, current.id);

          planned.set(current.id, old.id);

          // Apply permissions to both new
          // and previously existing channels.

          try {
            await current.permissionOverwrites.set(
              overwrites(old),
              'Match source channel permissions'
            );
          } catch (e) {
            warn(
              `Permissions ${old.name}`,
              e
            );
          }

        } catch (e) {
          warn(`Channel ${old.name}`, e);
        }
      }

      // ========================================
      // RESTORE CATEGORY ORDER
      // ========================================

      try {
        const catPositions = srcChannels
          .filter(c =>
            c.type === ChannelType.GuildCategory &&
            channelMap.has(c.id)
          )
          .sort(
            (a, b) =>
              a.rawPosition - b.rawPosition
          )
          .map((c, i) => ({
            channel: channelMap.get(c.id),
            position: i
          }));

        if (catPositions.length) {
          await dest.channels.setPositions(
            catPositions
          );
        }
      } catch (e) {
        warn('Category order', e);
      }

      // ========================================
      // RESTORE CHANNEL ORDER
      // ========================================

      const parents = new Set(
        srcChannels.map(
          c => c.parentId || 'ROOT'
        )
      );

      for (const sourceParent of parents) {
        const siblings = srcChannels
          .filter(c =>
            c.type !== ChannelType.GuildCategory &&
            (c.parentId || 'ROOT') ===
              sourceParent &&
            channelMap.has(c.id)
          )
          .sort(
            (a, b) =>
              a.rawPosition - b.rawPosition
          );

        if (!siblings.length) {
          continue;
        }

        try {
          await dest.channels.setPositions(
            siblings.map((c, i) => ({
              channel: channelMap.get(c.id),
              position: i
            }))
          );

        } catch (e) {
          warn(
            `Channel order ${sourceParent}`,
            e
          );
        }
      }

      // ========================================
      // COPY @EVERYONE PERMISSIONS
      // ========================================

      try {
        await dest.roles.everyone.setPermissions(
          source.roles.everyone.permissions
        );
      } catch (e) {
        warn('@everyone permissions', e);
      }

      const mapped = id =>
        id
          ? (channelMap.get(id) || null)
          : null;

      // ========================================
      // COPY GENERAL SERVER SETTINGS
      // ========================================

      const settings = {
        name: source.name,
        verificationLevel:
          source.verificationLevel,
        defaultMessageNotifications:
          source.defaultMessageNotifications,
        explicitContentFilter:
          source.explicitContentFilter,
        afkTimeout: source.afkTimeout,
        preferredLocale: source.preferredLocale,
        systemChannelFlags:
          source.systemChannelFlags,
        systemChannel:
          mapped(source.systemChannelId),
        afkChannel:
          mapped(source.afkChannelId)
      };

      try {
        await dest.edit(settings);
      } catch (e) {
        warn('General server settings', e);
      }

      // ========================================
      // COPY SERVER ICON
      // ========================================

      try {
        const icon = source.iconURL({
          extension: 'png',
          size: 1024
        });

        if (icon) {
          await dest.setIcon(icon);
        }
      } catch (e) {
        warn('Server icon', e);
      }

      // ========================================
      // COPY SERVER BANNER
      // ========================================

      try {
        const banner = source.bannerURL({
          extension: 'png',
          size: 1024
        });

        if (banner) {
          await dest.setBanner(banner);
        }
      } catch (e) {
        warn('Server banner', e);
      }

      // ========================================
      // COMMUNITY CONFIGURATION
      // ========================================

      if (
        source.features.includes('COMMUNITY')
      ) {
        const rules = mapped(
          source.rulesChannelId
        );

        const updates = mapped(
          source.publicUpdatesChannelId
        );

        if (rules && updates) {
          try {
            await dest.edit({
              features: [
                ...new Set([
                  ...dest.features,
                  'COMMUNITY'
                ])
              ],
              rulesChannel: rules,
              publicUpdatesChannel: updates,
              verificationLevel: Math.max(
                source.verificationLevel,
                1
              ),
              explicitContentFilter: 2
            });

          } catch (e) {
            warn(
              'Community settings (may require manual setup)',
              e
            );
          }
        } else {
          warn(
            'Community settings',
            'rules or updates channel not mapped'
          );
        }
      }

      // ========================================
      // SERVER DESCRIPTION
      // ========================================

      try {
        if (source.description) {
          await dest.edit({
            description: source.description
          });
        }
      } catch (e) {
        warn('Description', e);
      }

      // ========================================
      // COPY WELCOME SCREEN
      // ========================================

      try {
        const welcome =
          await source.fetchWelcomeScreen();

        const channels =
          (welcome?.welcomeChannels || [])
            .flatMap(c => {
              const id = mapped(c.channelId);

              return id
                ? [{
                    channel: id,
                    description: c.description,
                    ...(
                      c.emoji
                        ? { emoji: c.emoji }
                        : {}
                    )
                  }]
                : [];
            });

        if (welcome) {
          await dest.editWelcomeScreen({
            description:
              welcome.description || '',
            welcomeChannels: channels,
            enabled:
              source.features.includes(
                'WELCOME_SCREEN_ENABLED'
              )
          });
        }

      } catch (e) {
        warn('Welcome screen', e);
      }

      // ========================================
      // COPY ONBOARDING
      // ========================================

      try {
        const onboard =
          await interaction.client.rest.get(
            Routes.guildOnboarding(source.id)
          );

        const prompts =
          (onboard.prompts || []).map(
            p => ({
              type: p.type,
              title: p.title,
              single_select:
                p.single_select,
              required: p.required,
              in_onboarding:
                p.in_onboarding,

              options:
                (p.options || []).map(
                  o => ({
                    title: o.title,
                    description:
                      o.description || '',

                    role_ids:
                      (o.role_ids || [])
                        .map(
                          id => roleMap.get(id)
                        )
                        .filter(Boolean),

                    channel_ids:
                      (o.channel_ids || [])
                        .map(
                          id => channelMap.get(id)
                        )
                        .filter(Boolean),

                    ...(
                      o.emoji?.name &&
                      !o.emoji?.id
                        ? {
                            emoji_name:
                              o.emoji.name
                          }
                        : {}
                    )
                  })
                )
            })
          );

        const default_channel_ids =
          (onboard.default_channel_ids || [])
            .map(
              id => channelMap.get(id)
            )
            .filter(Boolean);

        await interaction.client.rest.put(
          Routes.guildOnboarding(dest.id),
          {
            body: {
              prompts,
              default_channel_ids,
              mode: onboard.mode,
              enabled: Boolean(
                onboard.enabled &&
                dest.features.includes(
                  'COMMUNITY'
                )
              )
            }
          }
        );

      } catch (e) {
        warn(
          'Onboarding (may require Community setup)',
          e
        );
      }

      // ========================================
      // COMPLETION REPORT
      // ========================================

      console.log(
        '[CLONE RESUME REPORT]',
        {
          source: SOURCE_ID,
          destination: DESTINATION_ID,
          mappedRoles,
          createdChannels,
          reusedChannels,
          warnings
        }
      );

      await interaction.editReply(
        [
          '**Server copy / resume finished**',

          `Existing roles mapped: ${mappedRoles}/${srcRoles.length}`,

          `New channels/categories created: ${createdChannels}`,

          `Existing channels/categories reused: ${reusedChannels}`,

          `Warnings: ${warnings.length}`,

          'No original messages, channels, roles or scripts were deleted.',

          warnings.length
            ? `First warnings:\n${warnings.slice(0, 5).join('\n')}`
            : 'Check the new server for correct access and onboarding.'
        ]
          .join('\n')
          .slice(0, 1900)
      );

    } catch (e) {
      console.error(
        '[CLONE RESUME FAILED]',
        e
      );

      await interaction.editReply(
        `Copy stopped: ${e.message}\nOriginal server unchanged.`
      );

    } finally {
      running = false;
    }
  }
};
