'use strict';
/* ---------- Bilde til perler ---------- */
async function loadImage(blob){const bmp=await createImageBitmap(blob,{imageOrientation:'from-image'}),k=Math.min(1,1800/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.max(1,bmp.width*k|0);c.height=Math.max(1,bmp.height*k|0);const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(bmp,0,0,c.width,c.height);return c}
async function importer(blob){
 if(!(blob instanceof Blob)){const s=sheet('Bilde til perler',`<div class="stack"><p class="muted">Tydelige motiver med få farger gir finest perling. Et ferdig perlemønster med rutenett fungerer også.</p><label class="btn big">${icon('image')}Velg bilde<input type="file" accept="image/*" id="f1" hidden></label><label class="btn big tonal">${icon('photo-camera')}Ta bilde<input type="file" accept="image/*" capture="environment" id="f2" hidden></label></div>`);
  const f=e=>{const b=e.target.files[0];if(b){pop(s);importer(b)}};$('#f1',s).onchange=f;$('#f2',s).onchange=f;return}
 let img;try{img=await loadImage(blob)}catch{toast('Klarte ikke å lese bildet. Prøv en JPG- eller PNG-fil.');return}
 const B=board(),o={mode:'photo',bright:0,contrast:8,sat:12,colors:16,dither:false,cut:0};let W=B.w,H=B.h,size='1',z=1,cx,cy,out=null;
 { // få ulike farger tyder på en tegning
  const t=document.createElement('canvas');t.width=t.height=48;const q=t.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(img,0,0,48,48);const d=q.getImageData(0,0,48,48).data,n=new Map;for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4;n.set(k,(n.get(k)||0)+1)}let top=[...n.values()].sort((a,b)=>b-a).slice(0,12).reduce((a,b)=>a+b,0);if(top>48*48*.8)o.mode='art'}
 const s=full('Bilde til perler',`<button class="ib" id="rot" aria-label="Roter bildet">${icon('restart-alt')}</button>`,`<div class="body"><div class="conv"><div class="stack"><div class="pair"><figure><div class="crop" id="crop"><canvas></canvas></div>Dra og klyp for utsnitt</figure><figure><canvas class="beadcv" id="res2"></canvas><span class="num" id="sum"></span></figure></div>${slider('zm','Zoom',0,100,50)}</div>
 <div class="stack"><div><p class="muted" style="margin-bottom:6px">Størrelse</p>${seg('sz',[['1','Ett brett'],['k','Flere flak'],['f','Fri']],'1')}<div id="flk" hidden style="margin-top:12px">${slider('kx','Brett bortover',1,8,2)}${slider('ky','Brett nedover',1,8,2)}<p class="muted" id="kt" style="font-size:14px"></p></div><div id="free" hidden style="margin-top:12px">${slider('fw','Perler i bredden',6,232,W)}${slider('fh','Perler i høyden',6,232,H)}<button class="btn tonal" id="asp">${icon('crop')}Bruk bildets form</button></div></div>
 <div><p class="muted" style="margin-bottom:6px">Hva slags bilde er det?</p>${seg('md',[['photo','Foto'],['art','Tegning'],['grid','Rutemønster']],o.mode)}</div>
 ${slider('nc','Antall farger',2,40,o.colors)}${slider('cu','Fjern bakgrunn',0,100,0)}${slider('br','Lysstyrke',-50,50,0)}${slider('co','Kontrast',-50,80,o.contrast)}${slider('sa','Fargestyrke',-100,100,o.sat)}
 ${sw('di','Myke overganger',false,'Blander perler for å etterligne mellomtoner. Best på store bilder.')}${sw('oo','Bruk bare farger jeg har',S.ownedOnly,(S.owned[S.brand]||[]).length?BRANDS[S.brand].n:'Huk av fargene dine under Perler først')}</div></div></div>`,`<button class="btn tonal" id="ied">${icon('edit')}Rediger</button><button class="btn" id="isv" style="flex:1.6">${icon('check')}Lagre mønster</button>`);
 const box=$('#crop',s),cv=$('canvas',box),rs=$('#res2',s);let bw,bh;
 const cover=()=>Math.min(img.width,img.height*W/H),contain=()=>Math.max(img.width,img.height*W/H);
 const cw=()=>{const a=contain()*1.08,b=Math.min(cover(),a)/6;return a*(b/a)**z};
 const setCover=()=>{const a=contain()*1.08,b=Math.min(cover(),a)/6;z=clamp(Math.log(cover()/a)/Math.log(b/a),0,1);cx=img.width/2;cy=img.height/2;const r=$('#zm',s);r.value=z*100;r._f();lbl()};
 const lbl=()=>$('[data-for=zm]',s).textContent=Math.round(z*100)+' %';
 const size2=()=>{const pw=(innerWidth>=840?box.closest('.stack').clientWidth:s.clientWidth-32)/2-5,mh=innerHeight*.42;bw=Math.min(pw,mh*W/H);bh=bw*H/W;draw()};
 const crop=()=>{const w=cw();return{x:cx-w/2,y:cy-w*H/W/2,w,h:w*H/W}};
 let tm;function draw(){const c=fitCanvas(cv,bw,bh),q=crop(),k=bw/q.w;c.imageSmoothingQuality='high';c.drawImage(img,-q.x*k,-q.y*k,img.width*k,img.height*k);clearTimeout(tm);tm=setTimeout(calc,W*H>6000?160:50)}
 function calc(){out=convert(img,crop(),W,H,o);const b=beads(out),T=tiles(b,B);T.length>1&&size!=='1'&&b.w%B.w===0&&b.h%B.h===0?paintTiles(rs,b,B,T,bw):paint(rs,b,bw,bh);const n=b.colors.reduce((a,c)=>a+c.count,0);$('#sum',s).textContent=`${W} × ${H}, ${nf(n)} perler, ${b.colors.length} farger`}
 const P=new Map;let last;
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);last=null};
 box.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);const a=[...P.values()],mx=a.reduce((t,q)=>t+q[0],0)/a.length,my=a.reduce((t,q)=>t+q[1],0)/a.length,d=a.length>1?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0;
  if(last&&last.n===a.length){const k=cw()/bw;cx=clamp(cx-(mx-last.mx)*k,0,img.width);cy=clamp(cy-(my-last.my)*k,0,img.height);if(d&&last.d)zoom(Math.log(d/last.d)/3.2)}last={mx,my,d,n:a.length};draw()};
 box.onpointerup=box.onpointercancel=e=>{P.delete(e.pointerId);last=null};const zoom=q=>{z=clamp(z+q,0,1);const r=$('#zm',s);r.value=z*100;r._f();lbl()};box.addEventListener('wheel',e=>{e.preventDefault();zoom(-e.deltaY/1500);draw()},{passive:false});
 $('#zm',s).oninput=e=>{z=e.target.value/100;lbl();draw()};
 const setSz=(w,h)=>{W=clamp(Math.round(w),6,232);H=clamp(Math.round(h),6,232);for(const[i,v]of[['fw',W],['fh',H]]){const r=$('#'+i,s);r.value=v;r._f();$(`[data-for=${i}]`,s).textContent=v}setCover();size2()};
 const mkx=Math.max(1,Math.min(8,Math.floor(232/B.w))),mky=Math.max(1,Math.min(8,Math.floor(232/B.h)));for(const[i,m]of[['kx',mkx],['ky',mky]])$('#'+i,s).max=m;let kx=Math.min(2,mkx),ky=Math.min(mky,Math.max(1,Math.round(2*B.w*img.height/img.width/B.h)));
 const flak=()=>{for(const[i,v]of[['kx',kx],['ky',ky]]){const r=$('#'+i,s);r.value=v;r._f();$(`[data-for=${i}]`,s).textContent=v}$('#kt',s).textContent=`${kx*ky} flak à ${B.w} × ${B.h}. Ferdig størrelse ${(kx*B.w*B.pitch/10).toLocaleString('nb-NO')} × ${(ky*B.h*B.pitch/10).toLocaleString('nb-NO')} cm.`;setSz(kx*B.w,ky*B.h)};
 onSeg(s,'sz',v=>{size=v;$('#free',s).hidden=v!=='f';$('#flk',s).hidden=v!=='k';if(v==='1')setSz(B.w,B.h);if(v==='k')flak()});$('#kx',s).oninput=e=>{kx=+e.target.value;flak()};$('#ky',s).oninput=e=>{ky=+e.target.value;flak()};
 $('#fw',s).oninput=e=>setSz(+e.target.value,H);$('#fh',s).oninput=e=>setSz(W,+e.target.value);$('#asp',s).onclick=()=>setSz(W,W*img.height/img.width);
 onSeg(s,'md',v=>{o.mode=v;draw()});for(const[i,k]of[['nc','colors'],['cu','cut'],['br','bright'],['co','contrast'],['sa','sat']])$('#'+i,s).oninput=e=>{o[k]=+e.target.value;$(`[data-for=${i}]`,s).textContent=e.target.value;draw()};
 onSw(s,'di',v=>{o.dither=v;draw()});onSw(s,'oo',v=>{S.ownedOnly=v;save();draw()});
 $('#rot',s).onclick=()=>{const c=document.createElement('canvas');c.width=img.height;c.height=img.width;const q=c.getContext('2d');q.translate(c.width,0);q.rotate(Math.PI/2);q.drawImage(img,0,0);img=c;setCover();draw()};
 const make=()=>{clearTimeout(tm);calc();return{i:uid(),n:(blob.name||'').replace(/\.\w+$/,'').replace(/^(img|image|screenshot|pxl)?[\W\d_]*$/i,'')||'Fra bilde',s:'egen',c:'egen',t:[],...trim(out)}};
 $('#isv',s).onclick=async()=>{const p=make();if(!countBeads(p)){toast('Mønsteret er tomt. Skru ned «Fjern bakgrunn».');return}await keep(p);pop(s);toast('Mønsteret er lagret i Mine');plopp(800);detail(p)};$('#ied',s).onclick=()=>{const p=make();pop(s);editor(p)};
 setCover();size2()}
