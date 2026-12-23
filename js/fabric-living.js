/* Living silk: a score with no recording. The cloth's own movement, the depth of
 * the lens and the visitor's touch play it. Nothing here repeats.
 */
export function createLiving(ctx,out,noise){
  const now=()=>ctx.currentTime,hz=m=>440*2**((m-69)/12),stop=[];
  const master=ctx.createGain();master.gain.value=0;master.gain.setTargetAtTime(1.5,now(),1.6);master.connect(out);
  // A long, dark room.
  const n=Math.floor(ctx.sampleRate*4.6),ir=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let low=0;for(let i=0;i<n;i++){const t=i/n;low+=(Math.random()*2-1-low)*(.55-.42*t);d[i]=low*Math.exp(-5.6*t)*Math.min(1,i/900);}}
  const room=ctx.createConvolver();room.buffer=ir;const wet=ctx.createGain();wet.gain.value=.9;room.connect(wet).connect(master);
  const tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=900;tone.Q.value=.3;tone.connect(master);tone.connect(room);
  const place=(node,x)=>{if(!ctx.createStereoPanner)return node;const p=ctx.createStereoPanner();p.pan.value=x;node.connect(p);return p;};
  // The drape: six held notes, each a pair that beats slowly against itself.
  const chords=[[38,45,50,54,61,64],[35,47,50,57,61,66],[43,50,55,59,66,69],[33,45,52,57,59,64]];let chord=0;
  const held=chords[0].map((m,i)=>{const g=ctx.createGain();g.gain.value=0;const pair=[-1,1].map(s=>{const o=ctx.createOscillator();o.type=i<2?'triangle':'sine';o.frequency.value=hz(m);o.detune.value=s*(2.2+i*.6);o.connect(g);o.start();stop.push(o);return o;});
    place(g,(i%2?1:-1)*i*.13).connect(tone);return {g,pair,level:[.085,.085,.09,.08,.062,.05][i],phase:Math.random()*6};});
  // Air moving over the cloth.
  const air=ctx.createBufferSource();air.buffer=noise;air.loop=true;const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=480;band.Q.value=1.3;const airGain=ctx.createGain();airGain.gain.value=0;air.connect(band).connect(airGain);airGain.connect(master);airGain.connect(room);air.start();stop.push(air);
  // Inside the weave: very high, very quiet, like light on glass.
  const high=[73,78,81,85,88].map((m,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz(m);g.gain.value=0;o.connect(g);place(g,(i-2)*.35).connect(room);o.start();stop.push(o);return {g,phase:i*1.7};});
  const scale=[62,64,66,69,71,74,76,78,81,83,86];
  function pluck(x,level=.10,lift=0){
    const m=scale[Math.max(0,Math.min(scale.length-1,Math.round((x+.8)/1.6*(scale.length-1))))]+lift,at=now(),end=place(ctx.createGain(),x*.7);
    [[1,1,2.6],[2,.32,1.5],[3.01,.12,.8],[5.03,.03,.35]].forEach(([k,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz(m)*k;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level*a,at+.012);g.gain.exponentialRampToValueAtTime(.00004,at+d);g.gain.linearRampToValueAtTime(0,at+d+.05);o.connect(g).connect(end);o.start(at);o.stop(at+d+.1);});
    end.connect(master);end.connect(room);setTimeout(()=>end.disconnect(),3200);
  }
  let depth=0,wanted=0,motion=.3,since=now(),chime=now()+6,closed=false;
  function tick(){
    if(closed)return;const t=now();depth+=(wanted-depth)*.12;motion+=(Math.min(1,window.oslSilkMotion||0)-motion)*.10;
    const surface=Math.max(0,1-depth*1.05),within=Math.max(0,Math.min(1,(depth-.35)/.55));
    held.forEach(({g,level,phase},i)=>g.gain.setTargetAtTime(level*(.55+.45*Math.sin(t*(.10+.027*i)+phase))*(i<2?.25+.75*surface:.45+.55*surface),t,.5));
    tone.frequency.setTargetAtTime(420+1500*motion+500*within,t,.35);
    band.frequency.setTargetAtTime((330+720*motion)*(1+within*1.4),t,.4);airGain.gain.setTargetAtTime((.005+.036*motion*motion)*(.35+.65*surface),t,.4);
    high.forEach(({g,phase},i)=>g.gain.setTargetAtTime(within*.0085*Math.max(0,Math.sin(t*(.17+i*.031)+phase)),t,.6));
    if(t-since>15){since=t;chord=(chord+1)%chords.length;held.forEach(({pair},i)=>pair.forEach(o=>o.frequency.setTargetAtTime(hz(chords[chord][i]),t,1.4)));}
    if(t>chime){chime=t+(within>.3?4.5:8)+Math.random()*5;pluck(Math.random()*1.4-.7,.034+.03*within,within>.3?12:0);}
  }
  const timer=setInterval(tick,110);
  return {depth(q){wanted=Math.min(1,q);},touch(x){pluck(x,.10);},gust(){motion=Math.max(motion,.8);pluck(-.5,.07);setTimeout(()=>closed||pluck(.05,.06),340);setTimeout(()=>closed||pluck(.55,.05),760);},
    stop(){closed=true;clearInterval(timer);master.gain.cancelScheduledValues(now());master.gain.setTargetAtTime(0,now(),.12);setTimeout(()=>{for(const s of stop)try{s.stop();}catch{}master.disconnect();},900);}};
}
