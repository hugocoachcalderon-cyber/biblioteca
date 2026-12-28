/* Claude dentro de la sala: habla con el ayudante de este ordenador (ayudante/ayudante.js) */
{const LOCAL='http://127.0.0.1:8793',mal=(code,e)=>Object.assign(Error(code),{code,cause:e});
const texto=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
/* Chrome pide permiso, una vez, para que una web hable con un programa de este ordenador */
const permiso=async()=>{for(const name of['loopback-network','local-network-access'])try{return(await navigator.permissions.query({name})).state}catch(e){}return'granted'};
const falla=async e=>mal(await permiso()==='denied'?'permiso_local':'sin_ayudante',e);
const hola=()=>fetch(LOCAL+'/hola',{cache:'no-store'}).then(r=>r.ok,()=>false);
const habla=async(m,o={})=>{const turnos=typeof m==='string'?[{role:'user',content:m}]:m,imagenes=await Promise.all((o.images||[]).map(async b=>({tipo:b.type||'image/jpeg',datos:await texto(b)})));
 let r;try{r=await fetch(LOCAL+'/habla',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({turnos,imagenes,complejo:o.modelTier==='complex',charla:o.charla})});if(!r.ok)throw Error(r.status)}catch(e){throw await falla(e)}
 const L=r.body.pipeThrough(new TextDecoderStream()).getReader();let b='',t='';for(;;){let x;try{x=await L.read()}catch(e){throw mal('sin_ayudante',e)}if(x.done)throw mal('sin_ayudante');b+=x.value;let i;while((i=b.indexOf('\n'))>=0){const j=JSON.parse(b.slice(0,i));b=b.slice(i+1);if(j.error)throw mal(j.error);if(j.t){t+=j.t;o.onText?.({text:t,delta:j.t})}if('fin'in j)return{text:j.fin}}}};
habla.json=async(m,o)=>{const t=(await habla(m,o)).text;try{return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(e){throw mal('invalid_json',e)}};
habla.limits=async()=>{if(!await hola())throw await falla();return{images:{maxCount:8}}};
/* deja a Claude arrancado para que la primera respuesta no tarde */
let ult=0;habla.templa=()=>{if(Date.now()-ult>60000){ult=Date.now();hola().then(ok=>{if(!ok)ult=0})}};window.MUESTRA=habla;permiso().then(p=>{if(p==='granted')habla.templa()})}
