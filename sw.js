importScripts('db.js');
const SH='shell-7',DATA='issues-1',FILES=['./','index.html','db.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SH).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==SH&&x!==DATA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 새것을 먼저 받고, 인터넷이 없으면 저장해 둔 것을 연다
const net=async(u,c)=>{const k=await caches.open(c);try{const r=await fetch(u,{cache:'no-cache'});if(r.ok){await k.put(u,r.clone());return r}if(r.status<500&&r.status!==404)return r}catch(e){}return await k.match(u,{ignoreSearch:true})||new Response('',{status:504})};
// 사진 묶음은 내용표(?v=)가 같으면 저장본을 바로 쓴다. 내용표가 바뀌면 새로 받고 옛것은 지운다
const pic=async u=>{const k=await caches.open(DATA),h=await k.match(u);if(h)return h;try{const r=await fetch(u);if(r.ok){for(const q of await k.keys())if(q.url.split('?')[0]===u.split('?')[0])await k.delete(q);await k.put(u,r.clone())}return r}catch(e){return await k.match(u,{ignoreSearch:true})||new Response('',{status:504})}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL('./',self.registration.scope);if(e.request.method!=='GET'||u.origin!==base.origin||!u.href.startsWith(base.href))return;
 const p=u.pathname.slice(base.pathname.length),m=p.match(/^i\/([\w-]+)\/([\w.]*)$/);
 if(m&&!p.endsWith('.bin'))return e.respondWith((async()=>{const f=m[2]||'index.html',key=await getKey();if(!key)return Response.redirect(base.href);const a=f==='list.json'?base.href+'i/list.bin':base.href+'i/'+m[1]+'/'+f+'.bin',r=await(u.search?pic(a+u.search):net(a,DATA));if(!r.ok)return new Response('<meta charset=utf-8><p style="font:18px sans-serif;padding:40px">아직 이 기기에 저장되지 않은 호입니다. 인터넷에 연결한 뒤 다시 열어 주세요.</p>',{status:504,headers:{'content-type':'text/html'}});
  const H={headers:{'content-type':f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.webp')?'image/webp':'application/json'}};
  // 덜 받은 파일이면 저장본을 버리고 한 번 더 받는다. 열쇠는 버리지 않는다
  try{return new Response(await dec(key,await r.arrayBuffer()),H)}catch(x){try{await(await caches.open(DATA)).delete(a+u.search);await(await caches.open(DATA)).delete(a);const q=await fetch(a,{cache:'reload'});return new Response(await dec(key,await q.arrayBuffer()),H)}catch(y){return new Response('<meta charset=utf-8><meta name=viewport content="width=device-width"><p style="font:17px/1.8 sans-serif;padding:60px 24px">이 호를 열지 못했습니다. 인터넷 연결을 확인하고 다시 열어 주세요.<br><br><a style="color:#14161f" href="'+base.href+'">처음으로</a></p>',{status:503,headers:{'content-type':'text/html'}})}}})());
 e.respondWith(p.endsWith('.bin')&&u.search?pic(u.href):net(u.origin+u.pathname,p.endsWith('.bin')?DATA:SH))});