function trim(p){let a=p.w,b=0,c=p.h,d=0;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(p.g[y*p.w+x]!==255){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}if(a>b)return{w:p.w,h:p.h,p:p.p,g:p.g};
 const w=b-a+1,h=d-c+1,g=new Uint8Array(w*h),m=new Map,q=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=p.g[(y+c)*p.w+x+a];if(v===255){g[y*w+x]=255;continue}if(!m.has(v)){m.set(v,q.length);q.push(p.p[v])}g[y*w+x]=m.get(v)}return{w,h,p:q,g}}

/* ---------- Tegnebrettet ---------- */
function editor(src){const B=board(),W=src?Math.max(src.w,Math.ceil(src.w/B.w)*B.w):B.w,H=src?Math.max(src.h,Math.ceil(src.h/B.h)*B.h):B.h;
 const all=palette();let cols=[],g=new Uint8Array(W*H).fill(255),undo=[],redo=[],tool='brush',cur=all.find(c=>/^(Rød|Red)$/.test(c.n))||all[0],sym=0,view=null;
 const ci=c=>{let i=cols.indexOf(c.hex);if(i<0){i=cols.length;cols.push(c.hex)}return i};
 if(src){const b=beads(src),ox=(W-b.w)>>1,oy=(H-b.h)>>1,m=b.colors.map(ci);for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const v=b.g[y*b.w+x];if(v!==255)g[(y+oy)*W+x+ox]=m[v]}}
 const used=new Set(cols),order=[...all.filter(c=>used.has(c.hex)),...all.filter(c=>!used.has(c.hex))];
 const T=[['brush','brush','Tegn'],['erase','ink-eraser','Visk ut'],['fill','format-color-fill','Fyll'],['swap','palette','Bytt farge overalt'],['pick','colorize','Hent farge']];
 const s=full(src?'Rediger':'Tegn selv',`<button class="ib" id="un" aria-label="Angre">${icon('undo')}</button><button class="ib" id="rd" aria-label="Gjør om">${icon('redo')}</button><button class="btn" id="es">Lagre</button>`,
 `<div class="ed"><canvas></canvas></div><div class="tools" role="toolbar">${T.map(([t,i,n])=>`<button class="ib ${t===tool?'on':''}" data-t="${t}" aria-label="${n}" title="${n}">${icon(i)}</button>`).join('')}<button class="ib" id="sy" aria-label="Speil mens du tegner" title="Speil">${icon('flip')}</button><button class="ib" id="ft" aria-label="Vis hele brettet">${icon('center-focus-strong')}</button><button class="ib" id="cl" aria-label="Tøm brettet">${icon('delete')}</button></div><div class="cols">${order.map(c=>`<button data-c="${esc(c.code)}" aria-label="${esc(c.n)}" title="${esc(c.n)}" aria-pressed="${c===cur}"><i class="bead" style="--c:#${c.hex}"></i></button>`).join('')}</div>`);
 const ed=$('.ed',s),cv=$('canvas',ed);let c,VW,VH;
 const fit=()=>{VW=ed.clientWidth;VH=ed.clientHeight;c=fitCanvas(cv,VW,VH);const k=Math.min((VW-24)/W,(VH-24)/H);view={k,x:(VW-k*W)/2,y:(VH-k*H)/2};draw()};
 let raf;const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const{k,x,y}=view,cs=getComputedStyle(s);c.clearRect(0,0,VW,VH);c.fillStyle=cs.getPropertyValue('--bg');c.beginPath();c.roundRect(x-5,y-5,k*W+10,k*H+10,14);c.fill();const peg=cs.getPropertyValue('--line');
  const x0=Math.max(0,Math.floor(-x/k)),x1=Math.min(W,Math.ceil((VW-x)/k)),y0=Math.max(0,Math.floor(-y/k)),y1=Math.min(H,Math.ceil((VH-y)/k));
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const v=g[j*W+i];if(v===255){c.fillStyle=peg;c.beginPath();c.arc(x+(i+.5)*k,y+(j+.5)*k,k*.13,0,7);c.fill()}else drawBead(c,x+(i+.5)*k,y+(j+.5)*k,k,cols[v])}
  c.strokeStyle=cs.getPropertyValue('--pri');c.globalAlpha=.55;c.lineWidth=1.5;for(let i=B.w;i<W;i+=B.w){c.beginPath();c.moveTo(x+i*k,y);c.lineTo(x+i*k,y+H*k);c.stroke()}for(let i=B.h;i<H;i+=B.h){c.beginPath();c.moveTo(x,y+i*k);c.lineTo(x+W*k,y+i*k);c.stroke()}
  if(sym){c.setLineDash([6,6]);c.beginPath();c.moveTo(x+W*k/2,y);c.lineTo(x+W*k/2,y+H*k);if(sym>1){c.moveTo(x,y+H*k/2);c.lineTo(x+W*k,y+H*k/2)}c.stroke();c.setLineDash([])}c.globalAlpha=1})};
 const snap=()=>{undo.push(g.slice());if(undo.length>80)undo.shift();redo=[]};
 const pts=(i,j)=>{const r=[[i,j]];if(sym)r.push([W-1-i,j]);if(sym>1)r.push([i,H-1-j],[W-1-i,H-1-j]);return r};
 const put=(i,j,v)=>{for(const[a,b]of pts(i,j))if(a>=0&&b>=0&&a<W&&b<H&&g[b*W+a]!==v){g[b*W+a]=v;plopp(v===255?330:420+Math.random()*220,.07)}draw()};
 const flood=(i,j,v)=>{const from=g[j*W+i];if(from===v)return;const q=[j*W+i];while(q.length){const z=q.pop();if(g[z]!==from)continue;g[z]=v;const x=z%W;if(x)q.push(z-1);if(x<W-1)q.push(z+1);if(z>=W)q.push(z-W);if(z<W*(H-1))q.push(z+W)}plopp(640);draw()};
 const sel=o=>{cur=o;$$('.cols button',s).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===o.code))};const setT=t=>{tool=t;$$('[data-t]',s).forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
 const P=new Map;let lc,pin,drew=false;const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-view.x)/view.k|0,(e.clientY-r.top-view.y)/view.k|0,(e.clientX-r.left-view.x)>=0&&(e.clientY-r.top-view.y)>=0]};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size>1){if(drew){g=undo.pop()||g;drew=false;draw()}lc=null;pin=null;return}const[i,j,ok]=at(e);if(!ok||i>=W||j>=H)return;const v=g[j*W+i];
  if(tool==='pick'){if(v!==255){const q=all.find(c=>c.hex===cols[v]);if(q)sel(q)}setT('brush');return}snap();drew=true;if(tool==='fill'){for(const[a,b]of pts(i,j))flood(a,b,ci(cur));return}if(tool==='swap'){if(v!==255){const n=ci(cur);g=g.map(q=>q===v?n:q);plopp(700);draw()}return}lc=[i,j];put(i,j,tool==='erase'?255:ci(cur))};
 cv.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size>1){const[a,b]=[...P.values()],r=cv.getBoundingClientRect(),n={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2-r.left,y:(a[1]+b[1])/2-r.top};if(pin){const k=clamp(view.k*n.d/pin.d,3,80),f=k/view.k;view.x=n.x-(pin.x-view.x)*f;view.y=n.y-(pin.y-view.y)*f;view.k=k;draw()}pin=n;return}
  if(!lc)return;const[i,j]=at(e),n=Math.max(Math.abs(i-lc[0]),Math.abs(j-lc[1]));for(let q=1;q<=n;q++)put(Math.round(lc[0]+(i-lc[0])*q/n),Math.round(lc[1]+(j-lc[1])*q/n),tool==='erase'?255:ci(cur));if(n)lc=[i,j]};
 cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);lc=null;pin=null;if(!P.size)drew=false};
 cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=clamp(view.k*Math.exp(-e.deltaY/500),3,80),f=k/view.k;view.x=x-(x-view.x)*f;view.y=y-(y-view.y)*f;view.k=k;draw()},{passive:false});
 $('.tools',s).onclick=e=>{const b=e.target.closest('[data-t]');if(b)setT(b.dataset.t)};$('.cols',s).onclick=e=>{const b=e.target.closest('button');if(!b)return;sel(all.find(c=>c.code===b.dataset.c));if(tool==='erase'||tool==='pick')setT('brush');plopp(560,.1)};
 $('#sy',s).onclick=e=>{sym=(sym+1)%3;e.currentTarget.classList.toggle('on',sym>0);toast(['Speiling av','Speiler venstre og høyre','Speiler fire veier'][sym]);draw()};$('#ft',s).onclick=fit;$('#cl',s).onclick=()=>{snap();g.fill(255);draw();toast('Brettet er tømt. Du kan angre.')};
 $('#un',s).onclick=()=>{if(undo.length){redo.push(g);g=undo.pop();draw()}};$('#rd',s).onclick=()=>{if(redo.length){undo.push(g);g=redo.pop();draw()}};
 $('#es',s).onclick=async()=>{if(g.every(v=>v===255)){toast('Legg noen perler først');return}const t=trim({w:W,h:H,p:cols,g}),own=src&&byId.get(src.i)===src&&src.s==='egen',p=own?Object.assign(src,t,{cnt:null}):{i:src&&src.s==='egen'?src.i:uid(),n:src?(src.s==='egen'?src.n:src.n+' (min)'):'Min tegning',...t};
  await keep(p);pop(s);tab==='mine'&&render();toast('Lagret i Mine');plopp(800);detail(p)};
 requestAnimationFrame(fit);const ro=new ResizeObserver(()=>ed.clientWidth!==VW||ed.clientHeight!==VH?fit():0);ro.observe(ed)}

