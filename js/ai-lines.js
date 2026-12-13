/* The Lines: scroll choreography for the third experiment.
   One timeline, e, measured in viewport heights from the moment the section
   enters: the comet rides the Curve's limb (e .02–.40), the traced arc lifts
   off the planet and relaxes flat (e .40–1.08), then the pinned stage (p)
   powers the LED wall open from that line, fills the card, grades it, and
   steps aside for the lockup. Everything is a pure function of scroll, so
   scrubbing backwards plays it in reverse.
   Fly-through mode (wide screens, plates loaded): the line opens into the
   sportsbook, a drone shot flies to its dark wall screens, and the live board
   is warped onto those screens from tracked corners. */
(()=>{'use strict';
const section=document.querySelector('#the-lines');if(!section)return;
// The Curve's light lifts off as the navy break between the chapters rises,
// so the trace is timed from that break rather than from the section itself.
const anchor=document.querySelector('.curve-to-lines')||section;
const root=document.documentElement,wall=section.querySelector('.lines-wall'),trace=document.querySelector('.lines-trace'),tctx=trace.getContext('2d');
const sky=section.querySelector('.lines-sky'),sctx=sky.getContext('2d'),plate=section.querySelector('.lines-plate'),pctx=plate.getContext('2d'),mainPanel=section.querySelector('.led-main');
const plane=document.querySelector('.globe-plane'),globeStage=document.querySelector('.globe-stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width: 900px)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(v,a,b)=>clamp((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);
const GLYPHS='0123456789ABCDEFGHJKLMNPRSTUVWXYZ+−½';
// The Curve's limb, in the 2560×1440 plane that fabric-finish.js draws on.
const LIMB={cx:2041.21,cy:1874.08,r:1341.01};

const wallNodes=[...section.querySelectorAll('.wall-screen')];
let cells=[],rows=[],wallRows=[],blocks=[],counters=[],droneQuads=null,wallSize=null,ratio=1,W=0,H=0,frame=0,near=false,tick=0;
// Style writes are cached: setting a custom property on the section restyles
// everything under it, so only real changes are written.
const styleCache=new WeakMap();
function setStyle(node,k,v){v=typeof v==='number'?String(Math.round(v*1e4)/1e4):v;let m=styleCache.get(node);if(!m)styleCache.set(node,m=new Map());if(m.get(k)===v)return;m.set(k,v);if(k==='transform')node.style.transform=v;else node.style.setProperty(k,v);}
const half=v=>String(Math.abs(v)).replace('.5','½').replace(/^0½$/,'½');
const margin=m=>m>0?'+'+half(m):m<0?'−'+half(m):'';
const rec=t=>!t?'—':t.P?`${t.W}–${t.L}–${t.P}`:`${t.W}–${t.L}`;

function cell(el,text,at){el.textContent='';cells.push({el,text,at,shown:null});}
// The board reads the OneShotLines feed (schemaVersion 1). Feed strings are
// only ever set as text, never parsed as HTML.
const FEED_URL=location.hostname==='oneshotlens.com'?'https://oneshotlines.com/assets/lines-feed.json':'/assets/lines/feed-sample.json';
const LIVE=FEED_URL.startsWith('https:');
const price=v=>v==null?'':v>0?'+'+v:'−'+Math.abs(v);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const dots=panel=>{panel.replaceChildren();const d=el('div','led-dots');panel.append(d);return d;};
const head=(box,left,right)=>{const h=el('div','led-head');h.append(el('span',null,left),el('small',null,right));box.append(h);return h;};
function validFeed(f){return f&&f.schemaVersion===1&&typeof f.issue==='string'&&typeof f.dates==='string'&&f.season&&['all','college','nfl'].every(k=>f.season[k]&&['W','L','P'].every(x=>Number.isInteger(f.season[k][x])))&&Array.isArray(f.current)&&Array.isArray(f.recent);}
function build(f){
  const card=section.querySelector('[data-panel="card"]'),ledger=section.querySelector('[data-panel="ledger"]'),side=section.querySelector('[data-panel="weeks"]');
  // Centre: the current card, in card order, with the posted line and its recorded price.
  let box=dots(card);const h=head(box,`Issue ${f.issue} · ${f.dates.replace(/, \d{4}$/,'')}`,'Posted line · Final · Graded');
  const age=(Date.now()-Date.parse(f.generatedAt))/864e5;
  if(!LIVE)h.querySelector('small').textContent='Local preview · sample feed';else if(age>8)h.querySelector('small').textContent=`As of ${new Date(f.generatedAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}`;
  const list=el('div','led-rows');box.append(list);
  f.current.forEach((p,i)=>{
    const row=el('div','led-row'),n=el('span','n'),lg=el('span','lg'),tm=el('span','tm'),t=el('span','t'),opp=el('em'),ln=el('span','ln'),lnv=el('span'),pr=el('small'),fn=el('span','fn'),rs=el('span','rs');
    tm.append(t,opp);if(p.bestBet)tm.append(el('i'));ln.append(lnv,pr);row.append(n,lg,tm,ln,fn,rs);list.append(row);
    const at=.15+i*.013;
    cell(n,String(i+1).padStart(2,'0'),at);cell(lg,p.league,at+.004);cell(t,p.teamShort,at+.008);cell(opp,`${p.homeAway==='home'?'vs':'at'} ${p.opponentShort}`,at+.012);cell(lnv,p.postedLineDisplay,at+.016);if(p.price!=null)cell(pr,price(p.price),at+.018);if(p.bestBet)cell(tm.querySelector('i'),'★',at+.02);
    rows.push({row,p,fn,rs,at:.40+i*.031,state:null});
  });
  // Left: the season ledger, straight from the feed.
  const s=f.season,graded=s.all.W+s.all.L;box=dots(ledger);head(box,'The ledger','2026');
  const big=el('div','ledger-big','0–0–0');box.append(big,el('div','ledger-sub','Every pick · against the posted line'));
  for(const [k,v] of [['College',rec(s.college)],['NFL',rec(s.nfl)],...(s.bestBet?[['Best bet ★',rec(s.bestBet)]]:[]),['Cover rate',graded?Math.round(100*s.all.W/graded)+'%':'—']]){const line=el('div','ledger-line'),a=el('span'),b=el('b');line.append(a,b);box.append(line);cell(a,k,.2);cell(b,v,.205);}
  counters.push({el:big,t:s.all,a:.2,b:.33});
  // Right: graded picks before this card. The feed's recent list overlaps the
  // current card, so anything already on the centre panel is left out here.
  const shown=new Set(f.current.map(p=>p.id)),earlier=f.recent.filter(p=>!shown.has(p.id));
  box=dots(side);head(box,earlier.length?'Earlier':'Recent','Graded');
  const rl=el('div','led-recent');box.append(rl);
  earlier.forEach((p,i)=>{const r=el('div','recent-row'),a=el('span','k'),b=el('span','t'),c=el('span','ln'),d=el('span','rs');r.dataset.result=p.result||'';r.append(a,b,c,d);rl.append(r);const at=.21+i*.008;cell(a,p.league==='NCAAF'?'CFB':'NFL',at);cell(b,p.teamShort,at+.003);cell(c,p.postedLineDisplay,at+.006);cell(d,p.result==='W'?'Cover':p.result==='L'?'Miss':p.result==='P'?'Push':'',at+.009);});
  if(!earlier.length){const note=el('div','week-note');box.append(note);cell(note,'Every card stays on the record.',.22);}
  // The crawl leads with the OneShotLines tagline, then the record.
  const items=[['Applied','models'],['Full','transparency'],['Season',rec(s.all)],['College',rec(s.college)],['NFL',rec(s.nfl)]];
  const track=section.querySelector('.led-track');track.replaceChildren();
  for(let k=0;k<2;k++)for(const [a,b] of items){const sp=el('span');sp.append(el('b',null,a.toUpperCase()),` ${b.toUpperCase()} ✦`);track.append(sp);}
  buildWall(f);
}
// The same feed, laid out for the three wall screens in the fly-through: the
// ledger, the current card as college and NFL side by side, and earlier picks.
// Their reveal times are on the fly-through's own clock (the screens power on
// at the end of the flight).
function wsRow(p,at,withFinal){
  const r=el('div','ws-row'),t=el('span','t'),ln=el('span','ln'),fn=el('span','fn'),rs=el('span','rs');r.append(t,ln);if(withFinal)r.append(fn);r.append(rs);
  cell(t,p.teamShort+(p.bestBet?' ★':''),at);cell(ln,p.postedLineDisplay,at+.006);return {r,fn,rs};
}
function buildWall(f){
  const card=section.querySelector('[data-wall="card"]'),led=section.querySelector('[data-wall="ledger"]'),ear=section.querySelector('[data-wall="earlier"]');if(!card)return;
  const wh=(box,a,b)=>{const h=el('div','ws-head');h.append(el('span',null,a),el('small',null,b));box.append(h);};
  card.replaceChildren();wh(card,`Issue ${f.issue} · ${f.dates.replace(/, \d{4}$/,'')}`,LIVE?'Posted line · Final · Graded':'Local preview · sample feed');
  const cols=el('div','ws-cols');card.append(cols);let i=0;
  for(const lg of ['NCAAF','NFL']){const col=el('div','ws-col');col.append(el('h4',null,lg==='NCAAF'?'College':'NFL'));cols.append(col);
    for(const p of f.current.filter(p=>p.league===lg).slice(0,5)){const {r,fn,rs}=wsRow(p,.52+i*.008,true);col.append(r);wallRows.push({row:r,p,fn,rs,at:.63+i*.019,state:null});i++;}}
  const s=f.season;led.replaceChildren();wh(led,'The ledger','2026');
  const big=el('div','ws-big','0–0–0');led.append(big,el('div','ws-sub','Every pick · posted line'));counters.push({el:big,t:s.all,a:.52,b:.62});
  const split=el('div','ws-split');led.append(split);
  for(const [k,v] of [['College',rec(s.college)],['NFL',rec(s.nfl)],...(s.bestBet?[['Best bet ★',rec(s.bestBet)]]:[])]){const d=el('div'),a=el('span'),b=el('b');d.append(a,b);split.append(d);cell(a,k,.54);cell(b,v,.545);}
  const shown=new Set(f.current.map(p=>p.id)),earlier=f.recent.filter(p=>!shown.has(p.id)).slice(0,5);
  ear.replaceChildren();wh(ear,'Earlier','Graded');const list=el('div','ws-list');ear.append(list);
  earlier.forEach((p,k)=>{const {r,rs}=wsRow(p,.56+k*.008,false);r.dataset.result=p.result||'';cell(rs,p.result==='W'?'Cover':p.result==='L'?'Miss':p.result==='P'?'Push':'',.566+k*.008);list.append(r);});
}
// Homography from a screen's own rectangle onto a tracked quad, as CSS matrix3d.
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mul=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let t=0;for(let k=0;k<3;k++)t+=a[3*i+k]*b[3*k+j];c[3*i+j]=t;}return c;};
const basis=(x1,y1,x2,y2,x3,y3,x4,y4)=>{const m=[x1,x2,x3,y1,y2,y3,1,1,1],a=adj(m),v=[a[0]*x4+a[1]*y4+a[2],a[3]*x4+a[4]*y4+a[5],a[6]*x4+a[7]*y4+a[8]];return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]]);};
function matrix3d(w,h,q){let t=mul(basis(q[0][0],q[0][1],q[1][0],q[1][1],q[3][0],q[3][1],q[2][0],q[2][1]),adj(basis(0,0,w,0,0,h,w,h)));t=t.map(x=>x/t[8]);return`matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;}
// Each screen's logical size follows its proportions at the end of the flight.
function sizeWall(){
  const last=droneQuads.quads.at(-1),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  wallSize=last.map(q=>{const w=(d(q[0],q[1])+d(q[3],q[2]))/2,h=(d(q[0],q[3])+d(q[1],q[2]))/2,k=440/h;return[Math.round(w*k),440];});
  section.querySelectorAll('.wall-screen').forEach((n,i)=>{n.style.width=wallSize[i][0]+'px';n.style.height=wallSize[i][1]+'px';});
}
function placeWall(t,p){
  const q=droneQuads,i=Math.round(clamp(t)*(q.quads.length-1)),s=Math.max(W/q.width,H/q.height),ox=(W-q.width*s)/2,oy=(H-q.height*s)/2;
  wallNodes.forEach((n,k)=>{setStyle(n,'transform',matrix3d(wallSize[k][0],wallSize[k][1],q.quads[i][k].map(([x,y])=>[ox+x*s,oy+y*s])));
    setStyle(n,'--o',ease(seg(p,.46+k*.025,.54+k*.025)));});
}
function feedFailed(){
  // No invented data: the wall says where the record lives instead.
  const card=section.querySelector('[data-panel="card"]');const box=dots(card);head(box,'OneShotLines','Feed unavailable');
  const m=el('div','week-note');box.append(m);cell(m,'The current card and full ledger are on oneshotlines.com.',.15);
  for(const k of ['ledger','weeks'])dots(section.querySelector(`[data-panel="${k}"]`));
}

function size(){
  ratio=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  plateKey='';for(const c of [trace,sky,plate]){c.width=Math.round(W*ratio);c.height=Math.round(H*ratio);}
  stars();update();
}
// A sparse sky that carries on from the Curve's.
let seed=331;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const field=Array.from({length:150},()=>({x:rnd(),y:rnd()*.75,r:.4+1.3*Math.pow(rnd(),3),a:.2+.5*rnd(),gold:rnd()<.07}));
function stars(){sctx.setTransform(ratio,0,0,ratio,0,0);sctx.clearRect(0,0,W,H);for(const s of field){sctx.globalAlpha=s.a*(1-s.y*.9);sctx.fillStyle=s.gold?'#f2d9a6':'#dfe7ff';sctx.beginPath();sctx.arc(s.x*W,s.y*H,s.r,0,6.2832);sctx.fill();}sctx.globalAlpha=1;}

// Limb geometry in viewport pixels, live or as it stood at the lift-off.
function limb(){const b=plane.getBoundingClientRect(),s=b.width/2560;return{cx:b.left+LIMB.cx*s,cy:b.top+LIMB.cy*s,r:LIMB.r*s,bottom:globeStage.getBoundingClientRect().bottom};}
const limbY=(g,x)=>{const d=x-g.cx;return Math.abs(d)<g.r?g.cy-Math.sqrt(g.r*g.r-d*d):Infinity;};

// Higgsfield plates, scrubbed by scroll: the line opening into the room, then
// a slow push toward the wall. Frames load once the section is near.
const reels={};let plateKey='',platesRequested=false;
function loadPlates(){if(platesRequested)return;platesRequested=true;fetch('/assets/lines/plate.json').then(r=>r.json()).then(m=>{
  // The screen-wall cut (wall.js) needs none of these; the fallback needs only open + push.
  if(window.__linesWall)return;
  for(const [name,n] of Object.entries(m))if(name==='open'||name==='push')reels[name]=Array.from({length:n},(_,i)=>{const im=new Image();im.decoding='async';im.src=`/assets/lines/${name}/${String(i+1).padStart(3,'0')}.webp`;return im;});}).catch(()=>{});}
// Fly-through needs its reels and tracking, a wide viewport (the 16:9 plate
// would crop the screens on a phone), and motion allowed.
const isFly=()=>!!(reels.open2&&reels.drone&&droneQuads&&wallSize)&&W/H>=1.2&&!reduce.matches;
// The v3 drone fly-through is retired on the site; the screen wall (ai-lines-wall.js) replaces it.
function drawPlate(name,t){
  const frames=reels[name];if(!frames)return;let i=Math.round(clamp(t)*(frames.length-1));
  while(i>0&&!(frames[i].complete&&frames[i].naturalWidth))i--;const im=frames[i];if(!im.complete||!im.naturalWidth)return;
  const key=name+i;if(key===plateKey)return;plateKey=key;
  const s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
  pctx.setTransform(ratio,0,0,ratio,0,0);pctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);
}
// Scroll carries the rim into a fan of silk fibres, then the room's aperture.
// No travelling timer: reversing the scroll returns each strand to its origin.
function passage(e,p){
  const ctx=tctx,flat=window.__linesPlay?.flat||0;
  const u=clamp(Math.max(e,flat)),entry=seg(e,.018,.28),fade=1-seg(p,.018,.05);
  setStyle(trace,'opacity',entry*fade);
  if(entry*fade<=0)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  const smooth=t=>t*t*(3-2*t);
  const lift=.29,g=limb(),top=anchor.getBoundingClientRect().top;
  g.cy+=Math.max(0,H*(1-lift)-top);
  const unfold=smooth(seg(u,.18,.76)),fold=smooth(seg(u,.51,.87));
  const seam=H*.45,focus=W*(.77-.50*smooth(seg(u,.31,1)));
  const span=Math.min(H,W*.81),strength=smooth(seg(u,.18,.6))*(1-.86*smooth(seg(u,.67,1)));
  const from=lerp(Math.max(0,g.cx-g.r*.95),-W*.04,unfold);
  const to=lerp(Math.min(W,g.cx),W*1.04,unfold);
  // Continue the circle with a tangent that eases toward horizontal.
  const join=g.cx-.82*g.r,base=limbY(g,join),release=smooth(seg(u,.23,.55));
  const spine=x=>{
    const circle=x>=join?limbY(g,x):base+g.r*.28*Math.tanh((join-x)*5.12/g.r);
    const sweep=H*(.605+.09*Math.cos(Math.PI*x/W));
    return lerp(lerp(circle,sweep,release),seam,fold);
  };
  const ray=(x,y,w,h,c)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const a=ctx.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,c);a.addColorStop(1,'transparent');ctx.fillStyle=a;ctx.fillRect(-1,-1,2,2);ctx.restore();
  };
  ctx.save();ctx.globalCompositeOperation='lighter';
  const sy=spine(focus);
  ctx.globalAlpha=strength;
  ray(focus,sy,W*.7,H*.42,'rgba(50,92,198,.48)');
  ray(focus,sy,W*.43,span*.10,'rgba(112,150,255,.44)');
  const count=W<760?26:52;
  function strand(x,k){
    const t=x/W,d=t-focus/W;
    const fan=Math.sin(4.6*d+k*.42)*(.8+.2*Math.cos(6*t+u*4));
    return spine(x)+span*strength*(k*.19*fan+.035*Math.sin(8*d+k*3.4)*k*k);
  }
  const grad=ctx.createLinearGradient(from,0,to,0);
  grad.addColorStop(0,'transparent');grad.addColorStop(.19,'#83adff');grad.addColorStop(.52,'#ffdea0');grad.addColorStop(.85,'#a3c5ff');grad.addColorStop(1,'transparent');
  for(let i=-count;i<=count;i++){
    const k=i/count;
    ctx.beginPath();
    for(let j=0;j<=106;j++){
      const x=lerp(from,to,j/106),y=strand(x,k);
      if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.lineWidth=i===0?1.5:i%7===0?1:.6;
    ctx.globalAlpha=i===0?.86:(.048+.15*(1-Math.abs(k))+.06*Math.cos(2.1*i))*strength;
    if(i===0){
      ctx.save();ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#ffe1a0';
      ctx.globalAlpha=.94*(1-smooth(seg(u,.78,.94)));ctx.stroke();ctx.restore();
    }else{ctx.strokeStyle=grad;ctx.stroke()}
  }
  // A sparse trail of lit fibres, anchored to the same curves at every size.
  for(let i=0;i<count*6;i++){
    const t=(i*.618034+u*.21)%1,k=Math.sin(i*16.2);
    const x=lerp(from,to,t),y=strand(x,k)+span*strength*.022*Math.sin(39*i);
    ctx.globalAlpha=strength*Math.sin(Math.PI*t)*(.36+.29*Math.cos(i+u*11));
    ctx.fillStyle=i%4?'#d8e6ff':'#ffd695';
    ctx.fillRect(x,y,i%8?1.2:3,.95);
  }
  ctx.globalAlpha=1-smooth(seg(u,.78,.95));
  ray(focus,sy,span*.21,span*.048,'rgba(254,162,70,.68)');
  ray(focus,sy,span*.17,1.9,'#ffe5b8');
  ray(focus,sy,8,8,'#ffffed');
  ctx.restore();
  // Leave the globe controls clear while the thread travels under them.
  if(top>0){
    ctx.save();ctx.globalCompositeOperation='destination-out';
    ctx.translate(W*.82,top-(W<760?30:50));ctx.scale(Math.min(W*.55,590),91);
    const mask=ctx.createRadialGradient(0,0,0,0,0,1);
    mask.addColorStop(0,'#000');mask.addColorStop(.52,'#000');mask.addColorStop(1,'transparent');
    ctx.fillStyle=mask;ctx.globalAlpha=smooth(seg(u,.22,.36));
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
}

function drawTrace(e,p){
  if(window.__linesWall&&!reduce.matches)return passage(e,p);
  const plated=!!(window.__linesWall||reels.open||reels.open2),show=e>.04&&p<(plated?.06:.14)&&!reduce.matches;setStyle(trace,'opacity',show?1-(plated?seg(p,.025,.055):seg(p,.08,.135)):0);if(!show)return;
  const ctx=tctx;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  const top=anchor.getBoundingClientRect().top,live=limb(),lift=.4;
  // After lift-off the arc keeps the screen position it had at e = .40.
  const g=e<lift?live:{...live,cy:live.cy+(H*(1-lift)-top),bottom:live.bottom+(H*(1-lift)-top)};
  const xs=g.cx-Math.sqrt(Math.max(0,g.r*g.r-(g.bottom-g.cy)**2));
  const comet=ease(seg(e,.02,lift)),flat=ease(Math.max(seg(e,lift,1.08),window.__linesPlay?.flat||0)),gather=plated?0:ease(seg(p,.04,.12));
  // The plate's start frame draws its line at 45% of the frame; land exactly on it.
  const m=mainPanel.getBoundingClientRect(),ty=plated?H*.45:m.top+m.height/2;
  // The left extension only grows once the arc is all but level, so its join can't show.
  const x0=plated?lerp(xs,0,ease(seg(flat,.96,1))):lerp(xs,m.left,gather),x1=lerp(e<lift?lerp(xs,W+40,comet):W,m.right,gather);
  // Left of where the limb meets the frame, a cubic carries the line on from
  // the arc's own height and slope and eases it level over D px, so the
  // flattening shows neither a step nor a corner.
  const arcY=x=>lerp(Math.min(limbY(g,x),H+60),ty,flat),y0=arcY(xs+.5),dy=ty-y0,D=240;
  // Monotone (Fritsch–Carlson): the end tangent may not point away from ty or exceed 3x the rise, so no hook.
  let tan=-D*(arcY(xs+1.5)-y0);tan=Math.sign(tan)!==Math.sign(dy)?0:Math.sign(dy)*Math.min(Math.abs(tan),3*Math.abs(dy));
  const yAt=x=>{if(x>=xs)return arcY(x);const t=Math.min((xs-x)/D,1);return(2*t*t*t-3*t*t+1)*y0+(t*t*t-2*t*t+t)*tan+(3*t*t-2*t*t*t)*ty;};
  const pts=[];for(let x=x0;x<=x1;x+=5)pts.push([x,yAt(x)]);
  if(pts.length<2)return;
  const glow=.55+.45*flat;
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const [w,c,b] of [[10,`rgba(241,196,106,${.16*glow})`,24],[3.2,`rgba(255,230,176,${.75*glow})`,10],[1.4,'rgba(255,253,246,1)',0]]){
    ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;ctx.shadowColor='#f1c46a';ctx.shadowBlur=b;ctx.stroke();
  }
  ctx.shadowBlur=0;
  if(e<lift&&comet>0&&comet<1){const [hx,hy]=pts.at(-1);for(const [r,c] of [[26,'rgba(245,217,152,.28)'],[9,'rgba(245,217,152,.7)'],[2.8,'#fff']]){const gr=ctx.createRadialGradient(hx,hy,0,hx,hy,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(245,217,152,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(hx,hy,r,0,6.2832);ctx.fill();}}
}

function scramble(c,local){
  let s;if(local<=0)s='';else if(local>=1)s=c.text;else{const n=Math.floor(local*c.text.length);s=c.text.slice(0,n);for(let i=n;i<c.text.length;i++)s+=c.text[i]===' '?' ':GLYPHS[(Math.random()*GLYPHS.length)|0];}
  if(s!==c.shown){c.el.textContent=s;c.shown=s;}
}

function update(){
  const r=section.getBoundingClientRect(),run=r.height-H;
  // With the screen-wall cut, progress is wall.js's playback clock, not scroll.
  const e=reduce.matches?99:(H-anchor.getBoundingClientRect().top)/H,p=window.__linesWall&&window.__linesPlay?window.__linesPlay.p:reduce.matches?1:clamp(-r.top/run);
  // On the wall, none of the floating board's per-frame styling runs: it would
  // restyle the whole section every frame while the title arrives.
  if(window.__linesWall){if(window.OSLMotionGuard?.isPaused())setStyle(trace,'opacity',0);else drawTrace(e,p);const mid=H/2,cv=document.querySelector('#horizon')?.getBoundingClientRect();document.querySelector('.ai-rail')?.classList.toggle('is-hidden',p>.01||r.top<H*.68);document.querySelectorAll('.ai-rail a').forEach(a=>a.classList.toggle('is-current',a.dataset.chapter===(r.top<mid?'lines':cv&&cv.top<mid?'curve':'fabric')));return;}
  const v=(k,x)=>setStyle(wall,k,x),sv=(k,x)=>setStyle(section,k,x);
  // With the plate, the board opens inside the aperture as the room irises open around it.
  const plated=!!reels.open,openMain=ease(plated?seg(p,.085,.16):seg(p,.05,.13)),openSide=ease(plated?seg(p,.12,.19):seg(p,.1,.18));
  v('--open-main',openMain);v('--open-side',openSide);sv('--open-main',openMain);
  v('--shell-main',plated?seg(p,.083,.092):seg(p,.02,.07));v('--shell-side',plated?seg(p,.118,.127):seg(p,.08,.13));v('--edge-main',openMain>0&&openMain<1?1:0);v('--edge-side',openSide>0&&openSide<1?1:0);
  sv('--banner',seg(p,.15,.22));sv('--ticker',seg(p,.18,.24));
  const fin=ease(seg(p,.76,.9)),slim=narrow.matches;
  v('--yaw',`${lerp(-7,5,ease(seg(p,.08,.75)))-(slim?0:9*fin)}deg`);v('--dolly',`${lerp(-180,30,ease(seg(p,.04,.6)))-120*fin}px`);
  const shift=slim?0:fin*W*.17,lift=-fin*H*(slim?.07:.05),scale=1-fin*(slim?.38:.24),alpha=1-fin*.2;
  for(const el of [wall,section]){setStyle(el,'--shift',`${Math.round(shift*10)/10}px`);setStyle(el,'--lift',`${Math.round(lift*10)/10}px`);setStyle(el,'--wall-scale',scale);setStyle(el,'--wall-alpha',alpha);}
  if(slim)sv('--ticker',seg(p,.18,.24)*(1-fin));
  const copy=reduce.matches?1:window.__linesWall?out(seg(p,.72,.84)):out(seg(p,.82,.94));sv('--copy',copy);if(section.classList.contains('is-final')!==copy>.5)section.classList.toggle('is-final',copy>.5);
  for(const c of cells)scramble(c,reduce.matches?1:seg(p,c.at,c.at+.03));
  for(const k of counters){const t=reduce.matches?1:out(seg(p,k.a,k.b)),x=Math.round(k.t.W*t),y=Math.round(k.t.L*t),z=Math.round(k.t.P*t),s=`${x}–${y}–${z}`;if(k.el.textContent!==s)k.el.textContent=s;}
  const lit=Math.round(blocks.length*(reduce.matches?1:seg(p,.21,.36)));blocks.forEach((b,i)=>b.classList.toggle('on',i<lit));
  for(const R of rows){
    const local=reduce.matches?1:seg(p,R.at-.022,R.at+.006),done=local>=1,state=done?'graded':'posted';
    setStyle(R.row,'--scan',lerp(-.3,1.05,local));setStyle(R.row,'--scan-on',R.p.result&&local>0&&local<1?1:0);
    if(state!==R.state){R.state=state;
      const g=done&&R.p.result;R.row.dataset.result=g?R.p.result:'';
      R.fn.textContent=g&&R.p.teamScore!=null?`${R.p.teamScore}–${R.p.opponentScore}`:'';R.rs.textContent=g?(R.p.result==='W'?`Cover ${margin(R.p.margin)}`:R.p.result==='L'?`Miss ${margin(R.p.margin)}`:'Push'):(seg(p,.15,.2)>=1?'Posted':'');}
  }
  // Plate: fades in under the flattened line, opens with the board, then pushes in.
  // The screen-wall cut (wall.js) owns the stage once it has loaded.
  // The limb line is retired on the wall: the aperture's own gold line opens the scene.
  const fly=isFly();if(section.classList.contains('is-fly')!==fly)section.classList.toggle('is-fly',fly);
  if(fly){
    // Fly-through: the aperture opens on the entrance (p .02–.16), the drone
    // flies to the wall (p .16–.56) and holds there while the screens light up
    // and the card is graded.
    const fl=seg(p,.16,.56);sv('--plate',seg(p,0,.03)*(1-.3*fin));sv('--plate-lum',1-.2*fin);
    if(p<.16)drawPlate('open2',seg(p,.02,.16));else drawPlate('drone',fl);
    placeWall(fl,p);
    for(const R of wallRows){
      const local=seg(p,R.at-.016,R.at+.004),done=local>=1,state=done?'graded':'posted';
      setStyle(R.row,'--scan',lerp(-.3,1.05,local));setStyle(R.row,'--scan-on',R.p.result&&local>0&&local<1?1:0);
      if(state!==R.state){R.state=state;const g=done&&R.p.result;R.row.dataset.result=g?R.p.result:'';
        R.fn.textContent=g&&R.p.teamScore!=null?`${R.p.teamScore}–${R.p.opponentScore}`:'';R.rs.textContent=g?(R.p.result==='W'?`Cover ${margin(R.p.margin)}`:R.p.result==='L'?`Miss ${margin(R.p.margin)}`:'Push'):(seg(p,.55,.58)>=1?'Posted':'');}
    }
  }else{
  sv('--plate',(reduce.matches?1:seg(p,0,.03))*(1-.35*fin));sv('--plate-lum',1-.25*fin);
  if(reduce.matches)drawPlate('open',1);else if(p<.17)drawPlate('open',seg(p,.02,.17));else drawPlate('push',ease(seg(p,.17,.8)));
  }
  drawTrace(e,p);
  // Chapter rail follows whichever experiment holds the middle of the screen.
  const mid=H/2,curve=document.querySelector('#horizon')?.getBoundingClientRect();
  const chapter=r.top<mid?'lines':curve&&curve.top<mid?'curve':'fabric';
  document.querySelector('.ai-rail')?.classList.toggle('is-hidden',p>.01&&p<.84);document.querySelectorAll('.ai-rail a').forEach(a=>a.classList.toggle('is-current',a.dataset.chapter===chapter));
}
// Elevate: when the wall renderer owns the section this loop only mirrors the
// cut's progress (the closing note, the chapter rail), so it sleeps once the cut
// has landed, before it starts, and while the tab is hidden. The wall wakes it
// while the cut plays (window.__linesLegacyWake).
const idle=()=>document.hidden||(window.__linesWall&&window.__linesPlay&&(window.__linesPlay.done||!window.__linesPlay.started));
function loop(){frame=0;update();if(near&&!idle())frame=requestAnimationFrame(loop);}
window.__linesLegacyWake=()=>{if(near&&!frame&&!document.hidden)frame=requestAnimationFrame(loop);};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else window.__linesLegacyWake();});
new IntersectionObserver(([x])=>{near=x.isIntersecting;if(near)loadPlates();if(near&&!frame&&!idle())frame=requestAnimationFrame(loop);if(!near)update();},{rootMargin:'100% 0px 100% 0px'}).observe(section);
addEventListener('scroll',()=>{if(!frame)update();},{passive:true});
addEventListener('resize',size);
fetch(FEED_URL,{credentials:'omit',cache:'default'}).then(x=>{if(!x.ok)throw new Error(x.status);return x.json();}).then(f=>{if(!validFeed(f))throw new Error('feed schema');build(f);size();}).catch(()=>{feedFailed();size();});
size();
})();
