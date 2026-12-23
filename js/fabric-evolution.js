/* On-page controls for The Fabric. At rest the silk has the screen: one photograph
   leads closer and one line opens the version dial. The photo rail and the lights
   appear only while the visitor is close, and the dial only while it is open.
   The scene is reached only through window.oslFabric. */
(()=>{
'use strict';
const fabric=document.querySelector('.fabric'),versions=window.OSL_FABRIC_VERSIONS;
if(!fabric||!versions?.length)return;
const BASE='/assets/fabric-versions/',reduced=matchMedia('(prefers-reduced-motion: reduce)');
const make=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e;};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// ── Look closer ─────────────────────────────────────────────────────────
// Four photographs on one gold thread. The bead shows where the lens is now.
const STOPS=[[0,'whole','See the whole silk'],[.30,'folds','Closer: the folds'],[.45,'weave','Closer still: the weave'],[.86,'thread','Closest: the threads']];
const rail=make('div','fabric-lens');rail.setAttribute('role','group');rail.setAttribute('aria-label','Look closer');
rail.innerHTML=`<div class="lens-track"><i class="lens-line"></i>${STOPS.map(([q,file,label],i)=>`<button type="button" data-stop="${i}" aria-label="${label}"><img src="${BASE}closer-${file}.jpg" alt="" width="104" height="104" draggable="false"></button>`).join('')}<span class="lens-bead" role="slider" tabindex="0" data-keys="own" aria-label="How close" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span></div>`;
const track=rail.querySelector('.lens-track'),bead=rail.querySelector('.lens-bead'),stops=[...rail.querySelectorAll('[data-stop]')];
const toDepth=p=>{const x=clamp(p,0,1)*3,i=Math.min(2,Math.floor(x));return STOPS[i][0]+(STOPS[i+1][0]-STOPS[i][0])*(x-i);};
const toPlace=q=>{for(let i=0;i<3;i++)if(q<=STOPS[i+1][0])return (i+(q-STOPS[i][0])/(STOPS[i+1][0]-STOPS[i][0]))/3;return 1;};
let place=0,want=null;
function showPlace(p){
  place=p;track.style.setProperty('--at',p.toFixed(4));
  const n=Math.round(p*3),near=Math.abs(p*3-n)<.16?n:-1;stops.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===near)));
  bead.setAttribute('aria-valuenow',String(Math.round(p*100)));bead.setAttribute('aria-valuetext',STOPS[Math.round(p*3)][2]);
}
showPlace(0);
function seek(p){if(archive>=0||!window.oslFabric?.ready)return;want=p;window.oslFabric.seek(toDepth(p));}
stops.forEach((b,i)=>b.addEventListener('click',()=>seek(i/3)));
bead.addEventListener('keydown',e=>{
  const to={ArrowDown:place+.06,ArrowRight:place+.06,ArrowUp:place-.06,ArrowLeft:place-.06,Home:0,End:1}[e.key];
  if(to===undefined)return;e.preventDefault();e.stopPropagation();const q=clamp(to,0,1);if(q!==place||q===0)seek(q);
});
// Drag anywhere along the thread for every distance in between.
let sliding=false;
const along=e=>{const r=track.getBoundingClientRect(),half=stops[0].offsetWidth/2,across=r.width>r.height;return across?(e.clientX-r.left-half)/(r.width-2*half):(e.clientY-r.top-half)/(r.height-2*half);};
bead.addEventListener('pointerdown',e=>{sliding=true;bead.setPointerCapture(e.pointerId);rail.classList.add('is-sliding');e.preventDefault();bead.focus({preventScroll:true});});
bead.addEventListener('pointermove',e=>{if(sliding)seek(clamp(along(e),0,1));});
for(const t of ['pointerup','pointercancel','lostpointercapture'])bead.addEventListener(t,()=>{sliding=false;rail.classList.remove('is-sliding');});
window.addEventListener('fabric:depth',e=>showPlace(e.detail.depth?toPlace(e.detail.q):0));
for(const t of ['pointerenter','focusin'])rail.addEventListener(t,()=>window.oslFabric?.warm(),{once:true});
fabric.append(rail);

