require('dotenv').config();

// LSRP_MIGRATION_V3_BEGIN
// One-time migration coordinator. Normal bot systems are loaded only after migration.
const migrationFS = require('node:fs');
const migrationPath = require('node:path');
const migrationOldGuild = '1576074104279273542';
const migrationNewGuild = '1579092298921152603';
const migrationStateFile = migrationPath.join(__dirname, '.lsrp-transfer-state.json');
const migrationBackup = migrationPath.join(__dirname, '.lsrp-transfer-backup');
const migrationBaseMap = {"1576074104279273542":"1579092298921152603","1576074437743087679":"1579314529861505238","1576081403978711071":"1579092298921152604","1576081405308440606":"1579092298921152605","1576081406637903882":"1579092298921152606","1576081409628708915":"1579092298921152607","1576081410945450185":"1579092298921152608","1576081412975632446":"1579092298921152610","1576081414489636995":"1579092298921152611","1576081415529828442":"1579092298921152612","1576081416637124758":"1579092298946576484","1576081417450819677":"1579092298946576485","1576081419422269531":"1579092298946576486","1576081420600873030":"1579092298946576487","1576081421666226248":"1579092298946576488","1576081423134101584":"1579092298946576489","1576081424094601425":"1579092298946576490","1576081425424326728":"1579092298946576491","1576081427118686423":"1579092298946576492","1576081428959989790":"1579092298946576493","1576081429706580120":"1579092298967285792","1576081431359131689":"1579092298967285793","1576081432093270050":"1579092298967285794","1576081445846524034":"1579092298967285795","1576081446865604688":"1579092298967285796","1576081447813652552":"1579092298967285797","1576081448908361820":"1579092298967285798","1576081449667399825":"1579092299013554316","1576081451277877258":"1579092298967285801","1576081452397764679":"1579092299109900464","1576081458295210024":"1579092298921152609","1576081459297390722":"1579092298967285799","1576081460404682785":"1579092299013554319","1576081461948457170":"1579092299013554317","1576081463882031335":"1579092298967285800","1576081469749858537":"1579092299013554318","1576081470718738475":"1579092299013554322","1576081472035491954":"1579092299013554321","1576081474732429473":"1579092299013554323","1576081475911032892":"1579092299068215366","1576081477278371870":"1579092299109900459","1576081478578741388":"1579092299109900460","1576081480201797632":"1579092299109900461","1576081480986394806":"1579092299109900462","1576081482584166581":"1579092299109900463","1576081483653845022":"1579092299013554324","1576081484551295150":"1579092299013554325","1576081486371750200":"1579092299068215357","1576081487449686169":"1579092299068215358","1576081489731264572":"1579092299068215359","1576081491010527292":"1579092299068215361","1576081492050706532":"1579092299068215362","1576081492705022086":"1579092299068215363","1576081494835724298":"1579092299068215364","1576081496597598378":"1579092299068215365","1576081505846038678":"1579092299109900465","1576081507078897694":"1579092299109900466","1576081509348278317":"1579092299109900467","1576081510354653448":"1579092299109900468","1576081512376574022":"1579092299118420131","1576081513840119870":"1579092299118420132","1576081520374972488":"1579092299118420133","1576081521595645952":"1579092299118420134","1576081525198553230":"1579092299118420135","1576081526305595412":"1579092299118420136","1576081527077339308":"1579092299118420137","1576081529879273554":"1579092299118420138","1576081557746352280":"1579092299118420139","1576081558383886480":"1579092299118420140","1576081559998431375":"1579092299130863806","1576081563857191073":"1579092299130863807","1576081564960301206":"1579092299130863808","1576081566436950088":"1579092299013554320","1576081567326019605":"1579092299130863809","1576145387713073255":"1579319144183107688","1578224521457176668":"1579092299068215360","1576083637055655977":"1579092301119094785","1576083639370915981":"1579092301119094789","1576083641480519740":"1579092301550985221","1576083643745697994":"1579092302021001255","1576083646463615108":"1579092303174176933","1576083648791183531":"1579092302759071760","1576083652931096576":"1579092304453705800","1576083661726421163":"1579092305200021515","1576083664293597214":"1579092302410809401","1576083666311057612":"1579092306168909981","1576083668634443960":"1579092306168909978","1576083671038042354":"1579092306168909979","1576083673286049882":"1579092306168909980","1576083674942808236":"1579092305753936050","1576083677383757875":"1579092301119094784","1576083683604041948":"1579092301119094786","1576083688997789877":"1579092301119094787","1576083693506793533":"1579092301119094788","1576083697403306145":"1579092301550985220","1576083705905156106":"1579092301550985216","1576083707909906434":"1579092301550985223","1576083710716022875":"1579092301550985217","1576083712880418886":"1579092301550985224","1576083715145343037":"1579092301550985218","1576083719452893255":"1579092302021001246","1576083724410298479":"1579092301550985219","1576083727698624583":"1579092302021001247","1576083729850568717":"1579092301119094790","1576083732354572329":"1579092302021001248","1576083739027701771":"1579092302410809400","1576083740998897776":"1579092302021001250","1576083743381258261":"1579092302410809396","1576083746388709456":"1579092302021001251","1576083756719153232":"1579092302410809398","1576083758933606450":"1579092302021001253","1576083761567633578":"1579092302410809399","1576083763773972530":"1579092302021001254","1576083765950816256":"1579092304453705799","1576083770711474289":"1579092303174176932","1576083783868747948":"1579092304453705804","1576083789321347136":"1579092303174176934","1576083794191196262":"1579092305753936046","1576083796535549985":"1579092305753936047","1576083798729424986":"1579092303174176935","1576083801149407242":"1579092305753936048","1576083802822807706":"1579092303174176936","1576083805515550720":"1579092305753936049","1576083807667364000":"1579092303174176937","1576083810011971634":"1579092302759071757","1576083812973281462":"1579092303543533663","1576083815351459930":"1579092302759071758","1576083817301676228":"1579092304453705798","1576083819994554418":"1579092302759071761","1576083822280187996":"1579092302759071759","1576083824670937129":"1579092302759071762","1576083834418634832":"1579092302759071763","1576083836612124813":"1579092303174176928","1576083838789226527":"1579092303174176929","1576083840928055376":"1579092303174176930","1576083843385921676":"1579092303174176931","1576083856426279163":"1579092304453705801","1576083859391512706":"1579092304453705802","1576083861740458015":"1579092304453705803","1576083872070766745":"1579092305200021516","1576083874918965279":"1579092305200021517","1576083877787602974":"1579092305200021518","1576083879935348761":"1579092305200021519","1576083882606993569":"1579092305200021520","1576083885144547358":"1579092305753936043","1576083891415158835":"1579092305753936044","1576083895881826365":"1579092302410809403","1576083898507599923":"1579092302410809402","1576083900948549805":"1579092302759071754","1576083903167340594":"1579092302759071756","1576083905570668584":"1579092302410809404","1576083908129325137":"1579092302759071755","1576083910415097907":"1579092306168909982","1576083913128939562":"1579092306168909983","1576083915360444446":"1579092306168909984","1576083917600071943":"1579092306168909985","1576083920892596337":"1579092306168909986","1576083922842951910":"1579092306588598383","1576083929994371112":"1579092306588598384","1576083932443582504":"1579092306588598385","1576083937355235479":"1579092306588598386","1576083942363373779":"1579092305753936051","1576083944829616269":"1579092305753936052","1576083948210094120":"1579092306168909977","1576083950441603282":"1579092305753936045","1576850700401639454":"1579092302410809405","1577968287738761226":"1579092302410809397"};
const migrationBindingSeed = {"dashboard":{"channelId":"1576083885144547358","messageId":null},"bindings":[{"id":"binding-1795944756318","triggerRoleIds":["1576081564960301206","1576081563857191073","1576081559998431375"],"linkedRoleIds":["1576081558383886480","1576081557746352280"]},{"id":"binding-1795945597641","triggerRoleIds":["1576081529879273554","1576081526305595412","1576081525198553230"],"linkedRoleIds":["1576081521595645952","1576081520374972488"]},{"id":"binding-1795945728381","triggerRoleIds":["1576081510354653448","1576081513840119870","1576081512376574022"],"linkedRoleIds":["1576081507078897694","1576081505846038678"]},{"id":"binding-1795945942244","triggerRoleIds":["1576081496597598378","1576081492705022086","1576081494835724298","1576081492050706532"],"linkedRoleIds":["1576081491010527292","1576081489731264572"]},{"id":"binding-1795945991084","triggerRoleIds":["1576081484551295150","1576081487449686169","1576081486371750200"],"linkedRoleIds":["1576081483653845022"]},{"id":"binding-1795946018241","triggerRoleIds":["1576081480986394806","1576081480201797632","1576081482584166581","1576081478578741388"],"linkedRoleIds":["1576081477278371870","1576081475911032892"]},{"id":"binding-1795946076927","triggerRoleIds":["1576081446865604688","1576081447813652552"],"linkedRoleIds":["1576081445846524034"]},{"id":"binding-1795946091853","triggerRoleIds":["1576081470718738475","1576081558383886480","1576081521595645952","1576081507078897694","1576081491010527292","1576081483653845022","1576081477278371870"],"linkedRoleIds":["1576081472035491954","1576081469749858537"]},{"id":"binding-1795946239156","triggerRoleIds":["1576081414489636995","1576081415529828442","1576081416637124758","1576081417450819677","1576081419422269531","1576081420600873030"],"linkedRoleIds":["1576081412975632446"]},{"id":"binding-1795946302170","triggerRoleIds":["1576081521595645952","1576081558383886480"],"linkedRoleIds":["1576081405308440606","1576081406637903882","1576081410945450185"]},{"id":"binding-1795946378566","triggerRoleIds":["1576081558383886480"],"linkedRoleIds":["1576081409628708915"]},{"id":"binding-1795946472730","triggerRoleIds":["1576081472035491954"],"linkedRoleIds":["1576081459297390722"]},{"id":"binding-1795946516664","triggerRoleIds":["1576081521595645952","1576081558383886480"],"linkedRoleIds":["1576081458295210024"]},{"id":"binding-1795946546061","triggerRoleIds":["1576081431359131689","1576081429706580120","1576081424094601425","1576081425424326728","1576081427118686423","1576081423134101584","1576081428959989790"],"linkedRoleIds":["1576081421666226248"]},{"id":"binding-1795946724227","triggerRoleIds":["1576081521595645952","1576081558383886480"],"linkedRoleIds":["1576081460404682785"]},{"id":"binding-1795948459756","triggerRoleIds":["1576081463882031335","1576081461948457170","1576081460404682785","1576081459297390722","1576081458295210024","1576081452397764679","1576081449667399825","1576081448908361820","1576081445846524034","1576081451277877258"],"linkedRoleIds":["1576081432093270050"]},{"id":"binding-1796348591983","triggerRoleIds":["1578224521457176668"],"linkedRoleIds":["1576081472035491954","1576081491010527292","1576081489731264572"]}],"nicknameRules":[{"id":"nick-1795946879815","roleId":"1576081558383886480","prefix":"D","nameMode":"display_roblox","customName":"","excludedRoleIds":["1576081559998431375"]},{"id":"nick-1795946999359","roleId":"1576081521595645952","prefix":"MGT","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1795947094859","roleId":"1576081507078897694","prefix":"S","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1795947127170","roleId":"1576081477278371870","prefix":"MOD","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1795947176400","roleId":"1576081451277877258","prefix":"M","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1795947198060","roleId":"1576081461948457170","prefix":"Supporter","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1795947229643","roleId":"1576081463882031335","prefix":"UNVERIFIED","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1796348646996","roleId":"1576081472035491954","prefix":"","nameMode":"display_roblox","customName":"","excludedRoleIds":[]},{"id":"nick-1796348707455","roleId":"1578224521457176668","prefix":"STAFF","nameMode":"display_roblox","customName":"","excludedRoleIds":[]}],"lastRoleSyncAt":"2026-11-29T10:14:16.303Z","lastMemberSyncAt":"2026-12-04T01:48:42.888Z","lastNameSyncAt":"2026-12-04T01:48:42.888Z","lastSystemSyncAt":"2026-11-29T10:14:16.303Z","lastPublishAt":"2026-12-04T01:48:42.888Z"};
const migrationCriticalIds = ["1576074104279273542", "1576081405308440606", "1576081406637903882", "1576081409628708915", "1576081410945450185", "1576081412975632446", "1576081414489636995", "1576081415529828442", "1576081416637124758", "1576081417450819677", "1576081419422269531", "1576081420600873030", "1576081421666226248", "1576081423134101584", "1576081424094601425", "1576081425424326728", "1576081427118686423", "1576081428959989790", "1576081429706580120", "1576081431359131689", "1576081432093270050", "1576081445846524034", "1576081446865604688", "1576081447813652552", "1576081448908361820", "1576081449667399825", "1576081451277877258", "1576081452397764679", "1576081458295210024", "1576081459297390722", "1576081460404682785", "1576081461948457170", "1576081463882031335", "1576081469749858537", "1576081470718738475", "1576081472035491954", "1576081474732429473", "1576081475911032892", "1576081477278371870", "1576081478578741388", "1576081480201797632", "1576081480986394806", "1576081482584166581", "1576081483653845022", "1576081484551295150", "1576081486371750200", "1576081487449686169", "1576081489731264572", "1576081491010527292", "1576081492050706532", "1576081492705022086", "1576081494835724298", "1576081496597598378", "1576081505846038678", "1576081507078897694", "1576081510354653448", "1576081512376574022", "1576081513840119870", "1576081520374972488", "1576081521595645952", "1576081525198553230", "1576081526305595412", "1576081527077339308", "1576081529879273554", "1576081557746352280", "1576081558383886480", "1576081559998431375", "1576081563857191073", "1576081564960301206", "1576083668634443960", "1576083671038042354", "1576083673286049882", "1576083677383757875", "1576083683604041948", "1576083688997789877", "1576083693506793533", "1576083705905156106", "1576083710716022875", "1576083724410298479", "1576083729850568717", "1576083743381258261", "1576083761567633578", "1576083789321347136", "1576083802822807706", "1576083807667364000", "1576083817301676228", "1576083824670937129", "1576083840928055376", "1576083843385921676", "1576083885144547358", "1576083891415158835", "1576083895881826365", "1576083898507599923", "1576083900948549805", "1576083905570668584", "1576083908129325137", "1576083910415097907", "1576083948210094120", "1578224521457176668"];
const migrationDynamic = {
  '1576083700427391159': 'LSRP_TRANSFER_PUBLIC_ANNOUNCEMENTS',
  '1576083893705113610': 'LSRP_TRANSFER_TRAINEE_NOTICES',
  '1576174334693740734': 'LSRP_TRANSFER_MEDIA_NOTICES',
  '1577979033268789359': 'LSRP_TRANSFER_SESSION_THREAD'
};
const migrationConfigFiles = [
 'announcements/stickyMessages.runtime.json',
 'roleBindings/roleBindings.runtime.json',
 'mainDashboard/dashboardData.runtime.json',
 'staffDashboard/staffGuides.json',
 'tickets/ticketDashboard.runtime.json',
 'sessions/sessionRuntimeData.json',
 'sessions/sessionTimesData.json',
 'sessionChat/sessionChat.runtime.json',
 'training/trainingRequests.json',
 'applications/forms.runtime.json',
 'applications/applications.runtime.json',
 'media/mediaProjects.runtime.json',
 'infractions/infractions.json',
 'giveaways/giveaways.json',
 'events/events.runtime.json',
 'reactionRoles/reactionRoles.json',
 'welcomePromos/welcomePromos.runtime.json',
 'gameReports/gameReports.runtime.json',
 'suggestions/suggestions.runtime.json'
];
function migrationRead(file) {
  try { return JSON.parse(migrationFS.readFileSync(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw new Error('Invalid JSON in ' + migrationPath.relative(__dirname,file) + ': ' + e.message); }
}
function migrationWrite(file, data) {
  migrationFS.mkdirSync(migrationPath.dirname(file), {recursive:true});
  const tmp = file + '.migration-tmp';
  migrationFS.writeFileSync(tmp, JSON.stringify(data,null,2)+'\n', {mode:0o600});
  migrationFS.renameSync(tmp,file);
}
function migrationBackupFile(rel) {
  const from = migrationPath.join(__dirname,rel);
  const to = migrationPath.join(migrationBackup,rel);
  if (!migrationFS.existsSync(from) || migrationFS.existsSync(to)) return;
  migrationFS.mkdirSync(migrationPath.dirname(to),{recursive:true,mode:0o700});
  migrationFS.copyFileSync(from,to,migrationFS.constants.COPYFILE_EXCL);
  migrationFS.chmodSync(to,0o600);
}
function migrationMapText(text,map) {
  // Preserve links to historical messages when there is no matching new message ID.
  const pieces = text.split(/(https?:\/\/(?:www\.|canary\.|ptb\.)?discord(?:app)?\.com\/channels\/\d{17,20}\/\d{17,20}\/\d{17,20})/g);
  return pieces.map((part,i)=>{
    if (i%2) { const last=part.split('/').pop(); if (!map[last]) return part; }
    return part.replace(/(?<!\d)\d{17,20}(?!\d)/g,id=>map[id]||id);
  }).join('');
}
function migrationMapData(value,map) {
  if (typeof value === 'string') return migrationMapText(value,map);
  if (Array.isArray(value)) return value.map(v=>migrationMapData(v,map));
  if (value && typeof value === 'object') {
    const entries=[]; const seen=new Set();
    for (const [key,val] of Object.entries(value)) {
      const newKey=migrationMapText(key,map);
      if(seen.has(newKey)) throw Error('Duplicate mapped configuration key '+newKey+'; original data retained.');
      seen.add(newKey); entries.push([newKey,migrationMapData(val,map)]);
    }
    return Object.fromEntries(entries);
  }
  return value;
}
function migrationApplyEnv(state) {
  if (process.env.DISCORD_GUILD_ID !== migrationNewGuild) throw Error('DISCORD_GUILD_ID must be '+migrationNewGuild);
  const map=state.map;
  for (const key of Object.keys(process.env)) {
    if (!/^LSRP_.*_CHANNEL_ID$/.test(key)) continue;
    if (map[process.env[key]]) process.env[key]=map[process.env[key]];
  }
  for (const [oldId,key] of Object.entries(migrationDynamic)) {
    process.env[key]=map[oldId]||'0';
  }
}
function migrationPlanFiles(map,newGuild,report) {
  // Read and validate all existing data before writing any of it.
  const plans=[];
    for (const rel of migrationConfigFiles) {
    const file=migrationPath.join(__dirname,rel);
    let raw=migrationRead(file);
    if (rel==='roleBindings/roleBindings.runtime.json') {
      if(!raw) raw=JSON.parse(JSON.stringify(migrationBindingSeed));
      else {
        if(!raw.bindings?.length) raw.bindings=JSON.parse(JSON.stringify(migrationBindingSeed.bindings));
        if(!raw.nicknameRules?.length) raw.nicknameRules=JSON.parse(JSON.stringify(migrationBindingSeed.nicknameRules));
      }
    }
    if(raw===null) { report.missingFiles.push(rel); continue; }
    let data=migrationMapData(raw,map);
    const resetDashboard=()=>{if(data.dashboard && typeof data.dashboard==='object') data.dashboard.messageId=null;};
    if (rel==='roleBindings/roleBindings.runtime.json') {
      resetDashboard();
      for (const r of data.bindings||[]) {
        for (const id of [...(r.triggerRoleIds||[]),...(r.linkedRoleIds||[])]) if(!newGuild.roles.cache.has(id)) throw Error('Missing role for binding '+r.id+': '+id);
      }
      for(const r of data.nicknameRules||[]) for(const id of [r.roleId,...(r.excludedRoleIds||[])]) if(!newGuild.roles.cache.has(id)) throw Error('Missing role for nickname rule '+r.id+': '+id);
      report.bindings=(data.bindings||[]).length; report.nicknameRules=(data.nicknameRules||[]).length;
    } else if (['mainDashboard/dashboardData.runtime.json','media/mediaProjects.runtime.json'].includes(rel)) {
      resetDashboard();
    } else if (['staffDashboard/staffGuides.json','tickets/ticketDashboard.runtime.json'].includes(rel)) {
      data.messageId=null;
    } else if (rel==='training/trainingRequests.json') {
      data.dashboardId=null; data.resultDashboardId=null;
      report.notes.push('Training history retained. Existing requests refer to old messages and may need reposting.');
    } else if (rel==='sessions/sessionRuntimeData.json') {
      data.dashboardMessageId=null; data.shutdownAnnouncementChannelId=null; data.shutdownAnnouncementMessageId=null;
      data.shutdownAnnouncementExpiresAt=null; data.shutdownLockdownEnabled=false; data.shutdownGraceUserIds=[];
    } else if (rel==='sessionChat/sessionChat.runtime.json') {
      data={};
    } else if (rel==='announcements/stickyMessages.runtime.json') {
      const mapped={};
      for(const [id,sticky] of Object.entries(data)) {
        if(!newGuild.channels.cache.has(id)) { report.notes.push('Sticky setting retained only in backup: unmatched channel '+id); continue; }
        mapped[id]={...sticky,messageId:null};
      }
      data=mapped; report.stickies=Object.keys(data).length;
    } else if (rel==='giveaways/giveaways.json') {
      let count=0;
      for(const item of Object.values(data.giveaways||{})) {
        if(item && (item.status==='open'||(item.status==='ended'&&(!item.resultMessageId||item.reminderMessageId)))) {item.migrationPreviousStatus=item.status;item.status='migration-archived';count++;}
      }
      if(count) report.notes.push('Archived '+count+' existing giveaways to prevent accidental draws and pings.');
    } else if (rel==='events/events.runtime.json') {
      let count=0;
      for(const item of Object.values(data.events||{})) if(item?.status==='scheduled') {item.migrationPreviousStatus=item.status;item.status='migration-archived';count++;}
      if(count) report.notes.push('Archived '+count+' scheduled events to prevent accidental announcements.');
    } else if (rel==='reactionRoles/reactionRoles.json') {
      // Old reaction-message IDs are preserved as historical records; recreating their
      // new messages blindly could grant privileged roles in the wrong channel.
      report.notes.push('Reaction-role definitions retained; old message IDs need new reaction-role messages.');
    } else if (rel==='applications/applications.runtime.json') {
      report.notes.push('Application review history retained; old approval messages are not reposted automatically.');
    }
    plans.push({rel,file,data});
  }
  return plans;
}
async function migrationPerform(interaction,oldGuild,newGuild) {
  const report={bindings:0,nicknameRules:0,stickies:0,emojiCopied:0,emojiReused:0,emojiFailed:[],missingFiles:[],unmatched:[],notes:[],savedFiles:[],dashboards:[]};
  const map={...migrationBaseMap};
  try {const commands=await oldGuild.commands.fetch();report.oldCommands=commands.map(c=>c.name);}catch(e){report.notes.push('Could not list old commands: '+e.message);}
  const [oldRoles,newRoles,oldChannels,newChannels,oldEmojis,newEmojis]=await Promise.all([
    oldGuild.roles.fetch(),newGuild.roles.fetch(),oldGuild.channels.fetch(),newGuild.channels.fetch(),oldGuild.emojis.fetch(),newGuild.emojis.fetch()
  ]);
  // Do not guess a new privileged role ID or change the server's existing permissions.
  for(const id of migrationCriticalIds) {
    const target=map[id];
    if (id===migrationOldGuild) continue;
    if(!target || (!newRoles.has(target)&&!newChannels.has(target))) throw Error('Previously matched required ID no longer exists in the new server: '+id+' -> '+target);
    const source=oldRoles.get(id)||oldChannels.get(id), dest=newRoles.get(target)||newChannels.get(target);
    if(source && dest && source.name!==dest.name) throw Error('Previously matched required ID changed name: '+source.name+' -> '+dest.name+'. Migration stopped before altering data.');
  }
  // Map the three notice channels even if Discord's template changed their text/announcement type.
  for (const oldId of Object.keys(migrationDynamic).filter(id=>id!=='1577979033268789359')) {
    const c=oldChannels.get(oldId)||await oldGuild.channels.fetch(oldId).catch(()=>null);
    if(!c) {report.unmatched.push('Unavailable old notice channel '+oldId);continue;}
    const candidates=[...newChannels.values()].filter(n=>n&&n.name===c.name&&[0,5].includes(n.type)&&(c.parentId?map[c.parentId]===n.parentId:!n.parentId));
    if(candidates.length===1) map[oldId]=candidates[0].id;
    else report.unmatched.push('Notice channel '+c.name+' ('+oldId+'): '+(candidates.length?'ambiguous':'not present in new server'));
  }
  // Match any existing forum tags by name; don't create or modify forums.
  for(const old of oldChannels.values()) {
    if(!old||!map[old.id]||!Array.isArray(old.availableTags)) continue;
    const next=newChannels.get(map[old.id]);
    for(const tag of old.availableTags) {
      const matches=(next?.availableTags||[]).filter(t=>t.name===tag.name);
      if(matches.length===1) map[tag.id]=matches[0].id;
    }
  }
  // Restore the public session-chat thread, without copying/deleting old messages.
  try {
    const oldThread=await oldGuild.channels.fetch('1577979033268789359');
    const parent=await newGuild.channels.fetch(map[oldThread.parentId]);
    if(!oldThread?.isThread() || !parent?.threads || oldThread.type!==11) throw Error('Old public session thread or its new parent is unavailable.');
    const active=await parent.threads.fetchActive();
    const archived=await parent.threads.fetchArchived({type:'public',limit:100}).catch(()=>null);
    const matches=new Map();
    for(const t of [...active.threads.values(),...(archived?[...archived.threads.values()]:[])]) if(t.name===oldThread.name&&t.parentId===parent.id) matches.set(t.id,t);
    if(matches.size===1) map[oldThread.id]=[...matches.values()][0].id;
    else if(matches.size>1 || !archived || archived.hasMore) throw Error('Cannot uniquely verify an existing session thread.');
    else if(parent.type===0||parent.type===5) {
      const t=await parent.threads.create({name:oldThread.name,type:oldThread.type,autoArchiveDuration:60,reason:'LSRP server migration'});
      map[oldThread.id]=t.id;report.notes.push('Created the missing public session-chat thread.');
    } else throw Error('New parent does not support ordinary public threads.');
  } catch(e) {report.unmatched.push('Session chat: '+e.message);}
  await interaction.editReply('Copying '+oldEmojis.size+' custom emojis and preparing saved settings…').catch(()=>{});
  const usedEmojiIds=new Set();
  for(const emoji of oldEmojis.values()) {
    try {
      const restrictionIds=[...emoji.roles.cache.keys()];
      const roles=restrictionIds.map(id=>map[id]);
      if(roles.some(id=>!id||!newRoles.has(id))) throw Error('Cannot preserve restricted emoji roles');
      const matches=[...newEmojis.values()].filter(e=>e.name===emoji.name&&e.animated===emoji.animated&&!usedEmojiIds.has(e.id));
      let result;
      if(matches.length===1) {
        const actual=[...matches[0].roles.cache.keys()].sort().join(',');
        if(actual!==[...roles].sort().join(',')) throw Error('Existing emoji has different role restrictions');
        result=matches[0];report.emojiReused++;
      } else if(matches.length>1) throw Error('Ambiguous existing emoji name');
      else {
        result=await newGuild.emojis.create({attachment:emoji.imageURL({extension:emoji.animated?'gif':'png'}),name:emoji.name,roles,reason:'LSRP migration'});
        newEmojis.set(result.id,result);report.emojiCopied++;
      }
      usedEmojiIds.add(result.id); map[emoji.id]=result.id;
      console.log('[TRANSFER] Emoji',emoji.name,emoji.id,'->',result.id);
    } catch(e) {report.emojiFailed.push(emoji.name+': '+e.message);}
  }
  // All source references in these two files are handled by remapping the existing
  // records; missing message links are retained as old-server links, not invented.
  const plans=migrationPlanFiles(map,newGuild,report);
  migrationFS.mkdirSync(migrationBackup,{recursive:true,mode:0o700});
  for(const p of plans) migrationBackupFile(p.rel);
  for(const p of plans) {migrationWrite(p.file,p.data);report.savedFiles.push(p.rel);}
  if(process.env.LSRP_FORMS_WEBHOOK_ID) {
    try {const hooks=await newGuild.fetchWebhooks();if(!hooks.has(process.env.LSRP_FORMS_WEBHOOK_ID)) report.notes.push('Google Forms still needs a webhook in the new server and its Apps Script destination updated.');}
    catch {report.notes.push('Google Forms webhook could not be verified; check its destination.');}
  }
  report.notes.push('External bot settings, old message history and existing user role assignments are not transferred.');
  report.notes.push('Normal operation is new-server-only; the bot will leave the old server after migration.');
  const state={version:3,completed:true,dashboardRefreshPending:true,map,report,completedAt:new Date().toISOString()};
  migrationWrite(migrationStateFile,state);
  return state;
}
function migrationSummary(state) {
  const r=state.report;
  return ['**LSRP migration**','Emojis: '+r.emojiCopied+' copied · '+r.emojiReused+' reused · '+r.emojiFailed.length+' failed',
    'Bindings: '+r.bindings+' · Nickname rules: '+r.nicknameRules,'Sticky configurations: '+r.stickies,
    'Saved settings files: '+r.savedFiles.length,'Unmatched items: '+r.unmatched.length,
    'Dashboards: '+(r.dashboards.length?r.dashboards.map(d=>d.name+' — '+d.action).join('; '):'refresh pending'),
    'Details and remaining items are in the attached report.'].join('\n').slice(0,1900);
}
function migrationReply(interaction,state) {
  if(!interaction) return Promise.resolve();
  return interaction.editReply({content:migrationSummary(state),files:[{attachment:Buffer.from(JSON.stringify(state.report,null,2)),name:'transfer-result.json'}],allowedMentions:{parse:[]}}).catch(e=>console.warn('[TRANSFER] Could not update interaction:',e.message));
}
async function migrationBoot() {
  if(process.env.DISCORD_GUILD_ID!==migrationNewGuild) throw Error('Set DISCORD_GUILD_ID to '+migrationNewGuild+' before starting.');
  const saved=migrationRead(migrationStateFile);
  if(saved?.completed) {migrationApplyEnv(saved);startNormalBot(saved,null);return;}
  const {Client,GatewayIntentBits,SlashCommandBuilder,PermissionFlagsBits}=require('discord.js');
  const migration=new Client({intents:[GatewayIntentBits.Guilds]});
  let busy=false;
  migration.once('clientReady',async()=>{
    try {
      const guild=await migration.guilds.fetch(migrationNewGuild);
      await guild.commands.create(new SlashCommandBuilder().setName('transfer').setDescription('Perform the one-time LSRP migration').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).toJSON());
      console.log('[TRANSFER] Ready. Run /transfer in the new server.');
    } catch(e) {console.error('[TRANSFER] Registration failed:',e);}
  });
  migration.on('interactionCreate',async i=>{
    if(!i.isChatInputCommand()||i.commandName!=='transfer'||i.guildId!==migrationNewGuild) return;
    if(!i.memberPermissions?.has(PermissionFlagsBits.Administrator)) {await i.reply({content:'Administrator required.',flags:64}).catch(()=>{});return;}
    if(busy) {await i.reply({content:'Migration already running.',flags:64}).catch(()=>{});return;}
    busy=true;
    try {
      await i.deferReply({flags:64});
      const old=await migration.guilds.fetch(migrationOldGuild);
      const next=await migration.guilds.fetch(migrationNewGuild);
      const state=await migrationPerform(i,old,next);
      await migrationReply(i,state);
      migrationApplyEnv(state);
      await migration.destroy();
      startNormalBot(state,i);
    } catch(e) {console.error('[TRANSFER] Failed:',e);await i.editReply('Migration stopped: '+e.message+'\nOriginal runtime files are retained in the backup if any writes occurred.').catch(()=>{});busy=false;}
  });
  await migration.login(process.env.DISCORD_TOKEN);
}
// Compare actual Discord command definitions, not generated application/command IDs.
function migrationCommandShape(c) {
  const x={type:c.type??1,name:c.name,description:c.description??'',options:(c.options||[]).map(migrationOptionShape),default_member_permissions:c.default_member_permissions??null,nsfw:!!c.nsfw};
  if(c.name_localizations) x.name_localizations=c.name_localizations;
  if(c.description_localizations) x.description_localizations=c.description_localizations;
  return x;
}
function migrationOptionShape(o) {
  const x={type:o.type,name:o.name,description:o.description??'',required:!!o.required,autocomplete:!!o.autocomplete,options:(o.options||[]).map(migrationOptionShape),choices:(o.choices||[]).map(c=>({name:c.name,value:c.value})),channel_types:o.channel_types||[]};
  for(const k of ['min_value','max_value','min_length','max_length','name_localizations','description_localizations']) if(o[k]!=null) x[k]=o[k];
  return x;
}
async function migrationSyncCommands(rest,route,body) {
  const shape=arr=>JSON.stringify(arr.map(migrationCommandShape).sort((a,b)=>a.name.localeCompare(b.name)));
  const live=await rest.get(route);
  if(shape(live)===shape(body)) {console.log('[COMMANDS] All commands current.');return live.length;}
  await rest.put(route,{body});
  console.log('[COMMANDS] Registered '+body.length+' current commands.');return body.length;
}

async function migrationRefreshDashboards(client,guild,state,interaction) {
  if(!state.dashboardRefreshPending) return;
  const jobs=[
    ['Support',()=>require('./tickets/ticketSetup').refreshForBulk(guild)],
    ['Session',()=>require('./sessions/sessionDashboard').refreshForBulk(client)],
    ['Role bindings',()=>require('./roleBindings/roleBindingSystem').refreshForBulk(guild)],
    ['Information',()=>require('./mainDashboard/dashboardSystem').refreshForBulk(guild)],
    ['Staff guides',()=>require('./staffDashboard/staffDashboard').refreshForBulk(guild)],
    ['Training',()=>require('./training/trainingSystem').refreshForBulk(guild)],
    ['Media',()=>require('./media/mediaSystem').refreshForBulk(guild)]
  ];
  state.report.dashboards=[];
  for(const [name,run] of jobs) {
    try {const result=await run();for(const r of Array.isArray(result)?result:[result]) state.report.dashboards.push({name,...r});}
    catch(e){state.report.dashboards.push({name,action:'failed',reason:e.message});}
  }
  state.dashboardRefreshPending=false;
  migrationWrite(migrationStateFile,state);
  console.log('[TRANSFER] Dashboard results:',JSON.stringify(state.report.dashboards));
  await migrationReply(interaction,state);
}

// LSRP_MIGRATION_V3_END

function startNormalBot(migrationState,migrationInteraction) {
const {

    Client,

    GatewayIntentBits,

    REST,

    Routes,

    MessageFlags,

    Partials,

    ModalBuilder,

    LabelBuilder,

    TextInputBuilder,

    TextInputStyle,

    StringSelectMenuBuilder,

    StringSelectMenuOptionBuilder,

    ContainerBuilder,

    SlashCommandBuilder,

    TextDisplayBuilder

} = require('discord.js');


const { createTicket } = require('./tickets/ticketCreate');

const config = require('./tickets/ticketConfig');
const { handleTicketHandoffInteraction } = require('./tickets/ticketHandoff');
const ticketState = require('./tickets/ticketState');
const ticketStatus = require('./tickets/ticketStatus');
const ticketPermissions = require('./tickets/ticketPermissions');
const ticketAddUser = require('./tickets/ticketAddUser');
const { sendTicketCloseNotifications } = require('./tickets/ticketCloseMessage');
const {
    checkCommandPermission
} = require('./permissions/commandPermissions');

const reactionRole =
    require('./reactionRoles/reactionRole');

const sessionTimesCommand =
    require('./sessions/sessionTimesCommand');

const sessionVoteCommand =
    require('./sessions/sessionVote');

const sessionCancelVoteCommand =
    require('./sessions/sessionCancelVote');

const sessionForceStartCommand =
    require('./sessions/sessionForceStart');

const sessionShutdownCommand =
    require('./sessions/sessionShutdown');

const {
    startSessionLockdownWatcher
} = require('./sessions/sessionLockdown');

const {
    startDashboardAutoRefresh,
    refreshSessionDashboard
} = require('./sessions/sessionDashboard');

const {
    handleSessionButton
} = require('./sessions/sessionButtons');

const roleBindingSystem =
    require('./roleBindings/roleBindingSystem');

const {
    logSlashCommand
} = require('./utils/commandLogger');

const {
    sendWelcomeMessage
} = require('./welcome/welcomeMessage');

const mainDashboard = require('./mainDashboard/dashboardSystem');
const mediaSystem = require('./media/mediaSystem');
const dashboardUpdater = require('./dashboards/updateAll');
const stickyMessages = require('./announcements/stickyMessages');
const eventSystem = require('./events/eventSystem');
const giveawaySystem = require('./giveaways/giveawaySystem');
const infractionSystem = require('./infractions/infractionSystem');
const promotionSystem = require('./promotions/promotionSystem');
const reviewSystem = require('./reviews/reviewSystem');
const staffDashboard = require('./staffDashboard/staffDashboard');
const resignationSystem = require('./resignations/resignationSystem');
const trainingSystem = require('./training/trainingSystem');
const formReviewSystem = require('./applications/formReviewSystem');
const sessionChat = require('./sessionChat/sessionChat');
const welcomePromos = require('./welcomePromos/welcomePromos');


const client = new Client({

    intents: [

        GatewayIntentBits.Guilds,

        GatewayIntentBits.GuildMembers,

        GatewayIntentBits.GuildMessageReactions,

        GatewayIntentBits.GuildMessages,

        GatewayIntentBits.MessageContent

    ],

      partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction,
        Partials.User
    ]

});


// Passive diagnostics: only records REST rate limits observed by discord.js.
let msrpLastRestLimitLog = 0;
client.rest.on('rateLimited', info => {
    const now = Date.now();
    if (now - msrpLastRestLimitLog < 60_000) return;
    msrpLastRestLimitLog = now;
    console.warn('[DISCORD RATE LIMIT]', { route: info?.route, method: info?.method,
        retryAfterMs: info?.retryAfter, global: info?.global, scope: info?.scope });
});

require('./messages/sendMessage')(client);
require('./announcements/announcementRelay')(client);
stickyMessages.register(client);
trainingSystem.registerAnnouncements(client);
sessionChat.register(client);
welcomePromos.register(client);

const activeClaimChannels = new Set();

const CLOSE_LOG_CHANNEL_ID = '1579092306168909977';
const optimisticClaimStates = new Map();
const optimisticDepartmentStates = new Map();
const optimisticChannelNames = new Map();
const optimisticChannelTopics = new Map();
const ticketChannelEditVersions = new Map();
const ticketChannelEditPending = new Map();
const ticketChannelEditWorkers = new Map();
const ticketChannelEditRetryCounts = new Map();
const ticketStateSyncTimers = new Map();
const ticketStateSyncDesired = new Map();



// ======================================================

// HELPERS

// ======================================================



function hasSupportStaffRole(member) {
    return Boolean(
        member?.roles?.cache?.has(
            config.supportStaffRoleId
        )
    );
}

function hasReportsAppealsRole(member) {
    return Boolean(
        member?.roles?.cache?.has(
            config.reportsAppealsRoleId
        )
    );
}

function isSeniorSupportMember(member) {
    return Boolean(
        member?.roles?.cache?.has(
            config.seniorSupportStaffRoleId
        )
    );
}

function isSupportMember(member) {
    return (
        hasSupportStaffRole(member) ||
        isSeniorSupportMember(member) ||
        hasReportsAppealsRole(member)
    );
}



function isTicketOwnerStaffTestingAllowed(

    member,

    ownerId,

    userId

) {

    // Production mode: ticket creators can never use staff ticket actions
    // on their own ticket, even if they hold a staff role.
    return false;

}


function isRulesQuestion(question) {

    const text = [
        question?.id,
        question?.label,
        question?.placeholder
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    return text.includes('rule');
}


function getRulesDeclineMessage() {

    return (
        '# You Must Agree o The Rules Before Creating a Ticket\n\n' +
        'Welcome to our **Support Channel!** Here, you can receive assistance, report or appeal a decision, request an interview for a rank, and ask any questions you may have.\n\n' +
        'Our friendly and dedicated staff are here to help you, but we ask that you treat them with the same respect and courtesy they show you. To ensure our support system remains a **safe, fair, and welcoming environment** for everyone, please follow the rules below:\n\n' +
        '## 1. Remain respectful to staff\n' +
        'Please communicate with all staff members in a polite and respectful manner.\n\n' +
        '## 2. Do not ping staff\n' +
        'Please do not directly ping, mention, or mass-mention staff members regarding your ticket.\n\n' +
        '## 3. Cooperate with staff requests\n' +
        'Please cooperate with reasonable requests made by our staff while your ticket is being handled.\n\n' +
        '## 4. Remember that staff are people too\n' +
        'Our staff volunteer their time to assist the community. Please be patient and respectful while they work to resolve your request.\n\n' +
        '## ⚠️ Failure to Follow the Rules\n' +
        'Failure to comply with any of the above rules may result in your **ticket being voided and the situation being referred for further investigation.**\n\n' +
        'By selecting **Yes** when creating a ticket, you confirm that you have read, understood, and agree to follow the rules of our Support System.\n\n' +
        '---\n\n' +
        '## LSRP Foundership Team'
    );

}


function getTicketOwnerId(channel) {

    const match =

        channel.topic?.match(

            /(?:^|\|)ticket-owner:(\d+)/

        );



    return match ? match[1] : null;

}



function getTicketType(channel) {

    const match =

        channel.topic?.match(

            /(?:^|\|)ticket-type:([^|]+)/

        );



    return match ? match[1] : null;

}



function getClaimedUserIdFromTopic(topic) {
    const match = String(topic || '').match(/(?:^|\|)claimed-by:(\d+)/);
    return match ? match[1] : null;
}

function getClaimedUserId(channel) {
    return ticketState.getClaimedUserId(channel);
}

function getTicketTypeName(channel) {

    const type =

        getTicketType(channel);



    if (

        type &&

        config.ticketTypes[type]

    ) {

        return (

            config.ticketTypes[type].name ||

            config.ticketTypes[type].label ||

            'support'

        );

    }



    return 'support';

}




function getTicketDepartmentFromKey(key) {
    if (key === 'support') {
        return {
            key: 'support',
            name: 'Support Tickets',
            categoryId: config.supportTicketCategoryId,
            roleId: config.supportStaffRoleId
        };
    }

    if (key === 'senior') {
        return {
            key: 'senior',
            name: 'Senior Support Tickets',
            categoryId: config.seniorTicketCategoryId,
            roleId: config.seniorSupportStaffRoleId
        };
    }

    if (key === 'reports_appeals') {
        return {
            key: 'reports_appeals',
            name: 'Reports & Appeals Tickets',
            categoryId: config.reportsAppealsTicketCategoryId,
            roleId: config.reportsAppealsRoleId
        };
    }

    return null;
}

function getTicketDepartmentFromParentId(parentId) {
    if (parentId === config.supportTicketCategoryId) {
        return getTicketDepartmentFromKey('support');
    }

    if (parentId === config.seniorTicketCategoryId) {
        return getTicketDepartmentFromKey('senior');
    }

    if (parentId === config.reportsAppealsTicketCategoryId) {
        return getTicketDepartmentFromKey('reports_appeals');
    }

    return null;
}

function getTicketDepartment(channel) {
    if (!channel) return null;

    // Permissions must always follow the channel's real Discord category.
    // Never use an optimistic department here, otherwise a failed/pending
    // handoff can temporarily give the wrong department access.
    return getTicketDepartmentFromParentId(channel.parentId);
}

function stripClaimedPrefix(channelName) {

    return String(channelName || '')
        .replace(
            /^(?:claimed-)+/i,
            ''
        );
}

function getEffectiveChannelName(channel) {
    return ticketState.getEffectiveName(channel);
}

function getEffectiveChannelTopic(channel) {
    return ticketState.getEffectiveTopic(channel);
}

function canRegularStaffUseTicketDepartment(member, channel) {
    const department = getTicketDepartment(channel);

    if (!department) return false;

    if (department.key === 'support') {
        return hasSupportStaffRole(member);
    }

    if (department.key === 'reports_appeals') {
        return hasReportsAppealsRole(member);
    }

    // Senior Support department is SSS-only.
    return false;
}

function getTicketActionPermission(member, channel, action, userId) {
    const isSenior = isSeniorSupportMember(member);
    const claimedBy = getClaimedUserId(channel);
    const department = getTicketDepartment(channel);

    // A member added through "Add User" is always a customer in this ticket,
    // even if they also hold a staff role elsewhere in the server.
    if (ticketState.isAdditionalCustomer(channel, userId)) {
        return {
            allowed: false,
            claimedBy,
            message: '❌ You were added to this ticket as a customer and cannot use staff ticket actions.'
        };
    }

    if (action === 'claim') {
        // SSS can claim/take over tickets in any department.
        if (!isSenior) {
            if (!department || !canRegularStaffUseTicketDepartment(member, channel)) {
                return {
                    allowed: false,
                    claimedBy,
                    message: '❌ You do not have permission to claim tickets in this department.'
                };
            }

            if (claimedBy === userId) {
                return {
                    allowed: false,
                    claimedBy,
                    message: '❌ You have already claimed this ticket.'
                };
            }

            if (claimedBy) {
                return {
                    allowed: false,
                    claimedBy,
                    message: `❌ This ticket has already been claimed by <@${claimedBy}>.`
                };
            }

            return { allowed: true, claimedBy, isSenior: false };
        }

        if (claimedBy === userId) {
            return {
                allowed: false,
                claimedBy,
                message: '❌ You have already claimed this ticket.'
            };
        }

        return { allowed: true, claimedBy, isSenior: true };
    }

    if (action === 'close' || action === 'handoff') {
        // SSS can control any claimed ticket, regardless of who claimed it.
        if (isSenior) {
            if (!claimedBy) {
                return {
                    allowed: false,
                    claimedBy,
                    message: '❌ This ticket must be claimed first.'
                };
            }

            return { allowed: true, claimedBy, isSenior: true };
        }

        // SS and R/A can only act inside their own department.
        if (!department || !canRegularStaffUseTicketDepartment(member, channel)) {
            return {
                allowed: false,
                claimedBy,
                message: `❌ You do not have permission to ${action === 'close' ? 'close' : 'hand off'} tickets in this department.`
            };
        }

        // For regular staff, unclaimed or claimed by somebody else is the same:
        // they must personally claim the ticket first.
        if (!claimedBy || claimedBy !== userId) {
            return {
                allowed: false,
                claimedBy,
                message: '❌ You must claim this ticket first.'
            };
        }

        return { allowed: true, claimedBy, isSenior: false };
    }

    if (action === 'unclaim') {
        if (!isSenior) {
            return {
                allowed: false,
                claimedBy,
                message: '❌ Only Senior Support Staff can unclaim a ticket.'
            };
        }

        if (!claimedBy) {
            return {
                allowed: false,
                claimedBy,
                message: '❌ No one has claimed this ticket.'
            };
        }

        return { allowed: true, claimedBy, isSenior: true };
    }

    return {
        allowed: false,
        claimedBy,
        message: '❌ You do not have permission to use this ticket action.'
    };
}


function formatTicketChannelName(value) {
    const cleaned = String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9 _-]/g, '')
        .replace(/[ _]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 90);

    return cleaned || null;
}


