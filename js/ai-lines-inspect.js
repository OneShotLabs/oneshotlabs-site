/* The Lines · Elevate: what a visitor can do once the cut has landed.
   - A quiet Pause motion pill for the section (osl-motion-guard.js).
   - "Inspect the wall": the title steps aside, the wall comes up to full
     brightness and a smoked-glass bar offers a league filter (All · College ·
     NFL), a week-by-week scrubber built from feed.weeks, and a pick detail
     strip for any pick on the card, the best bet or the earlier list.
   - Phones: the tabbed board's tabs, league pills and tap-to-inspect rows.
   Everything shown comes from the feed already on the wall (window.__linesWallAPI);
   nothing here invents or computes a figure the feed does not hold, except the
   cumulative record, which is the sum of feed.weeks. Autoplay timing is untouched:
   the controls only unlock after the cut lands. */
(()=>{'use strict';
const api=window.__linesWallAPI,guard=window.OSLMotionGuard;
if(!api)return;
const section=api.section,stage=section.querySelector('.lines-stage'),copy=section.querySelector('.lines-copy');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
const btn=(c,x)=>{const b=el('button',c,x);b.type='button';return b;};
const LG={all:'All',NCAAF:'College',NFL:'NFL'};
const half=v=>String(Math.abs(v)).replace('.5','½').replace(/^0½$/,'½'),signed=m=>m>0?'+'+half(m):m<0?'−'+half(m):'0';
const price=v=>v==null?'':v>0?'+'+v:'−'+Math.abs(v);
const result=p=>p.result==='W'?'Cover':p.result==='L'?'Miss':p.result==='P'?'Push':'';
const day=d=>{const t=new Date(d+'T12:00:00Z');return isNaN(t)?'':t.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});};

/* ---------- Pause motion ---------- */
const hud=el('div','osl-hud-cluster lines-hud'),pause=btn('osl-hud-pill lines-pause','Pause motion');hud.append(pause);stage.append(hud);
if(guard)guard.bindPauseButton(pause);else hud.hidden=true;

/* ---------- Pick detail (shared by the wall and the phone board) ---------- */
function detail(p,into){
  into.replaceChildren();if(!p){into.hidden=true;return;}into.hidden=false;
  const top=el('div','lp-top'),lg=el('span','lp-league',`${LG[p.league]||p.league} · No. ${Number(p.issue)}${p.date?' · '+day(p.date):''}`);top.append(lg);
  if(p.bestBet)top.append(el('span','lp-best','★ Best bet'));
  const m=el('div','lp-match');m.append(el('b',null,p.team||p.teamShort),el('span',null,` ${p.homeAway==='home'?'vs':'at'} ${p.opponent||p.opponentShort}`));
  const facts=el('dl','lp-facts');const fact=(k,v)=>{if(v==null||v==='')return;const w=el('div');w.append(el('dt',null,k),el('dd',null,v));facts.append(w);};
  fact('Posted line',`${p.postedLineDisplay}${p.price!=null?'  '+price(p.price):''}`);
  if(!p.result)fact('Kickoff',api.kickTime(p));else fact('Final',p.teamScore!=null?`${p.teamScore}–${p.opponentScore}`:'—');
  if(p.result)fact('Margin',p.margin!=null?signed(p.margin):'—');
  const badge=el('span','lp-badge osl-result-badge',result(p));badge.hidden=!p.result;const wrap=el('div','lp-result');wrap.dataset.result=p.result||'';wrap.append(badge);
  into.append(top,m,facts,wrap);
}

/* ---------- Wall inspection (desktop and tablet) ---------- */
const open=btn('lines-inspect-btn','Inspect the wall');
const acts=copy&&copy.querySelector('.lines-actions'),cta=copy&&copy.querySelector('.lines-cta');if(acts)acts.prepend(open);else if(cta)cta.after(open);
const bar=el('div','lines-inspect-bar');bar.setAttribute('role','region');bar.setAttribute('aria-label','Inspect the wall');bar.hidden=true;
const strip=el('div','lines-pick');strip.setAttribute('aria-live','polite');strip.hidden=true;
const wash=el('div','lines-league-wash');wash.setAttribute('aria-hidden','true');
stage.append(wash,strip,bar);
new ResizeObserver(()=>stage.style.setProperty('--bar-height',bar.offsetHeight+'px')).observe(bar);
let league='all',week=null,pinned=null,inspecting=false;