/* ---------- Navneskilt ---------- */
const FONT={};`A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01110 10001 10000 10000 10000 10001 01110
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01110 10001 10000 10111 10001 10001 01110
H 10001 10001 10001 11111 10001 10001 10001
I 111 010 010 010 010 010 111
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 11001 10101 10101 10011 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 10001 01010 00100
W 10001 10001 10001 10101 10101 11011 10001
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
Æ 0111111 1000100 1000100 1111110 1000100 1000100 1000111
Ø 01110 10001 10011 10101 11001 10001 01110
Å 00100 01010 00100 01110 10001 11111 10001
Ä 01010 00000 01110 10001 11111 10001 10001
Ö 01010 00000 01110 10001 10001 10001 01110
É 00010 00100 11111 10000 11110 10000 11111
0 01110 10001 10011 10101 11001 10001 01110
1 010 110 010 010 010 010 111
2 01110 10001 00001 00110 01000 10000 11111
3 11110 00001 00001 01110 00001 00001 11110
4 00010 00110 01010 10010 11111 00010 00010
5 11111 10000 11110 00001 00001 10001 01110
6 01110 10000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 01000 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00001 01110
- 000 000 000 111 000 000 000
! 1 1 1 1 1 0 1
♥ 00000 01010 11111 11111 01110 00100 00000`.split('\n').forEach(l=>{const[k,...r]=l.split(' ');FONT[k]=r});
function colorPick(title,f){const s=sheet(title,`<div class="beadgrid">${palette().map(c=>`<button data-c="${esc(c.code)}" aria-pressed="true"><i class="bead" style="--c:#${c.hex}"></i>${esc(c.n)}</button>`).join('')}</div>`);$('.beadgrid',s).onclick=e=>{const b=e.target.closest('button');if(!b)return;plopp();pop(s);f(palette().find(c=>c.code===b.dataset.c))}}
function nameTag(){let txt='',mode='regn',back=true,k=1,p;const near=h=>palette()[nearest(lab(...rgb(h)),palette())];let A=near('e0184d'),B2=near('ffffff');const RB=['e0184d','f97316','f5c400','22a04b','1d6fd8','8b3fc7'].map(near);
 const s=full('Navneskilt','',`<div class="body"><div class="conv"><div class="stage det" style="background:var(--s1);border-radius:32px;padding:16px;display:grid;place-items:center;min-height:180px"><canvas></canvas></div><div class="stack"><label class="field">Navn eller tekst<input id="tx" maxlength="36" autocapitalize="characters" autocomplete="off" placeholder="Skriv her" autofocus></label>
 <button class="btn tonal" id="hrt" style="justify-self:start">${icon('favorite')}Sett inn hjerte</button>${seg('tm',[['regn','Regnbue'],['en','Én farge']],mode)}${seg('tk',[[1,'Små bokstaver'],[2,'Store bokstaver']],1)}${sw('tb','Fylt bakgrunn',back,'Holder bokstavene sammen når du stryker')}
 <div class="row wrap"><button class="btn plain" id="ca"><i class="bead" style="width:28px;height:28px"></i>Bokstaver</button><button class="btn plain" id="cb"><i class="bead" style="width:28px;height:28px"></i>Bakgrunn</button></div><p class="muted num" id="ti"></p></div></div></div>`,`<button class="btn tonal" id="te">${icon('edit')}Pynt videre</button><button class="btn" id="ts">${icon('check')}Lagre skilt</button>`);
 const build=()=>{const lines=(txt||'HEI ♥').toUpperCase().trim().split(/\s+(?!♥)/).map(l=>[...l.replace(/\s/g,'')].map(c=>FONT[c]).filter(Boolean)).filter(l=>l.length),pad=back?2:0,ws=lines.map(l=>l.reduce((a,c)=>a+c[0].length+1,-1)),W=Math.max(1,...ws)+pad*2,H=lines.length*8-1+pad*2,g=new Uint8Array(W*H).fill(back?0:255),cols=[B2.hex];let n=0;
  lines.forEach((l,i)=>{let x=pad+((W-pad*2-ws[i])>>1);for(const ch of l){const col=mode==='regn'?RB[n++%6]:A;let q=cols.indexOf(col.hex,1);if(q<0)q=cols.push(col.hex)-1;ch.forEach((r,y)=>[...r].forEach((b,z)=>{if(b==='1')g[(pad+i*8+y)*W+x+z]=q}));x+=ch[0].length+1}});
  if(back)for(const z of[0,W-1,(H-1)*W,H*W-1])g[z]=255;const w=W*k,h=H*k,o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=g[(y/k|0)*W+(x/k|0)];
  p={i:uid(),n:txt?txt.replace('♥','').trim()||'Hjerte':'Hei',s:'egen',c:'egen',t:[],w,h,p:cols,g:o};const st=$('.stage',s),b=beads(p),aw=st.clientWidth-32,cw=Math.min(aw,innerHeight*.34*w/h);paint($('canvas',st),b,cw,cw*h/w);$('#ca .bead',s).style.setProperty('--c','#'+A.hex);$('#cb .bead',s).style.setProperty('--c','#'+B2.hex);$('#ca',s).hidden=mode==='regn';$('#cb',s).hidden=!back;
  const Bd=board(),nb=Math.ceil(w/Bd.w)*Math.ceil(h/Bd.h);$('#ti',s).textContent=`${w} × ${h} pinner, ${nf(countBeads(p))} perler, ${nb>1?nb+' brett':'ett brett'}`};
 $('#tx',s).oninput=e=>{txt=e.target.value;build()};$('#hrt',s).onclick=()=>{const t=$('#tx',s);t.value=(t.value+' ♥').trimStart();txt=t.value;build()};onSeg(s,'tm',v=>{mode=v;build()});onSeg(s,'tk',v=>{k=+v;build()});onSw(s,'tb',v=>{back=v;build()});
 $('#ca',s).onclick=()=>colorPick('Bokstavfarge',c=>{A=c;build()});$('#cb',s).onclick=()=>colorPick('Bakgrunnsfarge',c=>{B2=c;build()});$('#te',s).onclick=()=>{pop(s);editor(p)};$('#ts',s).onclick=async()=>{await keep(p);pop(s);toast('Lagret i Mine');detail(p)};requestAnimationFrame(build)}

