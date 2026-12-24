/* La sala usa los mismos datos que la app del móvil (gh.js): traduce portadas y fotos, guarda sin conexión
   y trae las imágenes de la sala del espacio privado, que se quedan en este ordenador */
{const real=window.claude.use,listo=real('db'),llave=()=>{try{return localStorage.getItem('bib-llave')||''}catch(e){return''}};
const DU=/^([\w-]+)\.github\.io$/.exec(location.hostname),API='https://api.github.com/repos/'+(DU?DU[1]:'prueba')+'/biblioteca-datos';
const abre=(n,s,o)=>new Promise((ok,no)=>{const q=indexedDB.open(n,1);q.onupgradeneeded=()=>q.result.createObjectStore(s,o);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const usa=(d,s,m,f)=>d.then(d=>new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)}));

/* ---- cola: cada cambio se guarda primero aquí y sube en orden (mismo formato que en el móvil) ---- */
const dC=abre('bib-ligera','cola',{keyPath:'n'}),enC=(m,f)=>usa(dC,'cola',m,f);dC.catch(e=>console.error('cola',e));
let G=null,cola=[],subiendo=false,mal=0;const RAW={},OYE={},copiaDe=o=>JSON.parse(JSON.stringify(o));
const junta=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?junta(o[k],b[k]):b[k];return o};
const deGH=(c,d)=>c==='libros'&&d&&d.portadaL?{...d,portada:d.portadaL}:d;
const aGH=(c,d)=>{if(c!=='libros'||!('portada'in d))return d;const{portada,...r}=d;return{...r,portadaL:portada}};
const mezcla=(c,L)=>{const m=new Map(L);for(const o of cola){const i=o.path.indexOf('/'),id=o.path.slice(i+1);if(o.path.slice(0,i)!==c)continue;if(o.op==='delete')m.delete(id);else if(o.op==='set')m.set(id,o.data);else if(m.has(id))m.set(id,junta(m.get(id),o.data))}return m};
const vista=(c,L,md)=>{const docs=[...mezcla(c,L)].map(([id,d])=>({id,exists:true,data:()=>deGH(c,d)}));return{docs,size:docs.length,metadata:md}};
const red=document.createElement('div');red.setAttribute('role','status');red.hidden=true;red.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:60;max-width:90vw;background:#e9c27a;color:#2a1a10;border-radius:10px;padding:8px 16px;font:600 17px/1.3 "EB Garamond",Georgia,serif';document.body.append(red);
const avisa=()=>{const n=cola.length,off=navigator.onLine===false;red.hidden=!off&&!mal;red.textContent=n?(n===1?'1 cambio guardado':n+' cambios guardados')+' en este ordenador. '+(off?'Se subirá solo al volver internet.':'No se ha podido subir todavía: lo sigo intentando.'):'Sin internet. Puedes seguir escribiendo.';if(!n&&!off)red.hidden=true};
const vacia=async()=>{if(!G||subiendo||navigator.onLine===false)return avisa();subiendo=true;mal=0;const salta=new Set();
 for(;;){const o=cola.find(x=>!salta.has(x.n));if(!o)break;const d=G.doc(o.path);try{await(o.op==='set'?d.set(o.data):o.op==='update'?d.update(o.data):d.delete())}catch(e){console.error('subida',o.path,e);mal=1;window.BIB.fallo(e);if(e&&e.code==='invalid_argument'){salta.add(o.n);continue}break}cola=cola.filter(x=>x!==o);await enC('readwrite',s=>s.delete(o.n)).catch(e=>console.error(e))}
 subiendo=false;avisa()};
const mete=async(op,path,data)=>{const o={n:Date.now()*1000+Math.floor(Math.random()*1000),op,path,data:data&&copiaDe(data)};while(cola.length&&o.n<=cola[cola.length-1].n)o.n=cola[cola.length-1].n+1;
 try{await enC('readwrite',s=>s.put(o))}catch(e){console.error('cola',e);const d=G.doc(path);return op==='set'?d.set(o.data):op==='update'?d.update(o.data):d.delete()}
 cola.push(o);const c=path.split('/')[0];if(RAW[c])for(const f of OYE[c])f(pinta(c));vacia()};
