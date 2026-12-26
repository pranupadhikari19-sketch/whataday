/* WhatADay V2 — optional private cloud, revision-checked sync and web push. */
(() => {
'use strict';
const URL='https://mzaakyjaeiabedqbhaim.supabase.co';
const KEY='sb_publishable_helzhj9I0_vx4Jy8xT3qEQ_GlwNSSdk';
const META='whataday-cloud-meta-v2';
const defaultsNotify={events:true,tasks:true,deadlines:true,morning:true,evening:true,lead:15,deadlineLead:120,morningTime:'09:00',eveningTime:'21:00',zone:Intl.DateTimeFormat().resolvedOptions().timeZone};
let client,user=null,meta={},remote=null,busy=false,timer,notice='Cloud is optional. Your local data remains available.',deviceEnabled=false;
try{meta=JSON.parse(localStorage.getItem(META)||'{}')}catch{}
const current=()=>JSON.stringify(state);
const prefs=()=>({...defaultsNotify,...state.settings.notifications});
const show=(message)=>{notice=message;if(page==='cloud'&&!$('#modal').innerHTML)render();};
function writeMeta(){localStorage.setItem(META,JSON.stringify(meta));}
function remember(rev,snapshot){meta={user:user.id,rev,base:JSON.stringify(snapshot)};writeMeta();}
function localWrite(){localStorage.setItem('whataday-v1',JSON.stringify(state));}
function applyRemote(row){if(!row?.snapshot||!Array.isArray(row.snapshot.items)||!Array.isArray(row.snapshot.categories))throw Error('Invalid cloud data');state={...defaults(),...row.snapshot,settings:{...defaults().settings,...row.snapshot.settings}};localWrite();remember(row.revision,state);remote=row;render();}
const dirty=()=>meta.user===user?.id&&meta.base!==current();
async function fetchRemote(){const {data,error}=await client.from('whataday_state').select('snapshot,revision').eq('user_id',user.id).maybeSingle();if(error)throw error;return data;}
async function upload(row){if(!state.settings.notifications){state.settings.notifications=prefs();localWrite();}const snap=JSON.parse(current());let result;if(row){result=await client.from('whataday_state').update({snapshot:snap,revision:row.revision+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',row.revision).select('revision,snapshot').maybeSingle();}else{result=await client.from('whataday_state').insert({user_id:user.id,snapshot:snap}).select('revision,snapshot').single();}if(result.error)throw result.error;if(!result.data)throw Error('Another device changed the cloud data. Sync again.');remote=result.data;remember(remote.revision,snap);return remote;}
async function sync(mode='auto'){if(!user||!client||busy)return;busy=true;try{remote=await fetchRemote();if(mode==='pull'){if(!remote)throw Error('No cloud backup yet.');if(!confirm('Replace this device with the cloud version? Export a backup first if needed.'))return;applyRemote(remote);show('Cloud data downloaded.');return;}if(mode==='push'){if(!confirm('Replace the cloud copy with this device’s data? Other devices will receive it.'))return;await upload(remote);show('Device data uploaded.');return;}if(!remote){show('No cloud copy yet. Choose Upload this device to start.');return;}if(meta.user!==user.id||!meta.rev){if(current()===JSON.stringify(remote.snapshot)){remember(remote.revision,state);show('Synced.');}else show('Choose Download cloud data or Upload this device to connect this device.');return;}if(remote.revision!==meta.rev){if(dirty()){show('Both devices have changes. Export a backup and choose which version to keep. No data was overwritten.');return;}if($('#modal').innerHTML){show('Cloud update available. Close the editor and sync again.');return;}applyRemote(remote);}else if(dirty())await upload(remote);show('Synced with your private cloud.');}catch(e){show('Sync not completed: '+(e.message||e));}finally{busy=false;if(user&&meta.user===user.id&&dirty()&&notice==='Synced with your private cloud.')changed();}}
function changed(){if(!user||meta.user!==user.id||!meta.rev)return;clearTimeout(timer);timer=setTimeout(()=>sync(),250);}
async function init(){try{await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.89.0/dist/umd/supabase.js');client=window.supabase.createClient(URL,KEY);const {data,error}=await client.auth.getSession();if(error)throw error;user=data.session?.user||null;client.auth.onAuthStateChange((_event,session)=>{const before=user?.id;user=session?.user||null;if(before!==user?.id)setTimeout(()=>{refreshDevice();if(user)sync();else show('Signed out. Local data remains on this device.');},0);});if(user){await refreshDevice();await sync();}else show('Sign in to connect your private cloud.');}catch(e){show('Cloud unavailable: '+(e.message||e));}}
async function signIn(email,password){if(!client)return show('Cloud is not connected yet. Reopen this page online.');const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;await refreshDevice();await sync();if(page==='cloud')render();}
async function refreshDevice(){deviceEnabled=false;if(!user||!('serviceWorker'in navigator))return;try{const reg=await navigator.serviceWorker.getRegistration('./');const sub=await reg?.pushManager?.getSubscription();if(!sub)return;const {data}=await client.from('whataday_devices').select('endpoint').eq('user_id',user.id).eq('endpoint',sub.endpoint).maybeSingle();deviceEnabled=!!data&&Notification.permission==="granted";}catch{}}
function keyBytes(s){const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));return Uint8Array.from(b,x=>x.charCodeAt(0));}
const def={events:true,tasks:true,deadlines:true,morning:true,evening:true,lead:15,deadlineLead:120,morningTime:'09:00',eveningTime:'21:00',zone:'America/Chicago'};
                                                             
function parts(t       ,zone       ){const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t);return Object.fromEntries(p.map(x=>[x.type,x.value]));}
function day(t       ,z       ){const p=parts(t,z);return `${p.year}-${p.month}-${p.day}`;}
function instant(d       ,t       ,z       ){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!/^\d{2}:\d{2}$/.test(t))return NaN;const target=Date.parse(`${d}T${t}:00Z`);let guess=target;for(let i=0;i<3;i++){const p=parts(guess,z);const actual=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);guess+=target-actual;}return guess;}
function reminders(s    ,now       )           {const p={...def,...s?.settings?.notifications};let z=p.zone;try{parts(now,z);}catch{z=def.zone;}const out           =[];const items=Array.isArray(s?.items)?s.items:[];const add=(id       ,at       ,title       ,body       )=>{if(Number.isFinite(at)&&at<=now&&at>now-10*60_000)out.push({id,at,title,body});};
for(const x of items){if(!x||x.done||typeof x.id!=='string')continue;const title=String(x.title||'Untitled').slice(0,160);if(x.planned&&x.time&&((x.type==='event'&&p.events)||(x.type==='task'&&p.tasks))){const when=instant(x.planned,x.time,z),created=Number(x.created||0);const at=Math.max(when-Number(p.lead)*60_000,created<=when?created:0);add(`planned:${x.id}:${at}`,at,x.type==='event'?'Coming up':'Time for a task',title);}if(x.type==='task'&&p.deadlines&&x.due){
 if(x.eod){
  const start=instant(x.due,'09:00',z);
  const at=start+Math.floor((now-start)/3600000)*3600000;
  if(now>=start&&at>=Number(x.created||0))add('eod:'+x.id+':'+at,at,'Due '+x.due+' · End of day',title);
  continue;
 }
 const when=instant(x.due,x.dueTime||'23:59',z),created=Number(x.created||0);const at=Math.max(when-Number(p.deadlineLead)*60_000,created<=when?created:0);add(`deadline:${x.id}:${at}`,at,'Deadline approaching',title);}}
for(const d of new Set([day(now,z),day(now-10*60_000,z)])){const daily=items.filter((x    )=>x.planned===d||x.due===d);const open=daily.filter((x    )=>x.type==='task'&&!x.done).length;const events=daily.filter((x    )=>x.type==='event').length;if(p.morning)add(`morning:${d}`,instant(d,p.morningTime,z),'Good morning!',`You have ${events} events and ${open} open tasks today.`);if(p.evening)add(`evening:${d}`,instant(d,p.eveningTime,z),'Wrap up your day',`${open} tasks remain on today's list. Open WhatADay to review.`);}return out;}

const localFlag='whataday-open-reminders'
let checking=false
async function checkLocal(){
 if(checking||deviceEnabled||localStorage.getItem(localFlag)!=='yes')return
 checking=true
 try{
  const now=Date.now(),key=localFlag+'-sent'
  const sent=JSON.parse(localStorage.getItem(key)||'{}')
  for(const id of Object.keys(sent))if(sent[id]<now-3600000)delete sent[id]
  const jobs=reminders({items:state.items,settings:{notifications:prefs()}},now)
  for(const job of jobs){
   if(Object.hasOwn(sent,job.id))continue
   await displayLocal(job)
   sent[job.id]=now
   localStorage.setItem(key,JSON.stringify(sent))
  }
 }catch(err){show('Local reminder failed: '+err.message)}finally{checking=false}
}
setInterval(checkLocal,30000)
window.addEventListener('focus',checkLocal)
async function displayLocal(job){
 if(window.Notification?.permission==='granted'&&navigator.serviceWorker&&isSecureContext){
  try{
   const reg=await readyWorker()
   await reg.showNotification(job.title,{body:job.body,tag:job.id,icon:'./icon-192.png'})
   return true
  }catch{}
 }
 const card=document.createElement('button')
 card.className='secondary'
 card.textContent=job.title+' · '+job.body+'  ×'
 card.onclick=()=>card.remove()
 $('#localAlerts').appendChild(card)
 return false
}
async function readyWorker(){
 if(!isSecureContext||!navigator.serviceWorker||!window.Notification)throw Error('Use HTTPS or localhost. On iPhone open the installed Home Screen app.');
 if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('Allow notifications in your device settings.');
 await navigator.serviceWorker.register('./sw.js');
 return Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker did not start. Reload and try again.')),12000))]);
}
async function publicKey(){
 let key=window.WHATADAY_VAPID_PUBLIC?.trim();
 if(!key){
  try{
   const res=await fetch(URL+'/functions/v1/whataday-reminders?publicKey=1',{signal:AbortSignal.timeout(10000)});
   if(res.ok)key=(await res.json()).publicKey;
  }catch{}
 }
 if(!key||!/^B[A-Za-z0-9_-]{86}$/.test(key)||keyBytes(key)[0]!==4)throw Error('Missing or invalid push key. Configure push-config.js or update the reminder worker.');
 return keyBytes(key);
}
let prepared=null,preparing=null,setupError='',testResult=''
function paintStatus(){
 const panel=$('#pushStatus')
 if(panel)panel.textContent=statusText()
}
function statusText(){
 const synced=user&&meta.user===user.id&&meta.rev&&!dirty()
 const syncInfo=synced?'':' Scheduled reminders need a synced cloud copy.'
 if(deviceEnabled)return 'Subscribed.'+syncInfo+' '+testResult
 if(!window.Notification||!window.PushManager||!navigator.serviceWorker||!isSecureContext)
  return 'Background notifications need HTTPS. On iPhone, add WhatADay to the Home Screen in Safari, then launch it from its icon.'
 if(Notification.permission==='denied')return 'Notifications blocked. Allow WhatADay in Settings → Notifications.'
 if(!user)return 'Sign in on this device to set up background reminders.'
 return setupError||(prepared&&Notification.permission==='granted'?'Tap Enable notifications to finish connecting.':prepared?'Ready to enable notifications.':'Checking push settings…')
}
function preparePush(){
 if(prepared||preparing||!user||!window.Notification||!window.PushManager||!navigator.serviceWorker||!isSecureContext)return preparing
 setupError=''
 preparing=(async()=>{
  const key=await publicKey()
  await navigator.serviceWorker.register('./sw.js')
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker unavailable. Reload the app.')),12000))])
  if(!reg.pushManager)throw Error('Open WhatADay from the Home Screen to enable push.')
  prepared={reg,key,sub:await reg.pushManager.getSubscription()}
 })().catch(err=>{setupError=err.message}).finally(()=>{preparing=null;paintStatus()})
 return preparing
}
async function enablePush(){
 if(!user)throw Error('Sign in first.')
 if(!prepared){await preparePush();throw Error(prepared?'Ready. Tap Enable notifications again.':statusText())}
 if(Notification.permission!=='granted'){
  if(await Notification.requestPermission()!=='granted')throw Error(statusText())
  show('Permission granted. Tap Enable notifications again to connect this device.')
  return
 }
 // Subscribe directly during the tap, without waiting on a network request.
 const {reg,key}=prepared
 let sub=prepared.sub
 if(sub?.options?.applicationServerKey){
  const old=new Uint8Array(sub.options.applicationServerKey);
  if(old.length!==key.length||old.some((b,i)=>b!==key[i]))throw Error('Server key changed. Disable notifications here, then enable again.');
 }
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});prepared.sub=sub;const {error}=await client.from('whataday_devices').upsert({user_id:user.id,endpoint:sub.endpoint,subscription:sub.toJSON()});if(error)throw error;deviceEnabled=true;show('This device is subscribed. Use Send test to check delivery.');}
async function disablePush(){if(!user)return;const reg=await navigator.serviceWorker.getRegistration('./');const sub=await reg?.pushManager?.getSubscription();if(sub){const {error}=await client.from('whataday_devices').delete().eq('user_id',user.id).eq('endpoint',sub.endpoint);if(error)throw error;await sub.unsubscribe();}prepared=null;testResult="";deviceEnabled=false;}
function receiptKey(){return 'wad-last-test-'+user.id}
async function checkReceipt(){
 if(!user||!deviceEnabled)return
 const sent=Number(localStorage.getItem(receiptKey()))
 if(!sent)return
 try{
  const entry=await (await caches.open('wad-device-status')).match('./last-push-test')
  const receipt=entry&&await entry.json()
  testResult=receipt?.tag==='test:'+sent?'Device processed the test at '+new Date(receipt.received).toLocaleTimeString()+'.':Date.now()-sent>360000?'No device receipt after six minutes. Check server schedule, push keys and worker logs.':'Test queued. Waiting for this device.'
  paintStatus()
 }catch{testResult='Device receipt unavailable.';paintStatus()}
}
navigator.serviceWorker?.addEventListener?.('message',e=>{if(e.data?.type==='wad-test')checkReceipt()})
window.addEventListener('focus',checkReceipt)
setInterval(()=>{if(page==='cloud'&&deviceEnabled&&testResult.startsWith('Test queued'))checkReceipt()},15000)
async function testPush(){if(!deviceEnabled)throw Error('Enable notifications first.');const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(!sub){prepared=null;deviceEnabled=false;throw Error('Subscription expired. Enable notifications again.')}const sent=Date.now();const {error}=await client.from('whataday_devices').update({test_at:new Date(sent).toISOString()}).eq('user_id',user.id).eq('endpoint',sub.endpoint).select('endpoint').single();if(error)throw error;localStorage.setItem(receiptKey(),String(sent));testResult='Test queued. Close the app now, then reopen to check the receipt.';paintStatus();}
function cloudPage(){if(deviceEnabled)checkReceipt();else preparePush();const p=prefs();return heading('Cloud & notifications','Your day, wherever you are')+`<div class="stack" style="margin-top:20px">${section('Private account',`<p class="notice">${esc(notice)}</p>${user?`<p>${esc(user.email)}</p><div class="stack"><button class="primary" data-cloud="sync">Sync now</button><button class="secondary" data-cloud="push">Upload this device</button><button class="secondary" data-cloud="pull">Download cloud data</button><button class="secondary" data-cloud="signout">Sign out</button></div>`:`<form id="cloudLogin" class="stack"><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary">Sign in</button></form><p class="muted">Create your private user in Supabase first. Local tasks stay on this device until you choose to upload.</p>`}`)}${section('This device',`<p id="pushStatus" role="status" class="notice">${esc(statusText())}</p><div class="stack"><button class="primary" data-cloud="${deviceEnabled?'disable':'enable'}" ${user?'':'disabled'}>${deviceEnabled?'Disable notifications':'Enable notifications'}</button><button class="secondary" data-cloud="test" ${deviceEnabled?'':'disabled'}>Send cloud test</button><button class="secondary" data-cloud="localTest">Test on this device</button><button class="secondary" data-cloud="local" ${deviceEnabled?'disabled':''}>${localStorage.getItem(localFlag)==='yes'?'Turn off':'Turn on'} reminders while open</button><small>Local reminders require this app to stay awake. Cloud push takes priority when subscribed.</small></div>`)}${section('Reminders',`${[['events','Upcoming events'],['tasks','Scheduled tasks'],['deadlines','Approaching deadlines'],['morning','Morning briefing'],['evening','Evening review']].map(([k,l])=>`<label class="settingsrow"><span>${l}</span><input type="checkbox" data-notify="${k}" ${p[k]?'checked':''}></label>`).join('')}<label class="settingsrow"><span>Event / task lead</span><select data-notify="lead">${[5,10,15,30,60].map(n=>`<option value="${n}" ${p.lead===n?'selected':''}>${n} min</option>`).join('')}</select></label><label class="settingsrow"><span>Deadline lead</span><select data-notify="deadlineLead">${[15,30,60,120,1440].map(n=>`<option value="${n}" ${p.deadlineLead===n?'selected':''}>${n} min</option>`).join('')}</select></label><label class="settingsrow"><span>Morning time</span><input type="time" data-notify="morningTime" value="${esc(p.morningTime)}"></label><label class="settingsrow"><span>Evening time</span><input type="time" data-notify="eveningTime" value="${esc(p.eveningTime)}"></label><p class="muted">Time zone: ${esc(p.zone)}. <button class="secondary" data-cloud="zone">Use this device's time zone</button></p><p class="muted">Reminder settings sync with your data. Notification titles may be visible on your lock screen.</p>`)}</div>`;}
window.whatadayCloud={page:cloudPage,changed};
document.addEventListener('submit',async e=>{if(e.target.id!=='cloudLogin')return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(e.target));try{await signIn(v.email,v.password);}catch(err){show(err.message||String(err));}},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-cloud]');if(!b)return;try{switch(b.dataset.cloud){case'local':{
 const enable=localStorage.getItem(localFlag)!=='yes';
 if(enable&&window.Notification?.permission==="default"&&isSecureContext)try{await Notification.requestPermission()}catch{}
 localStorage.setItem(localFlag,enable?'yes':'no');
 show(enable?'Reminders on while this app is awake.':'Local reminders off.');
 if(enable)await checkLocal();
 break}
