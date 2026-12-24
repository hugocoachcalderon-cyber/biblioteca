/* Los libros de verdad: la luz de cada postura está calculada con Blender (tomo/l y tomo/d) y aquí se le pone la portada de cada libro.
   Lo usan igual el móvil y la sala. La forma del libro se mueve sin saltos; la luz se funde entre las dos posturas vecinas. */
window.TOMO=(()=>{
const W=.2,H=.297,D=.04,HERO=20,lim=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),ss=(a,b,x)=>{x=lim(a,b,x);return x*x*(3-2*x)},s5=(a,b,x)=>{x=lim(a,b,x);return x*x*x*(x*(6*x-15)+10)},mix=(a,b,t)=>a+(b-a)*t;
const MOV=matchMedia('(pointer:coarse)').matches,cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const VS=`#version 300 es
in vec4 pa,pb,qa,qb;in vec2 uv;uniform float t;uniform vec4 ra,rb,cu;uniform vec2 gi,ta,tb;out vec2 u;out vec3 a,b;out vec2 v;
vec3 pr(vec4 q,vec4 r){vec2 p=q.xy*.4;float w=1.9+q.z*.4;return vec3((p-r.xz)/(r.yw-r.xz)*w,w);}
void main(){vec4 P=mix(pa,pb,t);vec2 p=P.xy*.4;p=vec2(p.x*gi.x-p.y*gi.y,p.x*gi.y+p.y*gi.x);float w=1.9+P.z*.4;gl_Position=vec4((p*cu.zw+cu.xy)*w,P.z*.9*w,w);u=uv;a=pr(qa,ra);b=pr(qb,rb);v=vec2(max(0.,qa.w)*(1.-ta.x),max(0.,qb.w)*ta.x);}`;
const FS=`#version 300 es
precision highp float;in vec2 u;in vec3 a,b;in vec2 v;out vec4 o;uniform sampler2D fa,fb,col,oro,pag;uniform int m;uniform vec3 cd,cn,base,canto;uniform float al;uniform vec2 pxa,pxb;
vec3 revelar(vec3 c){c=mat3(.842479,.0423282,.0423757,.0784336,.8784686,.0784336,.0792237,.0791661,.879143)*max(c,vec3(1e-6));c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;c=pow(max(c*1.15,0.),vec3(1.45));return clamp(mat3(1.196879,-.0528969,-.0529716,-.0980209,1.151903,-.0980435,-.0990297,-.0989612,1.1510737)*c,0.,1.);}
vec3 L(vec3 e){e=min(pow(e,vec3(2.2)),vec3(.985));return e/(1.-e);}
vec3 luz(sampler2D s,vec2 p,float f,vec2 px){p=clamp(p,px*1.5,1.-px*1.5);p.y=1.-p.y;return L(texture(s,vec2(p.x*.5,(p.y+f)*.5)).rgb)*cd+L(texture(s,vec2((p.x+1.)*.5,(p.y+f)*.5)).rgb)*cn;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float h1(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec2 x=a.xy/a.z,y=b.xy/b.z;float s=v.x+v.y;vec2 k=s>.004?v/s:vec2(.5);
 vec3 d=vec3(0.),g=vec3(0.);if(k.x>.002){d+=luz(fa,x,0.,pxa)*k.x;g+=luz(fa,x,1.,pxa)*k.x;}if(k.y>.002){d+=luz(fb,y,0.,pxb)*k.y;g+=luz(fb,y,1.,pxb)*k.y;}
 vec3 c;float z=0.,f=.045;const vec3 ORO=vec3(.86,.58,.24);
 if(m==0){vec2 q=vec2((u.x*800.+980.)/1780.,1.-u.y);c=lin(texture(col,q).rgb);z=texture(oro,q).r;}
 else if(m==1){vec2 q=vec2((800.+(1.-u.y)*180.)/1780.,u.x);c=lin(texture(col,q).rgb);z=texture(oro,q).r;}
 else if(m==2){if(u.y<.012)c=base;else{vec2 q=vec2((1.-u.x)*800./1780.,1.-u.y);c=lin(texture(col,q).rgb);z=texture(oro,q).r;}}
 else if(m==3){c=lin(texture(pag,vec2(.5+u.x*.5,1.-u.y)).rgb);f=.02;}
 else if(m==4){c=lin(texture(pag,vec2(u.x*.5,1.-u.y)).rgb);f=.02;}
 else if(m==5){float n=h1(floor(u.y*260.))*.5+h1(floor(u.y*611.))*.5;c=canto*(.80+.26*n);f=.02;}
 else if(m==6){c=base*.55+vec3(.02,.008,.005);f=.02;}
 else if(m==7){c=ORO;z=1.;}
 else if(m==8)c=base*.8;
 else c=vec3(.01);
 vec3 r=mix(d*c+g*f,d*ORO*.22+g*ORO*1.05,z);o=vec4(revelar(r),1.)*al;}`;
const MAT={t:0,l:1,b:2,pd:3,pi:4,c:5,g:6,m:7,k:8,o:9};
/* ---- lo que se pinta sobre el libro: tela o piel, dorados y páginas ---- */
let ruido=null;const grano=()=>{if(ruido)return ruido;const[c,g]=cvs(512,512);for(const[n,a]of[[6,.5],[18,.35],[64,.3],[256,.22]]){const[k,q]=cvs(n,n),d=q.createImageData(n,n);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255*a}q.putImageData(d,0,0);g.imageSmoothingQuality='high';g.drawImage(k,0,0,512,512)}return ruido=c};
const FD='"IM Fell English",Georgia,serif',FT='"EB Garamond",Georgia,serif';
const lineas=(g,t,w)=>{const r=[];for(const p of String(t||'').split(/\s+/)){const u=r[r.length-1];if(u!=null&&g.measureText(u+' '+p).width<=w)r[r.length-1]=u+' '+p;else r.push(p)}return r.filter(Boolean)};
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const flor=(g,x,y,r,k=8)=>{for(let i=0;i<k;i++){const a=i*2*Math.PI/k,l=r*(i%2?.62:1);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a-.45)*l*.6,y+Math.sin(a-.45)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.quadraticCurveTo(x+Math.cos(a+.45)*l*.6,y+Math.sin(a+.45)*l*.6,x,y);g.fill()}};
const pintaTapas=(e,K=1)=>{const cv=()=>{const r=cvs(Math.round(1780*K),Math.round(1180*K));r[1].scale(K,K);return r},[c,g]=cv(),[o,q]=cv(),fo=e.color[0],P=e.portada,B=e.detras;g.fillStyle=fo;g.fillRect(0,0,1780,1180);q.fillStyle='#000';q.fillRect(0,0,1780,1180);
 const piel=(x,w)=>{g.save();g.beginPath();g.rect(x,0,w,1180);g.clip();g.globalCompositeOperation='overlay';g.globalAlpha=.34;for(const s of[1500,620])g.drawImage(grano(),x-60,-40,s,s*1.3);g.globalCompositeOperation='multiply';g.globalAlpha=.5;const k=g.createRadialGradient(x+w/2,590,200,x+w/2,590,860);k.addColorStop(0,'#fff');k.addColorStop(1,'#8a7a70');g.fillStyle=k;g.fillRect(x,0,w,1180);
  g.globalCompositeOperation='screen';g.globalAlpha=.05;g.strokeStyle='#c9a887';for(const l of[14,10,7,4]){g.lineWidth=l;g.strokeRect(x,0,w,1180)}g.restore()};
 q.fillStyle=q.strokeStyle='#fff';q.textAlign='center';
 if(P){g.fillStyle=e.lomo?.f||fo;g.fillRect(0,0,1780,1180);g.drawImage(P,980,0,800,1180)}else{piel(980,800);
  if(!e.cierre){const x=980;q.lineWidth=7;q.strokeRect(x+78,46,676,1088);q.lineWidth=2.5;q.strokeRect(x+94,62,644,1056);q.strokeRect(x+132,100,568,980);for(const X of[x+113,x+719])for(const Y of[81,1099])flor(q,X,Y,17);for(let i=1;i<12;i++)for(const Y of[81,1099]){q.beginPath();q.arc(x+113+i*606/12,Y,i%2?3:5,0,7);q.fill()}for(let i=1;i<20;i++)for(const X of[x+113,x+719]){q.beginPath();q.arc(X,81+i*1018/20,i%2?3:5,0,7);q.fill()}
   if(e.biblia){const X=x+416,Y=760;q.lineWidth=2.5;for(let k=0;k<48;k++){const a=k*Math.PI/24;if(Math.min(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))<.16)continue;q.beginPath();q.moveTo(X+Math.cos(a)*62,Y-40+Math.sin(a)*62);q.lineTo(X+Math.cos(a)*(k%2?138:112),Y-40+Math.sin(a)*(k%2?138:112));q.stroke()}q.fillRect(X-13,Y-170,26,390);q.fillRect(X-112,Y-53,224,26);for(const[a,b]of[[0,-178],[0,228],[-120,-40],[120,-40]]){q.beginPath();q.arc(X+a,Y+b,20,0,7);q.fill()}}
   let z=104,L;do{q.font='400 '+z+'px '+FD;L=lineas(q,e.titulo,520);z-=4}while(z>44&&(L.length>(e.biblia?2:4)||L.some(t=>q.measureText(t).width>530)));const y0=e.biblia?300:360-(L.length-1)*z*.5;L.forEach((t,i)=>q.fillText(t,x+416,y0+i*(z+8)));
   if(!e.biblia){flor(q,x+416,760,62,16);q.lineWidth=2.5;q.beginPath();q.arc(x+416,760,78,0,7);q.stroke();q.beginPath();q.arc(x+416,760,88,0,7);q.stroke();q.font='400 46px '+FD;lineas(q,e.autor,500).slice(0,2).forEach((t,i)=>q.fillText(t,x+416,980+i*50))}}
  else{q.lineWidth=3;q.strokeRect(980+92,40,660,1100);q.lineWidth=1.5;q.strokeRect(980+104,52,636,1076);q.font='400 112px '+FD;q.fillText(e.titulo,980+400,330);q.fillRect(980+290,366,220,3)}}
 if(B)g.drawImage(B,0,0,800,1180);else if(P){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.12;g.drawImage(grano(),0,0,800,1180);g.restore()}else{piel(0,800);q.lineWidth=5;q.strokeRect(46,46,676,1088);q.lineWidth=2;q.strokeRect(60,60,648,1060)}
 /* lomo */
 if(P){g.fillStyle=e.lomo?.f||fo;g.fillRect(800,0,180,1180)}else piel(800,180);
 {const G=P?g:q,t=P?(e.lomo?.t||'#f6ecd6'):'#fff';G.save();G.fillStyle=t;G.textAlign='center';G.textBaseline='middle';G.translate(890,P?590:520);G.rotate(Math.PI/2);let z=P?74:78;do G.font=(P?'700 '+z+'px '+FT:'400 '+z+'px '+FD);while(G.measureText(e.titulo).width>(P?980:640)&&(z-=3)>26);G.fillText(e.titulo,0,4);G.restore();
 if(!P){for(const y of[52,150,900,1010,1112]){q.fillRect(800,y,180,7);q.fillRect(800,y+13,180,2.5)}flor(q,890,101,24);flor(q,890,1061,24);if(!e.cierre)flor(q,890,955,30,16);else{q.fillRect(886,925,8,62);q.fillRect(868,942,44,8)}}}
 /* el oro viejo no es perfecto */
 q.save();q.globalCompositeOperation='multiply';q.globalAlpha=.42;q.drawImage(grano(),0,0,900,900);q.drawImage(grano(),880,0,900,900);q.drawImage(grano(),0,890,1780,900);q.restore();
 /* sobre tela clara el oro no se lee: se estampa en tinta granate */
 if(!P&&hex(fo).reduce((x,y)=>x+y)>1){const[k,z]=cvs(c.width,c.height),d=q.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i]*.93;d.data[i]=74;d.data[i+1]=16;d.data[i+2]=18}z.putImageData(d,0,0);g.drawImage(k,0,0,1780,1180);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.fillStyle='#000';q.fillRect(0,0,1780,1180)}
 return[c,o]};
