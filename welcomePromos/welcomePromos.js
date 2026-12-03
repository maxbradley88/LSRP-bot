'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, MessageFlags} = require('discord.js');
const GUILD_ID = '1576074104279273542';
const CHANNEL_ID = '1576083743381258261';
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeo8f_bGO7E0qBetFPXsFaXXCDMOOWpFFAG36pWIIMkgqJTRg/viewform?usp=send_form';
const RUNTIME = path.join(__dirname, 'welcomePromos.runtime.json');
const INTERVAL = 15;
let pending = Promise.resolve();
function load() {
  try { const s = JSON.parse(fs.readFileSync(RUNTIME,'utf8')); return {count: Number(s.count)||0, next: Number(s.next)===1?1:0}; }
  catch {return {count:0,next:0};}
}
function save(state) {
  const tmp = RUNTIME + '.tmp';
  fs.writeFileSync(tmp,JSON.stringify(state,null,2));
  fs.renameSync(tmp,RUNTIME);
}
function panel(index) {
  const title = index===0 ? 'Join LSRP Staff today!' : 'Thinking of applying?';
  return {flags: MessageFlags.IsComponentsV2,
    components:[new ContainerBuilder()
      .addTextDisplayComponents(new TextDisplayBuilder().setContent('## '+title))
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(new TextDisplayBuilder().setContent(`LSRP is hiring moderators for the staff team, [apply today](${FORM_URL}) to moderate the LSRP servers!`))],
    allowedMentions:{parse:[]}};
}
async function handle(message) {
  if (!message.guild || message.guild.id !== GUILD_ID || message.channelId !== CHANNEL_ID || message.author?.bot || message.webhookId || message.system) return;
  const state = load();
  state.count++;
  if (state.count >= INTERVAL) {
    const sent = await message.channel.send(panel(state.next));
    state.count = 0;
    state.next = 1-state.next;
    console.log(`[WELCOME PROMOS] Sent alternating application prompt ${state.next===1?1:2} after ${INTERVAL} member messages: ${sent.id}`);
  }
  save(state);
}
function register(client) {
  client.on('messageCreate', message => {
    pending = pending.catch(()=>{}).then(()=>handle(message)).catch(error=>console.error('[WELCOME PROMOS]',error));
  });
}
module.exports={register};
