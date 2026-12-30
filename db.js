// 풀린 열쇠를 이 기기에만 둔다. 암호 글자는 저장하지 않는다.
const DB=()=>new Promise((y,n)=>{const r=indexedDB.open('geot',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const op=(m,f)=>DB().then(d=>new Promise((y,n)=>{const t=d.transaction('k',m),r=f(t.objectStore('k'));t.oncomplete=()=>{d.close();y(r.result)};t.onerror=()=>{d.close();n(t.error)}}));
const getKey=()=>op('readonly',s=>s.get('key')),setKey=k=>op('readwrite',s=>s.put(k,'key')),delKey=()=>op('readwrite',s=>s.delete('key'));
const dec=async(k,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
