'use strict';
/* ---------- Småting ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const nf=n=>Math.round(n).toLocaleString('nb-NO');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const framed=(()=>{try{return self!==top}catch{return true}})();

/* ---------- Innstillinger ---------- */
const DEFAULTS={pxmm:160/25.4,calibrated:false,brand:'hama',special:false,owned:{},ownedOnly:false,favs:[],theme:'auto',hue:8,
 boards:[{id:'b29',n:'Stor firkant',w:29,h:29,pitch:5,mw:145,mh:145},{id:'b14',n:'Liten firkant',w:14,h:14,pitch:5,mw:70,mh:70}],board:'b29',
 look:'bead',light:true,symbols:false,empty:true,mirror:false,guides:true,nudge:[0,0],sound:true,speak:false,wakeAlways:false,shop:[],seenLock:false};
let S={...DEFAULTS};
try{S={...DEFAULTS,...JSON.parse(localStorage.getItem('pearly')||'{}')}}catch{}
const save=()=>{try{localStorage.setItem('pearly',JSON.stringify(S))}catch{}};
const board=()=>S.boards.find(b=>b.id===S.board)||S.boards[0];

/* ---------- Lokal database: egne mønstre, framdrift, bilder ---------- */
const DB={db:null,mem:{patterns:new Map,progress:new Map,photos:new Map},
 async open(){try{this.db=await new Promise((ok,no)=>{const r=indexedDB.open('pearly',1);
   r.onupgradeneeded=()=>{for(const s of['patterns','progress','photos'])r.result.createObjectStore(s,{keyPath:'id'})};
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});navigator.storage?.persist?.().catch(()=>{})}catch{this.db=null}},
 run(s,mode,f){return new Promise((ok,no)=>{const t=this.db.transaction(s,mode),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)})},
 all(s){return this.db?this.run(s,'readonly',o=>o.getAll()):Promise.resolve([...this.mem[s].values()])},
 get(s,id){return this.db?this.run(s,'readonly',o=>o.get(id)):Promise.resolve(this.mem[s].get(id))},
 put(s,v){if(!this.db){this.mem[s].set(v.id,v);return Promise.resolve()}return this.run(s,'readwrite',o=>o.put(v))},
 del(s,id){if(!this.db){this.mem[s].delete(id);return Promise.resolve()}return this.run(s,'readwrite',o=>o.delete(id))}};

/* ---------- Farger ---------- */
const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
const lin=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
function lab(r,g,b){const R=lin[r],G=lin[g],B=lin[b],
 l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B),m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B),s=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);
 return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const dist=(a,b)=>{const L=a[0]-b[0],A=a[1]-b[1],B=a[2]-b[2];return L*L+2.6*(A*A+B*B)};
const dark=h=>lab(...rgb(h))[0]<.62;
let PAL=[],palKey='';
function allColors(){return BRANDS[S.brand].c.map(([code,n,hex,sp])=>({code,n,hex,sp,lab:lab(...rgb(hex))}))}
function palette(){const own=S.owned[S.brand]||[],k=S.brand+S.special+S.ownedOnly+own.join();
 if(k!==palKey){palKey=k;PAL=allColors().filter(c=>(S.special||!c.sp||(S.ownedOnly&&own.includes(c.code)))&&(!S.ownedOnly||!own.length||own.includes(c.code)));if(!PAL.length)PAL=allColors();hexCache.clear()}return PAL}
const hexCache=new Map;
function nearest(l,pal){let b=0,d=1e9;for(let i=0;i<pal.length;i++){const q=dist(l,pal[i].lab);if(q<d){d=q;b=i}}return b}
function beadFor(hex){const p=palette();let c=hexCache.get(hex);if(!c){c=(S.ownedOnly?null:allColors().find(x=>x.hex===hex))||p[nearest(lab(...rgb(hex)),p)];hexCache.set(hex,c)}return c}

