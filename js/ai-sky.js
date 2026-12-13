// The distant sky stays in screen space. The closer stars belong to each 3D scene.
(() => {
  const sky = document.createElement('canvas');
  sky.className = 'ai-sky'; sky.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;height:100lvh;pointer-events:none';
  sky.setAttribute('aria-hidden','true');
  document.body.append(sky);
  const ctx = sky.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const horizon = document.querySelector('.horizon');
  let seed = 721, timer, pending = false;
  const rand = () => (seed = (seed*16807)%2147483647) / 2147483647;
  const noise = Float32Array.from({length:65536},rand);
  const smooth = x => x*x*(3-2*x);
  const mix = (a,b,t) => a+(b-a)*t;
  function sample(x,y) {
    const i=Math.floor(x), j=Math.floor(y), u=smooth(x-i), v=smooth(y-j);
    const k=i+256*j;
    return mix(mix(noise[k&65535],noise[(k+1)&65535],u),
               mix(noise[(k+256)&65535],noise[(k+257)&65535],u),v);
  }
  function cloud(x,y) {
    let a=.54, n=0;
    for(let i=0;i<7;i++){
      n+=a*sample(x,y);
      const t=x;
      x=1.68*x+1.21*y+19; y=1.68*y-1.21*t+13;
      a*=.48;
    }
    return n;
  }
  // Render the dust once at a softer focus than the pinpoints.
  function paint() {
    seed=8927;
    const w=sky.clientWidth||innerWidth,h=sky.clientHeight||innerHeight;
    const mobile=w<720, ratio=Math.min(devicePixelRatio||1, mobile?2:3,4096/Math.max(w,h),
      Math.sqrt((mobile?1800000:3840*2160)/(w*h)));
    sky.width=Math.round(w*ratio); sky.height=Math.round(h*ratio);
    const layer=document.createElement('canvas'), size=Math.min(1,(mobile?520:1152)/Math.max(w,h));
    const W=layer.width=Math.ceil(w*size),H=layer.height=Math.ceil(h*size);
    const fog=layer.getContext('2d'), data=fog.createImageData(W,H);
    const axis=x=>.68-.60*x+.085*Math.sin(5*x);
    for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++){
      const x=i/W,y=j/H,u=5*x,v=5*y*h/w;
      const warp=sample(u+3,v+5)-.5;
      const dust=cloud(u*2+warp,v*3+warp*2);
      const d=(y-axis(x)+warp*.15+(dust-.5)*.23);
      const lane=Math.exp(-d*d*39), core=Math.exp(-d*d*850);
      const gas=cloud(u+11+2*dust,v*2+2*warp);
      const light=Math.max(0,gas*1.8-.42)**2*(1-.84*core);
      const strength=lane*light*(mobile?.78:.61+1.12*x);
      const blue=sample(u+14,v+3), grain=rand()*1.6;
      data.data[k++]=8+4*y+strength*(50-24*blue)+grain;
      data.data[k++]=16+8*y+strength*(40+28*blue)+grain;
      data.data[k++]=35+11*y+strength*(82+33*blue)+grain+6*lane;
      data.data[k++]=255;
    }
    fog.putImageData(data,0,0);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.drawImage(layer,0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const count=Math.min(26000,Math.round(w*h/158));
    for(let i=0;i<count;i++){
      const x=rand(), cluster=i%2, y=cluster?axis(x)+(rand()+rand()+rand()-1.5)*.22:rand();
      if(y<0||y>1)continue;
      const quiet=(mobile?1:.40+.60*smooth(Math.min(1,x*2.7)))*(1-.83*smooth(Math.min(1,Math.max(0,(y-.44)*3)))*(mobile?1:1-smooth(Math.min(1,x*1.65))));
      const power=rand()**9, r=(.31+.95*power)*(cluster?.86:1);
      const tint=rand()<.13?'255,207,157':rand()<.6?'149,190,255':'219,232,255';
      ctx.globalAlpha=.70*(.22+power*.75)*quiet;
      ctx.fillStyle='rgb('+tint+')';
      const X=x*w,Y=y*h;
      ctx.beginPath();ctx.arc(X,Y,r,0,6.284);ctx.fill();
      if(power<.78||cluster)continue;
      const R=power>.97?18:6;
      const g=ctx.createRadialGradient(X,Y,0,X,Y,R);
      for(const [offset,alpha] of [[0,.7],[.14,.23],[.43,.05],[1,0]])
        g.addColorStop(offset,'rgba('+tint+','+alpha+')');
      ctx.fillStyle=g;ctx.fillRect(X-R,Y-R,R*2,R*2);
      if(power>.986){
        ctx.fillStyle='rgba('+tint+',.34)';
        ctx.fillRect(X-8,Y-.28,16,.56);ctx.fillRect(X-.28,Y-8,.56,16);
      }
    }
    ctx.globalAlpha=1;
    move();
  }
  function move(){
    pending=false;
    const t=still.matches||!horizon?0:smooth(Math.min(1,Math.max(0,1-horizon.getBoundingClientRect().top/innerHeight)));
    sky.style.transform='translateY('+(-3*t)+'%) scale('+(1+.065*t)+')';
  }
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(move)}},{passive:true});
  still.addEventListener('change',move);
  addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(paint,180)});
  paint();
})();