// The way in. The photograph shows where it goes: down among the threads.
const enter=make('button','lens-enter',`<span>Look closer</span><img src="${BASE}closer-thread.jpg" alt="" width="104" height="104" draggable="false">`);
enter.type='button';fabric.append(enter);
let entered=false;
enter.addEventListener('click',()=>{if(!window.oslFabric?.ready)return;entered=true;openDial(false);seek(1);});
for(const t of ['pointerenter','focus'])enter.addEventListener(t,()=>window.oslFabric?.warm(),{once:true});
// Back at the whole silk, the keyboard is where it began.
new MutationObserver(()=>{if(!entered||fabric.dataset.silk)return;entered=false;const at=document.activeElement;if(!at||at===document.body||at.closest('.fabric-lens,.silk-bar'))enter.focus({preventScroll:true});}).observe(fabric,{attributes:true,attributeFilter:['data-silk']});

// Light and movement join the rail and the bar once the scene has built them.
function joinScene(){
  const lights=fabric.querySelector('.silk-lights'),bar=fabric.querySelector('.silk-bar');if(!lights||!bar)return;
  lights.querySelectorAll('button').forEach(b=>{const name=b.dataset.light;b.innerHTML=`<img src="${BASE}light-${name.toLowerCase()}.jpg" alt="" width="72" height="72" draggable="false">`;b.setAttribute('aria-label',{Blue:'Blue light',Moon:'Moonlight',Gold:'Gold light'}[name]);});
  rail.append(lights);
  // The same three lights on the first screen: pearls on a gold thread. A tap has no hover, so it shows the name for a moment.
  const beads=make('div','light-beads'),names={Blue:'Blue light',Moon:'Moonlight',Gold:'Gold light'};beads.setAttribute('role','group');beads.setAttribute('aria-label','Light behind the silk');
  beads.innerHTML=Object.entries(names).map(([k,label])=>`<button type="button" data-bead="${k}" aria-label="${label}"><i></i><span aria-hidden="true">${label}</span></button>`).join('');
  const match=()=>beads.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bead===window.oslFabric.lightName)));
  let named;
  beads.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;window.oslFabric.light(b.dataset.bead);
    clearTimeout(named);beads.querySelectorAll('button').forEach(x=>x.classList.toggle('is-named',x===b));named=setTimeout(()=>b.classList.remove('is-named'),1800);});
  new MutationObserver(match).observe(lights,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  enter.before(beads);setTimeout(match);
  const motion=make('label','silk-motion','<span>Still</span><input type="range" min="0" max="2" step="0.05" value="1" data-keys="own" aria-label="Movement of the silk"><span>Breeze</span>');
  const input=motion.querySelector('input'),paint=()=>input.style.setProperty('--fill',`${input.value*50}%`);paint();
  input.addEventListener('input',()=>{paint();window.oslFabric.movement(Number(input.value));});
  bar.prepend(motion);fabric.classList.add('has-lens');
}
if(window.oslFabric)joinScene();else window.addEventListener('fabric:ready',joinScene,{once:true});