/* ---------- Kaleidoskop ---------- */
function kaleido(){let p,shape='kvadrat',nc=4,old=[];const s=full('Kaleidoskop',`<button class="ib" id="kb" aria-label="Forrige mønster">${icon('undo')}</button>`,`<div class="body"><div class="conv"><div class="stage" style="background:var(--s1);border-radius:36px;padding:16px;display:grid;place-items:center"><canvas style="cursor:pointer"></canvas></div><div class="stack"><button class="btn big sun" id="kn">${icon('auto-awesome')}Rist på nytt</button>${seg('ks',[['kvadrat','Firkant'],['rund','Rund'],['stjerne','Stjerne']],shape)}${slider('kc','Antall farger',2,7,nc)}</div></div></div>`,`<button class="btn tonal" id="ke">${icon('edit')}Rediger</button><button class="btn" id="kl">${icon('check')}Lagre</button>`);
 const show=()=>{const st=$('.stage',s),w=Math.min(st.clientWidth-32,innerHeight*.5);paint($('canvas',st),beads(p),w,w*p.h/p.w)};
 const mk=()=>{if(p)old.push(p);const B=board(),n=Math.min(B.w,B.h),c=(n-1)/2,R=Math.random,a=R()*.65+.25,b=R()*.65+.25,d=R()*.8+.2,f=R()*6,e=2+R()*3,sp=[4,6,8,12][R()*4|0],pal=[...palette()].filter(q=>R()<.9).sort(()=>R()-.5),cols=[];for(const q of pal){if(cols.length>=nc)break;if(cols.every(z=>dist(z.lab,q.lab)>.022))cols.push(q)}const kind=R()*3|0,g=new Uint8Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let u=Math.abs(x-c),v=Math.abs(y-c);if(u<v)[u,v]=[v,u];const r=Math.hypot(u,v),t=Math.atan2(y-c,x-c),val=kind===0?Math.sin(u*a+f)*Math.cos(v*b)*e+Math.cos((u+v)*d)*2:kind===1?r*a+e*.6*Math.cos(sp*t)*Math.min(1,r/4):(u*v*.09*a+(u+v)*d)+Math.sin(u*b)*1.4,out=shape==='rund'?r>c+.35:shape==='stjerne'?r>c*(.78+.24*Math.cos(8*t)):false;g[y*n+x]=out?255:((Math.floor(val+50)%cols.length)+cols.length)%cols.length}
  p={i:uid(),n:'Kaleidoskop',s:'egen',c:'egen',t:[],w:n,h:n,p:cols.map(q=>q.hex),g};plopp(500+R()*400);buzz(12);show()};
 $('#kn',s).onclick=mk;$('canvas',s).onclick=mk;$('#kb',s).onclick=()=>{if(old.length){p=old.pop();show()}};onSeg(s,'ks',v=>{shape=v;mk()});$('#kc',s).oninput=e=>{nc=+e.target.value;$('[data-for=kc]',s).textContent=nc;mk()};
 const done=()=>{const t=trim(p);return{...p,...t}};$('#kl',s).onclick=async()=>{const q=done();await keep(q);pop(s);toast('Lagret i Mine');detail(q)};$('#ke',s).onclick=()=>{const q=done();pop(s);editor(q)};requestAnimationFrame(mk)}
