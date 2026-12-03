/* OneShotLines · inside the book.
   Native scrolling drives everything; nothing is captured, snapped or hidden.
   1. Arrival: the title sits on the dark main screen of the OneShotLines book.
   2. Flight: scrolling scrubs the glide plate (62 frames, cross-blended) from the
      lounge to the screen wall.
   3. Ignition: on landing the 25 bezelled screens power on, left to right.
   4. The read: each paragraph carries a silent beat; as it reaches the reading
      line the wall updates (split-flap), the camera eases toward that screen and
      the room's light shifts. Screen figures come only from the essay itself.
   Ambient life: drifting haze, dust in the light, film grain, a slow breath.
   Pause or prefers-reduced-motion: the landed wall holds still, screens on.
   Elevate (2026-11-28):
   - one motion contract with Build A (osl-motion-guard.js): Pause motion,
     reduced motion and a hidden tab all stop the loop and the room's animation;
   - every screen speaks Barlow Condensed (the shared LED data face);
   - the essay's own links resonate with the wall: hover or focus a linked
     phrase and its screen brightens, rings and the camera leans toward it;
   - one peripheral screen (far right, bottom) is the LIVE · CURRENT SEASON
     board, read only from the OneShotLines feed and never mixed with the story;
   - Peek wall (desktop HUD, phone transom) fades the reading glass so the whole
     room can be seen, and any scroll brings the essay straight back;
   - on phones an architectural transom pins the active beat's datum.
   The essay text is untouched: no element is added inside .prose. */
