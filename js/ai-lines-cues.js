/* Next-chapter cues for /ai. Once the Fabric's intro has settled, and again
   once the visitor has taken in the Curve, a quiet gold cue appears at the
   foot of the screen: "Next · The Curve", then "Next · OneShotLines", with a
   thread of light running downward. It invites the scroll and answers a
   click by gliding to the next chapter. It steps aside while scrolling.
   Elevate: no idle animation loop. The cue is re-evaluated on scroll, resize
   and the intro's class change, plus one timer for whichever dwell is pending;
   nothing runs while the tab is hidden. */
(()=>{'use strict';
const root=document.documentElement,fabric=document.querySelector('.fabric'),curve=document.querySelector('#horizon'),lines=document.querySelector('#the-lines');
if(!fabric||!curve||!lines)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
const cue=el('button','ai-next'),k=el('span','ai-next-k','Next'),title=el('span','ai-next-t'),thread=el('i','ai-next-thread');
cue.type='button';cue.append(k,title,thread);document.body.append(cue);
let introEndedAt=null,curveSince=null,target=null,lastScroll=-1e9,shown='',timer=0,raf=0;
function show(which){
  if(which===shown)return;shown=which;
  if(!which){cue.classList.remove('is-on');return;}
  target=which==='curve'?curve:lines;
  title.textContent=which==='curve'?'The Curve':'OneShotLines';
  cue.setAttribute('aria-label',`Continue to ${title.textContent}`);
  cue.classList.add('is-on');
}
function later(ms){clearTimeout(timer);timer=setTimeout(schedule,Math.max(16,ms));}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
function tick(){
  raf=0;const now=performance.now(),H=innerHeight;
  if(!root.classList.contains('ai-intro')&&introEndedAt==null)introEndedAt=now;
  const f=fabric.getBoundingClientRect(),c=curve.getBoundingClientRect(),l=lines.getBoundingClientRect();
  const sinceScroll=now-lastScroll,scrolling=sinceScroll<450,exploring=document.body.classList.contains('exploring-system');
  // On the Fabric: after the intro has rested a moment, while the hero still fills the view.
  const fabricHolds=introEndedAt!=null&&f.bottom>H*.7&&!exploring,fabricWait=fabricHolds?1400-(now-introEndedAt):0;
  const onFabric=fabricHolds&&fabricWait<=0;
  // On the Curve: once it holds the screen, after a short dwell (its light has traced the limb).
  const curveHolds=c.top<H*.25&&c.bottom>H*.75&&l.top>H*.6;
  if(curveHolds){if(curveSince==null)curveSince=now;}else curveSince=null;
  const curveWait=curveSince!=null?1600-(now-curveSince):0,onCurve=curveSince!=null&&curveWait<=0;
  show(scrolling?'':onFabric?'curve':onCurve?'lines':'');
  // Wake once more only for what is still pending; otherwise sleep until an event.
  const waits=[scrolling?450-sinceScroll:0,fabricWait,curveWait].filter(v=>v>0);
  if(waits.length)later(Math.min(...waits)+20);
}
addEventListener('scroll',()=>{lastScroll=performance.now();schedule();},{passive:true});
addEventListener('resize',schedule,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;clearTimeout(timer);}else schedule();});
const mo=new MutationObserver(schedule);mo.observe(root,{attributes:true,attributeFilter:['class']});mo.observe(document.body,{attributes:true,attributeFilter:['class']});
cue.addEventListener('click',()=>{if(target)target.scrollIntoView({behavior:reduce.matches||root.classList.contains('osl-motion-paused')?'auto':'smooth',block:'start'});});
schedule();
})();
