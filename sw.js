const CACHE='whataday-orbit-v1';const FILES=['./','./index.html','./manifest.webmanifest','./orbit.svg','./orbit-192.png','./orbit-512.png','./cloud.js','./push-config.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('whataday-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate'||['cloud.js','push-config.js'].some(x=>new URL(e.request.url).pathname.endsWith('/'+x))){e.respondWith(fetch(e.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(e.request,r.clone());if(e.request.mode==='navigate'&&['./','./index.html'].some(path=>new URL(path,self.registration.scope).pathname===new URL(e.request.url).pathname))await c.put('./index.html',r.clone());}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
self.addEventListener('push',e=>{let p={};try{p=e.data?.json()||{}}catch{}e.waitUntil((async()=>{
 await self.registration.showNotification(p.title||'WhatADay reminder',{body:p.body||'Open WhatADay to review your day.',icon:'./orbit-192.png',tag:p.tag||'whataday',data:{url:new URL('./',self.registration.scope).href}});
 if(/^test:\d+$/.test(p.tag)){
  const receipt={tag:p.tag,received:Date.now()};
  const cache=await caches.open('wad-device-status');
  await cache.put(new URL('./last-push-test',self.registration.scope).href,new Response(JSON.stringify(receipt)));
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true}))
   client.postMessage({type:'wad-test',...receipt});
 }
})());});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const url=new URL('./',self.registration.scope).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of windows)if(c.url.startsWith(url)){await c.focus();return;}await self.clients.openWindow(url);})());});
