/* The Lines, screen-wall cut. After the Curve's light flattens into a line, the
   line opens as a gold aperture onto the sportsbook, a short drone glide rises
   to a towering wall of dark screens, and the wall ignites with OneShotLines'
   real feed. The screens are drawn here, in the page, at up to ~4K per panel,
   and a scroll-driven camera tours them: the ledger, the graded card, the best
   bet up close, then the whole wall. Pure function of scroll, like lines.js. */
(()=>{'use strict';
const section=document.querySelector('#the-lines');if(!section)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
// Elevate: one motion contract for the room (osl-motion-guard.js). Pause motion or
// the system's reduced motion holds the finished wall; a hidden tab stops the loop.
const guard=window.OSLMotionGuard,still=()=>guard?guard.isPaused():reduce.matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(v,a,b)=>clamp((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
const half=v=>String(Math.abs(v)).replace('.5','½').replace(/^0½$/,'½'),margin=m=>m>0?'+'+half(m):m<0?'−'+half(m):'';
const rec=t=>!t?'—':t.P?`${t.W}–${t.L}–${t.P}`:`${t.W}–${t.L}`,price=v=>v==null?'':v>0?'+'+v:'−'+Math.abs(v);
const GLYPHS='0123456789ABCDEFGHJKLMNPRSTUVWXYZ+−½';
// The timeline, in pinned progress p. The screens resolve fast: the whole wall
// ignites within T.ig, fills within a few hundredths, and every pick is graded
// by T.graded; the camera stays centred and only breathes in and out.
// Playback: once the visitor reaches the section, the cut plays on its own
// clock (it no longer needs scrolling). PLAY maps seconds → timeline p; the
// first .2 s brings up the gold line the aperture opens from.
// The cut opens straight onto the aperture's gold line (the limb trace is retired).
// 25% quicker than the first cut: the whole sequence lands in about 6.3 s.
// 2026-11-29: after the reveal the camera pushes in to the wall's left edge, pans
// deliberately to the right edge (about 4 s), then pulls back for the lockup.
const PLAY=[[0,0],[.15,.02],[.86,.10],[2.06,.30],[3.16,.40],[7.36,.66],[8.56,.76],[9.26,.86]];
let t0=null;window.__linesPlay={p:0,flat:0,started:false,done:false};
function playAt(now){
  if(t0==null)return{p:0,flat:0};if(still())return{p:.86,flat:1};
  const t=(now-t0)/1000;let p=PLAY.at(-1)[1];
  for(let i=1;i<PLAY.length;i++)if(t<PLAY[i][0]){const [a,pa]=PLAY[i-1],[b,pb]=PLAY[i];p=lerp(pa,pb,(t-a)/(b-a));break;}
  return{p,flat:clamp(t/.45),t};
}
// Starts when the section's top reaches the top eighth of the screen (or on a
// #the-lines link), and settles the section exactly into view.
// A #the-lines link counts only if the page actually opened on the section;
// otherwise the cut waits until the visitor has scrolled onto it.
let deepLink=null;
function maybeStart(r){
  if(deepLink==null)deepLink=location.hash==='#the-lines'&&Math.abs(r.top)<H*.2;
  // Scrolling back up until the section has left the screen re-arms it, so the
  // next arrival plays it again instead of showing the finished wall.
  if(t0!=null&&r.top>=H*.9){t0=null;deepLink=false;drawn='';Object.assign(window.__linesPlay,{started:false,done:false});}
  if(t0!=null||!(r.top<=H*.12&&r.bottom>H*.5||deepLink))return;
  t0=performance.now();window.__linesPlay.started=true;
  if(Math.abs(r.top)>4&&r.top>-H*.5)scrollTo({top:scrollY+r.top,behavior:still()?'auto':'smooth'});
}
const T={ap:[.02,.10],glide:[.10,.30],sweep:[.297,.326],ig:[.312,.372],on:.014,rows:[.40,.010],best:.45,graded:.50,dim:[.76,.84],title:.76};
const FEED_URL=location.hostname==='oneshotlens.com'?'https://oneshotlines.com/assets/lines-feed.json':'/assets/lines/feed-sample.json',LIVE=FEED_URL.startsWith('https:');

// Stage: a canvas for the aperture and glide, then the held wall as a DOM scene
// (plate image + panels) moved by one camera transform.
const stage=section.querySelector('.lines-stage'),cv=el('canvas','wall-canvas'),ctx=cv.getContext('2d');
const scene=el('div','wall-scene'),cam=el('div','wall-cam'),hold=new Image();cam.append(hold);scene.append(cam);
// The wall sits under the glide canvas, so it can be painted (invisibly) before it is revealed.
stage.insertBefore(scene,stage.querySelector('.lines-room'));stage.insertBefore(cv,stage.querySelector('.lines-room'));
let prewarmNow=false,league='all',through=null,ledgerSub=null,sweep=null,crawls=[],glide=[],layout=null,feed=null,panels=[],fx=[],cells=[],rows=[],counters=[],tiles=[],ready=false,W=0,H=0,ratio=1,drawn='',mode='';
// Phones get the same glide, then the wall's key screens as a flat stack (a 16:9
// wall warped onto a portrait screen would leave the type unreadably small).
const phoneBox=el('div','wall-phone');stage.insertBefore(phoneBox,stage.querySelector('.lines-room'));
const isPhone=()=>W<760||W/H<1;

const styleCache=new WeakMap();
function set(n,k,v){v=typeof v==='number'?String(Math.round(v*1e4)/1e4):v;let m=styleCache.get(n);if(!m)styleCache.set(n,m=new Map());if(m.get(k)===v)return;m.set(k,v);if(k==='transform')n.style.transform=v;else n.style.setProperty(k,v);}

// Homography from a panel's own rectangle onto its quad on the plate (matrix3d).
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mul=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let t=0;for(let k=0;k<3;k++)t+=a[3*i+k]*b[3*k+j];c[3*i+j]=t;}return c;};
const basis=(x1,y1,x2,y2,x3,y3,x4,y4)=>{const m=[x1,x2,x3,y1,y2,y3,1,1,1],a=adj(m),v=[a[0]*x4+a[1]*y4+a[2],a[3]*x4+a[4]*y4+a[5],a[6]*x4+a[7]*y4+a[8]];return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]]);};
function matrix3d(w,h,q){let t=mul(basis(q[0][0],q[0][1],q[1][0],q[1][1],q[3][0],q[3][1],q[2][0],q[2][1]),adj(basis(0,0,w,0,0,h,w,h)));t=t.map(x=>x/t[8]);return`matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Text is set once; the reveal is done with compositor-only motion (no per-frame text changes).
function cell(n,text){n.textContent=text;return n;}
const head=(box,a,b)=>{const h=el('div','wp-head');h.append(el('span',null,a),el('small',null,b));box.append(h);return h;};

// One panel per role. Every string from the feed is set as text, never HTML.
const ROLES={
  card(box,f,t){
    // Edge states: no feed, or an off-season feed with no current card.
    if(!f){head(box,'OneShotLines','Public ledger');const m=el('div','wp-offline');m.append(el('b',null,'Live feed temporarily unavailable'),el('span',null,'View the archive at oneshotlines.com'));box.append(m);return;}
    if(!f.current.length){head(box,'Season complete','Full public ledger');const m=el('div','wp-offline');m.append(el('b',null,rec(f.season.all)),el('span',null,`College ${rec(f.season.college)} · NFL ${rec(f.season.nfl)}`));box.append(m);section.classList.add('is-offseason');return;}
    head(box,`Issue ${f.issue} · ${f.dates.replace(/, \d{4}$/,'')}`,LIVE?'Posted line · Price · Final · Graded':'Local preview · sample feed');
    const cols=el('div','wp-cols');box.append(cols);let i=0;
    for(const lg of ['NCAAF','NFL']){const col=el('div','wp-col');col.dataset.league=lg;col.append(el('h4',null,lg==='NCAAF'?'College':'NFL'));cols.append(col);
      for(const p of f.current.filter(p=>p.league===lg).slice(0,5)){const r=el('div','wp-row');r.dataset.pick=p.id;r.dataset.league=p.league;r.dataset.issue=p.issue;const tm=el('span','tm'),ln=el('span','ln'),pr=el('span','pr'),fn=el('span','fn'),rs=el('span','rs');r.append(tm,ln,pr,fn,rs);col.append(r);
        const a=t+.004*i;cell(tm,p.teamShort+(p.bestBet?' ★':''),a);cell(ln,p.postedLineDisplay,a+.003);cell(pr,price(p.price),a+.005);
        rows.push({r,p,fn,rs,at:T.rows[0]+i*T.rows[1],in:t+.012+i*.0024,state:null});picks.set(p.id,p);i++;}}},
  ledger(box,f,t){head(box,'The ledger','2026 season');const big=el('div','wp-big','0–0–0');ledgerSub=el('div','wp-sub','Every pick · against the posted line');box.append(big,ledgerSub);counters.push({n:big,t:f.season.all,a:t,b:t+.05});},
  // College and NFL records, large and side by side; best bet and cover rate as a footnote.
  splits(box,f,t){head(box,'By league','2026 · W–L–P');const s=f.season,g=s.all.W+s.all.L,pair=el('div','wp-pair');box.append(pair);
    for(const [k,v,lg] of [['College',rec(s.college),'NCAAF'],['NFL',rec(s.nfl),'NFL']]){const c=el('div','wp-rec');c.dataset.league=lg;const a=el('span','k'),b=el('b');c.append(a,b);pair.append(c);cell(a,k,t);cell(b,v,t+.004);}
    const foot=el('div','wp-foot');box.append(foot);cell(foot,`${s.bestBet?`Best bet ★ ${rec(s.bestBet)}  ·  `:''}Cover rate ${g?Math.round(100*s.all.W/g)+'%':'—'}`,t+.008);},
  best(box,f,t){const bb=f.current.find(p=>p.bestBet),p=bb||f.current[0];if(!p)return;box.dataset.pick=p.id;box.dataset.league=p.league;picks.set(p.id,p);head(box,bb?'Best bet ★':'Featured pick',`Issue ${f.issue}`);
    const a=el('div','wp-feature');box.append(a);cell(a,p.teamShort,t);
    const l=el('div','wp-fline');box.append(l);cell(l,`${p.postedLineDisplay} ${price(p.price)}  ${p.homeAway==='home'?'vs':'at'} ${p.opponentShort}`,t+.004);
    const sc=el('div','wp-score');box.append(sc);const r=el('div','wp-result');box.append(r);
    rows.push({r:box,p,fn:sc,rs:r,at:T.best,state:null,feature:true});},
  earlier(box,f,t){head(box,'Earlier','Graded');const shown=new Set(f.current.map(p=>p.id)),list=el('div','wp-list');box.append(list);
    f.recent.filter(p=>!shown.has(p.id)).slice(0,5).forEach((p,k)=>{const r=el('div','wp-row'),tm=el('span','tm'),ln=el('span','ln'),rs=el('span','rs');r.dataset.result=p.result||'';r.dataset.pick=p.id;r.dataset.league=p.league;r.dataset.issue=p.issue;picks.set(p.id,p);r.append(tm,ln,rs);list.append(r);
      cell(tm,p.teamShort,t+k*.004);cell(ln,p.postedLineDisplay,t+k*.004+.002);cell(rs,p.result==='W'?'Cover':p.result==='L'?'Miss':p.result==='P'?'Push':'',t+k*.004+.003);});},
  weeks(box,f,t){head(box,'Week by week','Issue · W–L');const list=el('div','wp-weeks');box.append(list);
    for(const w of f.weeks){const r=el('div','wp-week');r.dataset.issue=w.issue;const k=el('span','k'),bar=el('span','bar'),v=el('span','v');for(let i=0;i<w.W;i++)bar.append(el('i','w'));for(let i=0;i<w.L;i++)bar.append(el('i','l'));for(let i=0;i<w.P;i++)bar.append(el('i','p'));r.append(k,bar,v);list.append(r);cell(k,`No. ${w.issue}`,t);cell(v,w.issue===f.issue&&!(w.W+w.L+w.P)?'—':rec(w),t+.004);}},
  brand(box){const img=el('img','wp-logo');img.src='/assets/lines/OneShotLines-lockup-white.svg';img.alt='';box.append(img,el('div','wp-tag','Applied models. Full transparency.'));},
  crawl(box,f){const track=el('div','wp-crawl');const s=f&&f.season,items=[['Applied','models'],['Full','transparency'],['Every pick','graded']];if(s)items.push(['Season',rec(s.all)],['College',rec(s.college)],['NFL',rec(s.nfl)]);
    for(let k=0;k<3;k++)for(const [a,b] of items){const sp=el('span');sp.append(el('b',null,a.toUpperCase()),` ${b.toUpperCase()} ✦`);track.append(sp);}box.append(track);if(arguments[3]!=null)crawls.push({track,k:arguments[3],offset:0,period:0});},
  label(box,f,t,text){const d=el('div','wp-label');box.append(d);cell(d,text,t);},
  tile(box,f,t,k){tiles.push({box,k});}
};
function gameTile(box,p){box.replaceChildren();if(!p)return;const r=el('div','wp-tile');r.dataset.result=p.result||'';
  const tm=el('span','tm',p.teamShort),sub=el('span','sub');sub.append(el('span','ln',p.postedLineDisplay));
  if(p.teamScore!=null)sub.append(el('span','fn',`${p.teamScore}–${p.opponentScore}`));
  if(p.result)sub.append(el('span','rs',p.result==='W'?'✓':p.result==='L'?'✗':'P'));
  r.append(tm,sub);box.append(r);
  // Long names (MISSISSIPPI STATE) shrink to fit the tile instead of clipping.
  tm.style.fontSize='';const room=r.clientWidth,w=tm.scrollWidth;if(room&&w>room)tm.style.fontSize=(100*room/w*.98).toFixed(1)+'%';}

// Elevate: a small surface for ai-lines-inspect.js (the post-cut controls). It
// only reads the feed and toggles presentation; it never adds data.
function built(){section.dispatchEvent(new CustomEvent('lines:build',{detail:{mode}}));}
const api=window.__linesWallAPI={section,still,
  get feed(){return feed;},get mode(){return mode;},get ready(){return ready;},pick:id=>picks.get(id),
  setLeague(l){league=l||'all';update();},
  // Cumulative record through an issue, summed strictly from feed.weeks.
  setThrough(issue){through=issue||null;const c=counters[0];if(!feed||!c)return;const ws=feed.weeks,stop=through?ws.findIndex(w=>w.issue===through):ws.length-1,acc={W:0,L:0,P:0};
    ws.slice(0,stop+1).forEach(w=>{acc.W+=w.W;acc.L+=w.L;acc.P+=w.P;});c.t=through?acc:feed.season.all;
    if(ledgerSub)ledgerSub.textContent=through&&stop<ws.length-1?`Through No. ${Number(through)} · cumulative`:'Every pick · against the posted line';update();},
  refresh(){update();wake();},
  // Inspection camera: on → close enough to read, free to pan the full width.
  inspectCam(on){if(on){const s0=Math.max(W/layout.width,H/layout.height);userCam={z:1.42,x:layout.width/2,y:640};if(camCur)camCur.free=1;}else{userCam=null;if(camCur)camCur.free=1;}update();wake();},
  panBy(dxPx,dyPx){if(!userCam)return;const s=Math.max(W/layout.width,H/layout.height)*userCam.z;userCam.x-=dxPx/s;userCam.y-=dyPx/s;update();wake();},
  setDragging(v){dragging=!!v;},
  get canPan(){return !!userCam;}};
function bbox(q){const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};}
// Light from a lit panel: a halo on the wall around it, a streak on the glossy
// wall base below it, and for the hero board a soft pool on the aisle floor.
// Each follows its panel's power (--o) and sits between the plate and the panels.
function fxNode(cls,b,i,clip){const n=el('div',`wall-fx ${cls}`);n.style.cssText=`left:${b.x.toFixed(1)}px;top:${b.y.toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px`+(clip?`;clip-path:${clip}`:'');cam.insertBefore(n,hold.nextSibling);fx.push({n,i});}
const OFFLINE=new Set(['card','brand','crawl','label']),picks=new Map();
function build(){
  cam.querySelectorAll('.wall-panel,.wall-fx').forEach(n=>n.remove());phoneBox.replaceChildren();panels=[];fx=[];crawls=[];cells=[];rows=[];counters=[];tiles=[];picks.clear();ledgerSub=null;section.classList.remove('is-offseason');section.classList.toggle('is-offline',!feed);
  mode=isPhone()?'phone':'wall';section.classList.toggle('wall-phone-mode',mode==='phone');
  if(mode==='phone')return buildPhone();
  const F=layout.fx||{},hero=bbox(layout.panels.find(P=>P.role==='card').quad),hx=hero.x+hero.w/2,hy=hero.y+hero.h/2;
  // The unveil: a line of light crosses the wall at the hero board's centre, the room's light swells.
  const wash=el('div','wall-fx wall-wash');wash.style.cssText=`left:0;top:0;width:${layout.width}px;height:${layout.height}px`;cam.insertBefore(wash,hold.nextSibling);fx.push({n:wash,wash:true});
  sweep=el('div','wall-fx wall-sweep');sweep.style.cssText=`top:${(hy-3).toFixed(1)}px;width:${layout.width}px;transform-origin:${hx.toFixed(0)}px 50%`;
  for(const P of layout.panels){
    const q=P.quad,w=(dist(q[0],q[1])+dist(q[3],q[2]))/2,h=(dist(q[0],q[3])+dist(q[1],q[2]))/2,k=P.res||2.8;
    const n=el('div',`wall-panel role-${P.role}`),on=el('div','wp-on'),box=el('div','wp-box'),flash=el('div','wp-flash');on.append(box,flash);n.append(on);cam.append(n);
    const lw=Math.round(w*k),lh=Math.round(h*k);n.style.width=lw+'px';n.style.height=lh+'px';n.style.transform=matrix3d(lw,lh,q);
    // Type scales with the panel, so every panel reads at the same apparent size.
    box.style.fontSize=Math.round(lh*(P.type||.075))+'px';
    // Ignition runs centre-out: the hero board first, then outward by distance.
    const pb=bbox(q),d=clamp(Math.hypot((pb.x+pb.w/2-hx)/layout.width,(pb.y+pb.h/2-hy)/layout.height*.6)/.5);
    const on0=T.ig[0]+(T.ig[1]-T.ig[0])*(P.order??d);
    panels.push({n,on,box,flash,on0,P});
    if(feed||OFFLINE.has(P.role))ROLES[P.role]?.(box,feed,on0+T.on,P.text??P.k);
    if(!feed&&!OFFLINE.has(P.role))n.classList.add('is-dim');
    n.dataset.role=P.role;
    if(P.role==='crawl'&&crawls.length&&crawls.at(-1).x0==null)Object.assign(crawls.at(-1),{x0:bbox(q).x,lw});
    const b=bbox(q),i=panels.length-1,big=!['label','crawl'].includes(P.role);
    if(big&&P.role!=='tile')fxNode('wall-spill',{x:b.x-b.w*.16,y:b.y-b.h*.22,w:b.w*1.32,h:b.h*1.44},i);
    if(big&&F.base)fxNode('wall-streak',{x:b.x+b.w*.07,y:F.base[0],w:b.w*.86,h:F.base[1]-F.base[0]},i);
    if(P.role==='card'&&F.aisle){const a=F.aisle,x0=Math.min(a[0][0],a[3][0]),y0=a[0][1];fxNode('wall-floor',{x:x0,y:y0,w:Math.max(a[1][0],a[2][0])-x0,h:a[2][1]-y0},i,`polygon(${a.map(([x,y])=>`${(x-x0).toFixed(0)}px ${(y-y0).toFixed(0)}px`).join(',')})`);}
  }
  // One ticker across the top segments: each shows its slice of the same crawl.
  // Left to right, each segment picks up exactly where the previous one ends,
  // so no letters are lost behind the mullions.
  cam.append(sweep);
  crawls.sort((a,b)=>a.x0-b.x0);let run=0;for(const c of crawls){c.offset=run;run+=c.lw;}
  hold.src=layout.hold;hold.style.width=layout.width+'px';hold.style.height=layout.height+'px';
  built();
}

// Phone (Elevate): a room-lit, tabbed board. The lounge stays visible at the top
// under a scrim, the crawl runs beneath it, and three tabs hold the screens:
// Card (with a league filter and tap-to-inspect), Ledger, and Weeks.
function buildPhone(){
  const room=el('div','wall-phone-room');const bg=el('img','wall-phone-bg');bg.src=layout.hold;bg.alt='';room.append(bg);phoneBox.append(room);
  const board=el('div','wall-board'),bar=el('div','wall-board-bar'),tabs=el('div','wall-board-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','The board');
  const add=(role,parent,k)=>{const n=el('div',`wall-panel flat role-${role}`),on=el('div','wp-on'),box=el('div','wp-box'),flash=el('div','wp-flash');on.append(box,flash);n.append(on);parent.append(n);n.dataset.role=role;
    const on0=T.ig[0]+(T.ig[1]-T.ig[0])*k;panels.push({n,on,box,flash,on0});if(feed||OFFLINE.has(role))ROLES[role]?.(box,feed,on0+T.on);else n.classList.add('is-dim');return n;};
  phoneBox.append(board);add('crawl',board,0);board.append(bar);bar.append(tabs);
  const views=[['card','Card'],['ledger','Ledger'],['weeks','Weeks']];
  views.forEach(([id,label],i)=>{const b=el('button','wall-board-tab',label);b.type='button';b.id=`lines-tab-${id}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',`lines-view-${id}`);b.setAttribute('aria-selected',String(i===0));b.tabIndex=i===0?0:-1;b.dataset.view=id;tabs.append(b);
    const v=el('div','wall-board-view');v.id=`lines-view-${id}`;v.setAttribute('role','tabpanel');v.setAttribute('aria-labelledby',b.id);v.dataset.view=id;if(i)v.hidden=true;board.append(v);
    if(id==='card'){if(feed&&feed.current.length){const f=el('div','wall-board-filter');f.setAttribute('role','group');f.setAttribute('aria-label','League');v.append(f);}add('card',v,.2);if(feed&&feed.current.length)v.append(el('div','wall-board-detail'));}
    if(id==='ledger'){const pair=el('div','wall-phone-pair');v.append(pair);add('ledger',pair,.5);add('splits',pair,.6);add('best',v,.8);}
    if(id==='weeks'){add('weeks',v,.5);add('earlier',v,.7);}});
  built();
}
// Camera keys: zoom z (1 = the whole wall, cover-fit) and focus point in plate pixels.
// A key may name an edge (edge:-1 left, 1 right) instead of x: it resolves to the
// furthest the camera can go at that zoom on this screen, so the pan always runs
// the full width of the wall whatever the window's shape.
const CAM=[{p:.30,z:1,x:1280,y:690},{p:.40,z:1.42,edge:-1,y:640},{p:.66,z:1.42,edge:1,y:640},{p:.76,z:1,x:1280,y:690},{p:1,z:1,x:1280,y:690}];
function keyX(k,s0){if(!k.edge)return k.x;const hw=W/2/(s0*k.z);return k.edge<0?hw:layout.width-hw;}
function camAt(p,s0){
  const K=CAM;let i=0;while(i<K.length-2&&p>K[i+1].p)i++;
  const a=K[i],b=K[i+1],t=ease(seg(p,a.p,b.p));return{z:lerp(a.z,b.z,t),x:lerp(keyX(a,s0),keyX(b,s0),t),y:lerp(a.y,b.y,t)};
}
// Inspection: the visitor steers. null = follow the cut's camera.
let userCam=null,camCur=null,camT=0,dragging=false;

