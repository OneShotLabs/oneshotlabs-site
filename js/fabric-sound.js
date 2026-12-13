// Recorded Fabric theme. No decoding, AudioContext or playback before activation.
(()=>{
 const button=document.createElement('button');
 button.type='button';button.className='lumen-sound';button.setAttribute('aria-pressed','false');
 button.innerHTML='<i aria-hidden="true"><b></b><b></b><b></b></i><span>Sound off</span>';
 document.body.append(button);
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){button.hidden=true;return}
 let ctx,bus,filter,meter,noise,buffers,enabled=false,token=0,sources=[],raf,last=0,chapter=0;
 const label=(txt,on)=>{button.lastChild.textContent=txt;button.setAttribute('aria-pressed',String(on))};
 const isIntro=()=>document.documentElement.classList.contains('ai-intro');
 const curve=document.querySelector('#horizon'),room=document.querySelector('#the-lines');
 if(room&&window.IntersectionObserver){
   new IntersectionObserver(([entry])=>button.classList.toggle('in-room',entry.isIntersecting),
     {rootMargin:'0px 0px -100px 0px'}).observe(room);
 }
 const notes=new Uint8Array(128);
 function load(){
   ctx=new AC();bus=ctx.createGain();bus.gain.value=0;filter=ctx.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=7600;meter=ctx.createAnalyser();meter.fftSize=128;
   filter.connect(meter).connect(bus).connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 }
 function breath(pan,seconds,hz,volume){
   if(!enabled||document.hidden||!sources.length)return;
   const at=ctx.currentTime,n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),env=ctx.createGain();
   n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.setValueAtTime(hz,at);f.frequency.exponentialRampToValueAtTime(hz*.48,at+seconds);f.Q.value=.85;
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(volume,at+seconds*.32);env.gain.linearRampToValueAtTime(0,at+seconds);
   n.connect(f).connect(env);
   if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;env.connect(p).connect(bus)}else env.connect(bus);
   n.start();n.stop(at+seconds);
 }
 function frame(t){
   if(!enabled||document.hidden)return;
   if(t-last>65){
     last=t;meter.getByteTimeDomainData(notes);let power=0;
     for(const x of notes)power+=(x-128)**2;
     window.oslMusicLevel=Math.min(.45,Math.sqrt(power/128)/52);
     const next=room.getBoundingClientRect().top<innerHeight*.52?2:curve.getBoundingClientRect().top<innerHeight*.52?1:0;
     if(next!==chapter){
       chapter=next;filter.frequency.setTargetAtTime([7600,10000,5400][next],ctx.currentTime,1.4);
       breath(next===2?.23:-.2,3.2,next===2?310:670,.032);
     }
   }
   raf=requestAnimationFrame(frame);
 }
 function stop(){
   token++;enabled=false;cancelAnimationFrame(raf);window.oslMusicLevel=0;label('Sound off',false);
   const now=ctx.currentTime;bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(0,now,.045);
   for(const n of sources)n.stop(now+.3);sources=[];
 }
 button.onclick=async()=>{
   if(enabled){stop();return}
   const id=++token;
   enabled=true;label('Loading',true);
   try{
     if(!ctx)load();
     await ctx.resume();
     buffers??=Promise.all(['assets/audio/fabric-opening.mp3','assets/audio/fabric-theme.mp3'].map(async url=>{
       const res=await fetch(url);if(!res.ok)throw Error('score');return ctx.decodeAudioData(await res.arrayBuffer());
     }));
     const [opening,theme]=await buffers;
     if(id!==token)return;
     const start=ctx.currentTime+.04;
     function play(buf,when,loop,level,offset=0){
       const n=ctx.createBufferSource(),env=ctx.createGain();n.buffer=buf;n.loop=loop;
       env.gain.setValueAtTime(0,when);env.gain.linearRampToValueAtTime(level,when+(loop?2.4:.35));
       if(!loop){env.gain.setValueAtTime(level,when+buf.duration-2);env.gain.linearRampToValueAtTime(0,when+buf.duration)}
       n.connect(env).connect(filter);n.start(when,offset);sources.push(n);
     }
     const intro=isIntro()||scrollY<innerHeight*.45;
     if(intro)play(opening,start,false,.82);
     play(theme,start+(intro?opening.duration-1.6:0),true,.74);
     bus.gain.cancelScheduledValues(start);bus.gain.setTargetAtTime(.255,start,.33);
     label('Sound on',true);frame(performance.now());
   }catch{if(id===token){buffers=null;if(ctx)stop();enabled=false;label('Retry sound',false)}}
 };
 addEventListener('visibilitychange',()=>{
   if(!enabled||!ctx)return;
   cancelAnimationFrame(raf);
   if(document.hidden){ctx.suspend();window.oslMusicLevel=0}
   else ctx.resume().then(()=>{if(enabled&&sources.length)frame(performance.now())});
 });
 window.addEventListener('pagehide',()=>{if(enabled&&ctx)stop()});
 window.addEventListener('fabric:air',e=>breath(e.detail,.96,1850,.02));
 window.addEventListener('fabric:grade',()=>breath(.24,1.35,780,.017));
})();