function buildHandoffChannelName(channel, ownerId, requestedName) {
    const prefix = formatTicketChannelName(requestedName);

    if (!prefix) {
        return null;
    }

    const baseName = stripClaimedPrefix(getEffectiveChannelName(channel));
    const ticketType = getTicketType(channel);

    let ownerUsername = null;

    if (ownerId) {
        ownerUsername =
            channel.guild?.members?.cache?.get(ownerId)?.user?.username ||
            client.users.cache.get(ownerId)?.username ||
            null;
    }

    const safeUsername = ownerUsername
        ? ownerUsername
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '')
        : null;

    const numberMatch = baseName.match(/-(\d{1,6})$/);

    if (safeUsername && numberMatch) {
        const suffix = `${safeUsername}-${numberMatch[1]}`;
        const maxPrefixLength =
            Math.max(1, 100 - suffix.length - 1);

        return `${prefix.slice(0, maxPrefixLength)}-${suffix}`;
    }

    if (
        ticketType &&
        baseName.toLowerCase().startsWith(
            `${String(ticketType).toLowerCase()}-`
        )
    ) {
        const suffix =
            baseName.slice(String(ticketType).length + 1);

        const maxPrefixLength =
            Math.max(1, 100 - suffix.length - 1);

        return `${prefix.slice(0, maxPrefixLength)}-${suffix}`;
    }

    return prefix.slice(0, 100);
}

