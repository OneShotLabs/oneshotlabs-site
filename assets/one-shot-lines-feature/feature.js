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
   Pause or prefers-reduced-motion: the landed wall holds still, screens on. */
(()=>{'use strict';
const root=document.documentElement,BASE='/assets/one-shot-lines-feature/';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
const book=document.querySelector('.book'),cam=book.querySelector('.cam'),plate=book.querySelector('.plate'),wallEl=book.querySelector('.wall'),motesCv=book.querySelector('.motes');
const button=document.querySelector('.motion-toggle'),paras=[...document.querySelectorAll('.prose p[data-beat]')];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(v,a,b)=>clamp((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const el=(t,c)=>{const n=document.createElement(t);if(c)n.className=c;return n;};
const setVar=(k,v)=>root.style.setProperty(k,typeof v==='number'?String(Math.round(v*1e4)/1e4):v);
let paused=reduce.matches,W=innerWidth,H=innerHeight,phone=W<700||W/H<1;

/* ---------- Plate: the glide, cross-blended frame to frame ---------- */
const N=62,frames=new Array(N),pctx=plate.getContext('2d');plate.width=1440;plate.height=810;
const ready=i=>frames[i]&&frames[i].complete&&frames[i].naturalWidth;
function loadFrame(i){if(frames[i])return frames[i];const im=new Image();im.decoding='async';im.src=`${BASE}glide/${String(i+1).padStart(3,'0')}.webp`;im.onload=()=>{drawn=-1;request();};return frames[i]=im;}
// First frame now; the rest coarse-to-fine so an early scrub always has a near neighbour.
const order=[];for(const step of [16,8,4,2,1])for(let i=0;i<N;i+=step)if(!order.includes(i))order.push(i);if(!order.includes(N-1))order.push(N-1);
let loaded=0;function pump(){let inflight=0;while(loaded<order.length&&inflight<4){const im=loadFrame(order[loaded++]);inflight++;im.addEventListener('load',()=>{inflight--;pump();},{once:true});im.addEventListener('error',()=>{inflight--;pump();},{once:true});}}
loadFrame(0);
const nearest=i=>{for(let d=0;d<N;d++){if(ready(i-d))return i-d;if(ready(i+d))return i+d;}return -1;};
let drawn=-1;
function drawPlate(f){
  if(Math.abs(f-drawn)<.004)return;const a=Math.floor(f),t=f-a,ia=nearest(a),ib=nearest(Math.min(N-1,a+1));if(ia<0)return;
  pctx.globalAlpha=1;pctx.drawImage(frames[ia],0,0,1440,810);
  if(ib>=0&&ib!==ia&&t>.02){pctx.globalAlpha=t;pctx.drawImage(frames[ib],0,0,1440,810);}
  drawn=f;
}

/* ---------- The wall: screens mapped onto the plate's bezels ---------- */
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mul=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let t=0;for(let k=0;k<3;k++)t+=a[3*i+k]*b[3*k+j];c[3*i+j]=t;}return c;};
const basis=(x1,y1,x2,y2,x3,y3,x4,y4)=>{const m=[x1,x2,x3,y1,y2,y3,1,1,1],a=adj(m),v=[a[0]*x4+a[1]*y4+a[2],a[3]*x4+a[4]*y4+a[5],a[6]*x4+a[7]*y4+a[8]];return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]]);};
function matrix3d(w,h,q){let t=mul(basis(q[0][0],q[0][1],q[1][0],q[1][1],q[3][0],q[3][1],q[2][0],q[2][1]),adj(basis(0,0,w,0,0,h,w,h)));t=t.map(x=>x/t[8]);return`matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const FONT={card:.072,label:.42,crawl:.44,tile:.33},SCALE={card:1.1};
const LOCKUP=`<img class="mark" src="${BASE}lockup.svg" alt="">`;
const CRAWL='OneShotLines · Leading edge · Full transparency · ';
const PIPE=['Research','→','Selections','→','Grading','→','Site updates','→','Sharpen'];
const STOCK=['ATS','−110','College','NFL','Spread','Line','Graded','Ledger','Record'];
// The story, beat by beat. Each beat overrides only the screens it names, so
// the wall accumulates the essay's record as the reader moves through it.
const BEATS=[
 {focus:[1280,600],spill:'#4f7dff',o:.32,screens:{
   card:{k:'Evolutions · No. 02',b:'OneShotLines',s:'An applied experiment'},
   best:{k:'Inputs',b:'Weather',s:'Travel · Injuries'},
   earlier:{k:'Inputs',b:'Matchups',s:'Tendencies · Late game'},
   weeks:{k:'The market',b:'Line moves',s:'Numbers · Probability · Price'},
   ledger:{k:'The ledger',b:'—',s:'Every pick graded'},
   splits:{k:'Against the spread',b:'−110',s:'The posted price'},
   brand:{mark:true}}},
 {focus:[2210,300],spill:'#3fd8c2',o:.42,lit:['College'],screens:{
   ledger:{k:'Documented picks',b:'20–5',s:'Through Sat · Oct 3',tone:'win'},
   best:{k:'Sat · Oct 3',b:'5–0',s:'College card',tone:'win'}}},
 {focus:[2230,560],spill:'#ff6a4d',o:.3,lit:['College','NFL'],screens:{
   splits:{k:'The next afternoon',b:'0–5',s:'NFL against the line',tone:'miss'}}},
 {focus:[340,520],spill:'#f1b24a',o:.52,screens:{
   earlier:{k:'Sat · Oct 10',b:'5–0',s:'College card again',tone:'win'},
   brand:{k:'Las Vegas',b:'Round robin',s:'Five teams',tone:'gold'},
   card:{k:'Launch week',b:'OneShotLines',s:'Launched from an airplane'}}},
 {focus:[320,790],spill:'#5fc8ff',o:.38,screens:{
   weeks:{k:'The goal',b:'55%+',s:'Break-even 52.4% at −110',tone:'gold',meter:true}}},
 {focus:[1280,1010],spill:'#7fe8d8',o:.4,pipe:true,screens:{
   card:{k:'The operation',b:'OneShotLines',s:'Nearly autonomous'}}},
 {focus:[1280,230],spill:'#9fb4ff',o:.36,crawl:'@oneshotlines on X · Finding the cadence · ',screens:{}},
 {focus:[1280,600],spill:'#e8c27a',o:.4,screens:{
   card:{k:'Evolutions · No. 02',b:'OneShotLines',s:'Showing the work'},brand:{mark:true}}}];
const panels=[];let beat=-1,ignited=false,igniteTimers=[],pipeTimer=0,pipeStep=0;
fetch(BASE+'wall.json').then(r=>r.json()).then(layout=>{
  for(const p of layout.panels){
    const q=p.quad,w=dist(q[0],q[1]),h=dist(q[0],q[3]),k=SCALE[p.role]||2,lw=Math.round(w*k),lh=Math.round(h*k);
    const n=el('div',`screen role-${p.role}`),led=el('div','led');
    n.style.width=lw+'px';n.style.height=lh+'px';n.style.transform=matrix3d(lw,lh,q);
    led.style.fontSize=(lh*(FONT[p.role]||.105)).toFixed(1)+'px';n.append(led);wallEl.append(n);
    panels.push({n,led,role:p.role,i:p.k,text:p.text,x:(q[0][0]+q[1][0])/2,key:''});
  }
  panels.sort((a,b)=>a.x-b.x);render(true);request();
}).catch(()=>{});
function state(b){
  const s={},lit=new Set(['Leading edge','Full transparency']);let crawl=CRAWL,pipe=false;
  for(let i=0;i<=Math.max(0,b);i++){const B=BEATS[i];Object.assign(s,B.screens);(B.lit||[]).forEach(x=>lit.add(x));if(B.crawl)crawl=B.crawl+CRAWL;pipe=!!B.pipe;}
  return{s,lit,crawl,pipe};
}
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function html(p,st){
  if(p.role==='label')return{h:esc(p.text),lit:st.lit.has(p.text)};
  if(p.role==='tile')return{h:esc(st.pipe?PIPE[p.i]:STOCK[p.i])};
  if(p.role==='crawl'){const run=esc(st.crawl.repeat(3));return{h:`<span class="crawl" style="--d:${-(p.i||0)*9}s">${run}${run}</span>`};}
  const v=st.s[p.role];if(!v)return{h:''};if(v.mark)return{h:LOCKUP};
  const meter=v.meter?'<div class="meter" style="--w:75%"><i></i><b style="left:62%"></b></div>':'';
  return{h:`<span class="k">${esc(v.k)}</span><span class="b">${esc(v.b)}</span>${meter}<span class="s">${esc(v.s)}</span>`,tone:v.tone||''};
}
const GLYPHS='0123456789ABCDEFGHJKLMNPRSTUVWXYZ+−–';
function scramble(node){
  const final=node.textContent;if(!final)return;const t0=performance.now(),dur=520;
  const step=now=>{const t=clamp((now-t0)/dur),n=Math.floor(t*final.length);let s=final.slice(0,n);
    for(let i=n;i<final.length;i++)s+=/\s/.test(final[i])?final[i]:GLYPHS[(Math.random()*GLYPHS.length)|0];
    node.textContent=t<1?s:final;if(t<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function fit(led){const max=led.clientWidth*.86;for(const x of led.querySelectorAll('.k,.b,.s')){x.style.fontSize='';const w=x.offsetWidth;if(w>max){const f=parseFloat(getComputedStyle(x).fontSize);x.style.fontSize=(f*max/w).toFixed(1)+'px';}}}
function render(instant){
  const st=state(beat);
  for(const p of panels){
    const v=html(p,st),key=v.h+'|'+(v.tone||'');
    if(p.role==='label'||p.role==='tile')p.n.classList.toggle('lit',!!v.lit||(p.role==='tile'&&st.pipe&&paused));
    if(key===p.key)continue;const first=!p.key;p.key=key;
    p.led.innerHTML=v.h;if(v.tone)p.led.dataset.tone=v.tone;else delete p.led.dataset.tone;fit(p.led);
    if(!instant&&!first&&!paused&&ignited&&p.role!=='crawl'&&p.role!=='tile'){p.led.classList.remove('flip');void p.led.offsetWidth;p.led.classList.add('flip');const b=p.led.querySelector('.b');if(b)scramble(b);}
  }
  clearInterval(pipeTimer);pipeTimer=0;
  if(st.pipe&&!paused){pipeStep=0;pipeTimer=setInterval(()=>{pipeStep=(pipeStep+1)%11;for(const p of panels)if(p.role==='tile')p.n.classList.toggle('lit',p.i<pipeStep);},520);}
}
function ignite(instant){
  if(ignited)return;ignited=true;igniteTimers.forEach(clearTimeout);igniteTimers=[];setVar('--lit',1);
  panels.forEach(p=>{if(instant){p.n.classList.add('on');return;}igniteTimers.push(setTimeout(()=>p.n.classList.add('on'),60+p.x/2560*900+Math.random()*90));});
}
function powerDown(){if(!ignited)return;ignited=false;igniteTimers.forEach(clearTimeout);igniteTimers=[];setVar('--lit',0);panels.forEach(p=>p.n.classList.remove('on'));}
function setBeat(b){
  if(b===beat)return;beat=b;const B=BEATS[Math.max(0,b)];
  setVar('--spill-c',B.spill);setVar('--spill-o',B.o);setVar('--spill-x',(B.focus[0]/25.6).toFixed(1)+'%');
  if(panels.length)render(false);
}

/* ---------- Dust in the light ---------- */
const mctx=motesCv.getContext('2d'),motes=[];
const sprite=(c)=>{const s=document.createElement('canvas');s.width=s.height=32;const g=s.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,c+'ff');r.addColorStop(.35,c+'66');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,32,32);return s;};
const GOLD=sprite('#f3cf86'),BLUE=sprite('#8fb2ff');
function seedMotes(){motes.length=0;const n=phone?28:64;for(let i=0;i<n;i++)motes.push({x:Math.random(),y:Math.random(),z:.25+Math.random()*.75,r:1+Math.random()*2.4,vx:(Math.random()-.5)*.006,vy:-.004-Math.random()*.01,tw:Math.random()*6.28,c:Math.random()<.22?BLUE:GOLD});}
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
function fitCanvas(){W=innerWidth;H=innerHeight;phone=W<700||W/H<1;motesCv.width=W;motesCv.height=H;seedMotes();}
function readingBeat(){
  const line=H*.58;let b=-1,now=null;
  for(const p of paras){const r=p.getBoundingClientRect();if(r.top<line){b=+p.dataset.beat;now=p;}}
  for(const p of paras)p.classList.toggle('now',p===now);
  return b;
}
let frame=0,last=0;
function update(now){
  const dt=Math.min((now-last)/1000,.05)||.016;last=now;
  const k=paused?1:1-Math.exp(-dt*6.5);cur.y+=(tgt.y-cur.y)*k;cur.px+=(tgt.px-cur.px)*(paused?1:1-Math.exp(-dt*3));
  const y=cur.y,g=paused?1:easeIO(seg(y,.03,1.3)),land=paused?1:seg(g,.965,1);
  // Plate, then the held wall over the last frame.
  if(land<1)drawPlate(g*(N-1));setVar('--plate',1-land);setVar('--hold',land);
  if(land>=.999)ignite(paused);else if(g<.9)powerDown();
  // Title leaves on the flight.
  const t=paused?0:seg(y,0,.6);setVar('--title-opacity',1-clamp(t*1.5));setVar('--title-y',(-t*70).toFixed(1)+'px');setVar('--title-s',1+t*.05);setVar('--title-blur',(t*5).toFixed(2)+'px');
  setVar('--veil',(phone?.24:.12)+(phone?.36:.26)*seg(y,1.05,1.9));
  // Camera: centred during the flight; after landing it eases toward the screen the story is on.
  const B=BEATS[Math.max(0,beat)],reach=phone?1:.42,landed=land>=.999;
  const fx=landed&&!paused?lerp(1280,B.focus[0],reach):1280,fy=landed&&!paused?lerp(600,B.focus[1],reach*(phone?.55:1)):600;
  const ck=paused?1:1-Math.exp(-dt*1.15);cur.fx+=(fx-cur.fx)*ck;cur.fy+=(fy-cur.fy)*ck;
  const breath=paused?0:Math.sin(now/4200)*.006,z=1+(paused?0:g*.025)+breath;cur.z+=(z-cur.z)*ck;
  cur.lit+=((ignited?1:0)-cur.lit)*(paused?1:1-Math.exp(-dt*2));
  const s=Math.max(W/2560,H/1440)*cur.z,px=paused?0:cur.px*26;
  let tx=W/2-(cur.fx+px)*s,ty=H/2-cur.fy*s;tx=clamp(tx,W-2560*s,0);ty=clamp(ty,H-1440*s,0);
  cam.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(5)})`;
  setVar('--px2',(cur.px*-10).toFixed(1)+'px');
  drawMotes(dt*60,now);
}
function tick(now){frame=0;update(now);if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
function request(){if(!frame&&!document.hidden){if(paused){update(performance.now());return;}last=performance.now();frame=requestAnimationFrame(tick);}}
function onScroll(){
  tgt.y=scrollY/Math.max(1,H);root.classList.toggle('at-hero',tgt.y<.7);setVar('--progress',clamp(scrollY/Math.max(1,root.scrollHeight-H)));
  const b=readingBeat();setBeat(b<0?0:b);request();
}
function motion(){
  root.classList.toggle('motion-off',paused);button.textContent=paused?'Resume motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));
  cancelAnimationFrame(frame);frame=0;if(paused){ignited=false;ignite(true);}if(panels.length)render(true);onScroll();
}
button.addEventListener('click',()=>{paused=!paused;motion();});
reduce.addEventListener('change',e=>{paused=e.matches;motion();});
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{fitCanvas();drawn=-1;onScroll();},{passive:true});
addEventListener('pointermove',e=>{if(paused||!fine.matches||e.pointerType==='touch')return;tgt.px=e.clientX/W*2-1;request();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request();});
document.fonts&&document.fonts.ready.then(()=>panels.forEach(p=>fit(p.led)));
fitCanvas();root.classList.add('book-ready');tgt.y=cur.y=scrollY/H;
frames[0].addEventListener('load',()=>{drawPlate(0);pump();},{once:true});if(ready(0)){drawPlate(0);pump();}
motion();
})();
