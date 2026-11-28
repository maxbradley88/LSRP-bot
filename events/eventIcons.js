'use strict';
const {ensureIcons,emojiData} = require('../utils/sharedIcons');
const aliases={vote:'msrp_vote',staff:'msrp_event_staff',join:'msrp_event_join',participants:'msrp_event_people',status:'msrp_event_status',add:'msrp_event_add',remove:'msrp_event_remove',end:'msrp_event_end',cancel:'msrp_event_cancel',configure:'msrp_event_configure',calendar:'msrp_event_calendar',host:'msrp_event_host',partnership:'msrp_event_partner',start:'msrp_event_start',winner:'msrp_event_winner'};
function getEventIcons(guild){return Object.fromEntries(Object.entries(aliases).map(([k,v])=>[k,emojiData(guild,v)]).filter(([,v])=>v));}
async function ensureEventIcons(guild){await ensureIcons(guild);return getEventIcons(guild);}
module.exports={ensureEventIcons,getEventIcons};