/* ---------- Mønster ----------
   Lagret: {i,n,c,s,w,h,t,k,p:[hex],d:"RLE"} der '.' er tom og a,b,c… er plass i p.
   Egne mønstre har g (tall per perle, 255 = tom) i stedet for d, så de kan ha flere enn 26 farger. */
function grid(p){if(p.g)return p.g;const g=new Uint8Array(p.w*p.h).fill(255);let i=0,n=0;
 for(let k=0;k<p.d.length;k++){const c=p.d.charCodeAt(k);if(c>=48&&c<58){n=n*10+c-48;continue}const m=n||1;n=0;if(c!==46)g.fill(c-97,i,i+m);i+=m}
 return p.g=g}
function countBeads(p){if(p.cnt==null){let n=0;for(const v of grid(p))if(v!==255)n++;p.cnt=n}return p.cnt}
/* Oversett til perlefarger fra valgt merke. x = forstørrelse (1–4) */
const SYM='ABCDEFGHJKLMNPRSTUVWXYZ23456789abcdefghkmnpqrstuvwxyz';
function beads(p,x=1,mirror=false){const g=grid(p),m=p.p.map(beadFor),colors=[],at=new Map,idx=m.map(c=>{if(!at.has(c.code)){at.set(c.code,colors.length);colors.push({...c,count:0})}return at.get(c.code)});
 const w=p.w*x,h=p.h*x,o=new Uint8Array(w*h).fill(255);
 for(let y=0;y<h;y++)for(let z=0;z<w;z++){const v=g[(y/x|0)*p.w+((mirror?w-1-z:z)/x|0)];if(v!==255){o[y*w+z]=idx[v];colors[idx[v]].count++}}
 const order=colors.map((c,i)=>i).filter(i=>colors[i].count).sort((a,b)=>colors[b].count-colors[a].count),re=new Uint8Array(256).fill(255);order.forEach((i,k)=>re[i]=k);
 for(let i=0;i<o.length;i++)o[i]=re[o[i]];
 return{w,h,g:o,colors:order.map((i,k)=>({...colors[i],sym:SYM[k]||'?'}))}}
function level(p){const n=countBeads(p),c=p.p.length;return n<110&&c<7?0:n<420&&c<10?1:2}
const LEVELS=['Lett','Middels','Krevende'];
const sizeOf=p=>{const m=Math.max(p.w,p.h);return m<=14?0:m<=29?1:2};

/* ---------- Tegne perler ---------- */
function shade(hex,k){const[r,g,b]=rgb(hex),f=v=>clamp(Math.round(k>0?v+(255-v)*k:v*(1+k)),0,255);return`rgb(${f(r)},${f(g)},${f(b)})`}
function drawBead(c,x,y,s,hex,look='bead',hole='rgba(0,0,0,.28)'){const r=s*.47;c.fillStyle='#'+hex;
 if(look==='square'){c.fillRect(x-s/2+.25,y-s/2+.25,s-.5,s-.5);return}
 if(look==='ring'){c.lineWidth=s*.2;c.strokeStyle='#'+hex;c.beginPath();c.arc(x,y,r-s*.1,0,7);c.stroke();return}
 c.beginPath();c.arc(x,y,r,0,7);c.fill();if(s<5)return;
 if(s>11){c.lineWidth=s*.07;c.strokeStyle=shade(hex,-.18);c.beginPath();c.arc(x,y,r-s*.035,.5,2.7);c.stroke();c.strokeStyle=shade(hex,.45);c.beginPath();c.arc(x,y,r-s*.07,3.6,5.2);c.stroke()}
 c.fillStyle=hole;c.beginPath();c.arc(x,y,s*.17,0,7);c.fill()}
