// Native scrolling; bounded camera drift, no scroll capture or content reveals.
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer:fine)');
const button=document.querySelector('.motion-toggle');
let paused=reduce.matches,frame=0,last=0,current=0,target=0,pointer=0,pointerTarget=0;
const clamp=v=>Math.max(0,Math.min(1,v));
function position(){
 const h=Math.max(1,innerHeight);
 target=clamp(scrollY/(h*.85));
 root.style.setProperty('--veil',String(clamp((scrollY-h*.06)/(h*.62))*.98));
 root.style.setProperty('--progress',String(clamp(scrollY/Math.max(1,root.scrollHeight-h))));
 if(paused){current=0;pointer=0;paint();}else request();
}
function paint(){
 root.style.setProperty('--scene-y',`${-current*24}px`);
 root.style.setProperty('--scene-x',`${pointer*5}px`);
 root.style.setProperty('--scene-scale',String(1+current*.035));
 root.style.setProperty('--light-x',`${72+pointer*4-current*8}%`);
 root.style.setProperty('--light-strength',String(.65-current*.4));
 root.style.setProperty('--title-y',`${-current*36}px`);
 root.style.setProperty('--title-opacity',String(paused?1:1-clamp(current*1.6)));
}
function request(){if(!frame&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}}
function tick(now){frame=0;const dt=Math.min((now-last)/1000,.05);last=now;const ease=1-Math.exp(-dt*7);current+=(target-current)*ease;pointer+=(pointerTarget-pointer)*ease;paint();if(!paused&&(Math.abs(target-current)>.0005||Math.abs(pointerTarget-pointer)>.001)){frame=requestAnimationFrame(tick)}}
function motion(){root.classList.toggle('motion-off',paused);button.textContent=paused?'Resume motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));cancelAnimationFrame(frame);frame=0;position()}
button.addEventListener('click',()=>{paused=!paused;motion()});
reduce.addEventListener('change',e=>{paused=e.matches;motion()});
addEventListener('scroll',position,{passive:true});addEventListener('resize',position,{passive:true});
addEventListener('pointermove',e=>{if(paused||!fine.matches||e.pointerType==='touch'||scrollY>innerHeight)return;pointerTarget=e.clientX/innerWidth*2-1;request()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else position()});
document.fonts.ready.then(position);motion();root.classList.add('motion-ready');
