'use strict';
const {ensureIcons,emojiData} = require('../utils/sharedIcons');
const ICONS={notifications:{name:'lsrp_bell'},partnership:{name:'lsrp_handoff'},rules:{name:'lsrp_clipboard'},departments:{name:'lsrp_building'},applications:{name:'lsrp_file'},chain:{name:'lsrp_network'}};
function getDashboardIcons(guild) {const result={};for(const [key,spec] of Object.entries(ICONS)){const e=emojiData(guild,spec.name);if(e)result[key]=e;}const people=emojiData(guild,'people');if(people)result.socialMedia=people;return result;}
async function ensureDashboardIcons(guild){await ensureIcons(guild);return getDashboardIcons(guild);}
module.exports={ICONS,ensureDashboardIcons,getDashboardIcons};