// ── The version dial ────────────────────────────────────────────────────
const LIVE=versions.length-1,STEP=Math.min(30,300/LIVE),FIRST=-STEP*LIVE/2,angle=i=>FIRST+i*STEP;
const when=v=>new Date(v.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const picture=v=>v.prompt?'':`<img src="${BASE}${v.id}.jpg" alt="" draggable="false" style="object-position:${v.phone||'50%'} 40%">`;
let archive=-1,index=LIVE;
const dial=make('aside','fabric-dial');dial.setAttribute('aria-label','Versions of The Fabric');
const ticks=versions.map((v,i)=>`<line data-tick="${i}" x1="0" y1="-53" x2="0" y2="${i===LIVE?-45:-47}" transform="rotate(${angle(i)})"/>`).join('');
dial.innerHTML=`<div class="dial-label"><p class="dial-date"></p><p class="dial-title"></p><p class="dial-model"></p></div>
<div class="dial-set"><button type="button" class="dial-step" data-go="-1" aria-label="Earlier version">‹</button>
<div class="dial" role="slider" tabindex="0" data-keys="own" aria-label="Version of The Fabric" aria-valuemin="1" aria-valuemax="${versions.length}">
<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle class="dial-ring" r="57"/>${ticks}<g class="dial-hand"><path d="M0 -58.5 l3.4 -5 h-6.8 z" transform="translate(0 7)"/></g></svg><span class="dial-photo"></span></div>
<button type="button" class="dial-step" data-go="1" aria-label="Later version">›</button></div>`;
dial.id='fabric-dial';fabric.append(dial);
const opener=make('button','dial-open');opener.type='button';opener.setAttribute('aria-controls','fabric-dial');fabric.append(opener);
function openDial(on){
  if(on===fabric.classList.contains('dial-is-open'))return;
  const inside=dial.contains(document.activeElement);fabric.classList.toggle('dial-is-open',on);nameOpener();
  if(!on&&inside)opener.focus({preventScroll:true});
}
function nameOpener(){const on=fabric.classList.contains('dial-is-open');opener.textContent=on?'Close':`Version ${versions.length}`;opener.setAttribute('aria-expanded',String(on));opener.setAttribute('aria-label',on?'Close the versions':`Version ${versions.length}. See every version`);}
nameOpener();
opener.addEventListener('click',()=>{const on=!fabric.classList.contains('dial-is-open');if(!on&&index!==LIVE)turn(LIVE,true);openDial(on);if(on)knob.focus({preventScroll:true});});
// A click on the silk, or anywhere else on the opening screen, puts the dial away.
fabric.addEventListener('pointerdown',e=>{if(archive<0&&index===LIVE&&!e.target.closest('.fabric-dial,.dial-open'))openDial(false);});
const knob=dial.querySelector('.dial'),hand=dial.querySelector('.dial-hand'),photo=dial.querySelector('.dial-photo'),lines=[...dial.querySelectorAll('[data-tick]')],arrows=[...dial.querySelectorAll('.dial-step')];

// The stage: earlier versions play as loops filmed from their own original code.
const stage=make('div','version-stage');stage.hidden=true;stage.setAttribute('aria-live','polite');
stage.innerHTML='<div class="version-layers"></div><div class="version-shade"></div><div class="version-copy"><p class="version-meta"></p><h2></h2><p class="version-note"></p><div class="version-links"><button type="button" class="version-live">Return to the live fabric</button><a href="/musings/the-fabric/#evolution">View the full history</a></div></div>';
fabric.append(stage);
const layers=stage.querySelector('.version-layers'),copy=stage.querySelector('.version-copy');
const still=()=>reduced.matches||fabric.dataset.motion==='paused';
function layer(v){
  const e=make('div','version-layer'+(v.tone==='light'?' is-print':''));e.style.setProperty('--ground',v.ground);e.style.setProperty('--phone',v.phone||'50%');
  if(v.prompt){
    const pre=make('pre'),text=document.createTextNode('');pre.append(text,make('span','cursor','_'));e.append(make('p','version-terminal','Analysis / Initial study'),pre);
    if(still())text.data=v.prompt;else{const began=performance.now();(function write(now){if(!e.isConnected&&now-began>400)return;const k=Math.min(1,(now-began)/4200);text.data=v.prompt.slice(0,Math.round(v.prompt.length*k));if(k<1)requestAnimationFrame(write);})(began);}
  }else{
    const film=document.createElement('video');film.muted=film.loop=film.playsInline=true;film.poster=`${BASE}${v.id}.jpg`;film.preload='auto';film.src=`${BASE}${v.id}.mp4`;film.setAttribute('aria-hidden','true');const frame=make('div','version-film');frame.append(film);e.append(frame);
    if(!still())film.play().catch(()=>{});
  }
  return e;
}
let resting=0,settle=0,leaving=0;
function paint(i){
  index=i;const v=versions[i];
  knob.setAttribute('aria-valuenow',String(i+1));knob.setAttribute('aria-valuetext',`${v.title}, ${when(v)}${v.live?', live now':''}`);
  hand.style.transform=`rotate(${angle(i)}deg)`;lines.forEach((l,n)=>{l.classList.toggle('is-past',n<i);l.classList.toggle('is-on',n===i);});
  photo.innerHTML=picture(v)||'<b>$_</b>';
  dial.querySelector('.dial-date').textContent=v.live?`${v.id} · Live now`:`${v.id} · ${when(v)}`;dial.querySelector('.dial-title').textContent=v.title;dial.querySelector('.dial-model').textContent=v.model||'';
  arrows[0].disabled=i===0;arrows[1].disabled=i===LIVE;
}
function show(i){
  const v=versions[i];stage.style.setProperty('--way',i<archive||archive<0?'-1':'1');
  copy.querySelector('.version-meta').textContent=`${v.id} of ${versions.length} · ${when(v)}${v.model?' · '+v.model:''}`;
  copy.querySelector('h2').textContent=v.title;copy.querySelector('.version-note').textContent=v.note;
  copy.classList.remove('is-in');void copy.offsetWidth;copy.classList.add('is-in');
  const next=layer(v),old=[...layers.children];layers.append(next);void next.offsetWidth;next.classList.add('is-in');
  setTimeout(()=>old.forEach(e=>{e.querySelector('video')?.pause();e.remove();}),1100);
  openDial(true);
  if(archive<0){
    clearTimeout(leaving);stage.hidden=false;void stage.offsetWidth;stage.classList.add('is-in');document.body.classList.add('fabric-archive');
    clearTimeout(resting);resting=setTimeout(()=>window.oslFabric?.rest(true),1000);
  }
  archive=i;
  const near=versions[i-1];if(near&&!near.prompt)new Image().src=`${BASE}${near.id}.jpg`;
}
function live(){
  if(archive<0)return;archive=-1;clearTimeout(resting);window.oslFabric?.rest(false);
  stage.classList.remove('is-in');document.body.classList.remove('fabric-archive');
  leaving=setTimeout(()=>{stage.hidden=true;layers.replaceChildren();},1100);
}
// The hand follows at once; the picture changes when the hand settles, so a quick
// turn across the dial never loads every version it passes.
function turn(i,now=false){
  i=clamp(i,0,LIVE);if(i===index&&!now)return;paint(i);clearTimeout(settle);
  settle=setTimeout(()=>{if(index===LIVE)live();else if(index!==archive)show(index);},now?0:220);
}
paint(LIVE);
for(const b of arrows)b.addEventListener('click',()=>turn(index+Number(b.dataset.go)));
stage.querySelector('.version-live').addEventListener('click',()=>{turn(LIVE,true);openDial(false);opener.focus({preventScroll:true});});
knob.addEventListener('keydown',e=>{
  const to={ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1,Home:0,End:LIVE}[e.key];
  if(to===undefined)return;e.preventDefault();e.stopPropagation();turn(to);
});
let held=null;
const reading=e=>{const r=knob.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return {far:Math.hypot(x,y)/(r.width/2),i:clamp(Math.round((Math.atan2(x,-y)*180/Math.PI-FIRST)/STEP),0,LIVE)};};
knob.addEventListener('pointerdown',e=>{const at=reading(e);held={moved:false,x:e.clientX,y:e.clientY,photo:at.far<.62};knob.setPointerCapture(e.pointerId);if(!held.photo)turn(at.i);e.preventDefault();knob.focus({preventScroll:true});});
knob.addEventListener('pointermove',e=>{if(!held)return;if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5)return;held.moved=true;const at=reading(e);if(at.far>.3&&Math.abs(at.i-index)<=Math.max(3,LIVE/2))turn(at.i);});
// A tap on the photograph steps back one version, and round again to today.
knob.addEventListener('pointerup',()=>{if(held?.photo&&!held.moved)turn(index===0?LIVE:index-1);held=null;});
knob.addEventListener('pointercancel',()=>held=null);
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!fabric.classList.contains('dial-is-open'))return;if(archive>=0||index!==LIVE)turn(LIVE,true);openDial(false);});
document.querySelector('.method-expansion')?.addEventListener('toggle',()=>{if(archive>=0)turn(LIVE,true);openDial(false);});
new MutationObserver(()=>stage.querySelectorAll('video').forEach(f=>still()?f.pause():f.play().catch(()=>{}))).observe(fabric,{attributes:true,attributeFilter:['data-motion']});
new IntersectionObserver(([e])=>{if(archive>=0)stage.querySelectorAll('video').forEach(f=>e.isIntersecting&&!still()?f.play().catch(()=>{}):f.pause());}).observe(fabric);
window.oslFabricVersions={go:id=>{const i=versions.findIndex(v=>v.id===id);if(i>=0)turn(i,true);}};
const asked=new URLSearchParams(location.search).get('version');if(asked)window.oslFabricVersions.go(asked);
})();
// The page's side rail rests while the opening screen, and its controls, are in view.
(()=>{const rail=document.querySelector('.ai-rail');if(!rail)return;const place=()=>rail.classList.toggle('at-hero',scrollY<innerHeight*.45);place();addEventListener('scroll',place,{passive:true});addEventListener('resize',place);})();