case'localTest':{
 const native=await displayLocal({title:'WhatADay test',body:'Local reminder only. Cloud push is tested separately.',id:'device-test'})
 show(native?'Device test requested. Check Notification Center.':'In-app alert only. Background notifications are not enabled by this test.');break}
case'sync':await sync();break;case'push':await sync('push');break;case'pull':await sync('pull');break;case'enable':await enablePush();break;case'disable':await disablePush();show('Notifications disabled on this device.');break;case'test':await testPush();break;case'zone':state.settings.notifications={...prefs(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone};save();render();break;case'signout':if(confirm('Sign out? Local data stays on this device. Notifications will be disabled here.')){await disablePush();const {error}=await client.auth.signOut();if(error)throw error;user=null;show('Signed out.');}break;}}catch(err){show(err.message||String(err));toast(err.message||String(err));}});
document.addEventListener('change',e=>{const k=e.target.dataset.notify;if(!k)return;const el=e.target;state.settings.notifications={...prefs(),[k]:el.type==='checkbox'?el.checked:['lead','deadlineLead'].includes(k)?Number(el.value):el.value};save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&user&&meta.user===user.id&&meta.rev&&dirty()){clearTimeout(timer);sync()}});
window.addEventListener('online',()=>sync());window.addEventListener('focus',()=>sync());setInterval(()=>{if(!document.hidden)sync();},60000);
if(page==='cloud')render();init();
})();
