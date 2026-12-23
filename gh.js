/* Datos en un repositorio privado de GitHub: un archivo por documento (datos/<colección>/<id>.json).
   La llave vive solo en este aparato y solo viaja a api.github.com */
window.WEB=true;
{const DU=/^([\w-]+)\.github\.io$/.exec(location.hostname),K='bib-llave',lk=()=>{try{return localStorage.getItem(K)||''}catch(e){return''}};
const REPO=(DU?DU[1]:'prueba')+'/biblioteca-datos',API='https://api.github.com/repos/'+REPO,PEREZA={fotos:1,historial:1};
const err=(code,m)=>Object.assign(Error(m||code),{code});
const pide=async(u,o={})=>{let r;try{r=await fetch(API+u,{...o,cache:'no-store',headers:{Authorization:'Bearer '+lk(),Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json'}})}catch(e){throw err('unavailable')}if(!r.ok)throw Object.assign(err(r.status===401?'llave':r.status===413||r.status===400?'invalid_argument':'unavailable','GitHub '+r.status),{status:r.status});return r};
const b64=t=>{const a=new TextEncoder().encode(t);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const ruta=p=>'/contents/datos/'+p.split('/').map(encodeURIComponent).join('/')+'.json';
const abre=new Promise((ok,no)=>{const q=indexedDB.open('bib-gh',1);q.onupgradeneeded=()=>{q.result.createObjectStore('docs',{keyPath:'p'});q.result.createObjectStore('otros')};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const idb=async(s,m,f)=>{const d=await abre;return new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
let M=new Map(),shas={},oyC={},oyD={},vivo=false,ultima=0,escribiendo_=0,mirando=null;
const mer=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?mer(o[k],b[k]):b[k];return o};
const foto=c=>({docs:[...M].filter(([p])=>p.startsWith(c+'/')).map(([p,x])=>({id:p.slice(c.length+1),data:()=>x.data})),metadata:{fromCache:!vivo}});
const avisa=ps=>{new Set(ps.map(p=>p.split('/')[0])).forEach(c=>(oyC[c]||[]).forEach(f=>f(foto(c))));ps.forEach(p=>(oyD[p]||[]).forEach(f=>f({data:()=>M.get(p)?.data})))};
const baja=async(p,sha)=>{const d=await(await pide('/git/blobs/'+sha,{raw:1})).json();return{p,sha,data:d}};
const guarda=x=>idb('docs','readwrite',s=>s.put(x)).catch(e=>console.error(e));
/* mira qué ha cambiado y baja solo eso */
const mira=()=>mirando||(mirando=(async()=>{const ini=Date.now();if(escribiendo_)return;const t=await(await pide('/git/trees/main?recursive=1')).json(),n={};let bib='';for(const f of t.tree){if(f.path==='biblia.json')bib=f.sha;const m=/^datos\/(.+)\.json$/.exec(f.path);if(m&&f.type==='blob')n[m[1]]=f.sha}
 const falta=Object.keys(n).filter(p=>!PEREZA[p.split('/')[0]]&&M.get(p)?.sha!==n[p]),nuevos=[];for(let i=0;i<falta.length;i+=6)nuevos.push(...await Promise.all(falta.slice(i,i+6).map(p=>baja(p,n[p]))));
 if(escribiendo_||ultima>=ini)return;const cam=[];for(const x of nuevos){M.set(x.p,x);guarda(x);cam.push(x.p)}for(const p of [...M.keys()])if(!n[p]){M.delete(p);idb('docs','readwrite',s=>s.delete(p)).catch(()=>{});cam.push(p)}
 shas=n;const pri=!vivo;vivo=true;if(pri){Object.keys(oyC).forEach(c=>oyC[c].forEach(f=>f(foto(c))));Object.keys(oyD).forEach(p=>oyD[p].forEach(f=>f({data:()=>M.get(p)?.data})))}else if(cam.length)avisa(cam);if(bib)biblia(bib)})().finally(()=>mirando=null));
let conB=false;const ponB=t=>{if(conB)return;conB=true;const o=JSON.parse(t);for(const k in o){const s=document.createElement('script');s.type='application/json';s.id='b-'+k;s.textContent=JSON.stringify(o[k]);document.body.append(s)}dispatchEvent(new Event('biblia-lista'))};
const biblia=async sha=>{if(conB)return;try{const t=await(await pide('/git/blobs/'+sha,{raw:1})).text();JSON.parse(t);await idb('otros','readwrite',s=>s.put(t,'biblia')).catch(e=>console.error(e));ponB(t)}catch(e){console.error('biblia',e)}};
/* si otro aparato cambió el archivo entre medias, se relee y se vuelve a intentar */
const escribe=async(op,p,d)=>{escribiendo_++;try{for(let i=0;;i++){let v=M.get(p),sha=v?.sha||shas[p];if(i){try{const j=await(await pide(ruta(p)+'?ref=main')).json();sha=j.sha;v=await baja(p,sha)}catch(e){if(e.status!==404)throw e;sha=undefined;v=undefined}}
  if(op==='update'&&!v)if(i)return;else continue;if(op==='delete'&&!sha)if(i)break;else continue;const dato=op==='update'?mer(v.data,d):d;
  try{if(op==='delete'){await pide(ruta(p),{method:'DELETE',body:JSON.stringify({message:'Biblioteca',sha,branch:'main'})});break}
   const j=await(await pide(ruta(p),{method:'PUT',body:JSON.stringify({message:'Biblioteca',content:b64(JSON.stringify(dato)),branch:'main',...(sha?{sha}:{})})})).json();const x={p,sha:j.content.sha,data:dato};M.set(p,x);shas[p]=x.sha;await guarda(x);avisa([p]);return}
  catch(e){if((e.status===409||e.status===422||e.status===404&&op==='delete')&&i<4)continue;throw e}}
  M.delete(p);delete shas[p];await idb('docs','readwrite',s=>s.delete(p)).catch(()=>{});avisa([p])}finally{escribiendo_--;ultima=Date.now()}};
const db={doc:p=>({set:d=>escribe('set',p,d),update:d=>escribe('update',p,d),delete:()=>escribe('delete',p),
  get:async()=>{let x=M.get(p)||await idb('docs','readonly',s=>s.get(p));if(!x&&shas[p]){x=await baja(p,shas[p]);guarda(x);M.set(p,x)}return{data:()=>x&&x.data}},
  onSnapshot:f=>{(oyD[p]=oyD[p]||[]).push(f);setTimeout(()=>f({data:()=>M.get(p)?.data}))}}),
 collection:c=>({doc:()=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,10)}),onSnapshot:f=>{(oyC[c]=oyC[c]||[]).push(f);setTimeout(()=>f(foto(c)))}})};
const pideLlave=mal=>new Promise(ok=>{const v=document.createElement('div');v.id='recorta';v.innerHTML='<h1 style="margin:24px 0 8px">Mi biblioteca</h1><p>Pega aquí tu llave de GitHub. Solo se pide una vez y se queda en este móvil.</p><input id="ll" type="password" autocomplete="off" autocapitalize="off" placeholder="github_pat_…" aria-label="Llave de GitHub"><div><button class="bt go">Entrar</button></div><p class="estado" role="status"></p>';document.body.append(v);const i=v.querySelector('input'),e=v.querySelector('.estado'),b=v.querySelector('button');e.textContent=mal||'';
 b.onclick=async()=>{const t=i.value.trim();if(!t)return;b.disabled=true;e.textContent='Comprobando…';try{localStorage.setItem(K,t);await pide('/git/trees/main');v.remove();ok()}catch(x){try{localStorage.removeItem(K)}catch(y){}b.disabled=false;e.textContent=x.status===401?'Esa llave no vale. Cópiala otra vez entera.':x.status===404||x.status===403?'La llave no tiene permiso para «biblioteca-datos». Revisa ese paso.':'No hay conexión con GitHub. Prueba otra vez.'}}});
let listoDB=null;const prepara=async()=>{const t=await idb('otros','readonly',s=>s.get('biblia')).catch(()=>null);if(t)ponB(t);if(!lk())await pideLlave();navigator.storage?.persist?.().catch(()=>{});(await idb('docs','readonly',s=>s.getAll()).catch(()=>[])||[]).forEach(x=>{if(!PEREZA[x.p.split('/')[0]])M.set(x.p,x);shas[x.p]=x.sha});if(M.size)vivo=true;
 const va=()=>mira().catch(async e=>{console.error('leer',e);if(e.code==='llave'&&!document.getElementById('ll')){await pideLlave('La llave ha caducado. Crea otra y pégala.');va()}});va();setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)va()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)va()});addEventListener('online',va);return db};
/* para la copia en una carpeta: qué hay y cómo traerlo, fotos incluidas */
window.BIB={shas:()=>vivo?{...shas}:null,doc:async p=>(await db.doc(p).get()).data(),biblia:async()=>await idb('otros','readonly',s=>s.get('biblia')),lee:k=>idb('otros','readonly',s=>s.get(k)),pon:(k,v)=>idb('otros','readwrite',s=>s.put(v,k))};
window.claude={use:async n=>n==='db'?(listoDB=listoDB||prepara()):null}}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(e=>console.error(e));
