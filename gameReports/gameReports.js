'use strict';

// Liberty State Roleplay — Game Reports forum manager.
// No slash commands and no separate emoji creation.
const fs = require('node:fs');
const path = require('node:path');
const {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  SeparatorBuilder,
  TextDisplayBuilder,
  SnowflakeUtil,
  ChannelType
} = require('discord.js');
const sharedIcons = require('../utils/sharedIcons');

const GUILD_ID = '1576074104279273542';
const FORUM_ID = '1576083729850568717';
const REPORT_STAFF_ROLE = '1576081474732429473'; // Can claim
const SUPPORT_ROLE = '1576081472035491954'; // Can close after claim
const TAG_UNCLAIMED = '1577952308967383050';
const TAG_CLAIMED = '1577952167824728156';
const TAG_CLOSED = '1577952210946625617';
const STATUS_TAGS = new Set([TAG_UNCLAIMED, TAG_CLAIMED, TAG_CLOSED]);

const CLAIM_ID = 'lsrp_game_report_claim';
const CLOSE_ID = 'lsrp_game_report_close';
const IMAGE = path.join(__dirname, '..', 'images', 'image.png');
const DATA_FILE = path.join(__dirname, 'gameReports.runtime.json');
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
const SWEEP_MS = 30 * 60 * 1000;

const busy = new Set();
let timer = null;
let sweepRunning = false;
let data = readData();