function applyOptimisticTicketState(channel, updates = {}) {
    const version =
        (ticketChannelEditVersions.get(channel.id) || 0) + 1;

    ticketChannelEditVersions.set(channel.id, version);

    if (Object.prototype.hasOwnProperty.call(updates, 'claimedBy')) {
        optimisticClaimStates.set(channel.id, updates.claimedBy);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'departmentKey')) {
        optimisticDepartmentStates.set(
            channel.id,
            updates.departmentKey
        );
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
        optimisticChannelNames.set(
            channel.id,
            updates.name
        );
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'topic')) {
        optimisticChannelTopics.set(
            channel.id,
            updates.topic
        );
    }

    return version;
}


function cancelScheduledTicketStateSync(channelId) {
    const timer = ticketStateSyncTimers.get(channelId);

    if (timer) {
        clearTimeout(timer);
        ticketStateSyncTimers.delete(channelId);
    }

    ticketStateSyncDesired.delete(channelId);
}

function scheduleTicketStateSync(
    channel,
    {
        name,
        topic,
        reason = 'Ticket state updated'
    },
    delay = 1500
) {
    if (!channel) return;

    const channelId = channel.id;

    cancelScheduledTicketStateSync(channelId);

    const desired = {
        name: String(name || channel.name || '').slice(0, 100),
        topic: String(topic ?? channel.topic ?? ''),
        reason
    };

    ticketStateSyncDesired.set(channelId, desired);

    const timer = setTimeout(async () => {
        ticketStateSyncTimers.delete(channelId);

        if (ticketStateSyncDesired.get(channelId) !== desired) {
            return;
        }

        try {
            if (
                String(channel.name || '').toLowerCase() ===
                    desired.name.toLowerCase() &&
                String(channel.topic || '') === desired.topic
            ) {
                optimisticChannelNames.set(channelId, desired.name);
                optimisticChannelTopics.set(channelId, desired.topic);
                optimisticClaimStates.set(
                    channelId,
                    getClaimedUserIdFromTopic(desired.topic)
                );
                ticketStateSyncDesired.delete(channelId);
                return;
            }

            const updatedChannel = await channel.edit({
                name: desired.name,
                topic: desired.topic,
                reason: desired.reason
            });

            if (ticketStateSyncDesired.get(channelId) !== desired) {
                return;
            }

            optimisticChannelNames.set(
                channelId,
                updatedChannel.name || desired.name
            );
            optimisticChannelTopics.set(
                channelId,
                updatedChannel.topic ?? desired.topic
            );
            optimisticClaimStates.set(
                channelId,
                getClaimedUserIdFromTopic(
                    updatedChannel.topic ?? desired.topic
                )
            );

            ticketStateSyncDesired.delete(channelId);
        } catch (error) {
            console.error('[TICKET STATE SYNC ERROR]', error);
            ticketStateSyncDesired.delete(channelId);
        }
    }, delay);

    ticketStateSyncTimers.set(channelId, timer);
}