const pinta=c=>vista(c,RAW[c].docs.map(d=>[d.id,d.data()]),RAW[c].metadata);
addEventListener('online',()=>vacia());addEventListener('offline',avisa);setInterval(()=>{if(cola.length)vacia()},30000);

/* ---- fotos: van dentro de los datos como texto; la portada en «portadas» y lo demás en «fotos» ---- */
const nuevas=new Map(),dato=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const encoge=async(b,tope)=>{let im=await createImageBitmap(b),k=1;for(;;k*=.8){const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);for(let q=.88;q>.45;q-=.1){const u=c.toDataURL('image/jpeg',q);if(u.length<=tope)return u}}};
const fotosDe=(c,d)=>c==='libros'?[['portadas',d.portada,230000]]:c==='aportes'?[['fotos',d.foto,900000]]:c==='charlas'?(d.msgs||[]).map(m=>['fotos',m.foto,900000]):[];
const escribe=async(op,p,d)=>{const c=p.split('/')[0];if(d)for(const[k,id,tope]of fotosDe(c,d)){const b=id&&nuevas.get(id);if(!b)continue;await mete('set',k+'/'+id,{img:await encoge(b,tope)});nuevas.delete(id)}return mete(op,p,d&&aGH(c,d))};
window.encogeFoto=b=>encoge(b,800000);
const leeDoc=async p=>{const[c,id]=p.split('/'),v=await window.BIB.doc(p),m=mezcla(c,v?[[id,v]]:[]);return deGH(c,m.get(id))};
const idNuevo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const doc=p=>({id:p.slice(p.indexOf('/')+1),set:d=>escribe('set',p,d),update:d=>escribe('update',p,d),delete:()=>escribe('delete',p),get:async()=>{const d=await leeDoc(p);return{exists:!!d,data:()=>d}},onSnapshot:(f,e)=>G.doc(p).onSnapshot(s=>f({exists:!!s.data(),data:s.data,metadata:{fromCache:!window.BIB.shas()}}),e)});
const col=c=>({doc:i=>doc(c+'/'+(i||idNuevo())),add:async d=>{const r=doc(c+'/'+idNuevo());await r.set(d);return r},
 get:async()=>{const sh=window.BIB.shas()||{},L=[];for(const p of Object.keys(sh))if(p.startsWith(c+'/'))L.push([p.slice(c.length+1),await window.BIB.doc(p)]);return vista(c,L,{fromCache:!window.BIB.shas()})},
 onSnapshot:(f,e)=>{(OYE[c]=OYE[c]||[]).push(f);return G.collection(c).onSnapshot(s=>{RAW[c]=s;f(pinta(c))},e)}});
const db=listo.then(async g=>{G=g;try{const a=await enC('readonly',s=>s.getAll());cola=[...a,...cola].sort((x,y)=>x.n-y.n)}catch(e){console.error(e)}vacia();return{doc,collection:col}});
const assets={upload:async b=>{const id='f'+idNuevo();nuevas.set(id,b);return{id,url:URL.createObjectURL(b)}},delete:async id=>{nuevas.delete(id);const sh=window.BIB.shas()||{};for(const c of['fotos','portadas'])if(sh[c+'/'+id]||cola.some(o=>o.path===c+'/'+id))await mete('delete',c+'/'+id)}};
const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}};
window.claude={use:async n=>n==='db'?db:n==='assets'?assets:n==='downloads'?downloads:n==='sample'?window.MUESTRA||null:null};

