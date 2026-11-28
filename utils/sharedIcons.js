 'use strict';
// One LSRP-wide, reusable set of minimalist white Discord emoji glyphs.
// Every alias points at exactly one canonical emoji; eg. claim and tick -> lsrp_tick.
const sharp = require('sharp');
const lucide = require('lucide-static');
const ICONS = {
 tick:'Check', info:'Info', people:'Users', person:'UserRound', alert:'TriangleAlert',
 clipboard:'ClipboardList', handoff:'Handshake', bell:'Bell', link:'Link',
 shield:'ShieldCheck', lock:'Lock', unlock:'Unlock', close:'X', minus:'Minus',
 plus:'Plus', arrow:'ArrowRight', back:'ArrowLeft', upload:'Upload', save:'Save',
 trash:'Trash2', file:'FileText', building:'Building2', network:'Network',
 clock:'Clock3', wifi:'Wifi', queue:'UsersRound', play:'Play', vote:'Vote',
 calendar:'CalendarDays', settings:'Settings2', activity:'Activity', trophy:'Trophy',
 pause:'Pause', stop:'CircleStop', checkcircle:'CircleCheck', question:'CircleHelp',
 more:'Ellipsis', circleup:'CircleArrowUp', circleminus:'CircleMinus', numbers1:'CircleHelp',
 numbers2:'CircleHelp', edit:'Pencil', refresh:'RefreshCw', message:'MessageCircle',
 search:'Search', crown:'Crown', star:'Star', video:'Video', camera:'Camera',
 tag:'Tag', filter:'ListFilter', usersettings:'UserRoundCog'
};
const ALIASES = {
  msrp_tick:'tick', white_tick:'tick', tick:'tick', msrp_claim:'tick', lsrp_claim:'tick',
  msrp_appeal:'clipboard', msrp_ticket_rules:'clipboard', msrp_role_publish:'upload',
  msrp_handoff:'handoff', msrp_event_partner:'handoff',
  msrp_general:'question', msrp_higherup:'circleup', msrp_report:'alert',
  msrp_other:'more', msrp_information_v2:'info',
  msrp_close:'lock', msrp_unclaim:'circleminus',
  msrp_notifications:'bell', msrp_applications:'file', msrp_departments:'building',
  msrp_chain:'network', msrp_event_people:'people', msrp_players:'person',
  msrp_staff:'shield', msrp_queue:'queue', msrp_join:'play',
  msrp_session_times:'clock', msrp_session_status:'wifi',
  msrp_vote:'vote', lsrp_vote:'vote',
  msrp_event:'calendar', msrp_event_staff:'settings', msrp_event_join:'play',
  msrp_event_status:'activity', msrp_event_add:'plus', msrp_event_remove:'circleminus',
  msrp_event_end:'stop', msrp_event_cancel:'close', msrp_event_configure:'settings',
  msrp_event_calendar:'calendar', msrp_event_host:'usersettings',
  msrp_event_start:'play', msrp_event_winner:'trophy',
  msrp_role_sync:'refresh', msrp_role_binding:'link', msrp_role_name:'person',
  msrp_role_add:'plus', msrp_role_save:'save', msrp_role_remove:'trash',
  msrp_role_back:'back', msrp_role_prefix:'tag',
  msrp_number_1:'numbers1', msrp_number_2:'numbers2',
  msrp_1:'numbers1', msrp_2:'numbers2',
};
const REQUIRED = [...new Set(Object.values(ALIASES))];
const pending = new Map();
function resolve(name) {
  if (!name) return null;
  const lower = String(name).toLowerCase();
  return ALIASES[lower] || (lower.startsWith('lsrp_') && ICONS[lower.slice(5)] ? lower.slice(5) : (ICONS[lower] ? lower : null));
}
function findIcon(guild, name) {
  const key = resolve(name);
  if (!guild || !key) return null;
  return guild.emojis.cache.find(e => e.name === `lsrp_${key}` && e.available !== false) || null;
}
function emojiData(guild, name) {
  const e = findIcon(guild,name);
  return e ? {id:e.id, name:e.name, animated:Boolean(e.animated)} : null;
}
function iconText(guild, name) { return findIcon(guild,name)?.toString() || ''; }
async function ensureIcons(guild) {
  if (!guild) return 0;
  if (pending.has(guild.id)) return pending.get(guild.id);
  const job = (async () => {
    try { await guild.emojis.fetch(); } catch (error) {
      console.warn('[LSRP ICONS] Could not refresh emoji cache:',error.message);
    }
    let ready=0;
    for (const key of REQUIRED) {
      if (findIcon(guild,key)) {ready++;continue;}
      const exported = ICONS[key];
      const svg = lucide[exported];
      if (!svg) {console.warn('[LSRP ICONS] Missing lucide export:',exported);continue;}
      try {
        const numbered = key === 'numbers1' || key === 'numbers2';
        const white = numbered ? `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="48" fill="none" stroke="white" stroke-width="7"/><text x="64" y="87" text-anchor="middle" font-family="Arial,sans-serif" font-size="68" font-weight="700" fill="white">${key==='numbers1'?'1':'2'}</text></svg>` : svg.replace(/currentColor/g,'#FFFFFF');
        const png = await sharp(Buffer.from(white)).resize(128,128).png().toBuffer();
        await guild.emojis.create({attachment:png,name:`lsrp_${key}`,reason:'LSRP shared minimalist white icon'});
        ready++;
      } catch (error) {
        console.warn(`[LSRP ICONS] Could not create lsrp_${key}:`,error?.message || error);
        // No retries in a tight loop if the server has exhausted its emoji slots.
        if ([30008,30018,50013].includes(error?.code)) break;
      }
    }
    console.log(`[LSRP ICONS] ${ready}/${REQUIRED.length} shared icons ready`);
    return ready;
  })().finally(()=>pending.delete(guild.id));
  pending.set(guild.id,job);
  return job;
}
module.exports={ICONS,ALIASES,ensureIcons,findIcon,emojiData,iconText,resolve};