function prepareTicketForHandoff(channel) {
    if (!channel) return;

    cancelScheduledTicketStateSync(channel.id);

    const nextVersion =
        (ticketChannelEditVersions.get(channel.id) || 0) + 1;

    ticketChannelEditVersions.set(channel.id, nextVersion);
    ticketChannelEditPending.delete(channel.id);
    ticketChannelEditRetryCounts.delete(channel.id);
}

function clearPersistedOptimisticState(channel, updatedChannel, version) {
    if (ticketChannelEditVersions.get(channel.id) !== version) {
        return;
    }

    // Keep the latest confirmed state in memory instead of immediately
    // falling back to a possibly stale discord.js channel cache.
    optimisticClaimStates.set(
        channel.id,
        getClaimedUserIdFromTopic(updatedChannel.topic)
    );

    const persistedDepartment =
        getTicketDepartmentFromParentId(
            updatedChannel.parentId
        );

    if (persistedDepartment) {
        optimisticDepartmentStates.set(
            channel.id,
            persistedDepartment.key
        );
    } else {
        optimisticDepartmentStates.delete(channel.id);
    }

    optimisticChannelNames.set(
        channel.id,
        updatedChannel.name || channel.name || ''
    );

    optimisticChannelTopics.set(
        channel.id,
        updatedChannel.topic || ''
    );
}

