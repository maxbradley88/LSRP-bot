'use strict';
const {ensureIcons,findIcon} = require('../utils/sharedIcons');
const names={sessionTimes:'msrp_session_times',status:'msrp_session_status',players:'msrp_players',staff:'msrp_staff',queue:'msrp_queue',join:'msrp_join',vote:'msrp_vote',tick:'msrp_tick'};
async function ensureSessionIcons(guild){await ensureIcons(guild);const r={logo:guild.emojis.cache.find(e=>e.name==='logo')||null};for(const [key,name] of Object.entries(names))r[key]=findIcon(guild,name);return r;}
function buttonEmoji(e){return e?{id:e.id,name:e.name,animated:Boolean(e.animated)}:null;}
module.exports={ensureSessionIcons,buttonEmoji};
