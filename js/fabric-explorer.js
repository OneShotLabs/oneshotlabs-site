// Inside the Fabric. All examples are local illustrations, not service requests.
(()=>{
'use strict';
const $=s=>document.querySelector(s), nodes=[...document.querySelectorAll('.woven-node')];
const expansion=$('.method-expansion'),fabric=$('.fabric'),method=$('#woven-method'),heroCopy=fabric.querySelector('.copy'),open=heroCopy.querySelector('a');
const {raw,links}=window.OSL_METHOD;
// Name, lead, what happens, first tool, then [comes in, goes out, a person decides].
// Each chapter's output is the next chapter's input.
const chapters=[
 ['Think','What should the silk explain?','It starts with a question. Models help turn it into a short brief, and a second model tests the assumptions in the first answer.',0,['An open question','A short brief','Which question is worth answering']],
 ['Design','Give the idea a form.','The brief becomes something to look at. References suggest a mood, layouts test the structure, and exact rules hold the pieces together.',6,['A short brief','A layout and a palette','Which direction feels right']],
 ['Build','Make the cloth respond.','A model writes the code, runs it, looks at the result and corrects it. That loop repeats until the page is ready for a person to test.',1,['A layout and a palette','A working page','Whether it behaves as it should']],
 ['Create','Find the right rhythm.','Film, sound and narration are tried against the working page. Each one stays only if it helps a visitor understand something.',9,['A working page','Picture, sound and words','What earns its place']],
 ['Publish','See what changed.','A private preview is compared with the last version. After it goes live, the earlier version is kept, so the next round starts from a record.',12,['Picture, sound and words','A live page and its history','When it is ready']]
];
const routes=[[0,17,1,11,12],[0,17,1,11,12],[0,2,17],[0,3,17],[0,4,17],[1,5,17],[0,6,17],[0,7,17],[0,8,17,12],[0,9,17],[0,10,17],[0,17,1,11,12],[0,17,1,11,12],[0,17,1,11,12,13],[0,14,17],[15],[16],[0,17],[0,18,17],[0,19,17]];
// Each example names the artifact or decision a visitor can inspect.
const samples=[
 ['Read the brief','How do you turn “show how AI works” into a direction for this page?','Let visitors follow one idea across the silk. At each stop, show what the next tool contributes.'],
 ['Send a ripple','Code gives the silk its movement. Watch what happens when a wave reaches the two fixed points.','The hem moves freely. Both brass pins stay in place because the simulation fixes those vertices.'],
 ['See another approach','Should all 20 tool names stay visible on the silk? Compare that idea with a second proposal.','Reveal one name at a time. Hover over a glint to try it without covering the other folds.'],
 ['See how to check it','A post says a new renderer runs faster. What evidence would justify a change to The Fabric?','Compare frame times on the same device using the same camera move, lighting and resolution.'],
 ['Reveal the palette','A reference image can suggest a palette. Here, the shadows, silk and hardware supply three colors.','Navy for depth, ivory for the folds and gold for the path between tools.'],
 ['Compare the layouts','The chapter view keeps a handful of tools in focus. What changes when you show all twenty?','The directory groups every tool by role. Choose a name to return to its place on the silk.'],
 ['Show the layout grid','A Figma layout can set the spacing for this panel. See how the title, description and example line up.','The title takes 23% of the width, the description 43% and the example 26%. Two gaps separate them.'],
 ['Read the revised prompt','“Make the silk move” leaves the shape and timing open. What would give the motion direction?','“Fix both suspension points. Send a low wave along the hem and let it settle.”'],
 ['Try the camera move','A motion study can test how a close-up changes the scene. Try that move on the live silk.','Watch the weave come into focus as the camera approaches. Drag the fabric to take control.'],
 ['Hear the sample','“Two points hold the silk. Between them, a single gold thread traces the path of an idea.”','This sample uses your device’s voice.'],
 ['Apply a cooler grade','See how a cooler grade changes the contrast between the silk and sky.','Compare the cooler shadows with the original frame.'],
 ['Compare versions','Every earlier version of The Fabric is kept. See how the folds changed.','Choose any two and place them side by side.'],
 ['Compare releases','Before publishing, check how the new silhouette fits around the title.','Compare the newest version with the one before it.'],
 ['Follow the request','What happens after a visitor types oneshotlens.com/ai?','The domain directs the request to the site. The browser loads the page, then the scripts that draw the silk.'],
 ['See the file name','Which file belongs to the November revision? A date and a specific name make the image easy to find.','08-fabric-rewoven-2026-11-09.png'],
 ['See the outcome','The question behind this test was whether a film could capture the changing folds.','The current build draws the cloth in real time so you can turn it and send a wave across it.'],
 ['See the outcome','This design experiment is part of the archive. Why keep it in the map?','It records a direction that was explored and set aside. No thread connects it to the active workflow.'],
 ['See the trade-off','A brighter thread is easier to follow. How bright should it be?','Look at the lightest fold. If its weave disappears as the gold passes, the highlight needs to be softer.'],
 ['Read the edit','Draft narration — “The silk, as you can see, moves in the wind.”','Edited narration — “The silk moves in the wind.”'],
 ['Read the invitation','A release note says “The Fabric has been updated.” How could it invite someone to try the work?','“What happens when you touch a thread of light? Explore the new silk study.”']
];
const artifacts=['Creative brief','Cloth simulation','Design alternative','Performance claim','Color study','Page layout','Panel layout','Motion prompt','Camera study','Narration sample','Color study','Version history','Release review','Page delivery','Asset library','Motion test','Design archive','Lighting choice','Narration edit','Newsletter excerpt'];
const introductions=['Turn an open question into a short brief for the sculpture.','See the grid behind this panel and how its columns fit together.','Send a wave through the silk and see what keeps the anchors still.','Listen to a sample line written for the moving silk.','Place the newest version of The Fabric beside the last one.'];
const panel=document.createElement('div');
panel.className='loom';method.append(panel);
panel.innerHTML=`<nav class="loom-bar" aria-label="Explore the system">
<div class="loom-tabs"><button data-act="start">Start here</button>${chapters.map(([name],i)=>`<button data-ch="${i}">${name}</button>`).join('')}</div>
<div class="loom-modes"><button data-act="guide">▷ Guided journey</button><button data-act="index">Directory · 20</button><button data-act="close" aria-label="Close the system">×</button></div></nav>
<div class="loom-page"></div>`;
const page=panel.lastElementChild;
const compare=document.createElement('dialog');compare.className='loom-compare';
compare.setAttribute('aria-label','The Fabric through two releases');
const versions=(window.OSL_FABRIC_VERSIONS||[]).filter(v=>!v.prompt),dated=v=>new Date(v.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
compare.innerHTML=`<form method="dialog"><button aria-label="Close comparison">×</button></form>
<h3>Compare two versions</h3>
<div>${['Earlier','Later'].map(side=>`<figure><label>${side}<select>${versions.map(v=>`<option value="${v.id}">${v.id} · ${v.title}</option>`).join('')}</select></label><img alt=""><figcaption></figcaption></figure>`).join('')}</div>`;
const sides=[...compare.querySelectorAll('figure')];
function picture(figure,id){const v=versions.find(v=>v.id===id);if(!v)return;const img=figure.querySelector('img');figure.querySelector('select').value=id;img.src=`/assets/fabric-versions/${id}.jpg`;img.alt=v.title;figure.querySelector('figcaption').textContent=[dated(v),v.model].filter(Boolean).join(' · ');}
sides.forEach(f=>f.querySelector('select').addEventListener('change',e=>picture(f,e.target.value)));
function openCompare(a,b){picture(sides[0],a);picture(sides[1],b);compare.showModal();}
document.body.append(compare);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,selected=-1,mode='free',elapsed=0,last=0,running=false,raf=0,voice=null;
const number=i=>String(i+1).padStart(2,'0');
const role=i=>raw[i][2].replace('TESTED → MOVED ON','Earlier experiment');
const group=i=>chapters.findIndex(c=>c[0].toUpperCase()===raw[i][1]);
const members=c=>raw.map((_,i)=>i).filter(i=>group(i)===c);
const name=i=>raw[i][0];
const tool=i=>`<button data-tool="${i}" aria-pressed="${selected===i}">${name(i)}</button>`;
const signal=(type,detail)=>document.dispatchEvent(new CustomEvent(type,{detail}));
function cleanup(){
 cancelAnimationFrame(raf);
 if(voice){voice.onend=null;voice.onerror=null;window.speechSynthesis?.cancel();voice=null}
 page.querySelector('audio')?.pause();
}
function map(){
 const focus=mode==='index'?-1:selected;
 signal('silk-map',{lesson:mode==='start',ids:mode==='index'||current<0?[]:members(current),focus});
 if(focus>=0)signal('lumen-journey',{nodeId:focus,route:routes[focus]});
}
function tick(now){
 if(!running||mode!=='guide'||!expansion.open)return;
 if(!document.hidden&&fabric.dataset.motion!=='paused'&&scrollY<100&&!compare.open)elapsed+=Math.min(100,now-last);
 last=now;
 const progress=page.querySelector('progress');
 if(progress)progress.value=elapsed;
 if(elapsed>=14000){
   if(current===4){running=false;page.querySelector('[data-act=hold]').textContent='Replay';return}
   chapter(current+1,true);return;
 }
 raf=requestAnimationFrame(tick);
}
function chapter(i,guided=false){
 current=i;mode=guided?'guide':'free';selected=guided?chapters[i][3]:-1;
 running=guided&&!reduced.matches&&fabric.dataset.motion!=='paused';render();
}
function select(i){window.scrollTo({top:0,behavior:'instant'});selected=i;current=group(i);mode='free';running=false;render()}
// How to read the map, before any tool is named. The three pictures are the three
// distances the lens can travel on the opening screen.
const reading=[
 ['whole',0,'The whole silk','One idea on its way to finished work. The question enters at one gold point and the result leaves at the other. Those two points never move.'],
 ['weave',.45,'Where threads cross','Each crossing is a hand-off. What one tool makes becomes what the next one starts from.'],
 ['thread',.86,'The gold thread','One request, followed from start to finish. It passes through human judgment before anything is published.']
];
const lessons=()=>`<div class="loom-start">${reading.map(([file,depth,title,text],i)=>`<figure data-view="${depth}"><img src="/assets/fabric-versions/lesson-${file}.jpg" alt="" width="720" height="404"><figcaption><h4>${title}</h4><p>${text}</p>${window.oslFabric?`<button class="loom-see" aria-pressed="${!i}" aria-label="See it on the silk: ${title}"></button>`:''}</figcaption></figure>`).join('')}</div>`;
// Each picture is also a place: choosing one flies the live lens there.
function see(figure){
 const depth=+figure.dataset.view;
 if(primer.open){primer.close();window.scrollTo({top:0,behavior:'instant'})}
 if(window.oslFabric?.seek(depth))here(depth);
}
function here(depth){page.querySelectorAll('[data-view]').forEach(f=>{const on=+f.dataset.view===depth;f.classList.toggle('is-here',on);f.querySelector('.loom-see')?.setAttribute('aria-pressed',String(on))})}
window.addEventListener('fabric:depth',e=>{if(mode==='start'&&!e.detail.depth)here(0)});
const steps=c=>`<dl class="loom-steps"><div><dt>Comes in</dt><dd>${c[4][0]}</dd></div><div><dt>Goes out</dt><dd>${c[4][1]}</dd></div><div><dt>A person decides</dt><dd>${c[4][2]}</dd></div></dl>`;
function start(){current=-1;selected=-1;mode='start';running=false;render()}
function example(i){
 const [action,first]=samples[i];
 const archive=[11,12,10].includes(i);
 return `<aside class="loom-demo"><small>${name(i)} &nbsp; / &nbsp; ${artifacts[i]}</small>
 ${archive?'<img alt="Archived Fabric page" src="/assets/fabric-versions/'+(i===10?'08':i===11?'04':versions.at(-1).id)+'.jpg">':''}
 <p aria-live="polite">${first}</p><button data-act="demo">${i===9?'▷ ':''}${action}${i===9?' · device voice':' →'}</button></aside>`;
}
function render(){
 cleanup();elapsed=0;method.scrollTop=0;
 method.classList.toggle('is-index',mode==='index');
 method.classList.toggle('is-guided',mode==='guide');
 method.classList.toggle('is-archive',[10,11,12].includes(selected));
 panel.querySelectorAll('[data-ch]').forEach(b=>b.setAttribute('aria-pressed',String(mode!=='index'&&mode!=='start'&&Number(b.dataset.ch)===current)));
 panel.querySelector('[data-act=start]').setAttribute('aria-pressed',String(mode==='start'));
 method.classList.toggle('is-start',mode==='start');
 panel.querySelector('[data-act=guide]').setAttribute('aria-pressed',String(mode==='guide'));
 panel.querySelector('[data-act=index]').textContent=mode==='index'?'← Explore':'Directory · 20';
 if(mode==='index'){
   page.innerHTML=`<div class="loom-index">${[0,1,2,3,4,-1].map(c=>`<div><small>${chapters[c]?.[0]||'Across the system'}</small>${members(c).map(i=>tool(i)+([15,16,18,19].includes(i)?`<em>${role(i)}</em>`:'')).join('')}</div>`).join('')}</div>`;
 }else if(mode==='start'){
   page.innerHTML=lessons();here(0);window.oslFabric?.warm();
 }else{
   const guide=mode==='guide',i=selected,c=chapters[current],detail=i>=0;
   const label=guide?'Guided journey':detail?(c?c[0]+' · ':'')+role(i):'Inside the Fabric';
   const path=detail?routes[i]:[];
   const heading=guide?c[0]:detail?name(i):c[0];
   const about=guide?c[2]:detail?raw[i][3]:c[2];
   const list=detail?path:members(current);
   const related=detail?links.filter(l=>l.includes(i)).map(l=>l.find(n=>n!==i)).filter(n=>!path.includes(n)):[];
   page.innerHTML=`<div class="loom-grid">
    <div class="loom-title"><small>${current>=0?number(current)+' / 05 &nbsp; · &nbsp; ':''}${label}</small>
    <h3 tabindex="-1">${heading}</h3>
    ${guide?`<progress aria-label="Time in chapter" max="14000" value="0"></progress><div class="loom-actions"><button data-act="hold">${running?'Pause tour':'Play tour'}</button><button data-act="next">${current===4?'Finish':'Next →'}</button></div>`:
    detail?`<div class="loom-actions"><button data-act="back">← ${c?.[0]||'Directory'}</button><button data-act="next">Next tool →</button></div>${path.length>1?'<button class="loom-replay" data-act="trace">▷ Watch connection</button>':''}`:
    '<span>Select a light on the silk<br>or choose an instrument.</span>'}</div>
    <div class="loom-copy">${detail&&!guide?'':`<p class="loom-lead">${c[1]}</p>`}<p>${about}</p>${detail&&!guide?'':steps(c)}
    <div class="loom-list">${list.map(tool).join(detail?'<b aria-hidden="true">→</b>':'')}</div>
    ${related.length?`<details><summary>More connections · ${related.length}</summary><div class="loom-list">${related.map(tool).join('')}</div></details>`:''}</div>
    ${detail?example(i):`<aside class="loom-demo"><small>Try ${name(c[3])}</small><p>${introductions[current]}</p><button data-tool="${c[3]}">Explore ${name(c[3])} →</button></aside>`}</div>`;
 }
 map();
 if(running){last=performance.now();raf=requestAnimationFrame(tick)}
 if(!panel.contains(document.activeElement)&&document.activeElement!==$('#fabric-breath')){
   (page.querySelector('h3')||page.querySelector('button'))?.focus({preventScroll:true});
 }
}
function demo(b){
 if(mode==='guide'&&running){running=false;cancelAnimationFrame(raf);page.querySelector('[data-act=hold]').textContent='Play tour'}
 const i=selected,box=b.parentElement,p=box.querySelector('p'),img=box.querySelector('img'),[,first,second]=samples[i];
 const on=b.dataset.on!=='1';b.dataset.on=on?'1':'0';
 if([11,12].includes(i)){
   openCompare(i===11?versions[2].id:versions.at(-2).id,versions.at(-1).id);return;
 }
 if(i===9){
   if(voice){cleanup();b.textContent='▷ Hear the sample · device voice';return}
   const fallback=()=>{voice=null;b.textContent='▷ Hear the score';b.dataset.score='1';p.textContent='Narration unavailable. Listen to the Fabric score instead.'};
   if(b.dataset.score){
     let audio=box.querySelector('audio');
     if(!audio){audio=document.createElement('audio');audio.src='/assets/audio/silk-glass.mp3';box.append(audio)}
     if(audio.paused){audio.play().catch(()=>p.textContent='The score could not load.');b.textContent='Pause score'}else{audio.pause();b.textContent='▷ Hear the score'}
     return;
   }
   if(!window.speechSynthesis)return fallback();
   voice=new SpeechSynthesisUtterance(first);voice.lang='en-US';voice.rate=.9;
   voice.onend=()=>{voice=null;b.textContent='▷ Hear the sample · device voice'};voice.onerror=fallback;
   b.textContent='Stop voice';p.textContent=first;speechSynthesis.speak(voice);return;
 }
 if([1,8].includes(i)){signal('silk-example',i);p.textContent=second;b.textContent=i===1?'Send another ripple →':'Change camera view →';return}
 if(i===5){mode='index';running=false;render();return}
 p.textContent=on?second:first;
 b.textContent=on?(i===10?'Restore original colors':i===4?'Hide palette':'← Back to example'):samples[i][0]+' →';
 if(i===4)box.classList.toggle('swatches',on);
 if(i===6){
   box.closest('.loom-grid').classList.toggle('grid-study',on);
   b.textContent=on?'Hide the layout grid':'Show the layout grid →';
   b.setAttribute('aria-pressed',String(on));
 }
 if(i===10)img.style.filter=on?'contrast(1.22) saturate(1.2) hue-rotate(9deg)':'';

}
panel.addEventListener('click',e=>{
 const place=e.target.closest('[data-view]');if(place)return see(place);
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset.act;
 window.scrollTo({top:0,behavior:'instant'});
 if(b.dataset.ch!=null)return chapter(+b.dataset.ch);
 if(b.dataset.tool!=null){if(mode==='free'&&selected===+b.dataset.tool)return;return select(+b.dataset.tool)}
 if(a==='close'){expansion.open=false;return}
 if(a==='start')return start();
 if(a==='guide')return chapter(0,true);
 if(a==='index'||a==='back'&&current<0){if(mode==='index')return chapter(Math.max(0,current));mode='index';running=false;render();return}
 if(a==='back')return chapter(current);
 if(a==='trace'){
   if(fabric.dataset.motion==='paused')$('#motion-toggle')?.click();
   signal('lumen-journey',{nodeId:selected,route:routes[selected]});
   b.textContent='↻ Replay connection';return;
 }
 if(a==='demo')return demo(b);
 if(a==='hold'){
   if(elapsed>=14000)return chapter(0,true);
   if(fabric.dataset.motion==='paused'&&!running)$('#motion-toggle')?.click();
   running=!running;b.textContent=running?'Pause tour':'Play tour';cancelAnimationFrame(raf);last=performance.now();if(running)raf=requestAnimationFrame(tick);return;
 }
 if(a==='next'){
   if(mode==='guide')return current===4?chapter(0):chapter(current+1,true);
   const ids=members(current),idx=ids.indexOf(selected);
   return select(ids[idx+1]??members((current+1)%5)[0]);
 }
});
for(const ev of ['pointerover','focusin','pointerout','focusout'])panel.addEventListener(ev,e=>{
 const b=e.target.closest('[data-tool]');if(b)signal('silk-hover',ev.endsWith('out')?-1:+b.dataset.tool);
});
nodes.forEach((node,i)=>node.addEventListener('click',e=>{
 if(!expansion.open)return;e.stopImmediatePropagation();select(i);
},true));
document.addEventListener('silk-pick',e=>{if(expansion.open)select(e.detail)});
function sync(){
 method.setAttribute('aria-label','Inside the Fabric');method.removeAttribute('aria-labelledby');
 document.body.classList.toggle('exploring-system',expansion.open);
 heroCopy.hidden=expansion.open;heroCopy.setAttribute('aria-hidden',String(expansion.open));
 if(expansion.open){document.body.classList.add('has-explored');start();panel.querySelector('[data-act=start]').focus({preventScroll:true})}
 else{running=false;cleanup();signal('silk-map',null);open.focus({preventScroll:true})}
 requestAnimationFrame(()=>fabric.scrollIntoView({behavior:'instant',block:'start'}));
}

expansion.addEventListener('toggle',sync);
const compact=matchMedia('(max-width:700px),(max-height:500px) and (max-width:960px)');
// Phones get the same lesson as one page to scroll, in place of the map.
const primer=document.createElement('dialog');primer.className='loom-primer';primer.setAttribute('aria-label','How the Fabric works');document.body.append(primer);
primer.addEventListener('click',e=>{const place=e.target.closest('[data-view]');if(place&&window.oslFabric)see(place)});
function openPrimer(){
 window.oslFabric?.warm();
 primer.innerHTML=`<form method="dialog"><button aria-label="Close">×</button></form><h2>How to read the silk</h2>${lessons()}<h2>Five steps, one thread</h2>${chapters.map((c,i)=>`<section><h3>${c[0]}</h3><p>${c[2]}</p>${steps(c)}<p class="loom-tools">${members(i).filter(n=>raw[n][2]!=='TESTED → MOVED ON').map(name).join(' · ')}</p></section>`).join('')}<p>On a larger screen, every tool can be opened from its own place on the silk.</p><form method="dialog"><button class="primer-done">Back to the fabric</button></form>`;
 primer.showModal();primer.scrollTop=0;
}
open.addEventListener('click',e=>{e.preventDefault();if(compact.matches)openPrimer();else expansion.open=true});
compact.addEventListener('change',()=>{
 if(compact.matches&&expansion.open){
   if(compare.open)compare.close();
   expansion.open=false;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!compare.open&&expansion.open)expansion.open=false});
})();