function clearFailedOptimisticState(channel, version) {
    if (ticketChannelEditVersions.get(channel.id) !== version) {
        return;
    }

    optimisticClaimStates.delete(channel.id);
    optimisticDepartmentStates.delete(channel.id);
    optimisticChannelNames.delete(channel.id);
    optimisticChannelTopics.delete(channel.id);
}

function startTicketChannelEditWorker(channelId) {
    if (
        ticketChannelEditWorkers.has(channelId)
    ) {
        return;
    }

    const worker = (async () => {
        // Small debounce so actions fired almost together can collapse
        // into one Discord API request.
        await new Promise(resolve =>
            setTimeout(resolve, 25)
        );

        while (true) {
            const job =
                ticketChannelEditPending.get(
                    channelId
                );

            if (!job) {
                break;
            }

            ticketChannelEditPending.delete(
                channelId
            );

            let updatedChannel = null;

            let lastError = null;

            for (let attempt = 1; attempt <= 3; attempt += 1) {
                try {
                    updatedChannel =
                        await job.channel.edit(
                            job.data
                        );

                    clearPersistedOptimisticState(
                        job.channel,
                        updatedChannel,
                        job.version
                    );

                    lastError = null;
                    break;
                } catch (error) {
                    lastError = error;

                    if (attempt < 3) {
                        await new Promise(resolve =>
                            setTimeout(resolve, 250 * attempt)
                        );
                    }
                }
            }

            if (!updatedChannel) {
                console.error(
                    `[${job.label} CHANNEL EDIT ERROR]`,
                    lastError
                );

                // Keep the accepted optimistic state. Discord channel-name
                // updates are heavily rate-limited, especially during rapid
                // Claim -> Unclaim -> Claim testing. Forgetting the optimistic
                // state here causes permissions and titles to fall back to
                // stale Discord cache data.
                if (
                    ticketChannelEditVersions.get(
                        channelId
                    ) === job.version
                ) {
                    const retryCount =
                        (ticketChannelEditRetryCounts.get(
                            channelId
                        ) || 0) + 1;

                    ticketChannelEditRetryCounts.set(
                        channelId,
                        retryCount
                    );

                    // Retry the latest desired state a few times in the
                    // background. Newer actions replace this state/version,
                    // so an old retry can never overwrite a newer action.
                    if (retryCount <= 6) {
                        setTimeout(() => {
                            if (
                                ticketChannelEditVersions.get(
                                    channelId
                                ) !== job.version
                            ) {
                                return;
                            }

                            const existing =
                                ticketChannelEditPending.get(
                                    channelId
                                );

                            if (!existing) {
                                ticketChannelEditPending.set(
                                    channelId,
                                    {
                                        channel:
                                            job.channel,
                                        data: {
                                            ...job.data
                                        },
                                        version:
                                            job.version,
                                        label:
                                            `${job.label} RETRY`,
                                        waiters: []
                                    }
                                );

                                startTicketChannelEditWorker(
                                    channelId
                                );
                            }
                        }, Math.min(
                            30000,
                            3000 * retryCount
                        ));
                    }
                }
            } else {
                ticketChannelEditRetryCounts.delete(
                    channelId
                );
            }

            for (
                const resolve of job.waiters
            ) {
                resolve(updatedChannel);
            }

            if (
                ticketChannelEditPending.has(
                    channelId
                )
            ) {
                await new Promise(resolve =>
                    setTimeout(resolve, 25)
                );
            }
        }
    })().finally(() => {
        ticketChannelEditWorkers.delete(
            channelId
        );

        // If another action arrived just as the worker finished,
        // immediately start a fresh worker for that latest state.
        if (
            ticketChannelEditPending.has(
                channelId
            )
        ) {
            startTicketChannelEditWorker(
                channelId
            );
        }
    });

    ticketChannelEditWorkers.set(
        channelId,
        worker
    );
}

function persistTicketChannelEdit(channel, data, version, label) {
    const channelId = channel.id;

    let resolveRequest;
    const requestPromise = new Promise(resolve => {
        resolveRequest = resolve;
    });

    const pending =
        ticketChannelEditPending.get(channelId);

    if (pending) {
        // Only keep the newest desired values. This prevents a rapid
        // Claim -> Unclaim -> Claim sequence from building a long queue
        // of obsolete Discord channel edits.
        pending.data = {
            ...pending.data,
            ...data
        };
        pending.version = version;
        pending.label = label;
        pending.waiters.push(resolveRequest);
    } else {
        ticketChannelEditPending.set(
            channelId,
            {
                channel,
                data: { ...data },
                version,
                label,
                waiters: [resolveRequest]
            }
        );
    }

    startTicketChannelEditWorker(
        channelId
    );

    return requestPromise;
}

async function sendTicketActionMessage(
    channel,
    message,
    allowedMentions = {},
    label = 'TICKET ACTION'
) {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
        try {
            const container =
                new ContainerBuilder()
                    .addTextDisplayComponents(
                        new TextDisplayBuilder()
                            .setContent(message)
                    );

            return await channel.send({
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                allowedMentions
            });
        } catch (componentError) {
            console.error(
                `[${label} MESSAGE ERROR - ATTEMPT ${attempt}]`,
                componentError
            );

            try {
                return await channel.send({
                    content: message,
                    allowedMentions
                });
            } catch (plainError) {
                console.error(
                    `[${label} FALLBACK ERROR - ATTEMPT ${attempt}]`,
                    plainError
                );

                if (attempt < 3) {
                    await new Promise(resolve =>
                        setTimeout(resolve, 300 * attempt)
                    );
                }
            }
        }
    }

    return null;
}


const claimTitleReconcileTimers = new Map();

function syncTicketStateAfterHandoff(channel, updates = {}) {
    if (!channel) return;

    const channelId = channel.id;

    prepareTicketForHandoff(channel);

    optimisticClaimStates.set(channelId, null);

    if (updates.departmentKey) {
        optimisticDepartmentStates.set(
            channelId,
            updates.departmentKey
        );
    }

    if (updates.name) {
        optimisticChannelNames.set(
            channelId,
            updates.name
        );
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'topic')) {
        optimisticChannelTopics.set(
            channelId,
            updates.topic || ''
        );
    }

    if (updates.name && Object.prototype.hasOwnProperty.call(updates, 'topic')) {
        scheduleTicketStateSync(
            channel,
            {
                name: updates.name,
                topic: updates.topic || '',
                reason: updates.reason || 'Ticket handed off'
            },
            350
        );
    }
}

function scheduleClaimTitleReconciliation(channel) {
    if (!channel) return;

    const channelId = channel.id;
    const existingTimers =
        claimTitleReconcileTimers.get(channelId) || [];

    for (const timer of existingTimers) {
        clearTimeout(timer);
    }

    const timers = [];

    // Discord can finish an older Unclaim rename after the new Claim has
    // already succeeded. Re-check the real channel name a few times and make
    // the latest claim win visually as well as logically.
    const delays = [150, 1800, 7000, 25000, 75000];

    for (const delay of delays) {
        const timer = setTimeout(async () => {
            try {
                const claimedBy = getClaimedUserId(channel);

                if (!claimedBy) {
                    return;
                }

                let latestChannel = channel;

                try {
                    latestChannel =
                        await channel.fetch();
                } catch {}

                const currentName =
                    latestChannel.name ||
                    channel.name ||
                    getEffectiveChannelName(channel);

                const desiredName =
                    `claimed-${stripClaimedPrefix(currentName)}`;

                if (
                    String(currentName).toLowerCase() ===
                    desiredName.toLowerCase()
                ) {
                    optimisticChannelNames.set(
                        channelId,
                        desiredName
                    );
                    return;
                }

                const renamed =
                    await latestChannel.setName(
                        desiredName,
                        'Synchronise claimed ticket title'
                    );

                optimisticChannelNames.set(
                    channelId,
                    renamed.name || desiredName
                );
            } catch (error) {
                console.error(
                    '[CLAIM TITLE RECONCILE ERROR]',
                    error
                );
            }
        }, delay);

        timers.push(timer);
    }

    claimTitleReconcileTimers.set(
        channelId,
        timers
    );
}