function fitCanvas(cv,w,h){const d=Math.min(devicePixelRatio||1,3);cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return c}
function paint(cv,b,w,h=w,look='bead'){const c=fitCanvas(cv,w,h),s=Math.min(w/b.w,h/b.h),ox=(w-s*b.w)/2,oy=(h-s*b.h)/2;
 for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const v=b.g[y*b.w+x];if(v!==255)drawBead(c,ox+(x+.5)*s,oy+(y+.5)*s,s,b.colors[v].hex,look)}return{s,ox,oy}}

/* ---------- Bilde til perler ---------- */
function convert(img,crop,W,H,o){ // crop i bildepiksler {x,y,w,h}
 const k=o.mode==='photo'?4:o.mode==='grid'?9:8,cw=W*k,ch=H*k,cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
 const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingQuality='high';c.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,cw,ch);
 const d=c.getImageData(0,0,cw,ch).data,br=o.bright/100,co=1+o.contrast/100,sa=1+o.sat/100;
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];const l=.3*r+.59*g+.11*b;r=l+(r-l)*sa;g=l+(g-l)*sa;b=l+(b-l)*sa;
  d[i]=(r-128)*co+128+br*128;d[i+1]=(g-128)*co+128+br*128;d[i+2]=(b-128)*co+128+br*128}
 const px=new Float32Array(W*H*3),on=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,n=0,a=0,bins=null,tot=0;
  if(o.mode==='art')bins=new Map;
  const m=o.mode==='grid'?3:0; // rutenett: bare midten av hver rute
  for(let j=m;j<k-m;j++)for(let i=m;i<k-m;i++){const q=((y*k+j)*cw+x*k+i)*4;tot++;if(d[q+3]<128)continue;a++;
   if(bins){const key=(d[q]>>4)<<8|(d[q+1]>>4)<<4|d[q+2]>>4,e=bins.get(key)||[0,0,0,0];e[0]++;e[1]+=d[q];e[2]+=d[q+1];e[3]+=d[q+2];bins.set(key,e)}
   else{r+=lin[d[q]];g+=lin[d[q+1]];b+=lin[d[q+2]];n++}}
  const z=y*W+x;on[z]=a>=tot/2?1:0;if(!on[z])continue;
  if(bins){let e=null;for(const v of bins.values())if(!e||v[0]>e[0])e=v;px[z*3]=e[1]/e[0];px[z*3+1]=e[2]/e[0];px[z*3+2]=e[3]/e[0]}
  else{const s=v=>{v/=n;return 255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)};px[z*3]=s(r);px[z*3+1]=s(g);px[z*3+2]=s(b)}}
 const L=z=>lab(clamp(px[z*3]|0,0,255),clamp(px[z*3+1]|0,0,255),clamp(px[z*3+2]|0,0,255));
 if(o.cut>0){ // fjern bakgrunn: flom inn fra kantene så lenge fargen ligner
  const t=(o.cut/100*.42)**2,st=[],seen=new Uint8Array(W*H);
  const cs=[0,W-1,(H-1)*W,W*H-1].map(L);
  const ok=z=>on[z]&&cs.some(q=>dist(L(z),q)<t);
  for(let x=0;x<W;x++)st.push(x,(H-1)*W+x);for(let y=0;y<H;y++)st.push(y*W,y*W+W-1);
  while(st.length){const z=st.pop();if(seen[z])continue;seen[z]=1;if(on[z]&&!ok(z))continue;on[z]=0;const x=z%W;if(x)st.push(z-1);if(x<W-1)st.push(z+1);if(z>=W)st.push(z-W);if(z<W*(H-1))st.push(z+W)}}
 let pal=palette();const labs=[],cnt=new Array(pal.length).fill(0);
 for(let z=0;z<W*H;z++)if(on[z]){const l=L(z);labs.push([z,l]);cnt[nearest(l,pal)]++}
 let use=cnt.map((n,i)=>i).filter(i=>cnt[i]);
 if(use.length>o.colors){ // slå sammen den fargen det koster minst å miste
  const n=Object.fromEntries(use.map(i=>[i,cnt[i]]));
  while(use.length>o.colors){let best=null;for(const a of use){let bd=1e9,bi;for(const b of use)if(a!==b){const q=dist(pal[a].lab,pal[b].lab);if(q<bd){bd=q;bi=b}}const cost=bd*n[a];if(!best||cost<best[0])best=[cost,a,bi]}
   n[best[2]]+=n[best[1]];use=use.filter(i=>i!==best[1])}}
 pal=use.map(i=>pal[i]);const g=new Uint8Array(W*H).fill(255);if(!pal.length)return{w:W,h:H,p:[],g};
 if(o.dither){const e=new Float32Array(px);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=y*W+x;if(!on[z])continue;const v=[0,1,2].map(i=>clamp(e[z*3+i],0,255)),i=nearest(lab(v[0]|0,v[1]|0,v[2]|0),pal);g[z]=i;const q=rgb(pal[i].hex);
   for(let c3=0;c3<3;c3++){const er=(v[c3]-q[c3])*.8;for(const[dx,dy,f]of[[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]]){const X=x+dx,Y=y+dy;if(X>=0&&X<W&&Y<H)e[(Y*W+X)*3+c3]+=er*f}}}}
 else for(const[z,l]of labs)g[z]=nearest(l,pal);
 return{w:W,h:H,p:pal.map(c=>c.hex),g}}