function size(){ratio=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);drawn='';}
function drawFrame(im,mask){
  ctx.setTransform(ratio,0,0,ratio,0,0);
  if(!im||!im.complete||!im.naturalWidth)return false;
  const s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
  if(mask==null){ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);return true;}
  // The aperture: a lens of light that opens from the line at 45% of the frame.
  const cy=H*.45,rx=W*lerp(.55,1.25,out(mask)),ry=H*lerp(0,1.05,ease(mask));
  ctx.fillStyle='#0a142d';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.ellipse(W/2,cy,rx,Math.max(ry,.5),0,0,6.2832);ctx.clip();ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);ctx.restore();
  const glow=1-seg(mask,.75,1);if(glow>0){ctx.save();ctx.lineWidth=2.4;ctx.strokeStyle=`rgba(255,240,205,${glow})`;ctx.shadowColor='#f1c46a';ctx.shadowBlur=26;
    ctx.beginPath();ctx.ellipse(W/2,cy,rx,Math.max(ry,.5),0,0,6.2832);ctx.stroke();ctx.lineWidth=7;ctx.strokeStyle=`rgba(241,196,106,${.35*glow})`;ctx.stroke();ctx.restore();}
  return true;
}

function update(){
  if(!ready)return;
  const r=section.getBoundingClientRect();maybeStart(r);
  const now=performance.now(),play=playAt(now),p=play.p;Object.assign(window.__linesPlay,{p,flat:play.flat,done:p>=.86});
  if(t0!=null&&p<.86)window.__linesLegacyWake?.();
  const wide=W/H>=1.2&&!reduce.matches;section.classList.toggle('is-wall',true);section.classList.toggle('wall-narrow',!wide);
  // Aperture over the glide's first frame (p .02–.09), then the glide (p .09–.20).
  // Until the switch the wall is painted at near-zero opacity under the canvas,
  // so revealing it costs nothing; the canvas then dissolves over the identical frame.
  const phone=mode==='phone',xf=seg(p,T.glide[1]-.004,T.glide[1]+.01);
  // Prewarm: while the aperture and glide cover the screen with an opaque canvas,
  // the wall sits beneath it fully open, so it is painted at full resolution
  // before the reveal; the screens close just before the canvas dissolves.
  const prewarm=prewarmNow=p>.025&&p<T.glide[1]-.012;
  set(scene,'opacity',phone?0:p>.025?1:.001);set(phoneBox,'opacity',phone?(p>.025?1:.001):0);
  if(p<T.glide[1]+.01)set(cv,'opacity',p>.015?1-xf:0);else set(cv,'opacity',0);
  if(p<T.glide[1]){
    const ap=seg(p,...T.ap),gl=seg(p,...T.glide),key=p<T.ap[1]?'a'+Math.round(ap*400):'g'+Math.round(gl*(glide.length-1));
    // Only remember a frame once it has actually been drawn (frames load lazily).
    if(key!==drawn){let ok;if(p<T.ap[1])ok=drawFrame(glide[0],ap);else{let i=Math.round(gl*(glide.length-1));while(i>0&&!(glide[i].complete&&glide[i].naturalWidth))i--;ok=drawFrame(glide[i]);}if(ok)drawn=key;}
  }
  // The title takes over with a CSS unveil (no per-frame styling of the wall).
  const titled=p>=T.title;if(section.classList.contains('is-titled')!==titled)section.classList.toggle('is-titled',titled);
  // Each screen blooms open from its centre line with a gold flash, then its
  // content glides up into place. Transform and opacity only.
  for(const P of panels){if(prewarm){set(P.on,'transform','scaleY(1)');set(P.on,'opacity',1);set(P.flash,'opacity',0);set(P.box,'opacity',1);set(P.box,'transform','translateY(0%)');continue;}const o=seg(p,P.on0,P.on0+.024),e4=1-Math.pow(1-o,4);
    set(P.on,'transform',`scaleY(${(.004+.996*e4).toFixed(4)})`);set(P.on,'opacity',o>0?Math.min(1,.2+o*2.2):.001);
    const fl=seg(p,P.on0+.002,P.on0+.04);set(P.flash,'opacity',fl>0&&fl<1?.55*(1-fl)*Math.min(1,fl*5):0);
    const c1=seg(p,P.on0+.01,P.on0+.034);set(P.box,'opacity',Math.max(.001,c1));set(P.box,'transform',`translateY(${((1-out(c1))*2.4).toFixed(2)}%)`);}
  for(const X of fx){if(prewarm){set(X.n,'opacity',1);continue;}if(X.wash){const v=seg(p,T.ig[0],T.ig[0]+.03)*(1-.65*seg(p,T.ig[0]+.03,T.ig[1]+.04));set(X.n,'opacity',v);continue;}set(X.n,'opacity',ease(seg(p,panels[X.i].on0,panels[X.i].on0+.03)));}
  if(sweep){const a=seg(p,...T.sweep);set(sweep,'transform',`scaleX(${out(a).toFixed(4)})`);set(sweep,'opacity',a<=0?0:Math.min(1,a*5)*(1-seg(p,T.sweep[1],T.sweep[1]+.03)));}
  if(mode==='phone')return contentUpdate(p);
  // Camera over the held wall.
  const s0=Math.max(W/layout.width,H/layout.height),goal=userCam?{...userCam}:camAt(p,s0);
  // Keep the view inside the photographed plate: never show past its edges.
  const edge=c=>{const hw=W/2/(s0*c.z),hh=H/2/(s0*c.z);c.x=clamp(c.x,hw,layout.width-hw);c.y=clamp(c.y,hh,layout.height-hh);return c;};
  edge(goal);if(userCam){userCam.x=goal.x;userCam.y=goal.y;}
  // Entering or leaving inspection eases between cameras; a drag tracks the hand.
  const dt=Math.min(.05,(now-(camT||now))/1000);camT=now;
  if(!camCur||still()||dragging||(!userCam&&camCur.free==null))camCur={...goal};
  else{const k=1-Math.exp(-dt*5);for(const a of ['z','x','y'])camCur[a]+=(goal[a]-camCur[a])*k;
    if(!userCam&&Math.abs(goal.z-camCur.z)<.002&&Math.abs(goal.x-camCur.x)<.5&&Math.abs(goal.y-camCur.y)<.5)camCur={...goal};else camCur.free=1;}
  const c=edge({...camCur}),s=s0*c.z;
  set(cam,'transform',`translate(${(W/2-c.x*s).toFixed(2)}px,${(H/2-c.y*s).toFixed(2)}px) scale(${s.toFixed(5)})`);
  // LED dots only resolve when the camera is close enough to see them.
  set(section,'--led-dots',seg(c.z,1.3,2.4));
  contentUpdate(p);
}
function contentUpdate(p){
  // All segments wrap together on one period, so the ticker never disagrees with itself.
  if(crawls.length){const per=crawls[0].period||=crawls[0].track.scrollWidth/3;if(per){const x=still()?0:(performance.now()/1000*170)%per;for(const c of crawls)set(c.track,'transform',`translateX(${(-(x+c.offset)).toFixed(1)}px)`);}}
  for(const k of counters){const t=out(seg(p,k.a,k.b)),s=`${Math.round(k.t.W*t)}–${Math.round(k.t.L*t)}–${Math.round(k.t.P*t)}`;if(k.n.textContent!==s)k.n.textContent=s;}
  for(const R of rows){if(R.in!=null&&prewarmNow){set(R.r,'opacity',1);set(R.r,'transform','translateX(0em)');}else if(R.in!=null){const v=seg(p,R.in,R.in+.014);set(R.r,'opacity',Math.max(.001,v));set(R.r,'transform',`translateX(${((1-out(v))*-.6).toFixed(3)}em)`);}
    const l=seg(p,R.at-.008,R.at+.002),done=l>=1;if(!R.feature){set(R.r,'--scan',lerp(-.3,1.05,l));set(R.r,'--scan-on',R.p.result&&l>0&&l<1?1:0);}
    const st=done?'g':p>T.ig[1]?'p':'o';if(st===R.state)continue;R.state=st;const g=done&&R.p.result;R.r.dataset.result=g?R.p.result:'';R.r.dataset.state=g?'graded':st==='o'?'':'posted';
    if(R.feature){R.fn.textContent=g&&R.p.teamScore!=null?`${R.p.teamScore}–${R.p.opponentScore}`:'';R.rs.textContent=g?(R.p.result==='W'?`Cover ${margin(R.p.margin)}`:R.p.result==='L'?`Miss ${margin(R.p.margin)}`:'Push'):'';continue;}
    R.fn.textContent=g&&R.p.teamScore!=null?`${R.p.teamScore}–${R.p.opponentScore}`:'';R.rs.textContent=g?(R.p.result==='W'?`Cover ${margin(R.p.margin)}`:R.p.result==='L'?`Miss ${margin(R.p.margin)}`:'Push'):'';}
  // Bottom tiles flip through every game on the card, two seconds of scroll each.
  // Elevate: they hold on the first games when motion is paused, and follow the league filter.
  if(feed&&tiles.length){const list=league==='all'?feed.current:feed.current.filter(g=>g.league===league),n=list.length,step=t0==null||still()?0:Math.floor(Math.max(0,(performance.now()-t0)/1000-4.0)/1.8);for(const T of tiles){const idx=n?(T.k+step)%n:-1,key=league+idx;if(T.shown!==key){T.shown=key;gameTile(T.box,list[idx]);}}}
}
let frame=0,near=false;
// Elevate: the loop runs only while the section is near, the tab is visible, and
// something is moving. Paused or reduced motion, once the cut has landed, sleeps
// until a scroll, resize or control wakes it.
const settled=()=>(t0==null||window.__linesPlay.done)&&!(camCur&&camCur.free&&!userCam);
function loop(){frame=0;update();if(near&&!document.hidden&&!(still()&&settled()))frame=requestAnimationFrame(loop);}
function wake(){if(!frame&&near&&!document.hidden)frame=requestAnimationFrame(loop);}
// Frames load only when the section is about to be reached: the first frame
// first (it sits under the aperture), then the rest in order.
let glideRequested=false;
// Elevate: two passes instead of a 62-request burst. Pass 1 asks for the first
// frame and every fourth frame (plus the last); pass 2 fills the gaps in small
// idle-time batches. update() already steps back to the nearest decoded frame.
function loadGlide(){if(glideRequested)return;glideRequested=true;
  const first=[],rest=[];glide.forEach((im,i)=>(i%4===0||i===glide.length-1?first:rest).push(im));
  first.forEach(im=>{im.src=im.dataset.src;});
  const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>8}),25));
  const batch=()=>{for(let k=0;k<4&&rest.length;k++){const im=rest.shift();im.src=im.dataset.src;}if(rest.length)idle(batch);};
  glide[0].complete&&glide[0].naturalWidth?idle(batch):glide[0].addEventListener('load',()=>idle(batch),{once:true});
  // Decode the wall photo ahead of the reveal so a first visit doesn't stall on it.
  if(hold.decode)hold.decode().catch(()=>{});}
