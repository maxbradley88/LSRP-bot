'use strict';
const {ensureIcons,findIcon,emojiData} = require('../utils/sharedIcons');
const keys={sync:'msrp_role_sync',publish:'msrp_role_publish',binding:'msrp_role_binding',name:'msrp_role_name',add:'msrp_role_add',save:'msrp_role_save',remove:'msrp_role_remove',back:'msrp_role_back',prefix:'msrp_role_prefix'};
async function ensureRoleBindingIcons(guild) {await ensureIcons(guild);return Object.fromEntries(Object.entries(keys).map(([k,v])=>[k,findIcon(guild,v)]));}
function iconFor(guild,key){return emojiData(guild,keys[key]);}
function applyIcon(button,guild,key){const e=iconFor(guild,key);if(e)button.setEmoji(e);return button;}
module.exports={ensureRoleBindingIcons,iconFor,applyIcon};