/* ---------- Skjermen holder seg våken ---------- */
const Wake={want:false,lock:null,vid:null,mode:'av',
 async on(){this.want=true;await this.get()},
 async get(){if(!this.want||document.hidden)return;if(this.lock&&!this.lock.released)return;
  try{this.lock=await navigator.wakeLock.request('screen');this.mode='lås';this.lock.addEventListener('release',()=>{if(this.want&&!document.hidden)setTimeout(()=>this.get(),400)});this.vid?.pause()}
  catch{try{if(!this.vid){const v=document.createElement('video');v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.title='Holder skjermen våken';for(const s of NOSLEEP){const q=document.createElement('source');q.src=s;q.type=s.slice(5,s.indexOf(';'));v.append(q)}
     v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';document.body.append(v);this.vid=v}
    await this.vid.play();this.mode='video'}catch{this.mode='feil'}}
  document.dispatchEvent(new Event('wake'))},
 off(){if(S.wakeAlways)return;this.want=false;this.lock?.release().catch(()=>{});this.lock=null;this.vid?.pause();this.mode='av'}};
document.addEventListener('visibilitychange',()=>Wake.get());

/* ---------- Lyd, tale, vibrasjon ---------- */
let AC;function plopp(f=520,v=.16){if(!S.sound)return;try{AC=AC||new(window.AudioContext||webkitAudioContext);const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f*.55,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.14)}catch{}}
const buzz=ms=>{try{navigator.vibrate?.(ms)}catch{}};
function say(t){if(!S.speak||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='nb-NO';const v=speechSynthesis.getVoices().find(v=>/^n[bo]/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}

/* ---------- Lagre og dele filer ---------- */
let dl=null;if(framed)Promise.resolve(window.claude?.use?.('downloads')).then(d=>dl=d).catch(()=>{});
const canShare=()=>{try{return!framed&&!!navigator.canShare?.({files:[new File(['a'],'a.png',{type:'image/png'})]})}catch{return false}};
async function saveFile(blob,name){if(dl){await dl.save({filename:name,data:blob});return true}
 if(framed){toast('Nedlasting virker i den installerte appen');return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);return true}
async function shareFile(blob,name,text){try{await navigator.share({files:[new File([blob],name,{type:blob.type})],text})}catch(e){if(e.name!=='AbortError')saveFile(blob,name)}}
const toBlob=(cv,t='image/png',q)=>new Promise(r=>cv.toBlob(r,t,q));
const fname=n=>n.toLowerCase().replace(/[^a-z0-9æøå]+/g,'-').replace(/^-|-$/g,'')||'monster';