async function fetchAllTicketMessages(channel) {
    const messages = [];
    let before = null;

    while (true) {
        const batch = await channel.messages.fetch({
            limit: 100,
            ...(before ? { before } : {}),
            cache: false
        });

        if (batch.size === 0) {
            break;
        }

        messages.push(...batch.values());

        const oldest = batch.last();
        before = oldest?.id || null;

        if (batch.size < 100 || !before) {
            break;
        }
    }

    return messages.sort(
        (a, b) =>
            a.createdTimestamp -
            b.createdTimestamp
    );
}

async function createTicketTranscript(channel) {
    const messages =
        await fetchAllTicketMessages(channel);

    const generatedAt =
        new Date().toLocaleString('en-AU', {
            timeZone: 'Australia/Melbourne',
            dateStyle: 'medium',
            timeStyle: 'medium'
        });

    const lines = [
        `Ticket transcript: #${channel.name}`,
        `Generated: ${generatedAt}`,
        ''
    ];

    if (messages.length === 0) {
        lines.push(
            'No messages were found in this ticket.'
        );
    }

    for (const message of messages) {
        const authorName =
            message.member?.displayName ||
            message.author?.globalName ||
            message.author?.username ||
            'Unknown User';

        const username =
            message.author?.username ||
            'unknown';

        const timestamp =
            new Date(
                message.createdTimestamp
            ).toLocaleString('en-AU', {
                timeZone:
                    'Australia/Melbourne',
                dateStyle: 'short',
                timeStyle: 'medium'
            });

        lines.push(
            `[${timestamp}] ${authorName} (@${username})${message.author?.bot ? ' [BOT]' : ''}`
        );

        if (message.content) {
            lines.push(message.content);
        }

        for (
            const attachment of
            message.attachments.values()
        ) {
            lines.push(
                `[Attachment] ${attachment.name || 'Attachment'}: ${attachment.url}`
            );
        }

        for (const embed of message.embeds || []) {
            if (embed.title) {
                lines.push(
                    `[Embed] ${embed.title}`
                );
            }

            if (embed.description) {
                lines.push(
                    embed.description
                );
            }
        }

        if (
            !message.content &&
            message.attachments.size === 0 &&
            (!message.embeds ||
                message.embeds.length === 0)
        ) {
            lines.push(
                '(No text content)'
            );
        }

        lines.push('');
    }

    const safeChannelName =
        String(channel.name || 'ticket')
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '') ||
        'ticket';

    return {
        attachment: Buffer.from(
            lines.join('\n'),
            'utf8'
        ),
        name:
            `${safeChannelName}.txt`
    };
}


// ======================================================

// READY

// ======================================================



client.once(

    'clientReady',

    async () => {



        console.log(

            `Logged in as ${client.user.tag}`

        );



        console.log(

            'LSRP Bot is online.'

        );

        // This bot is dedicated to LSRP. Leave MSRP or any unintended guild.
        const targetGuildId = '1579092298921152603';
        if (process.env.DISCORD_GUILD_ID !== targetGuildId) {
            console.error('[LSRP] DISCORD_GUILD_ID is incorrect; expected ' + targetGuildId);
            return;
        }
        for (const guild of client.guilds.cache.values()) {
            if (guild.id !== targetGuildId) {
                console.warn(`[LSRP] Leaving unintended guild: ${guild.id}`);
                await guild.leave().catch(error => console.error('[LSRP] Could not leave guild:', error));
            }
        }





        // Initialise reusable white custom icons once per LSRP guild.
        try { await require('./utils/sharedIcons').ensureIcons(client.guilds.cache.get(targetGuildId)); }
        catch (error) { console.error('[LSRP ICONS] Initialisation failed:',error); }

        // SAFE START: background polling and command registration are opt-in.
        // Discord commands already registered in this guild work without re-PUTing
        // the complete command list on every deploy/reconnect.
        // Synchronise command definitions automatically; no environment toggle.
        try {
            const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
            const body = [
    dashboardUpdater.command.toJSON(),
    stickyMessages.command.toJSON(),
    sessionTimesCommand.data.toJSON(),
    sessionVoteCommand.data.toJSON(),
    sessionCancelVoteCommand.data.toJSON(),
    sessionForceStartCommand.data.toJSON(),
    sessionShutdownCommand.data.toJSON(),
    sessionShutdownCommand.forceData.toJSON(),
    reactionRole.command.toJSON(),
    ...mainDashboard.commands.filter(c => c.name !== 'send-dashboard').map(command => command.toJSON()),
    ...eventSystem.commands.map(command => command.toJSON()),
    giveawaySystem.command.toJSON(),
    ...infractionSystem.commands.map(command => command.toJSON()),
    promotionSystem.command.toJSON(),
    reviewSystem.command.toJSON(),
    ...staffDashboard.commands.filter(c => c.name !== 'send-staff-dashboard').map(command => command.toJSON()),
    resignationSystem.command.toJSON(),
trainingSystem.command.toJSON(),
trainingSystem.resultDashboardCommand.toJSON(),
trainingSystem.hostCommand.toJSON(),
formReviewSystem.formManageCommand.toJSON(),
    mediaSystem.command.toJSON(),
    roleBindingSystem.command.toJSON(),
            ];
            const count = await migrationSyncCommands(rest, Routes.applicationGuildCommands(client.user.id, targetGuildId), body);
            migrationState.report.commandsRegistered=count;
            if (migrationState.report.oldCommands) migrationState.report.oldCommandsNotRegistered=migrationState.report.oldCommands.filter(n=>n!=='transfer'&&!body.some(c=>c.name===n));
            delete migrationState.report.commandError;
        } catch(error) {
            migrationState.report.commandError=error?.message||String(error);
            console.error('[COMMANDS] Automatic registration failed:',error);
        }
        if(migrationState.dashboardRefreshPending) {
            await migrationRefreshDashboards(client,client.guilds.cache.get(targetGuildId),migrationState,migrationInteraction);
        } else {
            migrationWrite(migrationStateFile,migrationState);
        }

        formReviewSystem.diagnoseSetup();

        // Recover any Google Forms webhook submissions from before a bot restart.
        await formReviewSystem.recoverPending(client);

        // Back up the live messageCreate listener with a lightweight queue check.
        // Some host/gateway sessions can miss webhook MESSAGE_CREATE events; without
        // this fallback a submission would remain raw until the bot restarts.
        let formRecoveryBusy = false;
        const formRecoveryTimer = setInterval(async () => {
            if (formRecoveryBusy || !client.isReady()) return;
            formRecoveryBusy = true;
            try {
                await formReviewSystem.recoverPending(client);
            } catch (error) {
                console.error('[APPLICATIONS] Automatic recovery failed:', error?.message || error);
            } finally {
                formRecoveryBusy = false;
            }
        }, 30_000);
        formRecoveryTimer.unref?.();
        console.log('[APPLICATIONS] Live listener and 30-second recovery fallback active.');

        // The giveaway timer checks local timestamps only; it performs no API polling.
        giveawaySystem.start(client);

        if (process.env.LSRP_BACKGROUND_TASKS === '1') {
            console.log('[STARTUP] Background tasks enabled.');
            startDashboardAutoRefresh(client);
            startSessionLockdownWatcher();
            sessionShutdownCommand.resumeShutdownAnnouncementExpiry(client);
            eventSystem.startEventMonitor(client);
        } else {
            console.warn('[SAFE START] Other background polling DISABLED (lockdown, event monitor, scheduled shutdown).');
            // Only the session dashboard refresh runs: 1 ER:LC check per 60s
            // and a single Discord dashboard edit when values change.
            if (process.env.LSRP_SESSION_DASHBOARD_REFRESH !== '0') {
                startDashboardAutoRefresh(client);
                console.log('[SAFE START] Session dashboard refresh ENABLED (minimum 60 seconds).');
            }
        }

    }

);



client.on('guildCreate', guild => {
    if (guild.id !== '1579092298921152603') {
        void guild.leave().catch(error => console.error('[LSRP] Unable to leave unintended guild:', error));
    }
});

client.on(
    'guildMemberUpdate',
    async (oldMember, newMember) => {
        await roleBindingSystem.handleGuildMemberUpdate(
            oldMember,
            newMember
        );
    }
);

client.on(
    'guildMemberAdd',
    async member => {
        try {
            await roleBindingSystem.syncMember(member);
        } catch (error) {
            console.warn('[ROLE BINDINGS] New-member sync failed:', error?.message || error);
        }

        await sendWelcomeMessage(member);
    }
);

client.on(
    'roleDelete',
    async role => {
        await roleBindingSystem.handleGuildRoleDelete(
            role,
            client
        );
    }
);


// Live application bridge and reaction-role listeners must be registered once,
// not during interactionCreate; otherwise ordinary commands can prevent them
// from registering and startup recovery becomes the only application importer.
client.on('messageCreate', message => {
    if (message.webhookId && message.webhookId === process.env.LSRP_FORMS_WEBHOOK_ID) {
        console.log('[APPLICATIONS] Live webhook event received:', message.id);
    }
    void formReviewSystem.handleIncoming(message).catch(error => {
        console.error('[APPLICATIONS] Submission listener error:', error);
    });
});

client.on(
    'messageReactionAdd',
    async (reaction, user) => {
        await reactionRole.handleReactionAdd(
            reaction,
            user
        );
    }
);


client.on(
    'messageReactionRemove',
    async (reaction, user) => {
        await reactionRole.handleReactionRemove(
            reaction,
            user
        );
    }
);

// ======================================================

// INTERACTIONS

// ======================================================



