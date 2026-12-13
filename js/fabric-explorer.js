// Inside the Fabric. All examples are local illustrations, not service requests.
(()=>{
'use strict';
const $=s=>document.querySelector(s), nodes=[...document.querySelectorAll('.woven-node')];
const expansion=$('.method-expansion'),fabric=$('.fabric'),method=$('#woven-method'),heroCopy=fabric.querySelector('.copy'),open=heroCopy.querySelector('a');
const {raw,links}=window.OSL_METHOD;
const chapters=[
 ['Think','What should the silk explain?','Start with a question. How could a visitor see an idea travel from a brief to a finished page? Follow the gold thread across the folds.',0],
 ['Design','Give the idea a form.','Two suspension points give the silk its silhouette. Ivory catches the light, navy gives it depth, and gold marks a connection.',6],
 ['Build','Make the cloth respond.','The two anchors stay fixed. A touch moves the surrounding mesh, and each point passes some of its motion to its neighbors.',1],
 ['Create','Find the right rhythm.','A camera move, a change in light or a few words of narration can draw attention to the same fold. Try each one in isolation.',9],
 ['Publish','See what changed.','A preview gives you a chance to compare the new page with the last version. Check the folds, the type and the path through the work before release.',12]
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
 ['Compare versions','See how the folds changed between two saved versions of The Fabric.','October 27 and November 9, 2026'],
 ['Compare releases','Before publishing, check how the new silhouette fits around the title.','Compare the two archived releases.'],
 ['Follow the request','What happens after a visitor types oneshotlens.com/ai?','The domain directs the request to the site. The browser loads the page, then the scripts that draw the silk.'],
 ['See the file name','Which file belongs to the November revision? A date and a specific name make the image easy to find.','08-fabric-rewoven-2026-11-09.png'],
 ['See the outcome','The question behind this test was whether a film could capture the changing folds.','The current build draws the cloth in real time so you can turn it and send a wave across it.'],
 ['See the outcome','This design experiment is part of the archive. Why keep it in the map?','It records a direction that was explored and set aside. No thread connects it to the active workflow.'],
 ['See the trade-off','A brighter thread is easier to follow. How bright should it be?','Look at the lightest fold. If its weave disappears as the gold passes, the highlight needs to be softer.'],
 ['Read the edit','Draft narration — “The silk, as you can see, moves in the wind.”','Edited narration — “The silk moves in the wind.”'],
 ['Read the invitation','A release note says “The Fabric has been updated.” How could it invite someone to try the work?','“What happens when you touch a thread of light? Explore the new silk study.”']
];
const artifacts=['Creative brief','Cloth simulation','Design alternative','Performance claim','Color study','Page layout','Panel layout','Motion prompt','Camera study','Narration sample','Color study','Version history','Release review','Page delivery','Asset library','Motion test','Design archive','Lighting choice','Narration edit','Newsletter excerpt'];
const introductions=['Turn an open question into a short brief for the sculpture.','See the grid behind this panel and how its three columns fit together.','Send a wave through the silk and see what keeps the anchors still.','Listen to a sample line written for the moving silk.','Compare two releases of The Fabric side by side.'];
const panel=document.createElement('div');
panel.className='loom';method.append(panel);
panel.innerHTML=`<nav class="loom-bar" aria-label="Explore the system">
<div class="loom-tabs">${chapters.map(([name],i)=>`<button data-ch="${i}">${name}</button>`).join('')}</div>
<div class="loom-modes"><button data-act="guide">▷ Guided journey</button><button data-act="index">Directory · 20</button><button data-act="close" aria-label="Close the system">×</button></div></nav>
<div class="loom-page"></div>`;
const page=panel.lastElementChild;
const compare=document.createElement('dialog');compare.className='loom-compare';
compare.setAttribute('aria-label','The Fabric through two releases');
compare.innerHTML=`<form method="dialog"><button aria-label="Close comparison">×</button></form>
<small>From the archive &nbsp; / &nbsp; The Fabric</small>
<div><figure><img src="/assets/fabric-feature/07-live-fabric-2026-10-27.png" alt="The Fabric in October"><figcaption>October 27, 2026</figcaption></figure>
<figure><img src="/assets/fabric-feature/08-fabric-rewoven-2026-11-09.png" alt="The Fabric in November"><figcaption>November 9, 2026</figcaption></figure></div>`;
compare.querySelectorAll('img').forEach(img=>{img.dataset.source=img.getAttribute('src');img.removeAttribute('src')});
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
 signal('silk-map',{ids:mode==='index'||current<0?[]:members(current),focus});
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
function example(i){
 const [action,first]=samples[i];
 const archive=[11,12,10].includes(i);
 return `<aside class="loom-demo"><small>${name(i)} &nbsp; / &nbsp; ${artifacts[i]}</small>
 ${archive?'<img alt="Archived Fabric page" src="/assets/fabric-feature/'+(i===10?'08-fabric-rewoven-2026-11-09':'07-live-fabric-2026-10-27')+'.png">':''}
 <p aria-live="polite">${first}</p><button data-act="demo">${i===9?'▷ ':''}${action}${i===9?' · device voice':' →'}</button></aside>`;
}
function render(){
 cleanup();elapsed=0;method.scrollTop=0;
 method.classList.toggle('is-index',mode==='index');
 method.classList.toggle('is-guided',mode==='guide');
 method.classList.toggle('is-archive',[10,11,12].includes(selected));
 panel.querySelectorAll('[data-ch]').forEach(b=>b.setAttribute('aria-pressed',String(mode!=='index'&&Number(b.dataset.ch)===current)));
 panel.querySelector('[data-act=guide]').setAttribute('aria-pressed',String(mode==='guide'));
 panel.querySelector('[data-act=index]').textContent=mode==='index'?'← Explore':'Directory · 20';
 if(mode==='index'){
   page.innerHTML=`<div class="loom-index">${[0,1,2,3,4,-1].map(c=>`<div><small>${chapters[c]?.[0]||'Across the system'}</small>${members(c).map(i=>tool(i)+([15,16,18,19].includes(i)?`<em>${role(i)}</em>`:'')).join('')}</div>`).join('')}</div>`;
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
    <div class="loom-copy"><p>${about}</p>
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
   compare.querySelectorAll('img').forEach(img=>img.src=img.dataset.source);
   compare.showModal();return;
 }
 if(i===9){
   if(voice){cleanup();b.textContent='▷ Hear the sample · device voice';return}
   const fallback=()=>{voice=null;b.textContent='▷ Hear the score';b.dataset.score='1';p.textContent='Narration unavailable. Listen to the original Fabric theme instead.'};
   if(b.dataset.score){
     let audio=box.querySelector('audio');
     if(!audio){audio=document.createElement('audio');audio.src='/assets/audio/fabric-theme.mp3';box.append(audio)}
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
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset.act;
 window.scrollTo({top:0,behavior:'instant'});
 if(b.dataset.ch!=null)return chapter(+b.dataset.ch);
 if(b.dataset.tool!=null){if(mode==='free'&&selected===+b.dataset.tool)return;return select(+b.dataset.tool)}
 if(a==='close'){expansion.open=false;return}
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
 if(expansion.open){document.body.classList.add('has-explored');chapter(0);panel.querySelector('[data-ch]').focus({preventScroll:true})}
 else{running=false;cleanup();signal('silk-map',null);open.focus({preventScroll:true})}
 requestAnimationFrame(()=>fabric.scrollIntoView({behavior:'instant',block:'start'}));
}
open.addEventListener('click',e=>{e.preventDefault();expansion.open=true});
expansion.addEventListener('toggle',sync);
const compact=matchMedia('(max-width:700px),(max-height:500px) and (max-width:960px)');
compact.addEventListener('change',()=>{
 if(compact.matches&&expansion.open){
   if(compare.open)compare.close();
   expansion.open=false;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!compare.open&&expansion.open)expansion.open=false});
})();