(()=>{'use strict';
const root=document.documentElement,BASE='/assets/one-shot-lines-feature/';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
const book=document.querySelector('.book'),cam=book.querySelector('.cam'),plate=book.querySelector('.plate'),wallEl=book.querySelector('.wall'),motesCv=book.querySelector('.motes');
const button=document.querySelector('.motion-toggle'),paras=[...document.querySelectorAll('.prose p[data-beat]')],guard=window.OSLMotionGuard;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(v,a,b)=>clamp((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const el=(t,c)=>{const n=document.createElement(t);if(c)n.className=c;return n;};
// Writes only when a value changes: every write on <html> re-styles the whole page, article included.
const varCache=new Map();
// Each frequently changing value is written on the only part of the page that uses it, so a scroll
// frame re-styles that part and never the article. Rare values (beat colours) stay on <html>.
const VAR_HOST=(()=>{const q=s=>document.querySelector(s)||root,book=q('.book'),hero=q('.hero'),bar=q('.reading-progress');
  return {'--progress':bar,'--title-opacity':hero,'--title-y':hero,'--title-s':hero,'--title-blur':hero,'--plate':book,'--hold':book,'--veil':book,'--mark-w':book,'--mk':book};})();
const setVar=(k,v)=>{const s=typeof v==='number'?String(Math.round(v*1e4)/1e4):v;if(varCache.get(k)===s)return;varCache.set(k,s);(VAR_HOST[k]||root).style.setProperty(k,s);};
let paused=reduce.matches,W=innerWidth,H=innerHeight,phone=W<700||W/H<1;
// Elevate state (declared first: the motion guard reports synchronously).
let hover=null,peeking=false,peekY=0,transom=null,transomText=null,transomPeek=null,transomOn=false;
const article=document.querySelector('#article');
const shownBeat=()=>hover?Math.max(beat,hover.b):beat;

/* ---------- Plate: the glide, cross-blended frame to frame ---------- */
const N=62,frames=new Array(N),pctx=plate.getContext('2d');plate.width=1440;plate.height=810;
const ready=i=>frames[i]&&frames[i].complete&&frames[i].naturalWidth;
function loadFrame(i){if(frames[i])return frames[i];const im=new Image();im.decoding='async';im.src=`${BASE}glide/${String(i+1).padStart(3,'0')}.webp?v=20261129h`;im.onload=()=>{drawn=-1;request();};return frames[i]=im;}
// First frame now; the rest coarse-to-fine so an early scrub always has a near neighbour.
const order=[];for(const step of [16,8,4,2,1])for(let i=0;i<N;i+=step)if(!order.includes(i))order.push(i);if(!order.includes(N-1))order.push(N-1);
let loaded=0;function pump(){let inflight=0;while(loaded<order.length&&inflight<4){const im=loadFrame(order[loaded++]);inflight++;im.addEventListener('load',()=>{inflight--;pump();},{once:true});im.addEventListener('error',()=>{inflight--;pump();},{once:true});}}
loadFrame(0);
const nearest=i=>{for(let d=0;d<N;d++){if(ready(i-d))return i-d;if(ready(i+d))return i+d;}return -1;};
let drawn=-1;
// On a slow connection frames arrive coarse-to-fine. Blend between the loaded frames that
// bracket the scrub position (never a far neighbour), and let the screens follow that same blend.
let plateL=0,plateU=0,plateW=0;
function drawPlate(f){
  if(Math.abs(f-drawn)<.004)return;
  let L=Math.floor(f),U=Math.ceil(f);while(L>0&&!ready(L))L--;while(U<N-1&&!ready(U))U++;
  if(!ready(L))L=U;if(!ready(U))U=L;if(!ready(L))return;
  const w=U>L?(f-L)/(U-L):0;
  pctx.globalAlpha=1;pctx.drawImage(frames[L],0,0,1440,810);
  if(U!==L&&w>.01){pctx.globalAlpha=w;pctx.drawImage(frames[U],0,0,1440,810);}
  plateL=L;plateU=U;plateW=w;drawn=f;quadF=-1;
}

/* ---------- The wall: screens mapped onto the plate's bezels ---------- */
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mul=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let t=0;for(let k=0;k<3;k++)t+=a[3*i+k]*b[3*k+j];c[3*i+j]=t;}return c;};
const basis=(x1,y1,x2,y2,x3,y3,x4,y4)=>{const m=[x1,x2,x3,y1,y2,y3,1,1,1],a=adj(m),v=[a[0]*x4+a[1]*y4+a[2],a[3]*x4+a[4]*y4+a[5],a[6]*x4+a[7]*y4+a[8]];return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]]);};
// Widen a bezel quad's top edge (about its midpoint) to the bottom edge's length x FLAT, cancelling the
// plate's keystone (bottom ~6% wider). FLAT slightly above 1 tips the lockup a touch toward the viewer.
const FLAT=1.008;
function flatQuad(q){const[tl,tr,br,bl]=q,dx=tr[0]-tl[0],dy=tr[1]-tl[1],lt=Math.hypot(dx,dy),lb=Math.hypot(br[0]-bl[0],br[1]-bl[1])*FLAT,mx=(tl[0]+tr[0])/2,my=(tl[1]+tr[1])/2,ux=dx/lt*lb/2,uy=dy/lt*lb/2;return[[mx-ux,my-uy],[mx+ux,my+uy],br,bl];}
function matrix3d(w,h,q){let t=mul(basis(q[0][0],q[0][1],q[1][0],q[1][1],q[3][0],q[3][1],q[2][0],q[2][1]),adj(basis(0,0,w,0,0,h,w,h)));t=t.map(x=>x/t[8]);return`matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// The main screen renders at 4K (3840 px across); its type is sized from its height, so only the density changes.
const FONT={card:.072,label:.42,crawl:.44,tile:.33},SCALE={card:3840/1262};
const LOCKUP=`<img class="mark" src="${BASE}lockup.svg" alt=""><span class="dek">An applied experiment in sports wagering<br>and agentic AI.</span>`;
const CRAWL='OneShotLines · Applied models · Full transparency · ';
const PIPE=['Research','→','Selections','→','Grading','→','Site updates','→','Sharpen'];
// The small screens under the main screen hold still words; the dek lives on the main screen with the lockup.
const STOCK=['College','NFL','Spread','−110','Graded','Ledger','Record','Line','Public'];
// The story, beat by beat. Each beat overrides only the screens it names, so
// the wall accumulates the essay's record as the reader moves through it.
const BEATS=[
 {focus:[1280,600],spill:'#4f7dff',o:.32,screens:{
   card:{mark:true},
   best:{k:'Inputs',b:'Weather',s:'Travel · Injuries'},
   earlier:{k:'Inputs',b:'Matchups',s:'Tendencies · Late game'},
   weeks:{k:'The market',b:'Line moves',s:'Numbers · Probability · Price'},
   },t:'Evolutions · No. 02 · OneShotLines'},
 {focus:[2210,300],spill:'#3fd8c2',o:.42,lit:['College'],screens:{
   earlier:{k:'Documented picks',b:'20–5',s:'Through Sat · Oct 3',tone:'win'},
   best:{k:'Sat · Oct 3',b:'5–0',s:'College card',tone:'win'}},t:'Sat · Oct 3 · 20–5 · 5–0 college card'},
 {focus:[2230,560],spill:'#ff6a4d',o:.3,lit:['College','NFL'],screens:{
   weeks:{k:'The next afternoon',b:'0–5',s:'NFL against the line',tone:'miss'}},t:'The next afternoon · NFL 0–5'},
 {focus:[340,520],spill:'#f1b24a',o:.52,screens:{
   earlier:{k:'Sat · Oct 10 · Las Vegas',b:'5–0',s:'Five-team round robin',tone:'win'}},t:'Sat · Oct 10 · 5–0 · Round robin'},
 {focus:[320,790],spill:'#5fc8ff',o:.38,screens:{
   weeks:{k:'The goal',b:'55%+',s:'Break-even 52.4% at −110',tone:'gold',meter:true}},t:'Goal 55%+ · Break-even 52.4% at −110'},
 {focus:[1280,1010],spill:'#7fe8d8',o:.4,pipe:true,screens:{},t:'Research → Selections → Grading → Site updates → Sharpen'},
 {focus:[1280,230],spill:'#9fb4ff',o:.36,crawl:'@oneshotlines on X · Finding the cadence · ',screens:{},t:'@oneshotlines on X'},
 {focus:[1280,600],spill:'#e8c27a',o:.4,screens:{},t:'OneShotLines · Showing the work'}];
const panels=[];let beat=-1,ignited=false,igniteTimers=[],pipeTimer=0,pipeStep=0;
// The screens ride the glide: every bezel was tracked through all 62 frames (glide-track.json),
// so the wall is lit from the first frame and stays locked to the plate through the flight.
let track=null,quadF=-1;
Promise.all([fetch(BASE+'wall.json').then(r=>r.json()),fetch(BASE+'glide-track.json?v=20261129h').then(r=>r.ok?r.json():null).catch(()=>null)]).then(([layout,tr])=>{
  track=tr&&tr.frames&&tr.frames.length===N?tr.frames:null;
  // Phones and tablets (2026-12-01): size each screen from how large the wall actually appears,
  // not a fixed 4K. At 3x density the fixed sizes needed ~1 GB of layer memory and iOS killed the tab.
  // About 1.5x the on-screen size stays sharp; desktop keeps the approved density.
  const lean=matchMedia('(pointer:coarse)').matches||innerWidth<700,ws=Math.max(innerWidth/(layout.w||2560),innerHeight/(layout.h||1440)),kCap=lean?Math.max(.45,ws*1.5):Infinity;
  layout.panels.forEach((p,li)=>{
    const q=p.quad,w=dist(q[0],q[1]),h=dist(q[0],q[3]),k=Math.min(SCALE[p.role]||2,kCap),lw=Math.round(w*k),lh=Math.round(h*k);
    const n=el('div',`screen role-${p.role}`),led=el('div','led'),ring=el('i','ring');n.append(ring);
    n.style.width=lw+'px';n.style.height=lh+'px';n.style.transform=matrix3d(lw,lh,q);
    led.style.fontSize=(lh*(FONT[p.role]||.105)).toFixed(1)+'px';wallEl.append(n);
    // The main card's lockup lives on its own face, a sibling of the screen mapped with a de-keystoned
    // quad, so it reads flat. A nested 3D tilt inside the screen made Chrome draw it over the article.
    let face=null;if(p.role==='card'){face=el('div','card-face role-card');face.style.width=lw+'px';face.style.height=lh+'px';face.style.transform=matrix3d(lw,lh,flatQuad(q));face.append(led);wallEl.append(face);}else n.append(led);
    panels.push({n,led,face,li,lw,lh,role:p.role,i:p.k,text:p.text,x0:q[0][0],x:(q[0][0]+q[1][0])/2,cx:(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy:(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,key:''});
  });
  panels.sort((a,b)=>a.x-b.x);for(const[role,kind]of[['brand','all'],['ledger','college'],['splits','nfl']]){const lp=panels.find(p=>p.role===role);if(lp){lp.n.classList.add('live');lp.live=kind;}}
  // Fix: if the wall was lit before its panels arrived (reduced motion or Pause at
  // load), light them now; previously they stayed dark until motion resumed.
  if(ignited)panels.forEach(p=>p.n.classList.add('on'));
  if(!track)root.classList.add('no-track');
  render(true);quadF=-1;request();loadLive();wake();
}).catch(()=>{});
function state(b){
  const s={},lit=new Set(['Applied models','Full transparency']);let crawl=CRAWL,pipe=false;
  for(let i=0;i<=Math.max(0,b);i++){const B=BEATS[i];Object.assign(s,B.screens);(B.lit||[]).forEach(x=>lit.add(x));if(B.crawl)crawl=B.crawl+CRAWL;pipe=!!B.pipe;}
  return{s,lit,crawl,pipe};
}
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function html(p,st){
  if(p.role==='label')return{h:esc(p.text),lit:st.lit.has(p.text)};
  if(p.role==='tile')return{h:esc(st.pipe?PIPE[p.i]:STOCK[p.i])};
  if(p.role==='crawl'){const run=esc(st.crawl.repeat(3));return{h:`<span class="crawl" style="--d:${-(p.i||0)*9}s">${run}${run}</span>`};}
  if(p.live)return{h:liveHTML(p.live)};
  const v=st.s[p.role];if(!v)return{h:''};if(v.mark)return{h:LOCKUP};
  const meter=v.meter?'<div class="meter" style="--w:75%"><i></i><b style="left:62%"></b></div>':'';
  return{h:`<span class="k">${esc(v.k)}</span><span class="b">${esc(v.b)}</span>${meter}<span class="s">${esc(v.s)}</span>`,tone:v.tone||''};
}
function fit(led){const max=led.clientWidth*.86;for(const x of led.querySelectorAll('.k,.b,.s')){x.style.fontSize='';const w=x.offsetWidth;if(w>max){const f=parseFloat(getComputedStyle(x).fontSize);x.style.fontSize=(f*max/w).toFixed(1)+'px';}}}
function render(instant){
  const st=state(shownBeat());
  for(const p of panels){
    const v=html(p,st),key=v.h+'|'+(v.tone||'');
    if(p.role==='label'||p.role==='tile')p.n.classList.toggle('lit',!!v.lit||(p.role==='tile'&&st.pipe));
    if(key===p.key)continue;const first=!p.key;p.key=key;
    p.led.innerHTML=v.h;if(v.tone)p.led.dataset.tone=v.tone;else delete p.led.dataset.tone;fit(p.led);
    if(!instant&&!first&&!paused&&ignited&&p.role!=='crawl'&&p.role!=='tile'){p.led.classList.remove('flip');void p.led.offsetWidth;p.led.classList.add('flip');}
  }
  clearInterval(pipeTimer);pipeTimer=0;
  if(st.pipe)for(const p of panels)if(p.role==='tile')p.n.classList.add('lit');
}
// Arrival order: the data screens power on left to right, the ticker runs, then the
// lockup is projected onto the main screen.
let projectTimer=0;
function ignite(instant){
  if(ignited)return;ignited=true;igniteTimers.forEach(clearTimeout);igniteTimers=[];setVar('--lit',1);
  panels.forEach(p=>{if(instant||p.role==='card'){p.n.classList.add('on');return;}igniteTimers.push(setTimeout(()=>p.n.classList.add('on'),80+p.x/2560*320+Math.random()*40));});
  clearTimeout(projectTimer);if(instant)root.classList.add('projected');else projectTimer=setTimeout(()=>root.classList.add('projected'),500);
}
function wake(){if(!ignited&&panels.length&&track&&ready(0)){drawPlate(0);ignite(paused);}}
function setBeat(b){
  if(b===beat)return;beat=b;const B=BEATS[Math.max(0,b)];
  setVar('--spill-c',B.spill);setVar('--spill-o',B.o);setVar('--spill-x',(B.focus[0]/25.6).toFixed(1)+'%');
  if(transomText)transomText.textContent=B.t||'';
  if(panels.length)render(false);
}

/* ---------- Dust in the light ---------- */
const mctx=motesCv.getContext('2d'),motes=[];
const sprite=(c)=>{const s=document.createElement('canvas');s.width=s.height=32;const g=s.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,c+'ff');r.addColorStop(.35,c+'66');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,32,32);return s;};
const GOLD=sprite('#f3cf86'),BLUE=sprite('#8fb2ff');
function seedMotes(){motes.length=0;const n=0;// Gold motes retired (2026-11-29).
  for(let i=0;i<n;i++)motes.push({x:Math.random(),y:Math.random(),z:.25+Math.random()*.75,r:1+Math.random()*2.4,vx:(Math.random()-.5)*.006,vy:-.004-Math.random()*.01,tw:Math.random()*6.28,c:Math.random()<.22?BLUE:GOLD});}
function drawMotes(dt,now){
  mctx.clearRect(0,0,W,H);
  for(const m of motes){
    if(!paused){m.x+=m.vx*dt*m.z;m.y+=m.vy*dt*m.z;if(m.y<-.05){m.y=1.05;m.x=Math.random();}if(m.x<-.05)m.x=1.05;if(m.x>1.05)m.x=-.05;}
    const par=(cur.y*.09*m.z)%1.2,x=(m.x*W)+cur.px*18*m.z,y=((m.y-par+1.2)%1.2-.1)*H,size=m.r*(.6+m.z*2.2)*4;
    mctx.globalAlpha=(.18+.5*m.z)*(.55+.45*Math.sin(now/900+m.tw))*(.4+.6*cur.lit);
    mctx.drawImage(m.c,x-size/2,y-size/2,size,size);
  }
}

/* ---------- Camera, timeline and the loop ---------- */
const tgt={y:0,px:0},cur={y:0,px:0,fx:1280,fy:600,z:1,lit:0};
// Phones (2026-12-03): the room is sized to the tallest viewport (browser bars hidden), so the bars
// sliding in and out during a flick never resize or redraw it. Only a width change (rotation) refits.
const touch=matchMedia('(pointer:coarse)').matches;
const roomH=()=>{if(!touch)return innerHeight;const d=el('div');d.style.cssText='position:fixed;top:0;left:0;width:1px;height:100lvh;visibility:hidden;pointer-events:none';document.body.append(d);const h=d.offsetHeight;d.remove();return Math.max(innerHeight,h||0);};
function fitCanvas(){W=innerWidth;H=roomH();phone=W<700||W/H<1;
  // The lockup always fits the part of the main screen that is actually in view (phones crop the wall).
  {const fit=82*W/(1262*Math.max(W/2560,H/1440)),base=Math.min(72,fit),mw=Math.min(72*1.35,fit*88/82);setVar('--mark-w',mw.toFixed(1)+'%');setVar('--mk',base/72);}motesCv.width=W;motesCv.height=H;seedMotes();}
let nowPara=null;
function readingBeat(){
  const line=H*.58;let b=-1,now=null;
  for(const p of paras){const r=p.getBoundingClientRect();if(r.top<line){b=+p.dataset.beat;now=p;}}
  if(now!==nowPara){if(nowPara)nowPara.classList.remove('now');if(now)now.classList.add('now');nowPara=now;}
  return b;
}
let frame=0,last=0,camT='';
function update(now){
  const dt=Math.min((now-last)/1000,.05)||.016;last=now;
  const k=paused?1:1-Math.exp(-dt*6.5);cur.y+=(tgt.y-cur.y)*k;cur.px+=(tgt.px-cur.px)*(paused?1:1-Math.exp(-dt*3));
  const y=cur.y,g=paused?1:easeIO(seg(y,.03,1.3)),land=paused?1:seg(g,.965,1);
  // Plate, then the held wall over the last frame.
  if(land<1)drawPlate(g*(N-1));setVar('--plate',1-land);setVar('--hold',land);
  if(land>=.999&&!track)ignite(paused);
  placeScreens(land<1);
  // Title leaves on the flight.
  const t=paused?0:seg(y,0,.6);setVar('--title-opacity',1-clamp(t*1.5));setVar('--title-y',(-t*70).toFixed(1)+'px');setVar('--title-s',1+t*.05);setVar('--title-blur',(t*5).toFixed(2)+'px');
  setVar('--veil',peeking?.04:(phone?.24:.12)+(phone?.36:.26)*seg(y,1.05,1.9));
  // Camera (2026-11-29): the wall holds still on its edges while the essay is read. No lean
  // toward the active screen, no pointer parallax, no breathing; only the flight itself moves it.
  const ck=paused?1:1-Math.exp(-dt*1.15);cur.fx=1280;cur.fy=600;
  const z=1+(paused?0:g*.025);cur.z+=(z-cur.z)*ck;
  cur.lit+=((ignited?1:0)-cur.lit)*(paused?1:1-Math.exp(-dt*2));
  const s=Math.max(W/2560,H/1440)*cur.z;
  let tx=W/2-cur.fx*s,ty=H/2-cur.fy*s;tx=clamp(tx,W-2560*s,0);ty=clamp(ty,H-1440*s,0);
  const ct=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(5)})`;if(ct!==camT){camT=ct;cam.style.transform=ct;}
  drawMotes(dt*60,now);
}
// Map each screen onto its tracked bezels for a (fractional) glide frame.
function placeScreens(flying){
  const L=flying?plateL:N-1,U=flying?plateU:N-1,t=flying?plateW:0,key=L+U/100+t/1e4;
  if(!track||!panels.length||key===quadF)return;quadF=key;
  const A=track[L],Bq=track[U];
  for(const p of panels){const qa=A[p.li],qb=Bq[p.li],q=[0,1,2,3].map(j=>[lerp(qa[2*j],qb[2*j],t),lerp(qa[2*j+1],qb[2*j+1],t)]);p.n.style.transform=matrix3d(p.lw,p.lh,q);if(p.face)p.face.style.transform=matrix3d(p.lw,p.lh,flatQuad(q));}
}
// The loop sleeps once the camera has settled; scroll, resize and hover wake it.
function settled(){return Math.abs(tgt.y-cur.y)<.0005&&Math.abs(cur.lit-(ignited?1:0))<.002&&Math.abs(cur.z-(1+(paused?0:easeIO(seg(cur.y,.03,1.3))*.025)))<.0002;}
function tick(now){frame=0;update(now);if(!paused&&!document.hidden&&!settled())frame=requestAnimationFrame(tick);}
function request(){if(!frame&&!document.hidden){if(paused){update(performance.now());return;}last=performance.now();frame=requestAnimationFrame(tick);}}
// Reading comes first (2026-12-02): the essay must stay on screen through a fast scroll.
// Measurements are taken before any write (no forced layout per scroll event), and while the
// reader is moving fast the wall's beat changes wait until the scroll settles, so the screens
// never compete with the text for paint and raster time.
let lastScrollY=scrollY,lastScrollT=performance.now(),beatTimer=0;
function applyBeat(){beatTimer=0;const b=readingBeat();setBeat(b<0?0:b);}
function onScroll(){
  const now=performance.now(),y=scrollY,v=Math.abs(y-lastScrollY)/Math.max(1,now-lastScrollT)*1000;lastScrollY=y;lastScrollT=now;
  const a=transom?article.getBoundingClientRect():null,sh=root.scrollHeight;
  tgt.y=y/Math.max(1,H);root.classList.toggle('at-hero',tgt.y<.7);root.classList.toggle('reading',tgt.y>1.25);
  if(peeking&&Math.abs(y-peekY)>48)peek(false);
  if(a){const on=phone&&a.top<H*.55&&a.bottom>H*.35;if(on!==transomOn){transomOn=on;transom.classList.toggle('on',on);transom.inert=!on;}}
  setVar('--progress',clamp(y/Math.max(1,sh-H)));
  // Still room (2026-12-03): while reading, the wall and the phone bar change only after the
  // scroll has come to rest, at any speed. Before the essay (the flight) they follow as before.
  clearTimeout(beatTimer);
  if(tgt.y>1.25)beatTimer=setTimeout(applyBeat,220);else if(v>H*1.5)beatTimer=setTimeout(applyBeat,180);else applyBeat();
  // Past the landing and the veil's ramp, nothing in the room depends on the scroll position:
  // no animation frame is requested at all.
  if(Math.min(tgt.y,cur.y)>1.95&&ignited&&!peeking&&!hover){cur.y=tgt.y;return;}
  request();
}
function motion(){
  root.classList.toggle('motion-off',paused);if(!guard){button.textContent=paused?'Resume motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));}
  cancelAnimationFrame(frame);frame=0;if(paused&&(ignited||!track)){ignited=false;ignite(true);}if(panels.length)render(true);onScroll();
}
// One motion contract (osl-motion-guard.js); falls back to the page's own toggle.
if(guard){guard.bindPauseButton(button);let first=true;guard.subscribe(s=>{root.classList.toggle('tab-hidden',s.hidden);if(first||s.paused!==paused){first=false;paused=s.paused;motion();}});}
else{button.addEventListener('click',()=>{paused=!paused;motion();});reduce.addEventListener('change',e=>{paused=e.matches;motion();});}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{if(touch&&innerWidth===W)return;fitCanvas();drawn=-1;camT='';onScroll();request();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request();});
document.fonts&&document.fonts.ready.then(()=>panels.forEach(p=>fit(p.led)));
/* ---------- Elevate: live season, link resonance, peek, transom ---------- */
// The live board reads only the OneShotLines feed (schema v1), never the essay.
const FEED=location.hostname==='oneshotlens.com'?'https://oneshotlines.com/assets/lines-feed.json':'/assets/lines/feed-sample.json';
let live=null,liveState='loading';
const rec=t=>t.P?`${t.W}–${t.L}–${t.P}`:`${t.W}–${t.L}`;
// The three right-hand screens are the live record, read only from the OneShotLines feed:
// the full season, then college and NFL. "Through" is the feed's generation date (Central time).
const LIVE={all:['Full record','all'],college:['College','college'],nfl:['NFL','nfl']};
const through=f=>{const d=new Date(f.generatedAt);return isNaN(d)?'':'Through '+d.toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'America/Chicago'});};
function liveHTML(kind){
  const[k,key]=LIVE[kind]||LIVE.all;
  if(live&&live.season[key]){const t=through(live)||('Issue '+Number(live.issue));return`<span class="k"><i class="pip"></i>${esc(k)} · Current season</span><span class="b">${esc(rec(live.season[key]))}</span><span class="s">${esc(t)}</span>`;}
  if(liveState==='off')return kind==='all'?`<span class="k">OneShotLines.com</span><span class="b">Public ledger</span><span class="s">Every pick graded</span>`:`<span class="k">${esc(k)}</span><span class="b">Graded</span><span class="s">OneShotLines.com</span>`;
  return`<span class="k"><i class="pip"></i>${esc(k)} · Current season</span><span class="b">&nbsp;</span><span class="s">&nbsp;</span>`;
}
function loadLive(){fetch(FEED,{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null).then(f=>{live=f&&f.schemaVersion===1&&f.season&&f.season.all?f:null;liveState=live?'on':'off';if(panels.some(p=>p.live)){panels.forEach(p=>{if(p.live)p.key='';});render(true);}});}
// Link → screen. The links already exist in the essay; nothing is wrapped or added.
const LINKS=[[/^Saturday, October 3/,'best','gold'],[/^20–5/,'earlier','teal'],[/^5–0 college football card/,'best','ivory'],[/^NFL picks proceed/,'weeks','claret'],[/^college card went 5–0 again/,'earlier','champagne'],[/^five-team round robin/,'earlier','gold'],[/^@oneshotlines/,'crawl','cyan']];
function resonate(a,on){
  const m=on&&LINKS.find(([re])=>re.test(a.textContent.trim()));
  panels.forEach(p=>{p.n.classList.remove('res');delete p.n.dataset.res;});
  if(!m)return;
  const [,role,tone]=m,hits=panels.filter(p=>p.role===role&&p.role!=='card');
  hits.forEach(p=>{p.n.classList.add('res');p.n.dataset.res=tone;});request();
}
for(const a of document.querySelectorAll('.prose p[data-beat] a')){
  a.addEventListener('mouseenter',()=>resonate(a,true));a.addEventListener('mouseleave',()=>resonate(a,false));
  a.addEventListener('focus',()=>resonate(a,true));a.addEventListener('blur',()=>resonate(a,false));
}
// HUD: Peek wall beside Pause motion (desktop); the phone transom carries its own.
const hud=el('div','osl-hud-cluster book-hud');button.classList.add('osl-hud-pill');
const peekBtn=el('button','osl-hud-pill peek-btn');peekBtn.type='button';peekBtn.textContent='Peek wall';peekBtn.setAttribute('aria-pressed','false');
hud.append(peekBtn,button);document.body.append(hud);
const back=el('button','osl-hud-pill peek-return');back.type='button';back.textContent='Return to essay';back.hidden=true;document.body.append(back);
function peek(on){
  if(on===peeking)return;peeking=on;peekY=scrollY;root.classList.toggle('peeking',on);article.inert=on;back.hidden=!on;
  peekBtn.setAttribute('aria-pressed',String(on));
  if(transomPeek){transomPeek.setAttribute('aria-expanded',String(on));transomPeek.textContent=on?'Return':'Peek wall';}
  if(on)back.focus({preventScroll:true});request();
}
peekBtn.addEventListener('click',()=>peek(!peeking));back.addEventListener('click',()=>{peek(false);(transomOn?transomPeek:peekBtn).focus({preventScroll:true});});
addEventListener('keydown',e=>{if(e.key==='Escape'&&peeking){peek(false);peekBtn.focus({preventScroll:true});}});
// Phone: the architectural transom pins the active beat's datum (essay figures only).
transom=el('div','osl-mobile-transom');transom.inert=true;transomText=el('span','tr-datum');transomText.setAttribute('aria-hidden','true');
transomPeek=el('button','tr-peek');transomPeek.type='button';transomPeek.textContent='Peek wall';transomPeek.setAttribute('aria-expanded','false');
transomPeek.addEventListener('click',()=>peek(!peeking));transom.append(el('i','tr-edge'),transomText,transomPeek);document.body.append(transom);

fitCanvas();root.classList.add('book-ready');tgt.y=cur.y=scrollY/H;
frames[0].addEventListener('load',()=>{drawPlate(0);pump();wake();},{once:true});if(ready(0)){drawPlate(0);pump();wake();}
motion();
})();