/* ---- archivos de la sala: se bajan una vez y se quedan guardados en este ordenador ---- */
const dA=abre('bib-sala','f'),enA=(m,f)=>usa(dA,'f',m,f);dA.catch(e=>console.error('archivos',e));
const TIPO={jpg:'image/jpeg',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',json:'application/json'},pide=async u=>{const r=await fetchR(API+u,{cache:'no-store',headers:{Authorization:'Bearer '+llave(),Accept:u.includes('/blobs/')?'application/vnd.github.raw+json':'application/vnd.github+json'}});if(!r.ok)throw Error('GitHub '+r.status);return r};
let arbol=null;const lista=()=>arbol||(arbol=listo.then(()=>pide('/git/trees/main?recursive=1')).then(r=>r.json()).then(j=>Object.fromEntries(j.tree.filter(f=>f.path.startsWith('sala/')).map(f=>[f.path.slice(5),f.sha]))).catch(e=>{arbol=null;throw e}));
const baja=async p=>{const sha=(await lista())[p];if(!sha)throw Error('falta '+p);const b=new Blob([await(await pide('/git/blobs/'+sha)).arrayBuffer()],{type:TIPO[p.split('.').pop()]||''});await enA('readwrite',s=>s.put({sha,b},p)).catch(e=>console.error('guardar',p,e));return b};
/* enseña lo guardado al momento; si ha cambiado, lo renueva para la próxima vez */
/* tras cambiar la foto de la sala (SALA_V nuevo) se espera a tenerla entera, para no mezclar la vieja con la nueva */
const SALA_V='2',ESTRENO=(()=>{try{const e=localStorage.getItem('sala-v')!==SALA_V;return e}catch(e){return false}})();if(ESTRENO)addEventListener('load',()=>setTimeout(()=>{if(navigator.onLine!==false)lista().then(()=>localStorage.setItem('sala-v',SALA_V)).catch(()=>{})},20000));
const archivo=async p=>{const g=await enA('readonly',s=>s.get(p)).catch(()=>null);if(!g)return baja(p);if(ESTRENO&&navigator.onLine!==false&&p.startsWith('foto/'))try{const l=await lista();if(l[p]&&l[p]!==g.sha)return await baja(p)}catch(e){}if(navigator.onLine!==false)lista().then(l=>{if(l[p]&&l[p]!==g.sha)return baja(p)}).catch(()=>{});return g.b};
/* con la sala ya abierta, baja despacio lo que falte (la Biblia entera incluida) para poder usarla sin internet */
setTimeout(async()=>{try{const L=await lista(),ya=new Set(await enA('readonly',s=>s.getAllKeys()));for(const p of Object.keys(L))if(!ya.has(p)){await baja(p);await new Promise(f=>setTimeout(f,150))}}catch(e){console.error('precarga',e)}},window.__pronto||25000);
const FT=new Map(),traeFoto=async id=>{if(nuevas.has(id))return nuevas.get(id);await listo;for(const c of['portadas','fotos']){const d=await leeDoc(c+'/'+id);if(d&&/^data:image\//.test(d.img))return(await fetchR(d.img)).blob()}throw Error('falta la foto '+id)};
const fetchR=window.fetch.bind(window),NUES=/^(?:\/_blob\/|(?:foto|vuelo|biblia)\/)/;
const cosa=u=>u.startsWith('/_blob/')?traeFoto(decodeURIComponent(u.slice(7))):archivo(u);
const url=u=>{if(!FT.has(u))FT.set(u,cosa(u).then(b=>URL.createObjectURL(b)).catch(e=>{FT.delete(u);throw e}));return FT.get(u)};
window.fetch=async(u,o)=>typeof u==='string'&&NUES.test(u)?new Response(await cosa(u)):fetchR(u,o);
const P=HTMLImageElement.prototype,S=Object.getOwnPropertyDescriptor(P,'src'),D=P.decode;
Object.defineProperty(P,'src',{...S,set(v){if(!NUES.test(v)){this._v=null;return S.set.call(this,v)}const p=this._v=url(v).then(x=>{if(this._v===p)S.set.call(this,x)});p.catch(e=>{console.error(v,e);if(this._v===p)this.dispatchEvent(new Event('error'))})}});
P.decode=async function(){if(this._v)await this._v;return D.call(this)};}