function leagueGroup(host,cls){
  const f=api.feed,g=host;g.replaceChildren();if(!f||!f.current.length)return;
  const n=k=>k==='all'?f.current.length:f.current.filter(p=>p.league===k).length;
  for(const k of ['all','NCAAF','NFL']){const b=btn(cls,`${LG[k]} (${n(k)})`);b.dataset.league=k;b.setAttribute('aria-pressed',String(k===league));b.addEventListener('click',()=>setLeague(k));g.append(b);}
}
function setLeague(k){
  if(k!=='all'){
    if(pinned&&pinned.dataset.league!==k)showPick(null,true);
    const row=section.querySelector('.wall-board .is-picked');
    if(row&&row.dataset.league!==k)row.click();
  }
  league=k;section.dataset.league=k;api.setLeague(k);
  section.querySelectorAll('[data-league][aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.league===k)));
  section.querySelectorAll('.role-card .wp-row,.wall-board .role-card .wp-row').forEach(r=>r.classList.toggle('is-off',k!=='all'&&r.dataset.league!==k));
  section.querySelectorAll('.wp-col[data-league]').forEach(c=>c.classList.toggle('is-off',k!=='all'&&c.dataset.league!==k));
  section.querySelectorAll('.wp-rec[data-league]').forEach(c=>c.classList.toggle('is-on',c.dataset.league===k));
}
function setWeek(issue){
  const f=api.feed;if(!f)return;week=issue;const last=f.weeks.at(-1)?.issue,sel=issue||last;
  api.setThrough(issue&&issue!==last?issue:null);
  let after=false;section.querySelectorAll('.wp-week[data-issue]').forEach(r=>{const me=r.dataset.issue===sel;r.classList.toggle('is-sel',inspecting&&me);r.classList.toggle('is-after',inspecting&&after);if(me)after=true;});
  section.querySelectorAll('.role-earlier .wp-row[data-issue]').forEach(r=>r.classList.toggle('is-match',inspecting&&r.dataset.issue===sel));
  section.classList.toggle('is-past-week',inspecting&&sel!==f.issue);
}
function buildBar(){
  const f=api.feed;bar.replaceChildren();if(!f)return;
  const lg=el('div','lib-group');lg.setAttribute('role','group');lg.setAttribute('aria-label','League');leagueGroup(lg,'lib-seg');
  const wk=el('div','lib-weeks'),id='lines-week',lab=el('label','lib-k','Season');lab.htmlFor=id;
  const range=el('input','lib-range');range.type='range';range.id=id;range.min=0;range.max=Math.max(0,f.weeks.length-1);range.step=1;range.value=range.max;
  const out=el('output','lib-out');out.htmlFor=id;
  const rec=t=>t.P?`${t.W}–${t.L}–${t.P}`:`${t.W}–${t.L}`;
  const paint=()=>{const i=+range.value,w=f.weeks[i];if(!w)return;const acc={W:0,L:0,P:0};f.weeks.slice(0,i+1).forEach(x=>{acc.W+=x.W;acc.L+=x.L;acc.P+=x.P;});
    const live=w.issue===f.issue&&!(w.W+w.L+w.P);out.replaceChildren(el('b',null,`No. ${Number(w.issue)} · ${live?'—':rec(w)}`),el('span',null,`Season through ${rec(acc)}`));
    range.setAttribute('aria-valuetext',`Issue ${Number(w.issue)}, ${live?'not yet graded':rec(w)}; season through this issue ${rec(acc)}`);setWeek(w.issue);};
  range.addEventListener('input',paint);wk.append(lab,range,out);
  const back=btn('lib-back','Back to title');back.addEventListener('click',()=>inspect(false));
  const enter=el('a','lib-enter');enter.href='https://oneshotlines.com';enter.rel='noopener';enter.append('Enter OneShotLines ',el('span',null,'↗'));enter.lastChild.setAttribute('aria-hidden','true');
  const hint=el('span','lib-hint','Select a screen to zoom · Drag to pan');
  const row1=el('div','lib-row'),row2=el('div','lib-row lib-row-foot');row1.append(lg,wk);row2.append(back,hint,enter);
  bar.append(row1,row2);if(inspecting)paint();
}
function picksOn(on){
  for(const n of section.querySelectorAll('.wall-scene [data-zoom]')){
    if(on){n.tabIndex=0;n.setAttribute('role','group');n.setAttribute('aria-keyshortcuts','Enter Space');}
    else {n.removeAttribute('tabindex');n.removeAttribute('role');}
  }
  section.querySelectorAll('.wall-scene [data-pick]').forEach(n=>{if(on){n.tabIndex=0;n.setAttribute('role','button');const p=api.pick(n.dataset.pick);if(p)n.setAttribute('aria-label',`${p.teamShort} ${p.postedLineDisplay}${p.result?', '+result(p):''}. Show detail`);}else{n.removeAttribute('tabindex');n.removeAttribute('role');n.removeAttribute('aria-label');n.classList.remove('is-picked');}});
}
function showPick(n,pin){
  const p=n&&api.pick(n.dataset.pick);if(pin)pinned=p?n:null;
  section.querySelectorAll('.wall-scene .is-picked').forEach(x=>x.classList.remove('is-picked'));if(p)n.classList.add('is-picked');detail(p||null,strip);
}
function inspect(on){
  if(on===inspecting)return;inspecting=on;section.classList.toggle('is-inspecting',on);bar.hidden=!on;
  open.setAttribute('aria-expanded',String(on));picksOn(on);api.inspectCam?.(on);
  if(on){buildBar();setLeague(league);bar.querySelector('button,input')?.focus({preventScroll:true});}
  else{pinned=null;showPick(null);setLeague('all');setWeek(null);open.focus({preventScroll:true});}
  api.refresh();
}
open.setAttribute('aria-expanded','false');open.addEventListener('click',()=>inspect(true));
let drag=null,swallow=false;
const scene=()=>section.querySelector('.wall-scene');
section.addEventListener('pointerdown',e=>{if(!inspecting||!api.canPan||e.button>0)return;const sc=scene();if(!sc||!sc.contains(e.target))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;if(!drag.moved){drag.moved=true;section.classList.add('is-dragging');api.setDragging(true);try{scene().setPointerCapture(e.pointerId);}catch{}}
  drag.x=e.clientX;drag.y=e.clientY;api.panBy(dx,dy);e.preventDefault();});
const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;if(drag.moved){swallow=true;setTimeout(()=>swallow=false,0);}drag=null;section.classList.remove('is-dragging');api.setDragging(false);};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
section.addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault();swallow=false;}},true);
section.addEventListener('keydown',e=>{if(!inspecting||e.target.matches('input'))return;const k={ArrowLeft:[120,0],ArrowRight:[-120,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(k){api.panBy(...k);e.preventDefault();}});
// Hover previews a pick, click or Enter pins it, leaving restores the pinned one.
section.addEventListener('pointerover',e=>{if(pinned||!inspecting||e.pointerType==='touch')return;const n=e.target.closest('.wall-scene [data-pick]');if(n)showPick(n);});
section.addEventListener('pointerout',e=>{if(pinned||!inspecting||e.pointerType==='touch')return;const n=e.target.closest('.wall-scene [data-pick]');if(n&&!n.contains(e.relatedTarget))showPick(pinned);});
section.addEventListener('click',e=>{if(!inspecting)return;const n=e.target.closest('.wall-scene [data-pick]');const panel=e.target.closest('.wall-scene [data-zoom]');
  if(n)showPick(pinned===n?null:n,true);else showPick(null,true);
  if(panel&&(!n||!panel.classList.contains('focused-screen')))api.focusPanel(panel);});
section.addEventListener('focusin',e=>{if(!pinned&&inspecting&&e.target.matches('.wall-scene [data-pick]'))showPick(e.target);});
section.addEventListener('keydown',e=>{if(e.key==='Escape'&&inspecting){if(pinned){showPick(null,true);}else if(scene().classList.contains('has-focus'))api.focusPanel(null);else inspect(false);e.preventDefault();return;}
  if(inspecting&&(e.key==='Enter'||e.key===' ')&&e.target.matches('.wall-scene [data-zoom]')){
    e.preventDefault();showPick(null,true);api.focusPanel(e.target);return;
  }
  if(inspecting&&(e.key==='Enter'||e.key===' ')&&e.target.matches('.wall-scene [data-pick]')){e.preventDefault();showPick(pinned===e.target?null:e.target,true);const panel=e.target.closest("[data-zoom]");if(panel&&!panel.classList.contains("focused-screen"))api.focusPanel(panel);}});
// The controls unlock with the title; scrolling the section away closes them.
new MutationObserver(()=>{if(!section.classList.contains('is-titled')&&inspecting)inspect(false);}).observe(section,{attributes:true,attributeFilter:['class']});

/* ---------- Phone board ---------- */
function wirePhone(){
  const board=section.querySelector('.wall-board');if(!board)return;
  const tabs=[...board.querySelectorAll('[role=tab]')],views=[...board.querySelectorAll('[role=tabpanel]')];
  const select=t=>{tabs.forEach(b=>{const on=b===t;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});views.forEach(v=>v.hidden=v.dataset.view!==t.dataset.view);section.dataset.view=t.dataset.view;api.refresh();};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(e.key==='Home'||e.key==='End'){e.preventDefault();const n=tabs[e.key==='Home'?0:tabs.length-1];n.focus();select(n);}if(!d)return;e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];n.focus();select(n);});});
  section.dataset.view='card';
  // The Pause pill rides in the tab row on phones, clear of the title and its link.
  board.querySelector('.wall-board-bar').append(hud);
  const filter=board.querySelector('.wall-board-filter');if(filter)leagueGroup(filter,'wbf-pill');
  const box=board.querySelector('.wall-board-detail');
  if(box){box.hidden=false;box.append(el('span','wbd-hint','Tap a pick for its line, score and grade.'));
    board.querySelectorAll('.role-card [data-pick]').forEach(r=>{r.tabIndex=0;r.setAttribute('role','button');const p=api.pick(r.dataset.pick);if(p)r.setAttribute('aria-label',`${p.teamShort} ${p.postedLineDisplay}, ${result(p)||api.kickTime(p)}. Show detail`);
      const go=()=>{const same=r.classList.contains('is-picked');board.querySelectorAll('.is-picked').forEach(x=>x.classList.remove('is-picked'));if(same){box.replaceChildren(el('span','wbd-hint','Tap a pick for its line, score and grade.'));return;}r.classList.add('is-picked');detail(p,box);box.hidden=false;};
      r.addEventListener('click',go);r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});});}
  setLeague(league);
}
section.addEventListener('lines:build',e=>{
  if(inspecting&&e.detail.mode==='wall'){
    const id=pinned?.dataset.pick,previousWeek=week;
    picksOn(true);buildBar();setLeague(league);
    const index=api.feed.weeks.findIndex(w=>w.issue===previousWeek);
    if(index>=0){const range=bar.querySelector('input');range.value=index;range.dispatchEvent(new Event('input'));}
    showPick([...section.querySelectorAll('.wall-scene [data-pick]')].find(n=>n.dataset.pick===id),true);
    return;
  }
  if(e.detail.mode==='phone'){inspect(false);wirePhone();}
  else{stage.append(hud);inspecting=false;section.classList.remove('is-inspecting');bar.hidden=true;strip.hidden=true;buildBar();setLeague('all');}
});
// The wall may already be built by the time this runs.
if(api.ready){api.mode==='phone'?wirePhone():buildBar();}
})();
