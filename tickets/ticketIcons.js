'use strict';
const {ensureIcons,emojiData} = require('../utils/sharedIcons');
const aliases={general:'msrp_general',higherup:'msrp_higherup',report:'msrp_report',appeal:'msrp_appeal',other:'msrp_other',ticketRules:'msrp_ticket_rules',information:'msrp_information_v2',claim:'msrp_claim',close:'msrp_close',handoff:'msrp_handoff',unclaim:'msrp_unclaim',applications:'msrp_applications'};
async function setupTicketIcons(guild) {await ensureIcons(guild);return Object.fromEntries(Object.entries(aliases).map(([key,name])=>[key,emojiData(guild,name)]).filter(([,v])=>v));}
function getTicketEmoji(guild,key) {return emojiData(guild,aliases[key]);}
module.exports={setupTicketIcons,getTicketEmoji};
