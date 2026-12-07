'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, MessageFlags} = require('discord.js');
const {getState} = require('../sessions/sessionState');

const GUILD_ID = '1579092298921152603';
const THREAD_ID = (process.env.LSRP_TRANSFER_SESSION_THREAD || '0');
const PARENT_ID = '1579092301119094788';
const FILE = path.join(__dirname, 'sessionChat.runtime.json');
const POLL_MS = 5000;
let clientRef;
let lastSeenMode;
let task = Promise.resolve();
let timer;
let activeMessageId = null;
let lockedMessageId = null;

function read() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; }
}
function write(obj) {
  const temp = FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(obj, null, 2));
  fs.renameSync(temp, FILE);
}
function panel(title, body) {
  return {
    flags: MessageFlags.IsComponentsV2,
    components: [new ContainerBuilder()
      .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + title))
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(new TextDisplayBuilder().setContent(body))],
    allowedMentions: {parse: []}
  };
}
const LOCKED = panel('Session Chat Locked', 'Session chat has been locked due to no active session being hosted. This thread will unlock when a session is active again. Use this thread to talk to other users in the game.');
const OPEN = panel('Session Chat', 'A session is currently active, use this thread to talk to users in-game if you are prevented from Roblox chat laws.');

async function threadFor(client) {
  const guild = await client.guilds.fetch(GUILD_ID);
  const thread = await guild.channels.fetch(THREAD_ID);
  if (!thread || thread.parentId !== PARENT_ID || !thread.isThread?.()) {
    throw new Error('Game Chat thread not found beneath the configured Sessions channel.');
  }
  return thread;
}
async function removeIfPresent(thread, id) {
  if (!id) return;
  const message = await thread.messages.fetch(id).catch(() => null);
  if (message?.author?.id === thread.client.user.id) await message.delete().catch(err => console.warn('[SESSION CHAT] Could not delete old notice:', err.message));
}
async function removeAllMessages(thread) {
  let deleted = 0, failed = 0;
  // Traverse in pages rather than using bulkDelete (which cannot delete messages older than 14 days).
  let before;
  for (let page = 0; page < 500; page++) {
    const messages = await thread.messages.fetch({limit: 100, ...(before ? {before} : {})});
    if (!messages.size) break;
    before = messages.last().id;
    for (const message of messages.values()) {
      // CRITICAL: A Discord forum post's starter message has the same ID as its thread.
      // Deleting that message deletes the entire forum post/thread. NEVER delete it.
      if (message.id === thread.id) continue;
      try { await message.delete(); deleted++; } catch (error) {
        failed++;
        console.warn('[SESSION CHAT] Failed to remove message', message.id, error.message);
      }
    }
    if (messages.size < 100) break;
  }
  console.log(`[SESSION CHAT] Cleared ${deleted} messages (${failed} inaccessible/system messages).`);
}
async function lock(thread, {clear = false} = {}) {
  await thread.setArchived(false).catch(() => {});
  await thread.setLocked(false).catch(() => {});
  const saved = read();
  if (clear) await removeAllMessages(thread);
  else await removeIfPresent(thread, saved.activeMessageId);
  await removeIfPresent(thread, saved.lockedMessageId);
  const message = await thread.send(LOCKED);
  await thread.setLocked(true, 'Session inactive');
  // Keep the forum thread visible. Lock it, but do NOT archive or delete it.
  write({mode:'locked',lockedMessageId: message.id,activeMessageId:null});
  console.log('[SESSION CHAT] Locked (thread preserved)', THREAD_ID);
}
async function unlock(thread) {
  await thread.setLocked(false, 'Session active');
  await thread.setArchived(false, 'Session active');
  const saved = read();
  await removeIfPresent(thread, saved.lockedMessageId);
  await removeIfPresent(thread, saved.activeMessageId);
  const message = await thread.send(OPEN);
  write({mode:'active',activeMessageId:message.id,lockedMessageId:null});
  console.log('[SESSION CHAT] Unlocked', THREAD_ID);
}
function sessionMode() {
  const status = getState().status;
  return status === 'active' || status === 'shutting-down' ? 'active' : 'locked';
}
async function sync({startup = false} = {}) {
  if (!clientRef?.isReady()) return;
  const mode = sessionMode();
  const saved = read();
  if (!startup && mode === lastSeenMode) return;
  // Do not interpret a restart as a new shutdown: sessionState starts offline at boot.
  // Only wipe on a real observed active -> locked transition while this process is running.
  const justStopped = !startup && lastSeenMode === 'active' && mode === 'locked';
  lastSeenMode = mode;
  const thread = await threadFor(clientRef);
  if (mode === 'active') {
    if (startup && saved.mode === 'active' && !thread.locked && !thread.archived) return;
    await unlock(thread);
  } else {
    if (startup && saved.mode === 'locked' && thread.locked && !thread.archived) return;
    await lock(thread, {clear: justStopped});
  }
}
function queueSync(opts) {
  task = task.catch(() => {}).then(() => sync(opts)).catch(error => console.error('[SESSION CHAT] Sync failed:',error));
  return task;
}
function register(client) {
  if (clientRef || THREAD_ID === '0') return;
  clientRef = client;
  client.once('clientReady', () => {
    void queueSync({startup:true});
    timer = setInterval(() => void queueSync(), POLL_MS);
    timer.unref?.();
  });
}
module.exports = {register};