function start(){
  // LINES rises letter by letter in the closing unveil.
  const tf=section.querySelector('.lines-title .title-fabric');if(tf&&!tf.children.length){const t=tf.textContent;tf.textContent='';[...t].forEach((ch,i)=>{const s=el('span',null,ch);s.style.setProperty('--i',i);tf.append(s);});}
  window.__linesWall=true;section.classList.add('is-wall');size();build();ready=true;update();
  new IntersectionObserver(([x])=>{near=x.isIntersecting;if(near){loadGlide();wake();}},{rootMargin:'150% 0px 100% 0px'}).observe(section);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{update();wake();}});
  if(guard)guard.subscribe(()=>{if(ready){update();wake();}});
  addEventListener('resize',()=>{size();if((isPhone()?'phone':'wall')!==mode)build();update();});addEventListener('scroll',()=>{if(!frame)update();},{passive:true});
}
Promise.all([
  fetch('/assets/lines/wall-layout.json').then(r=>{if(!r.ok)throw 0;return r.json();}),
  fetch('/assets/lines/plate.json').then(r=>r.json()),
  fetch(FEED_URL,{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null)
]).then(([l,m,f])=>{
  layout=l;feed=f&&f.schemaVersion===1?f:null;window.__linesFeed=feed;
  glide=Array.from({length:m.glide||0},(_,i)=>{const im=new Image();im.decoding='async';im.dataset.src=`/assets/lines/glide/${String(i+1).padStart(3,'0')}.webp?v=20261129g`;return im;});
  if(!glide.length)return;start();
}).catch(()=>{});
})();