function readData() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && parsed.reports && typeof parsed.reports === 'object'
      ? parsed : { reports: {} };
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('[GAME REPORTS] Could not read state:', error);
    return { reports: {} };
  }
}
function persist() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const temporary = DATA_FILE + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(temporary, DATA_FILE);
}
function isReport(thread) {
  return Boolean(thread && thread.guildId === GUILD_ID && thread.parentId === FORUM_ID && thread.isThread?.());
}
function isClosed(thread, record) {
  return Boolean(thread.locked || record?.status === 'closed' || thread.appliedTags?.includes(TAG_CLOSED));
}
function isClaimed(thread, record) {
  return Boolean(record?.claimedBy || thread.appliedTags?.includes(TAG_CLAIMED));
}
function memberHasRole(member, roleId) {
  return Boolean(member?.roles?.cache?.has(roleId));
}
// Keep a guild-specific emoji lookup for each build instead of global mutable state.
function makeButton(guild, label, id, iconName, disabled = false) {
  const b = new ButtonBuilder().setLabel(label).setCustomId(id).setStyle(ButtonStyle.Secondary).setDisabled(disabled);
  const emoji = sharedIcons.emojiData(guild, iconName);
  if (emoji) b.setEmoji(emoji);
  return b;
}
function components(guild, record, { ping = false } = {}) {
  const closed = record.status === 'closed';
  const claimed = Boolean(record.claimedBy);
  const header = ping ? `<@&${REPORT_STAFF_ROLE}>` : (claimed ? `**Claimed by:** <@${record.claimedBy}>` : '**Game Report**');
  const container = new ContainerBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Game Report'))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      'Thank you for making a game report. Please attach any media, links or files to make the process of solving the issue faster. A staff member will be with you shortly!'
    ))
    .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(
      new MediaGalleryItemBuilder().setURL('attachment://image.png')
    ));
  const row = new ActionRowBuilder().addComponents(
    makeButton(guild, claimed ? 'Claimed' : 'Claim', CLAIM_ID, 'tick', closed),
    makeButton(guild, 'Close', CLOSE_ID, 'lock', closed)
  );
  return [new TextDisplayBuilder().setContent(header), container, row];
}
function safeThreadTime(thread) {
  try { return thread.createdTimestamp || SnowflakeUtil.timestampFrom(thread.id); }
  catch { return Date.now(); }
}
function lastActivity(thread, record) {
  let latest = Math.max(safeThreadTime(thread), Number(record.claimedAt || 0), Number(record.lastActivityAt || 0));
  if (thread.lastMessageId) {
    try { latest = Math.max(latest, SnowflakeUtil.timestampFrom(thread.lastMessageId)); } catch (_) {}
  }
  return latest;
}
async function setReportTag(thread, status) {
  const required = status === 'claimed' ? TAG_CLAIMED : status === 'closed' ? TAG_CLOSED : TAG_UNCLAIMED;
  const parent = thread.parent || await thread.guild.channels.fetch(FORUM_ID);
  if (parent?.availableTags && !parent.availableTags.some(t => t.id === required)) {
    throw new Error(`Forum tag ${required} is not available in Game Reports. Check that the tag is attached to this forum.`);
  }
  const next = [...new Set([...(thread.appliedTags || []).filter(id => !STATUS_TAGS.has(id)), required])];
  if (JSON.stringify(next) !== JSON.stringify(thread.appliedTags || [])) await thread.setAppliedTags(next, 'LSRP Game Report status');
}
function claimantFromNotice(message) {
  if (!message) return null;
  const componentText = JSON.stringify(message.components?.map(c => c.toJSON?.() || c) || []);
  const match = componentText.match(/Claimed by:\*\*\s*<@(\d{17,20})>/);
  return match ? match[1] : null;
}
async function findNotice(thread) {
  // Recover a notice posted just before a restart, without duplicating it.
  const messages = await thread.messages.fetch({ limit: 50 });
  return messages.find(m => m.author?.id === thread.client.user.id &&
    JSON.stringify(m.components?.map(c => c.toJSON?.() || c) || []).includes(CLAIM_ID)) || null;
}
async function updateNotice(thread, record) {
  let existing = null;
  if (record.noticeId) existing = await thread.messages.fetch(record.noticeId).catch(() => null);
  if (!existing) existing = await findNotice(thread).catch(() => null);
  if (!existing) return null;
  record.noticeId = existing.id;
  await existing.edit({
    components: components(thread.guild, record),
    attachments: [],
    files: [new AttachmentBuilder(IMAGE, { name: 'image.png' })],
    allowedMentions: { parse: [] }
  });
  return existing;
}
async function ensureReport(thread) {
  if (!isReport(thread)) return;
  if (busy.has(thread.id)) return;
  busy.add(thread.id);
  try {
    if (!fs.existsSync(IMAGE)) throw new Error('images/image.png is missing');
    let record = data.reports[thread.id];
    if (!record) {
      record = { status: 'unclaimed', claimedBy: null, claimedAt: null, noticeId: null, lastActivityAt: safeThreadTime(thread) };
      data.reports[thread.id] = record;
      persist();
    }
    if (isClosed(thread, record)) return;
    if (!record.noticeId) {
      const existing = await findNotice(thread).catch(() => null);
      if (existing) {
        record.noticeId = existing.id;
        if (!record.claimedBy && thread.appliedTags?.includes(TAG_CLAIMED)) {
          record.claimedBy = claimantFromNotice(existing);
          record.status = 'claimed';
        }
        persist();
      }
    }
    // Tag first so the forum list immediately reflects the request status.
    await setReportTag(thread, record.claimedBy ? 'claimed' : 'unclaimed');
    if (!record.noticeId) {
      const notice = await thread.send({
        components: components(thread.guild, record, { ping: true }),
        files: [new AttachmentBuilder(IMAGE, { name: 'image.png' })],
        flags: MessageFlags.IsComponentsV2,
        allowedMentions: { roles: [REPORT_STAFF_ROLE], users: [], parse: [] }
      });
      record.noticeId = notice.id;
      persist();
    }
    console.log(`[GAME REPORTS] Set up ${thread.id}`);
  } catch (error) {
    console.error(`[GAME REPORTS] Setup failed for ${thread.id}:`, error);
  } finally { busy.delete(thread.id); }
}
async function reply(interaction, content) {
  if (interaction.deferred || interaction.replied) return interaction.editReply({ content });
  return interaction.reply({ content, flags: MessageFlags.Ephemeral });
}
async function handleComponent(interaction) {
  if (!interaction.isButton?.() || ![CLAIM_ID, CLOSE_ID].includes(interaction.customId)) return false;
  const thread = interaction.channel;
  if (!isReport(thread)) { await reply(interaction, 'This control only works in the LSRP Game Reports forum.'); return true; }
  if (busy.has(thread.id)) { await reply(interaction, 'This report is being updated. Please try again.'); return true; }
  busy.add(thread.id);
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const me = await thread.guild.members.fetch(interaction.user.id);
    let record = data.reports[thread.id];
    if (!record) {
      // Recovery when a runtime JSON file was lost after a deployment.
      record = { status: thread.appliedTags?.includes(TAG_CLAIMED) ? 'claimed' : 'unclaimed',
        claimedBy: claimantFromNotice(interaction.message), claimedAt: null,
        noticeId: interaction.message.id, lastActivityAt: safeThreadTime(thread) };
      data.reports[thread.id] = record;
    }
    if (isClosed(thread, record)) throw new Error('This report is already closed.');
    if (interaction.customId === CLAIM_ID) {
      if (!memberHasRole(me, REPORT_STAFF_ROLE)) throw new Error('Only Game Report staff can claim reports.');
      if (record.claimedBy) {
        const original = await thread.guild.members.fetch(record.claimedBy).catch(error => {
          if (error.code === 10007) return null;
          throw error;
        });
        if (original) throw new Error(`This report is already claimed by <@${record.claimedBy}>. It cannot be taken over while they remain in the server.`);
      } else if (thread.appliedTags?.includes(TAG_CLAIMED)) {
        // We cannot securely establish the claimant after losing the runtime data.
        throw new Error('This report is already claimed. Restore the bot runtime state before reassigning it.');
      }
      record.claimedBy = interaction.user.id;
      record.claimedAt = Date.now();
      record.lastActivityAt = Date.now();
      record.status = 'claimed';
      await setReportTag(thread, 'claimed');
      persist();
      await updateNotice(thread, record);
      await reply(interaction, 'You have claimed this game report.');
    } else {
      if (!memberHasRole(me, SUPPORT_ROLE)) throw new Error('Only members with the Support Staff role can close reports.');
      if (!record.claimedBy && !thread.appliedTags?.includes(TAG_CLAIMED)) throw new Error('A report must be claimed before it can be closed.');
      await closeReport(thread, record, `Closed by ${interaction.user.id}`);
      await reply(interaction, 'This report is now closed and locked.');
    }
  } catch (error) {
    console.error('[GAME REPORTS] Button error:', error);
    await reply(interaction, String(error?.message || error)).catch(() => {});
  } finally { busy.delete(thread.id); }
  return true;
}
async function closeReport(thread, record, reason = 'Game Report closed') {
  if (isClosed(thread, record)) return;
  await setReportTag(thread, 'closed');
  // Lock/archive first, then mark complete in durable state.
  await thread.setLocked(true, reason);
  await thread.setArchived(true, reason);
  record.status = 'closed';
  record.closedAt = Date.now();
  persist();
  await updateNotice(thread, record).catch(error =>
    console.warn('[GAME REPORTS] Could not disable old buttons:', error.message));
}
async function sweep(client) {
  if (sweepRunning || !client.isReady()) return;
  sweepRunning = true;
  try {
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    const now = Date.now();
    for (const [threadId, record] of Object.entries(data.reports)) {
      try {
        const thread = await guild.channels.fetch(threadId).catch(error => {
          if (error.code === 10003) return null;
          throw error;
        });
        if (!thread) { delete data.reports[threadId]; persist(); continue; }
        if (!isReport(thread) || isClosed(thread, record)) continue;
        if (busy.has(threadId)) continue;
        const claimed = isClaimed(thread, record);
        if (!claimed && now - safeThreadTime(thread) >= THREE_DAYS_MS) {
          busy.add(threadId);
          try {
            await thread.delete('LSRP Game Report unclaimed for 3 days');
            delete data.reports[threadId];
            persist();
            console.log(`[GAME REPORTS] Deleted unclaimed report ${threadId} after 3 days`);
          } finally { busy.delete(threadId); }
        } else if (claimed && now - lastActivity(thread, record) >= TWO_DAYS_MS) {
          if (!record.claimedBy) {
            console.warn(`[GAME REPORTS] Skipping auto-close for ${threadId}: claimant missing from runtime state`);
            continue;
          }
          busy.add(threadId);
          try {
            await closeReport(thread, record, 'LSRP Game Report inactive for 2 days');
            console.log(`[GAME REPORTS] Automatically closed inactive report ${threadId}`);
          } finally { busy.delete(threadId); }
        }
      } catch (error) {
        console.error(`[GAME REPORTS] Cleanup failed for ${threadId}:`, error);
      }
    }
  } finally { sweepRunning = false; }
}
function register(client) {
  client.on('threadCreate', thread => { void ensureReport(thread); });
  client.on('messageCreate', message => {
    if (!isReport(message.channel) || message.author?.bot || message.webhookId) return;
    const record = data.reports[message.channelId];
    if (record && record.status !== 'closed') {
      record.lastActivityAt = Date.now();
      persist();
    }
  });
  client.once('clientReady', () => {
    // The bot may restart after a forum post is made. Reconcile known records.
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
      for (const threadId of Object.keys(data.reports)) {
        void guild.channels.fetch(threadId).then(thread => {
          if (isReport(thread) && !isClosed(thread, data.reports[threadId])) void ensureReport(thread);
        }).catch(() => {});
      }
    }
    void sweep(client);
    timer = setInterval(() => { void sweep(client); }, SWEEP_MS);
    timer.unref?.();
    console.log('[GAME REPORTS] Listener active; sweep every 30 minutes');
  });
}
module.exports = { register, handleComponent };
