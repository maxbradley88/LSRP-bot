'use strict';
// LSRP Suggestions — forum ID, one permanent bump per account, rolling trending window.
const fs = require('node:fs');
const path = require('node:path');
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder,
  TextDisplayBuilder, SeparatorBuilder, MessageFlags, SnowflakeUtil
} = require('discord.js');
const sharedIcons = require('../utils/sharedIcons');

const GUILD_ID = '1576074104279273542';
const FORUM_ID = '1576083749014216914';
const TAG_NEW = '1577969399195893853';
const TAG_TRENDING = '1577969644709355660';
const TAG_10 = '1577969502434500629';
const TAG_20 = '1577969546575347793';
const TAG_50 = '1577969716998185000';
const OWN_TAGS = new Set([TAG_NEW,TAG_TRENDING,TAG_10,TAG_20,TAG_50]);
const BUMP_ID = 'lsrp_suggestion_bump';
const DAY = 24*60*60*1000;
const STORE = path.join(__dirname, 'suggestions.runtime.json');
const records = load();
const busy = new Set();
const refreshTimers = new Map();
let sweepActive = false;
let sweepTimer = null;

function load() {
  try {
    const d = JSON.parse(fs.readFileSync(STORE, 'utf8'));
    return d && typeof d === 'object' && d.threads && typeof d.threads === 'object' ? d.threads : {};
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('[SUGGESTIONS] State read error:', e);
    return {};
  }
}
function persist() {
  fs.mkdirSync(path.dirname(STORE), {recursive:true});
  const tmp = STORE+'.tmp';
  fs.writeFileSync(tmp, JSON.stringify({threads:records},null,2));
  fs.renameSync(tmp,STORE);
}
function isSuggestion(thread) {
  return Boolean(thread?.guildId === GUILD_ID && thread?.parentId === FORUM_ID && thread.isThread?.());
}
function createdAt(thread) {
  return thread.createdTimestamp || SnowflakeUtil.timestampFrom(thread.id);
}
function getRecord(thread) {
  if (!records[thread.id]) {
    records[thread.id] = {
      createdAt: createdAt(thread), users: {}, stickyId:null,
      milestones:[], completed:false
    };
    persist();
  }
  const r=records[thread.id];
  r.users ||= {};
  r.milestones ||= [];
  return r;
}
function count(r) {return Object.keys(r.users).length;}
function recent(r,now=Date.now()) {
  return Object.values(r.users).filter(ts => Number(ts) > now-DAY && Number(ts)<=now).length;
}
function tier(n) {return n>=50?50:n>=20?20:n>=10?10:0;}
function trending(r,now=Date.now()) {
  const n=recent(r,now);
  if (r.trending) return n>=3;
  return n>=5;
}
function container(title,description) {
  return new ContainerBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`## ${title}`))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(description));
}
function stickyPayload(guild, r) {
  const button=new ButtonBuilder().setStyle(ButtonStyle.Secondary)
    .setCustomId(BUMP_ID).setLabel('Bump').setDisabled(Boolean(r.completed));
  const icon=sharedIcons.emojiData(guild,'circleup');
  if(icon)button.setEmoji(icon);
  return {
    flags:MessageFlags.IsComponentsV2,
    components:[
      container('LSRP Suggestion',
        'Thank you for your suggestion! To have your suggestion considered by our directors you need to reach at least 20 bumps. People can bump your post by using the button below or reacting to the post. Let us know more about the suggestion below.'),
      new ActionRowBuilder().addComponents(button)
    ],
    allowedMentions:{parse:[]}
  };
}
const milestoneText = {
  10:'Thank you for your suggestion! This post has received 10 bumps, continue bumping this post for our directors to see! Let us know your thoughts below.',
  20:'Thank you for your suggestion! This post has received 20 bumps, continue bumping this post for our directors to see! Let us know your thoughts below.',
  50:'Thank you for your suggestion! This post has received 50 bumps, our directors should respond to this post in the next week if they have not already. This post will now be locked.'
};
async function sendMilestone(thread,level) {
  return thread.send({flags:MessageFlags.IsComponentsV2,components:[container(`${level} Bumps`,milestoneText[level])],allowedMentions:{parse:[]}});
}
async function sendTrending(thread) {
  return thread.send({flags:MessageFlags.IsComponentsV2,components:[container('Trending Suggestion',
    'Thank you for your suggestion! This is a trending suggestion, continue bumping this post for our directors to see! Let us know your thoughts below.')],allowedMentions:{parse:[]}});
}
async function tagSync(thread,r,now=Date.now()) {
  const desired = [...(thread.appliedTags||[]).filter(id=>!OWN_TAGS.has(id))];
  if(now-Number(r.createdAt)<3*DAY)desired.push(TAG_NEW);
  if(trending(r,now))desired.push(TAG_TRENDING);
  const t=tier(count(r));
  if(t)desired.push(t===10?TAG_10:t===20?TAG_20:TAG_50);
  const parent=thread.parent || await thread.guild.channels.fetch(FORUM_ID);
  const available=new Set((parent?.availableTags||[]).map(t=>t.id));
  const missing=desired.filter(id=>OWN_TAGS.has(id)&&!available.has(id));
  if(missing.length) {
    console.warn(`[SUGGESTIONS] Forum is missing tag(s): ${missing.join(', ')}`);
    return;
  }
  if(desired.length>5) {
    console.warn('[SUGGESTIONS] Thread already has too many unrelated tags:',thread.id);
    return;
  }
  if(JSON.stringify(desired.slice().sort())!==JSON.stringify([...(thread.appliedTags||[])].sort())) {
    await thread.setAppliedTags(desired,'LSRP suggestion bump/tag status');
  }
  r.trending=desired.includes(TAG_TRENDING);
  persist();
}
async function findSticky(thread) {
  const msgs=await thread.messages.fetch({limit:100});
  return msgs.find(m => m.author?.id===thread.client.user.id && JSON.stringify(m.components?.map(c=>c.toJSON?.()||c)||[]).includes(BUMP_ID))||null;
}
async function sticky(thread,r,{force=false}={}) {
  if(r.completed||thread.locked||thread.archived)return;
  let old=null;
  if(r.stickyId) old=await thread.messages.fetch(r.stickyId).catch(()=>null);
  if(!old)old=await findSticky(thread).catch(()=>null);
  if(old)r.stickyId=old.id;
  if(!force&&old) {
    const last=(await thread.messages.fetch({limit:1})).first();
    if(last?.id===old.id) {persist();return;}
  }
  // Do not delete the old notice before the new message is safely sent.
  const sent=await thread.send(stickyPayload(thread.guild,r));
  r.stickyId=sent.id;
  persist();
  if(old&&old.id!==sent.id)await old.delete().catch(e=>console.warn('[SUGGESTIONS] Old sticky deletion failed:',e.message));
}
function queueSticky(thread) {
  if(!isSuggestion(thread)||thread.locked||thread.archived)return;
  clearTimeout(refreshTimers.get(thread.id));
  const timer=setTimeout(()=>{
    refreshTimers.delete(thread.id);
    void serial(thread,async()=>{
      const r=getRecord(thread);if(!r.completed)await sticky(thread,r);
    });
  },2300);
  timer.unref?.();refreshTimers.set(thread.id,timer);
}
async function serial(thread,fn) {
  if(busy.has(thread.id)) return false;
  busy.add(thread.id);
  try {await fn();return true;}
  catch(e) {console.error('[SUGGESTIONS] Thread operation failed:',thread.id,e);return false;}
  finally {busy.delete(thread.id);}
}
async function setup(thread) {
  if(!isSuggestion(thread)||thread.locked||thread.archived)return;
  await serial(thread,async()=>{
    const r=getRecord(thread);
    await tagSync(thread,r);
    await sticky(thread,r);
  });
}
async function finalize(thread,r) {
  if(r.completed)return;
  r.completed=true;
  persist();
  clearTimeout(refreshTimers.get(thread.id));refreshTimers.delete(thread.id);
  // Disable the last visible bump button before locking the forum thread.
  try {
    const msg=r.stickyId ? await thread.messages.fetch(r.stickyId).catch(()=>null) : null;
    if(msg) await msg.edit(stickyPayload(thread.guild,r));
  } catch(e) {console.warn('[SUGGESTIONS] Could not disable last bump button:',e.message);}
  // Lock/archive after the milestone is announced, keeping the 50-bump tag.
  await thread.setLocked(true,'LSRP suggestion reached 50 bumps');
  await thread.setArchived(true,'LSRP suggestion reached 50 bumps');
}
async function addBump(thread,userId) {
  const r=getRecord(thread);
  if(r.completed||thread.locked)return {status:'closed',total:count(r)};
  if(r.users[userId])return {status:'duplicate',total:count(r)};
  r.users[userId]=Date.now();
  persist(); // Persist before any Discord API action to avoid double counting.
  const n=count(r);
  try {
    const shouldTrend=trending(r);
    if(shouldTrend&&!r.trending) {
      await sendTrending(thread);
    }
    for(const level of [10,20,50]) {
      if(n>=level&&!r.milestones.includes(level)) {
        await sendMilestone(thread,level);
        r.milestones.push(level);
        persist();
      }
    }
    await tagSync(thread,r);
    if(n>=50)await finalize(thread,r);
    else queueSticky(thread);
  } catch(error) {
    console.error('[SUGGESTIONS] Bump was stored but Discord update failed:',thread.id,error);
  }
  return {status:'added',total:n};
}
async function handleComponent(interaction) {
  if(!interaction.isButton?.()||interaction.customId!==BUMP_ID)return false;
  const thread=interaction.channel;
  if(!isSuggestion(thread)) {
    await interaction.reply({content:'This button is for LSRP Suggestions only.',flags:MessageFlags.Ephemeral});
    return true;
  }
  await interaction.deferReply({flags:MessageFlags.Ephemeral});
  if(busy.has(thread.id)) {
    await interaction.editReply('Another bump is being processed. Try again shortly.');return true;
  }
  await serial(thread,async()=>{
    const result=await addBump(thread,interaction.user.id);
    const msg=result.status==='duplicate'?'You have already bumped this suggestion. Each account can bump only once.':
      result.status==='closed'?'This suggestion is closed and cannot receive more bumps.':
      `Bump recorded! This suggestion now has **${result.total}** bump${result.total===1?'':'s'}.`;
    await interaction.editReply(msg);
  });
  return true;
}
async function handleReaction(reaction,user) {
  if(user.bot)return;
  try {
    if(reaction.partial)reaction=await reaction.fetch();
    let msg=reaction.message;
    if(msg.partial)msg=await msg.fetch();
    const thread=msg.channel;
    // Reactions only on the original forum post, not on replies or bot notices.
    if(!isSuggestion(thread)||msg.id!==thread.id||thread.locked)return;
    if(busy.has(thread.id)) {
      setTimeout(()=>{void handleReaction(reaction,user);},750).unref?.();
      return;
    }
    await serial(thread,()=>addBump(thread,user.id));
  } catch(e) {console.error('[SUGGESTIONS] Reaction bump failed:',e);}
}
async function sweep(client) {
  if(sweepActive||!client.isReady())return;
  sweepActive=true;
  try {
    const guild=client.guilds.cache.get(GUILD_ID);
    if(!guild)return;
    for(const [id,r] of Object.entries(records)) {
      if(busy.has(id))continue;
      const thread=await guild.channels.fetch(id).catch(()=>null);
      if(!thread){continue;}
      if(!isSuggestion(thread))continue;
      await serial(thread,async()=>{
        if(r.completed)return;
        await tagSync(thread,r);
        if(count(r)>=50)await finalize(thread,r);
      });
    }
  } catch(e){console.error('[SUGGESTIONS] Periodic tag check:',e);}
  finally{sweepActive=false;}
}
function register(client) {
  client.on('threadCreate',thread=>{void setup(thread);});
  client.on('messageCreate',m=>{
    if(!isSuggestion(m.channel)||m.author?.id===client.user?.id)return;
    if(!records[m.channelId])void setup(m.channel);
    else queueSticky(m.channel);
  });
  client.on('messageReactionAdd',(reaction,user)=>{void handleReaction(reaction,user);});
  client.once('clientReady',()=>{
    void (async()=>{
      const guild=client.guilds.cache.get(GUILD_ID);
      const forum=await guild?.channels.fetch(FORUM_ID).catch(()=>null);
      if(forum?.threads?.fetchActive){
        const active=await forum.threads.fetchActive().catch(()=>null);
        for(const thread of active?.threads?.values()||[])if(isSuggestion(thread))await setup(thread);
      }
      await sweep(client);
    })().catch(e=>console.error('[SUGGESTIONS] Startup recovery:',e));
    sweepTimer=setInterval(()=>{void sweep(client);},5*60*1000);
    sweepTimer.unref?.();
    console.log('[SUGGESTIONS] Forum listener enabled; rolling tags reviewed every 5 minutes.');
  });
}
module.exports={register,handleComponent};