const pintaPag=(e,c0)=>{const[c,g]=c0||cvs(MOV?1440:1800,MOV?1050:1312),w=c.width/2,h=c.height,K=w/720;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#f3e8cf';g.fillRect(0,0,w*2,h);g.globalCompositeOperation='multiply';g.globalAlpha=.10;g.drawImage(grano(),0,0,w*2,h);g.globalAlpha=1;
 for(const[x,s]of[[0,1],[w,-1]]){const q=g.createLinearGradient(x,0,x+w,0),a=['#e2cda2','#fffaf0','#fff'];(s>0?[[0,0],[.10,1],[1,2]]:[[0,2],[.90,1],[1,0]]).forEach(([p,k])=>q.addColorStop(p,a[k]));g.fillStyle=q;g.fillRect(x,0,w,h);const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#ead8b2');v.addColorStop(.07,'#fff');v.addColorStop(.93,'#fff');v.addColorStop(1,'#e6d2a8');g.fillStyle=v;g.fillRect(x,0,w,h)}
 g.globalCompositeOperation='source-over';g.setTransform(K,0,0,K,0,0);g.textBaseline='alphabetic';
 if(e.ex!=null){g.textAlign='center';g.strokeStyle=g.fillStyle='#6d1a20';g.lineWidth=2.2;g.strokeRect(150,240,410,500);g.lineWidth=1;g.strokeRect(161,251,388,478);flor(g,355,390,70,16);g.lineWidth=1.6;g.beginPath();g.arc(355,390,86,0,7);g.stroke();g.font='italic 400 44px '+FD;g.fillText('Ex libris',355,560);g.font='400 60px '+FD;g.fillText('Hugo',355,632);g.fillStyle='#4a3020';g.font='italic 500 29px '+FT;g.fillText(e.ex,355,694)}
 if(e.pag){const x=720+78;g.textAlign='left';g.fillStyle='#6d1a20';g.font='400 64px '+FD;g.fillText(e.pag.n,x,170);g.fillStyle='#b98a3e';g.fillRect(x,196,540,2.6);g.fillRect(x,203,540,1.2);g.fillStyle='#2c1a10';g.font='500 45px '+FT;e.pag.l.forEach((s,i)=>g.fillText(s,x,290+i*66))}
 return[c,g]};
/* ---------- el motor ---------- */
const crea=(cv,base='tomo/')=>{let gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
 const JU={},pone=()=>{const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));['pa','pb','qa','qb','uv'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);const U={};for(const n of['t','ra','rb','cu','gi','ta','tb','fa','fb','col','oro','pag','m','cd','cn','base','canto','al','pxa','pxb'])U[n]=gl.getUniformLocation(p,n);['fa','fb','col','oro','pag'].forEach((n,i)=>gl.uniform1i(U[n],i));return U};let U=pone();
 const tex=(im,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const an=mip&&gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
 const juego=async v=>{if(JU[v])return JU[v];const q=JU[v]={v};q.listo=(async()=>{const[J,G]=await Promise.all([fetch(base+v+'/forma.json').then(r=>{if(!r.ok)throw Error(v);return r.json()}),fetch(base+v+'/geo.bin').then(r=>{if(!r.ok)throw Error(v);return r.arrayBuffer()})]);q.J=J;q.G=G;q.k={};J.f.forEach((n,i)=>q.k[n]=i);q.sube=()=>{q.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bufferData(gl.ARRAY_BUFFER,G,gl.STATIC_DRAW);q.ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q.ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(J.uv),gl.STATIC_DRAW);q.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(J.i),gl.STATIC_DRAW)};q.sube();q.nO=J.f.filter(n=>n[0]==='O').length;return q})();q.listo.catch(()=>delete JU[v]);return q.listo};
 /* fotogramas: se bajan antes de hacer falta y se turnan en la memoria */
 const F=new Map(),TOPE=MOV?13:20;let subida=0,reloj=0;
 const baja=(v,n)=>{const k=v+'/'+n;let q=F.get(k);if(!q){q={u:++reloj};F.set(k,q);q.pr=fetch(base+k+'.webp').then(r=>{if(!r.ok)throw Error(k);return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{q.im=i;q.w=i.width;q.h=i.height},e=>{F.delete(k);console.error('tomo',k)})}q.u=++reloj;return q};
 const usa=(v,n)=>{const q=F.get(v+'/'+n);if(!q)return null;q.u=++reloj;if(!q.t&&q.im){if(subida>1)return null;subida++;q.t=tex(q.im);q.im.close?.();q.im=null}return q.t?q:null};
 const cuida=()=>{if(F.size<=TOPE)return;for(const[k,q]of[...F].sort((a,b)=>a[1].u-b[1].u)){if(F.size<=TOPE)break;if(q.t||q.im){if(q.t)gl.deleteTexture(q.t);q.im?.close?.();F.delete(k)}}};
 let E=null;const suelta=e=>{if(e)for(const k of['tc','to','tp'])if(e[k])gl.deleteTexture(e[k])};
 const viste=e=>{const f=[e.titulo,e.autor,e.color+'',e.portada?.src?.length||0,e.detras?.src?.length||0,e.lomo?.f,e.v].join('|');if(E&&E.f===f){E.e=e;return paginas(e)}suelta(E);const[c,o]=pintaTapas(e,e.corto?.4:1);E={e,f,v:e.v||'l',tc:tex(c,1),to:tex(o,1),base:hex(e.portada?(e.lomo?.f||e.color[0]):e.color[0])};E.cp=e.corto?cvs(2,2):pintaPag(e);E.tp=tex(E.cp[0],1);E.fp=JSON.stringify([e.pag,e.ex])};
 const paginas=e=>{const f=JSON.stringify([e.pag,e.ex]);if(!E||E.fp===f)return;E.fp=f;Object.assign(E.e,{pag:e.pag,ex:e.ex});pintaPag(E.e,E.cp);gl.deleteTexture(E.tp);E.tp=tex(E.cp[0],1)};
 const nomT=i=>'T'+String((i%36+36)%36).padStart(2,'0'),nomO=(q,i)=>i<=0?'T02':'O'+String(Math.min(q.nO,i)).padStart(2,'0');
 /* postura: fase 'T' con x en decenas de grado, o 'O' con x de 0 a 1 */
 const cerca=(q,f,i)=>{for(let d=0;d<(f==='T'?18:q.nO+1);d++)for(const s of d?[-1,1]:[1]){const n=f==='T'?nomT(i+s*d):nomO(q,i+s*d),t=usa(q.v,n);if(t)return[n,t]}return null};
 let lasts='';
 const pinta=(q,f,x,cu,gi,luz,al=1)=>{const i=Math.floor(x+1e-4),t=Math.max(0,x-i),no=k=>f==='T'?nomT(k):nomO(q,k),A=no(i),B=no(i+1);let a=usa(q.v,A),b=t>.001?usa(q.v,B):a,na=A,nb=t>.001?B:A;let m=t;
  if(!a&&!b){const c=cerca(q,f,Math.round(x))||(f==='O'?cerca(q,'T',2):null);if(!c)return false;[na,a]=c;nb=na;b=a;m=0}else if(!a){a=b;na=nb;m=1}else if(!b){b=a;nb=na;m=0}
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);const S=q.J.n*8;gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);[A,t>.001?B:A,na,nb].forEach((n,k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.SHORT,true,0,q.k[n]*S)});gl.bindBuffer(gl.ARRAY_BUFFER,q.ub);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);
  [a.t,b.t,E.tc,E.to,E.tp].forEach((x,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,x)});gl.uniform1f(U.t,t>.001?t:0);gl.uniform2f(U.ta,m,0);gl.uniform4f(U.ra,...q.J.r[q.k[na]]);gl.uniform4f(U.rb,...q.J.r[q.k[nb]]);gl.uniform4f(U.cu,...cu);gl.uniform2f(U.gi,Math.cos(gi),Math.sin(gi));gl.uniform2f(U.pxa,2/a.w,2/a.h);gl.uniform2f(U.pxb,2/b.w,2/b.h);gl.uniform3f(U.cd,...luz.d);gl.uniform3f(U.cn,...luz.n);gl.uniform3f(U.base,...E.base);gl.uniform3f(U.canto,.72,.60,.42);gl.uniform1f(U.al,al);
  for(const[n,o,c]of q.J.p){gl.uniform1i(U.m,MAT[n]);gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_SHORT,o*2)}return true};
 const mide=(pr=Math.min(devicePixelRatio||1,2))=>{const w=Math.round(innerWidth*pr),h=Math.round(innerHeight*pr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
 let limpio=true;const borra=()=>{if(limpio)return;limpio=true;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
 const Q=e=>JU[e.v||'l']?.G?JU[e.v||'l']:null;
 const M={gl,juego,viste,paginas,borra,mide,HERO,
  /* deja bajados los fotogramas de un tramo del vuelo */
  prepara(e,desde=90){juego(e.v||'l').then(q=>{for(let g=Math.ceil(desde/10);g>=1;g--)baja(q.v,nomT(g))}).catch(()=>{})},
  abrira(e){const q=Q(e);if(q)for(let i=1;i<=q.nO;i+=i<4?1:2)baja(q.v,nomO(q,i))},
  /* p: vuelo 0–1; o: abrir 0–1; ini/fin/abi: {x,y,h} en píxeles, centro y alto del libro cerrado */
  dibuja({e,p,o,yaw=0,t=0,ini,fin,abi,luz,desde=90,quieto,al=1,sale=0,corte=0}){subida=0;const q=Q(e);if(!q||!E||E.e!==e&&E.v!==(e.v||'l')){borra();return false}
   const w=innerWidth,h=innerHeight,k=s5(sale?.14:0,1,p),hondo=sale?sale*(1-ss(0,.24,p)):0,va=quieto?0:ss(.8,1,p)*(1-ss(0,.25,o)),ang=mix(desde,HERO,s5(.10,.94,p))+yaw+va*2.6*Math.sin(t*.62);
   let x=mix(ini.x,fin.x,k),y=mix(ini.y,fin.y,k)-Math.sin(Math.PI*k)*h*.03,H_=Math.exp(mix(Math.log(ini.h),Math.log(fin.h),s5(sale?.14:.02,1,p)));y+=hondo;const z=s5(0,.92,o);x=mix(x,abi.x,z);y=mix(y,abi.y,z);H_=mix(H_,abi.h,z);y+=(quieto?0:Math.sin(t*1.05)*h*.0045*ss(.85,1,p));
   const f=o>0?'O':'T',X=o>0?o*q.nO:ang/10;if(f==='T'){for(const d of[0,1,-1])baja(q.v,nomT(Math.floor(X+.001)+d));if(p<1)for(let j=Math.floor(X);j>Math.max(0,X-4);j--)baja(q.v,nomT(j))}else for(let d=-1;d<6;d++)baja(q.v,nomO(q,Math.floor(X)+d));cuida();
   gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);limpio=false;const s=H_/H;M.caja={x:x-.23*s*(o>.5?1:.55),y:y-.16*s,w:.46*s*(o>.5?1:.55),h:.32*s};
   /* sale de dentro del cofre: lo que queda por debajo del borde no se ve */
   if(hondo>0){const c=Math.round((1-corte/h)*cv.height);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,c,cv.width,cv.height-c)}
   const hecho=pinta(q,f,X,[x/w*2-1,1-y/h*2,s/w*2,s/h*2],quieto?0:Math.sin(Math.PI*k)*-.05,luz,al);gl.disable(gl.SCISSOR_TEST);return hecho},
  listoYa(e,x,f='O'){const q=Q(e);if(!q)return false;const i=Math.floor(x);const n=k=>f==='T'?nomT(k):nomO(q,k);const si=k=>{const z=F.get(q.v+'/'+k);return!!(z&&(z.t||z.im))};return si(n(i))&&si(n(i+1))},
  /* el lomo de un libro como imagen, para la estantería del móvil */
  async lomo(e,w,h,luz,pr=Math.min(devicePixelRatio||1,3)){const q=await juego(e.v||'l');await baja(q.v,'T09').pr;const a=cv.width,b=cv.height,an=E;E=null;viste({...e,corto:1});subida=0;cv.width=Math.round(w*pr);cv.height=Math.round(h*pr);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const s=h/.3055;const ok=pinta(q,'T',9,[0,0,s/w*2,s/h*2],0,luz);const[c,g]=cvs(cv.width,cv.height);g.drawImage(cv,0,0);suelta(E);E=an;cv.width=a;cv.height=b;limpio=true;return ok?c:null}};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();M.roto=true});cv.addEventListener('webglcontextrestored',()=>{U=pone();F.clear();for(const k in JU)JU[k].sube?.();const e=E?.e;E=null;if(e)viste(e);M.roto=false;limpio=false});
 return M};
return{crea,s5,ss,mix,HERO,H,W,D}})();
