// Film the live Fabric as a seamless loop, so it can join the version dial.
//
//   1. Serve the site:  python3 -m http.server 4811
//   2. node scripts/film-fabric-version.mjs 10 http://127.0.0.1:4811/ai.html
//
// Writes assets/fabric-versions/10.mp4 and 10.jpg (1280 × 720, silent, about 8 s).
// Needs Google Chrome and ffmpeg. Set CHROME to use another Chrome.
// A virtual clock steps the page 1/60 s at a time, so the loop is smooth on any machine.
import {spawn,spawnSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const [id,url]=process.argv.slice(2),still=process.argv.includes('--still');
if(!/^\d{2,3}$/.test(id||'')||!url){console.error('Usage: node scripts/film-fabric-version.mjs <two-digit id> <page url> [--still]');process.exit(2);}
const out=path.join(path.dirname(fileURLToPath(import.meta.url)),'../assets/fabric-versions'),work=mkdtempSync(path.join(tmpdir(),'fabric-film-'));mkdirSync(out,{recursive:true});
const CLOCK=`// Deterministic page clock for frame-exact capture: performance.now, Date.now,
// timers, requestAnimationFrame and CSS/WAAPI animations all follow __advance().
(()=>{let now=0,tid=0,timers=[],raf=[],base=Date.now();
const RealDate=Date;performance.now=()=>now;Date.now=()=>base+now;
window.requestAnimationFrame=cb=>{raf.push(cb);return ++tid;};window.cancelAnimationFrame=id=>{};
window.setTimeout=(fn,ms=0,...a)=>{const id=++tid;timers.push({id,at:now+Math.max(0,+ms||0),fn,a});return id;};
window.setInterval=(fn,ms=0,...a)=>{const id=++tid;timers.push({id,at:now+Math.max(1,+ms||1),fn,a,every:Math.max(1,+ms||1)});return id;};
window.clearTimeout=window.clearInterval=id=>{timers=timers.filter(t=>t.id!==id);};
window.__clock=()=>now;
window.__advance=ms=>{const target=now+ms;
 for(;;){timers.sort((x,y)=>x.at-y.at);const t=timers[0];if(!t||t.at>target)break;now=t.at;
  if(t.every)t.at+=t.every;else timers.shift();try{typeof t.fn==='function'?t.fn(...t.a):0;}catch(e){console.error(e);}}
 now=target;const q=raf;raf=[];for(const cb of q){try{cb(now);}catch(e){console.error(e);}}
 for(const a of document.getAnimations()){if(a.__t0===undefined){a.__t0=now-(a.__created?0:0);a.pause();}a.currentTime=Math.max(0,now-a.__t0);}
 return now;};
})();`;
// Everything except the fabric and its sky is hidden while filming.
const CLEAN='.site-header,.fabric .copy,.motion-toggle,.lumen-invite,.ai-rail,.ai-next,.lumen-curve-link,.fabric-lens,.fabric-dial,.silk-bar,.lumen-controls,[class*=sound]{visibility:hidden!important;opacity:0!important}.fabric #fabric-breath{-webkit-mask-image:none!important;mask-image:none!important}';
const port=9300+Math.floor(Math.random()*500),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${work}/chrome`,'--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio','--window-size=1600,900','about:blank'],{stdio:'ignore'});
const finish=code=>{chrome.kill();setTimeout(()=>{rmSync(work,{recursive:true,force:true,maxRetries:5});process.exit(code);},600);};
setTimeout(()=>{console.error('Timed out');finish(1);},180000).unref();
let page;for(let i=0;i<80&&!page;i++){try{page=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');}catch{}if(!page)await sleep(150);}
const socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);
let count=0;const waiting=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){waiting.get(m.id)?.(m);waiting.delete(m.id);}};
const send=(method,params={})=>new Promise(r=>{const n=++count;waiting.set(n,r);socket.send(JSON.stringify({id:n,method,params}));});
const run=expression=>send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
await send('Page.addScriptToEvaluateOnNewDocument',{source:CLOCK});await send('Page.navigate',{url});await sleep(4500);
for(let t=0;t<12000;t+=33)await run('__advance(16.5);__advance(16.5)');
await run(`document.head.append(Object.assign(document.createElement('style'),{textContent:${JSON.stringify(CLEAN)}}))`);
await sleep(1200);
const frames=still?2:270;
for(let i=0;i<frames;i++){await run('__advance(16.6667);__advance(16.6667)');const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:94});writeFileSync(`${work}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(shot.result.data,'base64'));}
const ffmpeg=(...args)=>{const r=spawnSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'});if(r.status!==0){finish(1);throw new Error('ffmpeg failed');}};
if(!still)ffmpeg('-framerate','30','-i',`${work}/f%04d.jpg`,'-filter_complex','[0]scale=1280:720:flags=lanczos,fps=30,format=yuv420p,split[a][b];[a]trim=1:9,setpts=PTS-STARTPTS[m];[b]trim=0:1,setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=1:offset=7,format=yuv420p','-c:v','libx264','-preset','slow','-crf','27','-movflags','+faststart','-an',`${out}/${id}.mp4`);
ffmpeg('-i',`${work}/f${still?'0001':'0030'}.jpg`,'-vf','scale=1280:720:flags=lanczos','-q:v','4',`${out}/${id}.jpg`);
console.log(`Saved ${id}${still?'.jpg':'.mp4 and '+id+'.jpg'}`);finish(0);