client.on(

    'interactionCreate',

    async interaction => {



        try {

            if (interaction.isAutocomplete() && await staffDashboard.handleAutocomplete(interaction)) return;
            if (await formReviewSystem.handleAutocomplete(interaction)) return;
            if (await formReviewSystem.handleComponent(interaction)) return;
            if (await mediaSystem.handleComponent(interaction)) return;
            if (await staffDashboard.handleComponent(interaction)) return;
            if (await trainingSystem.handleComponent(interaction)) return;
            if (interaction.isAutocomplete() && await infractionSystem.handleAutocomplete(interaction)) return;

            if (
                interaction.isAutocomplete() &&
                await eventSystem.handleAutocomplete(interaction)
            ) {
                return;
            }

            if (
                interaction.isAutocomplete() &&
                await mainDashboard.handleAutocomplete(interaction)
            ) {
                return;
            }


            // ==================================================

            // SLASH COMMANDS

            // ==================================================



if (
    interaction.isChatInputCommand()
) {

        // Central command logging: every slash command is recorded, including
        // commands that are later denied by role permissions.
        void logSlashCommand(interaction);




    if (interaction.commandName === roleBindingSystem.command.name) { await roleBindingSystem.executeDashboard(interaction); return; }
    if (await dashboardUpdater.handleCommand(interaction)) return;
    if (await stickyMessages.handleCommand(interaction)) return;

    if (await infractionSystem.handleCommand(interaction)) return;

    if (await promotionSystem.handleCommand(interaction)) return;

    if (await reviewSystem.handleCommand(interaction)) return;

    if (await staffDashboard.handleCommand(interaction)) return;

    if (await resignationSystem.handleCommand(interaction)) return;

    if (await trainingSystem.handleCommand(interaction)) return;
    if (await formReviewSystem.handleCommand(interaction)) return;
    if (await mediaSystem.handleCommand(interaction)) return;

    if (await giveawaySystem.commandHandler(interaction)) return;

    if (await eventSystem.executeCommand(interaction, client)) {
        return;
    }

    if (await mainDashboard.executeCommand(interaction)) {
        return;
    }

    if (
    interaction.commandName ===
    'reaction-role-message'
) {
    await reactionRole.execute(
        interaction
    );

    return;
}

    if (
        interaction.commandName ===
        'set-session-times'
    ) {
        await sessionTimesCommand.execute(
            interaction
        );

        return;
    }

    if (
        interaction.commandName ===
        'session-vote'
    ) {
        await sessionVoteCommand.execute(
            interaction
        );

        return;
    }

    if (interaction.commandName === 'cancel-session-vote') {
        await sessionCancelVoteCommand.execute(interaction);
        return;
    }

    if (
        interaction.commandName ===
        'force-session'
    ) {
        await sessionForceStartCommand.execute(
            interaction
        );

        return;
    }

    if (
        interaction.commandName ===
        'session-shutdown'
    ) {
        await sessionShutdownCommand.execute(
            interaction
        );

        return;
    }

    if (
        interaction.commandName ===
        'force-shutdown'
    ) {
        await sessionShutdownCommand.executeForce(
            interaction
        );

        return;
    }

    return;
}



            // ==================================================
            // EVENT SYSTEM
            // ==================================================

            if (
                await giveawaySystem.entryHandler(interaction)
            ) return;

            if (
                await eventSystem.handleInteraction(
                    interaction,
                    client
                )
            ) {
                return;
            }


            // ==================================================
            // MAIN DASHBOARD
            // ==================================================

            if (
                await mainDashboard.handleInteraction(
                    interaction
                )
            ) {
                return;
            }


            // ==================================================
            // ROLE BINDING / NAMING DASHBOARD
            // ==================================================

            if (
                await roleBindingSystem.handleInteraction(
                    interaction
                )
            ) {
                return;
            }


            // ==================================================
            // ADD CUSTOMER TO TICKET
            // ==================================================

            if (
                await ticketAddUser.handleInteraction(
                    interaction
                )
            ) {
                return;
            }


            // ==================================================
            // HAND OFF MODULE
            // ==================================================

            if (
                await handleTicketHandoffInteraction(
                    interaction
                )
            ) {
                return;
            }


            // ==================================================

            // TICKET TYPE SELECT

            // ==================================================



            if (

                interaction.isStringSelectMenu() &&

                interaction.customId ===

                'ticket_type_select'

            ) {



                const ticketType =

                    interaction.values[0];



                const typeConfig =

                    config.ticketTypes[

                        ticketType

                    ];



                if (!typeConfig) {



                    await interaction.reply({

                        content:

                            '❌ This ticket type does not exist.',

                        flags:

                            MessageFlags.Ephemeral

                    });



                    return;

                }



                const modal =

                    new ModalBuilder()

                        .setCustomId(

                            `ticket_form:${ticketType}`

                        )

                        .setTitle(

                            typeConfig.name ||

                            typeConfig.label ||

                            'Ticket'

                        );



                for (

                    const question of

                    (

                        typeConfig.questions ||

                        []

                    ).slice(0, 5)

                ) {



                    if (

                        question.type ===

                        'dropdown'

                    ) {



                        const configuredOptions =
                            Array.isArray(question.options)
                                ? [...question.options]
                                : [];

                        if (
                            isRulesQuestion(question) &&
                            !configuredOptions.some(
                                option =>
                                    String(option.value || '')
                                        .toLowerCase() ===
                                    'no'
                            )
                        ) {
                            configuredOptions.push({
                                label: 'No',
                                value: 'no'
                            });
                        }

                        const options =

                            configuredOptions.map(

                                option => {



                                    const builder =

                                        new StringSelectMenuOptionBuilder()

                                            .setLabel(

                                                option.label

                                            )

                                            .setValue(

                                                option.value

                                            );



                                    if (

                                        option.description

                                    ) {

                                        builder.setDescription(

                                            option.description

                                        );

                                    }



                                    return builder;

                                }

                            );



                        const select =

                            new StringSelectMenuBuilder()

                                .setCustomId(

                                    question.id

                                )

                                .setPlaceholder(

                                    question.placeholder ||

                                    'Select an option...'

                                )

                                .setMinValues(1)

                                .setMaxValues(1)

                                .setRequired(

                                    question.required ??

                                    true

                                )

                                .addOptions(

                                    options

                                );



                        modal.addLabelComponents(

                            new LabelBuilder()

                                .setLabel(

                                    question.label

                                )

                                .setStringSelectMenuComponent(

                                    select

                                )

                        );



                        continue;

                    }



                    const input =

                        new TextInputBuilder()

                            .setCustomId(

                                question.id

                            )

                            .setStyle(

                                question.style ===

                                'Short'

                                    ? TextInputStyle.Short

                                    : TextInputStyle.Paragraph

                            )

                            .setRequired(

                                question.required ??

                                true

                            );



                    if (

                        question.placeholder

                    ) {

                        input.setPlaceholder(

                            question.placeholder

                        );

                    }



                    if (

                        question.minLength !==

                        undefined

                    ) {

                        input.setMinLength(

                            question.minLength

                        );

                    }



                    if (

                        question.maxLength !==

                        undefined

                    ) {

                        input.setMaxLength(

                            question.maxLength

                        );

                    }



                    modal.addLabelComponents(

                        new LabelBuilder()

                            .setLabel(

                                question.label

                            )

                            .setTextInputComponent(

                                input

                            )

                    );

                }



                await interaction.showModal(

                    modal

                );



                return;

            }



            // ==================================================

            // MODALS

            // ==================================================



            if (

                interaction.isModalSubmit()

            ) {



                // ==================================================

                // CLOSE MODAL

                // ==================================================

                if (
                    interaction.customId ===
                    'ticket_close_modal'
                ) {
                    const channel = interaction.channel;

                    if (!channel || !channel.isTextBased()) {
                        await interaction.reply({
                            content: '❌ This ticket channel could not be found.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const ownerId = getTicketOwnerId(channel);
                    if (
                        ownerId === interaction.user.id &&
                        !isTicketOwnerStaffTestingAllowed(
                            interaction.member,
                            ownerId,
                            interaction.user.id
                        )
                    ) {
                        await interaction.reply({
                            content: '❌ The user who created the ticket cannot use staff ticket buttons.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const closePermission =
                        getTicketActionPermission(
                            interaction.member,
                            channel,
                            'close',
                            interaction.user.id
                        );

                    if (!closePermission.allowed) {
                        await interaction.reply({
                            content: closePermission.message,
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const reason = interaction.fields
                        .getTextInputValue('close_reason')
                        .trim();

                    if (!reason) {
                        await interaction.reply({
                            content: '❌ A reason for closing the ticket is required.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    try {
                        await interaction.reply({
                            content: '✅ Closing ticket...',
                            flags: MessageFlags.Ephemeral
                        });

                        let transcriptFile = null;

                        try {
                            transcriptFile =
                                await createTicketTranscript(
                                    channel
                                );
                        } catch (transcriptError) {
                            console.error(
                                '[TRANSCRIPT GENERATION ERROR]',
                                transcriptError
                            );
                        }

                        void sendTicketCloseNotifications({
                            client,
                            closeLogChannelId:
                                CLOSE_LOG_CHANNEL_ID,
                            ownerId,
                            closedByUserId:
                                interaction.user.id,
                            channelName:
                                channel.name,
                            ticketTypeName:
                                getTicketTypeName(channel),
                            reason,
                            transcriptFile
                        });

                        const auditReason = (
                            `LSRP ticket closed by ${interaction.user.username} ` +
                            `(${interaction.user.id}): ${reason}`
                        ).slice(0, 512);

                        console.log(
                            `[TICKET CLOSE] ${channel.name} | ` +
                            `Closed by ${interaction.user.username} ` +
                            `(${interaction.user.id}) | ` +
                            `Reason: ${reason}`
                        );

                        await channel.delete(auditReason);

                    } catch (error) {
                        console.error(
                            '[CLOSE MODAL ERROR]',
                            error
                        );

                        try {
                            await interaction.editReply({
                                content: '❌ Something went wrong while closing this ticket.'
                            });
                        } catch {}
                    }

                    return;
                }

                // ==================================================

                // UNCLAIM MODAL

                // ==================================================

                if (
                    interaction.customId ===
                    'ticket_unclaim_modal'
                ) {
                    const channel = interaction.channel;

                    if (!channel || !channel.isTextBased()) {
                        await interaction.reply({
                            content:
                                '❌ This ticket channel could not be found.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const ownerId =
                        getTicketOwnerId(channel);

                    if (
                        ownerId === interaction.user.id &&
                        !isTicketOwnerStaffTestingAllowed(
                            interaction.member,
                            ownerId,
                            interaction.user.id
                        )
                    ) {
                        await interaction.reply({
                            content:
                                '❌ The user who created the ticket cannot use staff ticket buttons.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    if (
                        !isSeniorSupportMember(
                            interaction.member
                        )
                    ) {
                        await interaction.reply({
                            content:
                                '❌ Only Senior Support Staff can unclaim a ticket.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const claimedBy =
                        getClaimedUserId(channel);

                    if (!claimedBy) {
                        await interaction.reply({
                            content:
                                '❌ No one has claimed this ticket.',
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    let notes = '';

                    try {
                        notes =
                            interaction.fields
                                .getTextInputValue(
                                    'unclaim_notes'
                                )
                                ?.trim() || '';
                    } catch {}

                    // Single source of truth: every Unclaim removes every
                    // claimed- prefix and clears claimed-by from the topic.
                    ticketState.unclaimTicket(
                        channel,
                        {
                            reason:
                                `Ticket unclaimed by ${interaction.user.tag}`,
                            delay: 0
                        }
                    );

                    await ticketPermissions.applyTicketPermissions(
                        channel,
                        {
                            claimedBy: null,
                            reason:
                                `Ticket unclaimed by ${interaction.user.tag}`
                        }
                    );

                    void ticketStatus
                        .setClaimButtonState(channel, false)
                        .catch(error => {
                            console.error(
                                '[UNCLAIM BUTTON STATUS ERROR]',
                                error
                            );
                        });

                    await interaction.reply({
                        content:
                            '✅ Ticket unclaim accepted.',
                        flags: MessageFlags.Ephemeral
                    });

                    const ownerMention =
                        ownerId
                            ? `<@${ownerId}>`
                            : 'Customer';

                    let message =
                        `${ownerMention} | ` +
                        'This ticket has been unclaimed. ' +
                        'A support member will be with you shortly.';

                    if (notes) {
                        message +=
                            '\n\n**Notes**\n' +
                            notes
                                .split('\n')
                                .map(
                                    line =>
                                        `> ${line}`
                                )
                                .join('\n');
                    }

                    // Send the public unclaim notice immediately so it is not
                    // delayed by Discord's channel-edit rate limit.
                    await sendTicketActionMessage(
                        channel,
                        message,
                        {
                            users:
                                ownerId
                                    ? [ownerId]
                                    : []
                        },
                        'UNCLAIM'
                    );

                    return;
                }

                // ==================================================

                // ==================================================

                // NORMAL TICKET FORM

                // ==================================================



                if (

                    interaction.customId.startsWith(

                        'ticket_form:'

                    )

                ) {



                    const ticketType =

                        interaction.customId.split(':')[1];



                    const typeConfig =

                        config.ticketTypes[

                            ticketType

                        ];



                    if (!typeConfig) {



                        await interaction.reply({

                            content:

                                '❌ This ticket type does not exist.',

                            flags:

                                MessageFlags.Ephemeral

                        });



                        return;

                    }



                    const answers = {};



                    for (

                        const question of

                        typeConfig.questions || []

                    ) {



                        try {



                            if (

                                question.type ===

                                'dropdown'

                            ) {



                                answers[

                                    question.id

                                ] =

                                    interaction.fields

                                        .getStringSelectValues(

                                            question.id

                                        )[0];



                            } else {



                                answers[

                                    question.id

                                ] =

                                    interaction.fields

                                        .getTextInputValue(

                                            question.id

                                        );

                            }



                        } catch (error) {



                            console.error(

                                `Failed to collect question "${question.id}":`,

                                error

                            );

                        }

                    }



                    const rulesQuestion =
                        (typeConfig.questions || [])
                            .find(isRulesQuestion);

                    if (
                        rulesQuestion &&
                        String(
                            answers[rulesQuestion.id] || ''
                        ).toLowerCase() === 'no'
                    ) {
                        await interaction.reply({
                            content:
                                getRulesDeclineMessage(),
                            flags:
                                MessageFlags.Ephemeral
                        });

                        return;
                    }


                    try {



                        await createTicket(

                            interaction,

                            ticketType,

                            answers

                        );



                    } catch (error) {



                        console.error(

                            'Ticket form submission error:',

                            error

                        );



                        if (

                            !interaction.replied &&

                            !interaction.deferred

                        ) {



                            await interaction.reply({

                                content:

                                    '❌ Something went wrong while creating your ticket.',

                                flags:

                                    MessageFlags.Ephemeral

                            });

                        }

                    }



                    return;

                }

            }



            // ==================================================

            // BUTTONS

            // ==================================================



if (
    interaction.isButton()
) {

    
if (
    interaction.customId.startsWith(
        'reaction_role_dismiss:'
    )
) {
    const ownerId =
        interaction.customId.split(':')[1];

    if (
        interaction.user.id !== ownerId
    ) {
        await interaction.reply({
            content:
                '❌ You cannot dismiss someone else’s message.',
            flags:
                MessageFlags.Ephemeral
        });

        return;
    }

    await interaction.message.delete()
        .catch(() => {});

    return;
}
    const handledSessionButton =
        await handleSessionButton(
            interaction
        );

    if (handledSessionButton) {
        return;
    }






                // ==================================================

                // RULES

                // ==================================================



                if (

                    interaction.customId ===

                    'ticket_rules'

                ) {



                    await interaction.reply({

                        content:

                            config.ticketRulesButton.message,

                        flags:

                            MessageFlags.Ephemeral

                    });



                    return;

                }



                // ==================================================

                // INFORMATION

                // ==================================================



                if (interaction.customId === 'ticket_applications') {
                    await mainDashboard.showApplications(interaction);
                    return;
                }

                // Handle information clicks from older already-posted dashboards.
                if (interaction.customId === 'ticket_information') {
                    await interaction.reply({
                        content: `<#${process.env.LSRP_TICKET_INFORMATION_CHANNEL_ID || '1579092301119094787'}>`,
                        flags: MessageFlags.Ephemeral
                    });
                    return;
                }


                // ==================================================

                // TICKET CREATION

                // ==================================================



                if (

                    interaction.customId.startsWith(

                        'ticket\_'

                    ) &&

                    ![

                        'ticket_claim',

                        'ticket_close',

                        'ticket_handoff',

                        'ticket_unclaim'

                    ].includes(

                        interaction.customId

                    )

                ) {



                    const ticketType =

                        interaction.customId.replace(

                            'ticket\_',

                            ''

                        );



                    await createTicket(

                        interaction,

                        ticketType

                    );



                    return;

                }



// ==================================================
// CLAIM
// ==================================================

if (
    interaction.customId ===
    'ticket_claim'
) {
    const channel = interaction.channel;
    const userId = interaction.user.id;

    await interaction.deferReply({
        flags: MessageFlags.Ephemeral
    });

    await interaction.editReply({
        content: '⏳ Claiming ticket...'
    });

    if (
        !channel ||
        !channel.isTextBased()
    ) {
        await interaction.editReply({
            content:
                '❌ This ticket channel could not be found.'
        });

        return;
    }

    const ownerId =
        getTicketOwnerId(channel);

    if (
        ownerId === userId &&
        !isTicketOwnerStaffTestingAllowed(
            interaction.member,
            ownerId,
            userId
        )
    ) {
        await interaction.editReply({
            content:
                '❌ The user who created the ticket cannot use staff ticket buttons.'
        });

        return;
    }

    const claimPermission =
        getTicketActionPermission(
            interaction.member,
            channel,
            'claim',
            userId
        );

    if (!claimPermission.allowed) {
        await interaction.editReply({
            content:
                claimPermission.message
        });

        return;
    }

    if (
        activeClaimChannels.has(
            channel.id
        )
    ) {
        await interaction.editReply({
            content:
                '❌ Another claim action is already being processed for this ticket. Please try again.'
        });

        return;
    }

    activeClaimChannels.add(
        channel.id
    );

    try {
        const latestPermission =
            getTicketActionPermission(
                interaction.member,
                channel,
                'claim',
                userId
            );

        if (!latestPermission.allowed) {
            await interaction.editReply({
                content:
                    latestPermission.message
            });

            return;
        }

        const previousClaim =
            latestPermission.claimedBy;

        const isTakeover =
            Boolean(
                previousClaim &&
                previousClaim !== userId
            );

        const ownerMention =
            ownerId
                ? `<@${ownerId}>`
                : 'Customer';

        const ticketTypeName =
            getTicketTypeName(channel);

        /*
         * SINGLE SOURCE OF TRUTH:
         *
         * This immediately records the ticket as claimed in
         * ticketState and schedules exactly one Discord name/topic
         * update. Every Claim therefore targets:
         *
         * claimed-<current-ticket-name>
         *
         * and adds claimed-by:<userId> to the topic.
         */
        ticketState.claimTicket(
            channel,
            userId,
            {
                reason:
                    `Ticket claimed by ${interaction.user.tag}`,
                delay: 0
            }
        );

        await ticketPermissions.applyTicketPermissions(
            channel,
            {
                claimedBy: userId,
                reason:
                    `Ticket claimed by ${interaction.user.tag}`
            }
        );

        void ticketStatus
            .setClaimButtonState(channel, true)
            .catch(error => {
                console.error(
                    '[CLAIM BUTTON STATUS ERROR]',
                    error
                );
            });

        await interaction.editReply({
            content:
                isTakeover
                    ? '✅ Ticket taken over successfully.'
                    : '✅ Ticket claimed.'
        });

        const claimText =
            isTakeover
                ? `${ownerMention} | This ticket is now being handled by ${interaction.user}.`
                : `${ownerMention} | ${interaction.user} has claimed this ${ticketTypeName} ticket.`;

        const mentionUsers =
            [ownerId, userId]
                .filter(Boolean);

        try {
            await sendTicketActionMessage(
                channel,
                claimText,
                {
                    users: [
                        ...new Set(
                            mentionUsers
                        )
                    ]
                },
                'CLAIM'
            );
        } catch (messageError) {
            console.error(
                '[CLAIM MESSAGE ERROR]',
                messageError
            );

            try {
                await channel.send({
                    content: claimText
                });
            } catch (fallbackError) {
                console.error(
                    '[CLAIM FALLBACK MESSAGE ERROR]',
                    fallbackError
                );
            }
        }

    } catch (error) {
        console.error(
            '[CLAIM ERROR]',
            error
        );

        try {
            await interaction.editReply({
                content:
                    '❌ Something went wrong while claiming this ticket.'
            });
        } catch {}

    } finally {
        activeClaimChannels.delete(
            channel.id
        );
    }

    return;
}


                // ==================================================

                // CLOSE

                // ==================================================



                if (

                    interaction.customId ===

                    'ticket_close'

                ) {



                    const channel =

                        interaction.channel;



                    if (

                        !channel ||

                        !channel.isTextBased()

                    ) {



                        await interaction.reply({

                            content:

                                '❌ This ticket channel could not be found.',

                            flags:

                                MessageFlags.Ephemeral

                        });



                        return;

                    }



                    const ownerId =
                        getTicketOwnerId(
                            channel
                        );

                    if (
                        ownerId ===
                        interaction.user.id &&
                        !isTicketOwnerStaffTestingAllowed(
                            interaction.member,
                            ownerId,
                            interaction.user.id
                        )
                    ) {
                        await interaction.reply({
                            content:
                                '❌ The user who created the ticket cannot use staff ticket buttons.',
                            flags:
                                MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const closePermission =
                        getTicketActionPermission(
                            interaction.member,
                            channel,
                            'close',
                            interaction.user.id
                        );

                    if (!closePermission.allowed) {
                        await interaction.reply({
                            content: closePermission.message,
                            flags: MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const modal =

                        new ModalBuilder()

                            .setCustomId(

                                'ticket_close_modal'

                            )

                            .setTitle(

                                'Close Ticket'

                            );



                    const reasonInput =

                        new TextInputBuilder()

                            .setCustomId(

                                'close_reason'

                            )

                            .setStyle(

                                TextInputStyle.Paragraph

                            )

                            .setRequired(true)

                            .setMinLength(1)

                            .setMaxLength(500)

                            .setPlaceholder(

                                'Enter the reason for closing this ticket...'

                            );



                    modal.addLabelComponents(

                        new LabelBuilder()

                            .setLabel(

                                'Reason for close'

                            )

                            .setTextInputComponent(

                                reasonInput

                            )

                    );



                    await interaction.showModal(

                        modal

                    );



                    return;

                }



                // ==================================================

                // UNCLAIM

                // ==================================================

                if (
                    interaction.customId ===
                    'ticket_unclaim'
                ) {
                    const channel =
                        interaction.channel;

                    if (
                        !channel ||
                        !channel.isTextBased()
                    ) {
                        await interaction.reply({
                            content:
                                '❌ This ticket channel could not be found.',
                            flags:
                                MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const ownerId =
                        getTicketOwnerId(channel);

                    if (
                        ownerId === interaction.user.id &&
                        !isTicketOwnerStaffTestingAllowed(
                            interaction.member,
                            ownerId,
                            interaction.user.id
                        )
                    ) {
                        await interaction.reply({
                            content:
                                '❌ The user who created the ticket cannot use staff ticket buttons.',
                            flags:
                                MessageFlags.Ephemeral
                        });
                        return;
                    }

                    if (
                        !isSeniorSupportMember(
                            interaction.member
                        )
                    ) {
                        await interaction.reply({
                            content:
                                '❌ Only Senior Support Staff can unclaim a ticket.',
                            flags:
                                MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const claimedBy =
                        getClaimedUserId(channel);

                    if (!claimedBy) {
                        await interaction.reply({
                            content:
                                '❌ No one has claimed this ticket.',
                            flags:
                                MessageFlags.Ephemeral
                        });
                        return;
                    }

                    const modal =
                        new ModalBuilder()
                            .setCustomId(
                                'ticket_unclaim_modal'
                            )
                            .setTitle(
                                'Unclaim Ticket'
                            );

                    const notes =
                        new TextInputBuilder()
                            .setCustomId(
                                'unclaim_notes'
                            )
                            .setStyle(
                                TextInputStyle.Paragraph
                            )
                            .setRequired(false)
                            .setPlaceholder(
                                'Add any notes for the next support member...'
                            )
                            .setMaxLength(1000);

                    modal.addLabelComponents(
                        new LabelBuilder()
                            .setLabel(
                                'Notes (Optional)'
                            )
                            .setTextInputComponent(
                                notes
                            )
                    );

                    try {
                        await interaction.showModal(
                            modal
                        );
                    } catch (error) {
                        console.error(
                            '[UNCLAIM BUTTON ERROR]',
                            error
                        );

                        if (
                            !interaction.replied &&
                            !interaction.deferred
                        ) {
                            try {
                                await interaction.reply({
                                    content:
                                        '❌ Discord could not open the unclaim form.',
                                    flags:
                                        MessageFlags.Ephemeral
                                });
                            } catch {}
                        }
                    }

                    return;
                }
            }



        } catch (error) {



            console.error(

                'UNHANDLED INTERACTION ERROR:',

                error

            );



            try {



                if (

                    interaction.replied ||

                    interaction.deferred

                ) {



                    await interaction.followUp({

                        content:

                            '❌ Something went wrong while processing that action.',

                        flags:

                            MessageFlags.Ephemeral

                    });



                } else {



                    await interaction.reply({

                        content:

                            '❌ Something went wrong while processing that action.',

                        flags:

                            MessageFlags.Ephemeral

                    });

                }



            } catch {}

        }

    }

);





// ======================================================
// GRACEFUL BOT STOP / RESTART
// ======================================================

let processShutdownStarted = false;

async function handleProcessShutdown(signal) {
    if (processShutdownStarted) {
        return;
    }

    processShutdownStarted = true;

    console.log(
        `[BOT SHUTDOWN] ${signal} received. Marking the session dashboard offline...`
    );

    try {
        if (client.isReady()) {
            await refreshSessionDashboard(
                client,
                {
                    preferCached: true,
                    forceOffline: true
                }
            );

            console.log(
                '[BOT SHUTDOWN] Session dashboard marked offline.'
            );
        }
    } catch (error) {
        console.error(
            '[BOT SHUTDOWN] Could not mark the session dashboard offline:',
            error
        );
    }

    try {
        client.destroy();
    } catch {}

    process.exit(0);
}

process.once(
    'SIGTERM',
    () => {
        void handleProcessShutdown('SIGTERM');
    }
);

process.once(
    'SIGINT',
    () => {
        void handleProcessShutdown('SIGINT');
    }
);


// ======================================================

// LOGIN

// ======================================================



client.login(

    process.env.DISCORD_TOKEN

);
}

migrationBoot().catch(error=>{console.error("[TRANSFER] Startup failed:",error);process.exitCode=1;});
