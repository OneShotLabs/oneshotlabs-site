/* LUMEN (next) — a suspended textile. The camera orbits; the structural anchors never move.
 * The published rebuild (default since the 2026-11 release). Same idea and components as
 * fabric-cloth-3d.js; the execution is rebuilt: a procedural silk material,
 * scene-linear HDR with one AgX pass, bloom on true highlights, stars that
 * become threads, layered wind, a deeper sky and device quality tiers.
 * No photographic silhouette, screen-space particles, or draggable cloth pins.
 */
(()=>{'use strict';
const section=document.querySelector('.fabric'),canvas=document.querySelector('#fabric-breath');
if(!section||!canvas)return;
Promise.all([import('three'),import('three/addons/controls/OrbitControls.js')])
  .then(([THREE,{OrbitControls}])=>mount(THREE,OrbitControls)).catch(fallback);
function fallback(error){document.documentElement.classList.remove('ai-intro');section.dataset.clothReady='false';section.dataset.lumen='fallback';console.warn('LUMEN: still image fallback',error);}

function mount(T,OrbitControls){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'});
  const clearColor=new T.Color('#1d2f4e');
  // ── Quality tiers ─────────────────────────────────────────────────────
  // Full: capable desktops. Light: phones and coarse pointers. Each tier has
  // a pixel budget, so a large or dense display never renders more than the
  // scene needs; a governor lowers resolution further if frames run long.
  const lightTier=matchMedia('(max-width:700px),(pointer:coarse)').matches;
  const ultra=!lightTier && renderer.capabilities.maxTextureSize>=4096 && innerWidth*innerHeight*(devicePixelRatio||1)**2>3.2e6;
  const tier={light:lightTier,mesh:lightTier?1:1.5,budget:lightTier?1.7e6:ultra?3840*2160:3.2e6,maxRatio:lightTier?1.5:2,samples:lightTier?2:ultra?0:4,stars:lightTier?620:1500,cube:lightTier?160:512};
  let resolutionScale=1,governorWindows=0,slow=0,fast=0,cooldown=0;
  // A still view is drawn at the screen's own sharpness: nothing is moving, so time is free.
  let fine=false;
  function pixelRatio(w,h){if(fine)return Math.max(.25,Math.min(devicePixelRatio||1,3,Math.sqrt((tier.light?2.4e6:3840*2160)/Math.max(1,w*h))));return Math.max(.25,Math.min(devicePixelRatio||1,tier.maxRatio,Math.sqrt(tier.budget/Math.max(1,w*h)))*resolutionScale);}
  renderer.setClearColor(clearColor);renderer.setPixelRatio(1);
  // The installation renders scene-linear into a half-float target; AgX is
  // applied once, in the final composite. The sky is display-referred navy
  // and never passes through the tone curve, so the page seam stays #1d2f4e.
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.18;
  section.dataset.lumenTier=lightTier?'light':'full';
  const scene=new T.Scene(),skyScene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.025,90),rig=new T.Group();scene.add(rig);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.032;controls.rotateSpeed=.384;
  // Keep the page's vertical wheel/touch gestures native so visitors can
  // continue from the expanded system to the AI Curve. Keyboard zoom remains
  // available without trapping the primary scrolling gesture on the canvas.
  controls.enablePan=false;controls.enableZoom=false;
  controls.zoomSpeed=.35;controls.minDistance=.55;
  controls.minPolarAngle=.22;controls.maxPolarAngle=Math.PI-.22;
  controls.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.ROTATE,RIGHT:T.MOUSE.ROTATE};
  controls.touches={ONE:T.TOUCH.ROTATE,TWO:T.TOUCH.DOLLY_ROTATE};
  // Normal mobile browsing stays scrollable until Explore is explicitly open.
  // On phones the system panel is not offered, so the hero itself keeps the
  // gestures: a sideways swipe turns the silk (vertical swipes still scroll,
  // via touch-action:pan-y) and two fingers pinch to zoom.
  const phoneGestures=matchMedia('(max-width:700px), (max-height:500px) and (pointer:coarse)');
  const clothTouches=new Set();
  canvas.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch')return;
    clothTouches.add(event.pointerId);
    // Two fingers zoom the textile while one finger remains native page scroll.
    controls.enableZoom=clothTouches.size>=2;
    if(!document.body.classList.contains('exploring-system')&&!phoneGestures.matches)event.stopImmediatePropagation();
  },{capture:true});
  const releaseClothTouch=event=>{
    if(event.pointerType!=='touch')return;
    clothTouches.delete(event.pointerId);
    if(clothTouches.size<2)controls.enableZoom=false;
  };
  canvas.addEventListener('pointerup',releaseClothTouch,{capture:true});
  canvas.addEventListener('pointercancel',releaseClothTouch,{capture:true});
  // A denser presentation mesh resolves gathered creases without faceted rims.
  // Bounded, coherent displacement preserves this authored drape while the
  // free fabric breathes. Touch pressure is integrated separately from the rest shape.
  const NX=128*tier.mesh,NY=80*tier.mesh,N=(NX+1)*(NY+1),positions=new Float32Array(N*3),rest=new Float32Array(N*3),uv=new Float32Array(N*2),freedom=new Float32Array(N);
  const pins=new Set([54*tier.mesh*(NX+1)+64*tier.mesh,12*tier.mesh*(NX+1)+98*tier.mesh]),thickness=new Float32Array(N);
  const index=(x,y)=>y*(NX+1)+x;
  for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){
    const n=index(x,y),u=x/NX,v=y/NY;
    // Two gathered interior points, not a four-corner hammock. Radial folds
    // widen away from each gather and become broad, unrestrained hems.
    const px=(u-.5)*7.2,pz=(v-.5)*3.3;
    const dx=px,dz=pz-(.675-.5)*3.3;
    const bx=px-(.765625-.5)*7.2,bz=pz-(.15-.5)*3.3;
    const r=Math.hypot(dx*.78,dz),rearR=Math.hypot(bx*.85,bz);
    const front=2.12-1.65*Math.pow(r,.72),back=1.45-1.60*Math.pow(rearR,.72);
    const blend=1/(1+Math.exp((back-front)*5));
    const theta=Math.atan2(dz,dx),rearTheta=Math.atan2(bz,bx);
    const gather=1-Math.exp(-Math.min(r,rearR)*1.7);
    const folds=gather*(blend*(.18*Math.sin(theta*9+r*1.8)+.045*Math.sin(theta*17-r))+(1-blend)*.13*Math.sin(rearTheta*9+rearR*2));
    const fineFold=gather*(blend*.026*Math.sin(theta*27+r*4)+(1-blend)*.025*Math.sin(rearTheta*23+rearR*3));
    const hem=Math.max(0,(v-.675)/(1-.675)),hang=hem*hem*(3-2*hem);
    const suspended=Math.log(Math.exp(front*5)+Math.exp(back*5))/5;
    // An asymmetric rolled fold crosses the lower span. Its turned-over lip
    // creates genuine overlapping geometry, not a painted highlight.
    const sweep=.79+.065*Math.sin(u*5.5+.4),width=.075;
    const roll=Math.exp(-Math.pow((v-sweep)/width,2))*Math.pow(Math.sin(Math.PI*u),2)*gather;
    const pocket=Math.exp(-Math.pow((v-sweep+.075)/.11,2))*Math.sin(Math.PI*u)*gather;
    positions[n*3]=px;
    positions[n*3+1]=suspended*(1-hang)+(-1.45+.23*Math.sin(u*7+.3))*hang+folds+fineFold*.4+.27*roll-.12*pocket;
    positions[n*3+2]=pz+folds*.85+fineFold+.43*roll;
    thickness[n]=.43+.18*roll+.14*Math.exp(-Math.min(r,rearR)*3);
    uv[n*2]=u;uv[n*2+1]=v;
    const distance=Math.min(r,rearR),weight=Math.min(1,distance/.9);
    freedom[n]=pins.has(n)?0:weight*weight*(3-2*weight);
  }
  // Ease the hardest authored creases. At a distance the drape is unchanged; up
  // close, folds turn over softly instead of showing the triangles beneath them.
  for(let pass=0,b=new Float32Array(N*3);pass<Math.round(3*tier.mesh*tier.mesh/2.25);pass++){b.set(positions);
    for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){const n=index(x,y),w=.7*freedom[n];if(!w)continue;
      const l=x&&x<NX?[n-1,n+1]:[],q=y&&y<NY?[n-NX-1,n+NX+1]:[],near=[...(y===0||y===NY||x&&x<NX?l:[]),...(x===0||x===NX||y&&y<NY?q:[])];if(!near.length)continue;
      for(let c=0;c<3;c++){let m=0;for(const k of near)m+=b[k*3+c];positions[n*3+c]+=w*(m/near.length-b[n*3+c]);}}}
  rest.set(positions);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  geometry.setAttribute('thickness',new T.BufferAttribute(thickness,1));
  // Rest coordinates give the visitor's light a material-space metric, so it
  // travels along the silk and folds with it rather than across the screen.
  geometry.setAttribute('restPosition',new T.BufferAttribute(rest,3));
  const indices=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=index(x,y),b=a+1,c=a+NX+1,d=c+1;indices.push(a,c,b,b,c,d);}geometry.setIndex(indices);geometry.computeVertexNormals();
  // Painter's order. Where one layer of silk hangs behind another, the far
  // layer must be drawn first or it is lost behind the near one and the
  // night shows through as a dark slit. Triangles are bucket-sorted far to
  // near from the camera (linear time), a few times a second.
  const triangleCount=indices.length/3,baseIndex=Uint32Array.from(indices),drawIndex=geometry.index.array,triangleKey=new Uint16Array(triangleCount),bucketStart=new Uint32Array(1025),eye=new T.Vector3(),eyeMatrix=new T.Matrix4();
  let sortFrame=0;
  function sortCloth(){
    if(sortFrame++%4)return;
    rig.updateWorldMatrix(true,false);eye.copy(camera.position).applyMatrix4(eyeMatrix.copy(rig.matrixWorld).invert());
    let nearest=Infinity,farthest=0;const depth=sortCloth.depth||(sortCloth.depth=new Float32Array(triangleCount));
    for(let t=0;t<triangleCount;t++){
      const a=baseIndex[t*3]*3,b=baseIndex[t*3+1]*3,c=baseIndex[t*3+2]*3;
      const x=(positions[a]+positions[b]+positions[c])/3-eye.x,y=(positions[a+1]+positions[b+1]+positions[c+1])/3-eye.y,z=(positions[a+2]+positions[b+2]+positions[c+2])/3-eye.z,d=x*x+y*y+z*z;
      depth[t]=d;if(d<nearest)nearest=d;if(d>farthest)farthest=d;
    }
    const scale=1023/Math.max(1e-6,farthest-nearest);bucketStart.fill(0);
    // Bucket 0 is the farthest triangle.
    for(let t=0;t<triangleCount;t++){const key=1023-((depth[t]-nearest)*scale|0);triangleKey[t]=key;bucketStart[key+1]++;}
    for(let k=0;k<1024;k++)bucketStart[k+1]+=bucketStart[k];
    for(let t=0;t<triangleCount;t++){const slot=bucketStart[triangleKey[t]]++*3;drawIndex[slot]=baseIndex[t*3];drawIndex[slot+1]=baseIndex[t*3+1];drawIndex[slot+2]=baseIndex[t*3+2];}
    geometry.index.needsUpdate=true;
  }
  const nodeUniforms=Array.from({length:20},()=>new T.Vector4(.5,.5,0,0));
  // The weave is fully procedural: no photograph is sampled, so there is no
  // texture blur at close range and no baked lighting in the yarn.
  section.dataset.lumenMaterial='procedural-silk';
  // Fold cavities, measured once on the rest surface. The breeze moves the
  // cloth by centimetres; the creases stay where they were authored. Each
  // vertex stores how enclosed it is on either face of the sheet.
  const cavity=new Float32Array(N*2),restNormal=geometry.attributes.normal.array;
  {
    const rings=[2*tier.mesh,5*tier.mesh,9*tier.mesh],dirs=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]];
    for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){
      const n=index(x,y);let up=0,down=0,count=0;
      for(const ring of rings)for(const [dx,dy] of dirs){
        const sx=Math.round(x+dx*ring),sy=Math.round(y+dy*ring);if(sx<0||sy<0||sx>NX||sy>NY)continue;
        const m=index(sx,sy),ex=rest[m*3]-rest[n*3],ey=rest[m*3+1]-rest[n*3+1],ez=rest[m*3+2]-rest[n*3+2],len=Math.hypot(ex,ey,ez)||1;
        const d=(ex*restNormal[n*3]+ey*restNormal[n*3+1]+ez*restNormal[n*3+2])/len;up+=Math.max(0,d);down+=Math.max(0,-d);count++;
      }
      cavity[n*2]=up/Math.max(1,count);cavity[n*2+1]=down/Math.max(1,count);
    }
  }
  geometry.setAttribute('aCavity',new T.BufferAttribute(cavity,2));
  // The opening's gold strand: one line across the silk, up over the far peak,
  // through the valley and over the main peak. Every other thread arrives in
  // order of its distance from this one.
  const leadPath=(()=>{
    const curve=new T.CatmullRomCurve3([[1,.34],[.90,.22],[.765625,.15],[.655,.37],[.5,.675],[.32,.655],[.14,.62],[0,.60]].map(([u,v])=>new T.Vector3(u,v,0)),false,'centripetal');
    return Array.from({length:241},(_,i)=>curve.getPoint(i/240));
  })();
  // Where the line meets each gold fitting (0–1 along it). Light starts there.
  const sources=[[.765625,.15],[.5,.675]].map(([u,v])=>{let best=0,near=9;leadPath.forEach((q,i)=>{const d=Math.hypot(q.x-u,q.y-v);if(d<near){near=d;best=i;}});return best/240;});
  const landing=new Float32Array(N);
  for(let n=0;n<N;n++){
    let best=Infinity,at=0;
    for(let i=0;i<=240;i+=6){const q=leadPath[i],d=Math.hypot((uv[n*2]-q.x)*7.2,(uv[n*2+1]-q.y)*3.3);if(d<best){best=d;at=i/240;}}
    landing[n]=.34*Math.min(1,Math.min(...sources.map(q=>Math.abs(at-q)))/.36)+.66*Math.min(1,best/2.3);
  }
  geometry.setAttribute('aLanding',new T.BufferAttribute(landing,1));
  // A distance cubemap measures which folds obstruct the INTERNAL light.
  // It is refreshed at 12.5 Hz; the slow fabric needs no six-pass render on
  // every display frame. Half float avoids quantized shadow bands.
  const lightOrigin=new T.Vector3(-.5,.8,.2);
  const floatLight=renderer.extensions.has('EXT_color_buffer_float');
  const lightTarget=new T.WebGLCubeRenderTarget(tier.cube,{type:floatLight?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  const lightCamera=new T.CubeCamera(.025,20,lightTarget);lightCamera.position.copy(lightOrigin);
  const distanceMaterial=new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,uniforms:{uOrigin:{value:lightOrigin}},
    vertexShader:`varying vec3 world;void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform vec3 uOrigin;varying vec3 world;void main(){gl_FragColor=vec4(vec3(length(world-uOrigin)/20.),1.);}`});
  const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:true,uniforms:{uTime:{value:0},uNodes:{value:nodeUniforms},uLightDepth:{value:lightTarget.texture},uLightOrigin:{value:lightOrigin},uDepthBias:{value:floatLight?.04:.12}},
    vertexShader:`attribute float thickness;attribute vec3 restPosition;attribute vec2 aCavity;attribute float aLanding;varying float vThickness;varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vRest;varying vec2 vCavity;varying float vLanding;
      void main(){vThickness=thickness;vCavity=aCavity;vLanding=aLanding;vUv=uv;vRest=restPosition;vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vNormal=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;
      uniform float uTime;uniform float uNodeStyle;uniform float uNodeMaxPx;uniform float uViewportHeight;uniform float uProjectionY;uniform vec4 uNodes[20];
      uniform samplerCube uLightDepth;uniform vec3 uLightOrigin;uniform float uDepthBias;
      uniform vec4 uNodeClip[20];uniform mat4 uViewProjection;uniform vec2 uViewportSize;
      varying float vThickness;varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vRest;varying vec2 vCavity;varying float vLanding;
      float foldBias=.04;
      uniform vec4 uHover;uniform vec4 uRipples[4];uniform float uRippleSpeed;uniform float uTouch;uniform float uReveal;uniform float uArrive;
      uniform vec3 uBeamPos;uniform vec3 uBeamDir;uniform vec3 uBeamColor;uniform float uBeamStrength;uniform vec3 uLightTint;uniform vec3 uBehind;uniform float uClose;
      float caustic(vec2 p,float t){
        // Light through moving water: a few folded sine fields sharpen into bright filaments.
        vec2 i=p;float c=0.;
        for(int n=0;n<4;n++){float tt=t*(1.-3.5/float(n+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
          c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}
        c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);
      }
      float transmitted(vec3 direction,float distance){
        float depth=textureCube(uLightDepth,direction).r*20.;
        float separation=max(0.,distance-depth-foldBias);
        // Close overlapping folds retain contact depth; separated layers
        // admit more scattered fill rather than producing hard black bands.
        float scatteredFill=mix(.135,.365,smoothstep(0.,.65,separation));
        return mix(scatteredFill,1.,1.-smoothstep(foldBias,foldBias+.12,distance-depth));
      }
      float lightThroughFolds(){
        vec3 ray=vWorld-uLightOrigin;float distance=max(length(ray),.0001);vec3 direction=ray/distance;
        vec3 axis=abs(direction.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.);
        // A fold close to its blocker casts a tighter shadow; separated
        // layers receive a broader penumbra from the internal area light.
        // This is a bounded soft-shadow approximation, not volume scattering.
        float blocker=textureCube(uLightDepth,direction).r*20.;
        float separation=max(0.,distance-blocker-foldBias);
        float radius=mix(.014,.056,smoothstep(0.,1.2,separation));
        vec3 tangent=normalize(cross(direction,axis))*radius,bitangent=normalize(cross(direction,tangent))*radius;
        return (transmitted(direction,distance)*4.+transmitted(direction+tangent,distance)+transmitted(direction-tangent,distance)+transmitted(direction+bitangent,distance)+transmitted(direction-bitangent,distance)+
          .5*(transmitted(direction+(tangent+bitangent)*.7071,distance)+transmitted(direction+(tangent-bitangent)*.7071,distance)+transmitted(direction+(-tangent+bitangent)*.7071,distance)+transmitted(direction-(tangent+bitangent)*.7071,distance)))/10.;
      }
      float fibreLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      // Two verified workflow links: ChatGPT → Claude and Human Judgment.
      // Evaluate on textile fragments so entire paths deform and occlude
      // with the actual cloth, without free-floating world-space chords.
      uniform float uSignalTime;uniform float uAmbientTime;uniform float uManualSignal;uniform float uBeamBrightness;uniform float uNodeArrival[20];
      uniform vec4 uJourney[8];uniform float uJourneyCount;
      uniform float uElectricSegment;
      float branchDistance(vec2 p,vec2 a,vec2 m,vec2 b){
        float nearest=10.;vec2 previous=a;
        for(int k=1;k<=8;k++){
          float t=float(k)/8.;vec2 next=mix(mix(a,m,t),mix(m,b,t),t);
          vec2 line=next-previous;
          float along=clamp(dot(p-previous,line)/max(dot(line,line),.000001),0.,1.);
          nearest=min(nearest,length(p-previous-line*along));previous=next;
        }
        return nearest;
      }
      vec3 connection(vec2 p,vec2 a,vec2 b,float bend,float delay,float textileResponse){
        float electric=uManualSignal>=0.&&uElectricSegment>=0.&&abs(delay-uElectricSegment*1.65)<.01?1.:0.;
        vec2 direction=b-a;vec2 across=vec2(-direction.y,direction.x)/max(length(direction),.0001);
        vec2 mid=(a+b)*.5+vec2(bend,0.);vec2 previous=a;float closest=10.,pathT=0.;
        for(int k=1;k<=12;k++){
          float t=float(k)/12.;vec2 next=mix(mix(a,mid,t),mix(mid,b,t),t);
          next+=across*sin(t*3.14159265)*sin(t*14.-uManualSignal*1.4)*.003*electric;
          vec2 segment=next-previous,delta=p-previous;
          float along=clamp(dot(delta,segment)/max(dot(segment,segment),.000001),0.,1.);
          float distanceToSegment=length(delta-segment*along);
          if(distanceToSegment<closest){closest=distanceToSegment;pathT=(float(k)-1.+along)/12.;}
          previous=next;
        }
        // Screen-footprint floor keeps the main trace legible when the
        // textile is foreshortened. Material coordinates still bind it to
        // the folds; hidden sections remain correctly occluded.
        float aa=clamp(length(vec2(dFdx(closest),dFdy(closest))),.00015,.0032);
        float threadWidth=max(.00090,aa*1.35);
        float filament=1.-smoothstep(threadWidth,threadWidth+aa,closest);
        // The crest travels along the curve, leaving a fading gold filament.
        float phase=(uManualSignal>=0.?uManualSignal:mod(uSignalTime,max(9.,(uJourneyCount-1.)*1.65+2.4)))-delay;
        float passage=smoothstep(0.,.20,phase)*(1.-smoothstep(.65,1.85,phase));
        float glowWidth=max(.0036,aa*3.0);
        float closeGlow=exp(-closest*closest/(glowWidth*glowWidth));
        // Gold shoulder separates the luminous core from pale silk without
        // a dark outline, enlarged nodes, or a persistent inscribed path.
        vec3 streak=vec3(1.,.76,.28)*filament*1.25
          +vec3(1.,.54,.065)*closeGlow*.24;
        vec3 silkRadiance=vec3(0.);
        if(electric>.5){
          streak=mix(streak,vec3(1.,.84,.46)*filament*1.25+vec3(1.,.60,.12)*closeGlow*.24,.45);
          // A broad wash of transmitted light, not a traveling bright head.
          // Only the chosen connection receives this local material response.
          // The slowly shifting width lets folds breathe without strobing.
          float swell=.5+.5*sin(pathT*5.4-phase*.85);
          float washWidth=mix(.023,.043,swell);
          float innerWash=exp(-pow(closest/washWidth,2.));
          float outerWash=exp(-pow(closest/(washWidth*2.4),2.));
          float endFeather=.35+.65*sin(clamp(pathT,0.,1.)*3.14159265);
          float washEnvelope=smoothstep(0.,.32,phase)*(1.-smoothstep(.65,1.85,phase));
          vec3 champagne=mix(vec3(1.,.77,.40),vec3(1.,.94,.79),innerWash);
          silkRadiance=champagne*(innerWash*.68+outerWash*.16)*endFeather
            *washEnvelope*textileResponse*min(uBeamBrightness,3.);
          // Two quiet offshoots, confined to textile fragments. They end
          // softly rather than flickering or forming an expanding ring.
          for(int k=0;k<2;k++){
            float t=.42+float(k)*.27,side=k==0?1.:-1.;
            vec2 root=mix(mix(a,mid,t),mix(mid,b,t),t);
            vec2 tip=root+direction*.10+across*side*.022;
            vec2 control=mix(root,tip,.5)+across*side*.008;
            float dist=branchDistance(p,root,control,tip);
            float softness=max(fwidth(dist),.0002);
            float thread=1.-smoothstep(.00022,.00022+softness,dist);
            float taper=1.-smoothstep(.25,1.,clamp(dot(p-root,tip-root)/max(dot(tip-root,tip-root),.000001),0.,1.));
            float envelope=smoothstep(.12,.35,phase)*(1.-smoothstep(.50,1.10,phase));
            streak+=vec3(1.,.81,.43)*thread*taper*envelope*.19;
          }
        }
        float age=phase-pathT*1.48;
        float trail=smoothstep(-.16,.06,age)*(1.-smoothstep(.25,2.2,age));
        float tip=exp(-age*age*42.);
        float fine=exp(-closest*closest/max(.000001,aa*aa*.75));
        vec3 threadLight=vec3(1.,.48,.095)*(fine*(trail*.68+tip*1.2)+closeGlow*tip*.32);
        return ((streak*(.09*passage+.16*trail)+threadLight)*uBeamBrightness)*(1.+textileResponse)+silkRadiance;
      }
      float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
      // Yarn irregularity. Slubs run along each thread, and a faint cloud
      // keeps the density from reading as a perfect grid. Every band is
      // filtered by its own pixel footprint, so nothing shimmers at distance.
      float fibres(vec2 p){
        vec2 a=p*vec2(620.,9.),b=p*vec2(11.,430.);
        float fa=exp(-.5*pow(fwidth(a.x),2.)),fb=exp(-.5*pow(fwidth(b.y),2.));
        return (vnoise(a)-.5)*.060*fa+(vnoise(b)-.5)*.042*fb+(vnoise(p*vec2(7.,4.5))-.5)*.05+(vnoise(p*vec2(23.,15.)+7.)-.5)*.03;
      }
      // Sheen: the soft, wide lobe of a fibrous surface (Charlie distribution).
      float silkSheen(float nh,float nl,float nv){
        float d=4.22*pow(max(1.-nh*nh,.0001),1.11)*.159155;
        return d/(4.*(nl+nv-nl*nv)+.1)*nl;
      }
      // One thread family reflects in a band across its own direction (Kajiya–Kay).
      float threadLobe(vec3 thread,vec3 h,float sharpness){float c=dot(thread,h);return pow(max(1.-c*c,0.),sharpness*.5);}
      vec3 bump(vec3 N,float height){
        vec3 px=dFdx(vWorld),py=dFdy(vWorld),rx=cross(py,N),ry=cross(N,px);
        float det=dot(px,rx);vec3 gradient=sign(det)*(dFdx(height)*rx+dFdy(height)*ry);
        vec3 perturbed=abs(det)*N-gradient;
        return dot(perturbed,perturbed)>1e-18?normalize(perturbed):N;
      }
      void main(){
        vec3 N=normalize(vNormal);vec3 V=normalize(cameraPosition-vWorld);float side=dot(N,V)<0.?-1.:1.;N*=side;
        // Grazing folds near the internal light need more shadow bias, or the depth map prints its own texels as a crease.
        foldBias=uDepthBias*(1.+3.*(1.-abs(dot(N,normalize(uLightOrigin-vWorld)))));
        float ao=1.-clamp((side>0.?vCavity.x:vCavity.y)*1.5,0.,.62);
        // Two differently scaled textile samples soften the mirrored repeat.
        // Low-frequency yarn variation becomes legible only at close range.
        float fibre=fibres(vUv);
        // Footprint-based detail: threads resolve on approach and disappear
        // smoothly before becoming subpixel noise, including grazing views.
        vec2 warp=vUv*vec2(21100.,9650.)+vec2(sin(vUv.y*87.)*.45,sin(vUv.x*110.)*.3);
        vec2 footprint=fwidth(warp);
        vec2 resolved=exp(-.67*footprint*footprint);
        float yarn=.85+.15*sin(vUv.y*193.+sin(vUv.x*37.));
        float warpThread=sin(warp.x)*resolved.x;
        float weftThread=sin(warp.y)*resolved.y;
        // Plain weave: warp and weft, and the over-under where they cross.
        float thread=(warpThread*.50+weftThread*.34+sin(warp.x*.5)*sin(warp.y*.5)*resolved.x*resolved.y*.30)*yarn;
        float detail=max(resolved.x,resolved.y);
        // Four-over-one satin. Integrate the narrow specular lobes over a pixel
        // before perturbing the normal to avoid crawling moire during the pullback.
        vec2 yarnPhase=warp+vec2(.36*weftThread,.26*warpThread);
        float weaveMask=.5+.5*cos(.2*(warp.x-2.*warp.y));
        float micro=sin(yarnPhase.x*3.)*exp(-5.*footprint.x*footprint.x)*weaveMask
                   +sin(yarnPhase.y*3.)*exp(-5.*footprint.y*footprint.y)*(1.-weaveMask);
        float crossover=resolved.x*resolved.y*(weaveMask-.5);
        N=bump(N,fibre*.0045+thread*.00052+micro*.000085+crossover*.00035);
        float facing=clamp(abs(dot(N,V)),.02,1.),rim=pow(1.-facing,3.);
        // Broad internal lanterns soften through the silk. Cool transmission
        // in the thin fields preserves the navy/ivory palette of the site.
        vec3 L=normalize(uLightOrigin-vWorld),L2=normalize(vec3(1.8,.25,-.65)-vWorld);
        float illumination=lightThroughFolds();
        // Right beside the internal light the depth map cannot resolve the gather; ease its shadows out there.
        illumination=mix(1.,illumination,smoothstep(.45,1.7,length(vWorld-uLightOrigin)));
        float wrap=pow(abs(dot(N,L)),1.3);
        float back=pow(max(0.,dot(V,-L)),2.)*.65+pow(max(0.,dot(V,-L2)),2.)*.35;
        // Follow the actual deformed UV warp rather than a fixed world axis.
        // A broad anisotropic lobe reads as silk, not a plastic point highlight.
        vec3 px=dFdx(vWorld),py=dFdy(vWorld);vec2 tx=dFdx(vUv),ty=dFdy(vUv);
        vec3 tangent=px*ty.y-py*tx.y;tangent-=N*dot(N,tangent);
        tangent/=max(length(tangent),.00001);
        vec3 bitangent=cross(N,tangent),halfVector=L+V;
        vec3 H=halfVector/max(length(halfVector),.00001);
        float nh=max(.08,dot(N,H));
        // Silk: a soft sheen under two thread highlights. Warp and weft each
        // reflect across their own direction, shifted slightly by the yarn's
        // irregularity, so folds carry crossed highlights that travel as the
        // cloth and the camera move. No animated sparkle.
        vec3 warpDir=normalize(tangent+N*(fibre*1.6+.05)),weftDir=normalize(bitangent+N*(fibre*1.2-.08));
        vec3 Lk=normalize(vec3(.35,.72,-.60)),Hk=normalize(Lk+V);
        float nlk=abs(dot(N,Lk));
        float sheenK=silkSheen(abs(dot(N,Hk)),nlk,facing),sheenI=silkSheen(nh,abs(dot(N,L)),facing);
        float threadK=(threadLobe(warpDir,Hk,70.)*.62+threadLobe(weftDir,Hk,26.)*.38)*nlk;
        float threadI=(threadLobe(warpDir,H,70.)*.62+threadLobe(weftDir,H,26.)*.38)*abs(dot(N,L));
        float density=clamp(vThickness+fibre*.55+thread*.04+micro*.025+crossover*.04,.25,.85);
        // Near-white ivory textile: warmth belongs to the internal light,
        // not a yellow dye across the material, shadows, and edge highlights.
        float transmission=exp(-density*(1.15+.32/max(.32,facing)));
        vec3 color=mix(vec3(.061,.062,.064),vec3(.93,.90,.83),.12+wrap*.76*illumination*mix(1.,ao,.6));
        // Back-lighting through the thin weave, warm from the internal light.
        color+=vec3(1.,.88,.68)*back*.48*transmission*illumination;
        // Night fill from the sky: cool, strongest on upward faces, held back inside folds.
        color+=vec3(.052,.070,.112)*(.55+.45*N.y)*ao;
        // A cool key from upper left and the internal light, through the sheen and thread lobes.
        color+=vec3(.88,.91,1.)*(sheenK*1.1+threadK*.34)*ao;
        color+=vec3(1.,.93,.80)*(sheenI*.8+threadI*.28)*mix(.22,1.,illumination)*ao;
        // Long strip key reflected by two unequal yarn lobes.
        vec3 strip=normalize(vec3(-.86,.44,-.27));
        vec3 hs=normalize(strip+V);
        float along=dot(warpDir,hs),across=dot(weftDir,hs);
        float satin=exp(-along*along*90.-across*across*5.);
        float crossSilk=exp(-across*across*58.-along*along*7.);
        float sheen=(satin*.81+crossSilk*.32)*sqrt(abs(dot(N,strip)));
        float glint=clamp(.98+thread*.17+fibre*.49,.55,1.28);
        color*=mix(vec3(.54,.64,.80),vec3(1.02,1.,.97),smoothstep(.12,.94,illumination*ao));
        // The broad diffuse response rolls into shadow before the reflected strip.
        float rolloff=smoothstep(.05,.92,abs(dot(N,normalize(vec3(-.66,.73,-.19)))));
        color*=mix(vec3(.61,.69,.83),vec3(1.10,1.08,1.02),rolloff);
        color+=vec3(1.,.94,.81)*sheen*glint*(.40+.84*ao);
        color+=vec3(.62,.79,1.)*pow(1.-facing,4.)*.21*ao;
        color+=vec3(.91,.89,.84)*rim*.06+vec3(.071,.070,.068)*(1.-illumination);
        // Keep the weave tactile on approach without over-contrasting its
        // photographic sample into mottling. Thread contrast is footprint
        // filtered above, so distant/grazing yarn does not turn into noise.
        float silkRim=pow(1.-facing,3.)*(.3+.7*illumination);
        color*=1.+fibre*mix(1.3,1.95,detail)+thread*.042+micro*.042+crossover*.045;
        color*=mix(vec3(.87,.90,.98),vec3(1.),smoothstep(.18,.92,illumination));
        color+=vec3(.96,.94,.90)*(.105*silkRim+.07*transmission*back*ao);
        color+=vec3(1.,.952,.84)*max(0.,threadK)*(.032+.036*detail)*illumination;
        // Diffused light fans through the gathered textile, not through a
        // screen-space overlay. Material coordinates keep it bound to the
        // billowing weave; fold occlusion and density preserve shaded depth.
        vec2 radianceUV=(vUv-uNodes[0].xy)*vec2(1.65,1.);
        float reach=length(radianceUV);
        float spread=atan(radianceUV.y,radianceUV.x);
        float ribbons=pow(.5+.5*sin(spread*9.+sin(spread*3.)*.65),5.);
        float veil=exp(-reach*5.5);
        float feather=exp(-reach*3.8)*smoothstep(.025,.12,reach)*ribbons;
        float breath=.98+.02*sin(uTime*.19);
        float radiance=(veil*.65+feather*.30)*transmission*illumination*(.65+.35*back)*breath;
        color+=mix(vec3(1.,.87,.66),vec3(1.,.97,.91),veil)*radiance;
        vec2 networkUV=vUv*vec2(1.65,1.),hubUV=uNodes[0].xy*vec2(1.65,1.);
        vec3 paths=vec3(0.);
        // Reuse actual fold light, thickness and filtered weave. This is a
        // local scattering approximation, not a screen-space glow overlay.
        float textileResponse=transmission*mix(.30,1.,illumination)*(.72+.28*back)
          *clamp(1.+fibre*.85+thread*.035,.75,1.2);
        // Each complete thread illuminates in order. The previous thread's
        // even fade briefly overlaps the next, without a traveling particle.
        for(int j=0;j<8;j++){
          if(float(j)<uJourneyCount){
            vec4 segment=uJourney[j];
            paths+=connection(networkUV,segment.xy*vec2(1.65,1.),segment.zw*vec2(1.65,1.),.018,float(j)*1.65,textileResponse);
          }
        }
        // Scene-linear light with a soft shoulder: the threads glow from within
        // the weave and only their core reaches the bloom.
        // Light carried in the threads: the glow follows individual yarns.
        paths*=1.+.9*(vnoise(vUv*vec2(620.,9.))-.5)*exp(-.5*pow(fwidth(vUv.x*620.),2.))+thread*.18;
        float pathPeak=max(paths.r,max(paths.g,paths.b));paths*=2.1/(2.1+pathPeak);
        color+=paths*(.78+.35*transmission+.21*pow(max(0.,dot(N,Hk)),8.))+vec3(1.9,.78,.15)*smoothstep(.85,3.8,pathPeak);
        // The visitor's light. A lantern pool rests beneath the hand, and each
        // touch sends one soft crest of transmitted light outward through the
        // weave. Both are evaluated on textile fragments in rest space, so
        // folds occlude them and they never cross the cloth silhouette.
        // The key light: one narrow beam the visitor aims. It rakes across the
        // folds at a low angle, revealing their relief, with a silk sheen along
        // the yarn. Outside its cone the textile settles slightly darker, so
        // the beam carves the form rather than flooding it.
        vec3 toBeam=uBeamPos-vWorld;float beamDistance=max(length(toBeam),.001);vec3 Lb=toBeam/beamDistance;
        float cone=smoothstep(.962,.986,dot(-Lb,uBeamDir));
        float rake=pow(max(dot(N,Lb),0.),1.5);
        vec3 Hb=normalize(Lb+V);float nhb=max(.08,dot(N,Hb));
        float beamSheen=exp(-(pow(dot(Hb,tangent)/.55,2.)+pow(dot(Hb,bitangent)/.24,2.))/(nhb*nhb));
        float beamThrough=pow(max(0.,dot(V,-Lb)),2.)*transmission;
        // Barely at rest; when the visitor guides it, the unlit silk falls back.
        color*=1.-.24*uBeamStrength*uBeamStrength*(1.-cone)*(.55+.45*smoothstep(.0,.6,1.-dot(-Lb,uBeamDir)));
        color+=uBeamColor*(rake*.62+beamSheen*.38+beamThrough*.60)*cone*uBeamStrength;
        // Normalised so thin and dense yarn both carry the light, while dense
        // gathers still hold back more of it than open silk.
        float touchResponse=clamp(textileResponse*2.4,.38,1.15);
        // Near-white silk cannot get much brighter, so the visitor's light
        // reads as warmth: a champagne cast through the weave, with a small
        // luminous core. It shares the gold of the system's node pools.
        float hoverDistance=length(vRest-uHover.xyz);
        float lanternCore=exp(-pow(hoverDistance/.20,2.));
        float lantern=lanternCore*.55+exp(-pow(hoverDistance/.42,2.))*.46+exp(-pow(hoverDistance/.95,2.))*.18;
        float warmth=lantern*uHover.w*uTouch*touchResponse,water=0.;
        for(int r=0;r<4;r++){
          vec4 ripple=uRipples[r];
          if(ripple.w<0.)continue;
          float rippleDistance=length(vRest-ripple.xyz),front=rippleDistance-uRippleSpeed*ripple.w;
          float envelope=smoothstep(0.,.35,ripple.w)*exp(-ripple.w/2.2);
          // Broad enough that foreshortened folds never compress it into a line:
          // thin gold lines belong to the system's journeys, broad warmth to the visitor.
          float crest=exp(-front*front/.62)*envelope;
          float kindle=exp(-pow(rippleDistance/.30,2.))*smoothstep(0.,.18,ripple.w)*exp(-ripple.w*1.2);
          // Contact stays warm; the travelling ring becomes faint water light.
          float ripplesOfLight=caustic(vRest.xz*2.1+vec2(vRest.y*.8,0.),ripple.w*1.1+uTime*.12);
          water+=crest*(.12+ripplesOfLight*.95)*uTouch*touchResponse;
          warmth+=kindle*1.1*uTouch*touchResponse;
          lanternCore=max(lanternCore,kindle);
        }
        warmth=min(warmth,1.6);
        color=mix(color,color*vec3(1.03,.88,.64),min(warmth*.75,.78));
        color+=mix(vec3(1.,.74,.38),vec3(1.,.94,.82),lanternCore)*warmth*.62;
        color+=vec3(.86,.93,1.)*min(water,1.2)*.72;
        float edge=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));
        float hem=1.-smoothstep(.001,.004,edge);color+=vec3(.28,.27,.25)*hem;
        // These luminous cores are evaluated ONLY on textile fragments.
        // Even their soft halos cannot cross the geometric cloth silhouette.
        float nodeCoverage=0.;
        float uvDet=tx.x*ty.y-tx.y*ty.x;
        float safeDet=abs(uvDet)<1e-12?(uvDet<0.?-1e-12:1e-12):uvDet;
        vec3 surfaceU=(px*ty.y-py*tx.y)/safeDet,surfaceV=(py*tx.x-px*ty.x)/safeDet;
        for(int i=0;i<20;i++){
          vec4 node=uNodes[i];vec2 delta=vUv-node.xy;
          // A short reflection along the warp. The width follows the projected
          // pixel footprint, with an elongated warm penumbra under the thread.
          float arrival=uNodeArrival[i],activity=max(arrival,min(1.,node.w));
          vec2 span=abs(delta)/max(fwidth(vUv),vec2(.00035));
          vec2 flare=span/vec2(.68,3.5+activity*3.5);
          float line=exp(-dot(flare,flare));
          vec2 warmth=span/vec2(2.,6.5);
          color+=vec3(1.,.61,.17)*node.z*(line*(.08+1.65*activity)
            +exp(-dot(warmth,warmth))*(.012+.24*activity));
          vec2 diffusionUV=delta*vec2(1.65,1.);
          float diffusionDistance=length(diffusionUV*vec2(1.16,.86));
          float nearPool=exp(-pow(diffusionDistance/.042,2.));
          float softPool=exp(-pow(diffusionDistance/.088,2.));
          float diffusion=nearPool*.29+softPool*.065;
          // Dense yarn retains shadow while finer threads catch transmitted
          // gold. Reuse the footprint-filtered weave to avoid zoom shimmer.
          float weaveTransmission=exp(-density*1.8)*clamp(1.+fibre*1.15+thread*.055,.68,1.28);
          float foldTransmission=mix(.42,1.,illumination)*(.78+.22*back);
          vec3 poolColor=mix(vec3(1.,.69,.27),vec3(1.,.89,.65),nearPool);
          color+=poolColor*diffusion*weaveTransmission*foldTransmission*node.z*(.045+activity*.22);
          // Arrival is a fixed, feathered pool through the yarn, never an
          // expanding ring or an enlarged orb. Champagne core, yellow-gold halo.
          color+=vec3(1.,.76,.25)*(nearPool*.42+softPool*.13)*arrival*weaveTransmission*foldTransmission*node.z;
          // Rear nodes read as diffuse light THROUGH the foreground silk,
          // never as sharp x-ray orbs. This is a bounded transmission cue,
          // evaluated only on cloth fragments, not a free-floating overlay.
          vec4 surfaceClip=uViewProjection*vec4(vWorld,1.),sourceClip=uNodeClip[i];
          if(sourceClip.w>.025&&surfaceClip.w>.025){
            vec2 pixelDelta=(surfaceClip.xy/surfaceClip.w-sourceClip.xy/sourceClip.w)*uViewportSize*.5;
            float separation=sourceClip.w-surfaceClip.w;
            float behind=smoothstep(.04,.18,separation)*exp(-max(0.,separation)*.7);
            // More intervening depth broadens and softens the transmitted
            // pool. Area compensation keeps it from becoming a bright blob.
            float scatterRadius=mix(9.,19.,smoothstep(.04,1.4,separation));
            float spot=exp(-dot(pixelDelta,pixelDelta)/(scatterRadius*scatterRadius));
            float scatterEnergy=9./scatterRadius;
            color+=vec3(1.,.79,.32)*spot*scatterEnergy*behind*node.z*(.008+activity*.13)*weaveTransmission;
          }
          // Keep the silk's density unchanged around the point of light.
        }
        float opacity=clamp(1.-exp(-(density+hem*.08)/(facing*.60+.12)),.30,.95);
        opacity=mix(opacity,.99,max(smoothstep(.08,.65,nodeCoverage),smoothstep(.4,2.,pathPeak)));
        // Arrival: the silk condenses out of the navy as its light warms.
        // The hour's light colours the silk, as white fabric takes on its light.
        // Arrival: fine threads spread outward from the gold strand as open
        // mesh, and the silk fills in behind them. Return visits and reduced
        // motion use the single global reveal instead.
        float reveal=uReveal,lattice=0.;
        if(uArrive>=0.){
          vec2 grid=vUv*vec2(420.,192.)+vec2(vnoise(vUv*vec2(9.,70.))-.5,vnoise(vUv*vec2(80.,7.)+9.)-.5)*.16;
          vec2 threadId=floor(grid+.5),cell=abs(grid-threadId),cellWidth=max(fwidth(grid),vec2(.0001));
          vec2 weight=vec2(hash21(vec2(threadId.x,3.)),hash21(vec2(7.,threadId.y)));
          // Each thread keeps its own moment, so the edge of the mesh is never a line.
          vec2 lands=.235+.300*vLanding+(weight-.5)*.10;
          vec2 drawn=smoothstep(lands,lands+.07,vec2(uArrive));
          // Hair-fine: a thread keeps its true width and gives up brightness, not
          // sharpness, once it is thinner than a pixel. Dense folds become haze.
          vec2 body=vec2(.09)+cellWidth*.55,hair=(1.-smoothstep(body*.35,body+cellWidth*.45,cell))*min(vec2(1.),.30/(cellWidth+.12))*(.22+.60*weight);
          vec2 fresh=exp(-max(vec2(uArrive)-lands,0.)*22.)*drawn;
          float fill=.47+.27*vLanding;
          reveal=max(smoothstep(fill,fill+.17,uArrive),smoothstep(.88,.97,uArrive));
          vec2 strands=hair*drawn;
          lattice=(1.-(1.-strands.x)*(1.-strands.y))*(1.-smoothstep(fill+.07,fill+.22,uArrive));
          float warm=max(hair.x*fresh.x,hair.y*fresh.y);
          vec3 pearl=mix(vec3(.60,.72,1.),vec3(1.,.97,.90),.35+.65*illumination);
          color=mix(color,pearl*(.34+.80*pow(1.-facing,2.)+sheen*.55+.5*illumination)+vec3(1.,.50,.10)*warm*1.8,clamp(lattice*(1.-reveal)*1.6,0.,1.));
        }
        // Close to, the silk resolves into a very fine, slightly open weave. It is
        // quiet on purpose: wide gaps read as netting. It closes again before a
        // thread is one pixel wide.
        vec2 soft=min(footprint*.16,vec2(.3)),strandCover=smoothstep(vec2(.52)-soft,vec2(.95),.5+.5*cos(warp));
        float meshCover=1.-(1.-strandCover.x)*(1.-strandCover.y),meshNear=smoothstep(.50,.94,min(resolved.x,resolved.y));
        opacity*=1.-.30*meshNear*(1.-meshCover);
        color*=1.+meshNear*(meshCover*.16-.10);
        // Light from behind. It passes most easily through single, open layers and
        // is held back by folds, so the night's blue shows where the silk is thinnest.
        float open=exp(-density*1.35)*mix(1.,.42,smoothstep(.0,.55,1.-ao));
        // Broad, slow pools of it, so the blue comes through some folds and not others.
        float pool=vnoise(vUv*vec2(7.,2.2)+vec2(uTime*.018,-uTime*.011))*.65+vnoise(vUv*vec2(15.,4.)-uTime*.02)*.35;
        open*=.35+1.75*smoothstep(.30,.78,pool);color*=mix(1.,.62,smoothstep(.30,.80,pool));
        // Close to, the eye adapts: the sheet darkens, its ridges and its blue remain.
        color*=mix(vec3(1.),vec3(.42,.52,.74)*(.62+.75*smoothstep(.15,1.6,dot(color,vec3(.33)))),uClose);
        {float peak=max(color.r,max(color.g,color.b));color*=mix(1.,1./(1.+.55*peak),uClose);}color+=uBehind*(2.1+.7*uClose)*open*(.42+.66*pow(1.-facing,1.4))*(.72+.28*smoothstep(-1.4,1.2,vWorld.y))*(1.+.5*meshNear*(meshCover-.5));
        // The film's light: shadows settle toward navy, highlights stay pearl.
        float tone=dot(color,vec3(.2126,.7152,.0722));
        color*=mix(vec3(.60,.72,1.),vec3(1.05,1.04,1.01),smoothstep(.10,.72,tone));
        // Deeper folds and clearer light, so the silk has body as well as glow.
        color*=mix(.50,1.14,smoothstep(.10,.66,tone));
        color*=uLightTint;
        color*=mix(.70,1.,max(reveal,lattice));
        gl_FragColor=vec4(color,max(opacity*reveal,min(lattice*.72,.8)));
        // Silk that has not arrived must not write depth over the stars behind it.
        if(gl_FragColor.a<.004)discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.uniforms.uNodeStyle={value:1};
  material.uniforms.uSignalTime={value:0};
  material.uniforms.uAmbientTime={value:0};
  material.uniforms.uNodeArrival={value:new Float32Array(20)};
  material.uniforms.uManualSignal={value:-1};
  material.uniforms.uElectricSegment={value:-1};
  material.uniforms.uBeamBrightness={value:2.5};
  material.uniforms.uJourney={value:Array.from({length:8},()=>new T.Vector4())};
  material.uniforms.uJourneyCount={value:0};
  material.uniforms.uNodeMaxPx={value:3};
  material.uniforms.uViewportHeight={value:1};
  material.uniforms.uProjectionY={value:camera.projectionMatrix.elements[5]};
  material.uniforms.uNodeClip={value:Array.from({length:20},()=>new T.Vector4())};
  material.uniforms.uViewProjection={value:new T.Matrix4()};
  material.uniforms.uViewportSize={value:new T.Vector2(1,1)};
  material.uniforms.uHover={value:new T.Vector4(0,0,0,0)};
  material.uniforms.uRipples={value:Array.from({length:4},()=>new T.Vector4(0,0,0,-1))};
  material.uniforms.uRippleSpeed={value:.82};
  material.uniforms.uTouch={value:1};
  material.uniforms.uReveal={value:reduced.matches?1:0};
  material.uniforms.uArrive={value:-1};
  // ── Time-of-day light ─────────────────────────────────────────────────
  // One palette per visit, from the visitor's local hour: champagne dawn,
  // clean ivory day, amber dusk, moonlit silver night. ?light=dawn|day|dusk|night previews.
  const lightKeys=[[0,'night'],[5,'night'],[6.5,'dawn'],[8.5,'day'],[16,'day'],[18.5,'dusk'],[20.5,'night'],[24,'night']];
  const lightLooks={night:{tint:[.88,.93,1.06],beam:[.76,.85,1.]},dawn:{tint:[1.03,.96,.93],beam:[1.,.86,.80]},day:{tint:[1,1,1],beam:[1.,.96,.90]},dusk:{tint:[1.05,.94,.81],beam:[1.,.80,.56]}};
  const lightOverride=new URLSearchParams(location.search).get('light'),now=new Date();
  const hour=lightOverride&&lightLooks[lightOverride]?{dawn:6.5,day:12,dusk:18.5,night:23}[lightOverride]:now.getHours()+now.getMinutes()/60;
  const lightTint=new T.Vector3(),beamColor=new T.Vector3();
  for(let i=0;i<lightKeys.length-1;i++){const [h0,a]=lightKeys[i],[h1,b]=lightKeys[i+1];if(hour>=h0&&hour<=h1){const t=h1>h0?(hour-h0)/(h1-h0):0,e=t*t*(3-2*t);
    lightTint.fromArray(lightLooks[a].tint).lerp(new T.Vector3().fromArray(lightLooks[b].tint),e);beamColor.fromArray(lightLooks[a].beam).lerp(new T.Vector3().fromArray(lightLooks[b].beam),e);
    section.dataset.lumenLight=e<.5?a:b;break;}}
  material.uniforms.uClose={value:0};material.uniforms.uBehind={value:new T.Vector3(.050,.125,.36)};material.uniforms.uLightTint={value:lightTint};material.uniforms.uBeamColor={value:beamColor};
  material.uniforms.uBeamPos={value:new T.Vector3(4,6,4)};material.uniforms.uBeamDir={value:new T.Vector3(0,-1,0)};material.uniforms.uBeamStrength={value:0};
  const cloth=new T.Mesh(geometry,material);cloth.frustumCulled=false;rig.add(cloth);
  cloth.layers.enable(1);lightCamera.layers.set(1);for(const c of lightCamera.children)c.layers.set(1);
  let lastLightUpdate=-Infinity;
  const trackedPosition=new T.Vector3(),trackedNormal=new T.Vector3(),samplePosition=new T.Vector3(),sampleNormal=new T.Vector3(),normalTransform=new T.Matrix3();
  function trackInternalLight(){
    // Barycentric sampling matches the index order a,c,b / b,c,d exactly.
    const x=T.MathUtils.clamp(nodeUniforms[0].x,0,.999999)*NX,z=T.MathUtils.clamp(nodeUniforms[0].y,0,.999999)*NY;
    const col=Math.floor(x),row=Math.floor(z),s=x-col,t=z-row,a=row*(NX+1)+col,b=a+1,c=a+NX+1,d=c+1;
    const ids=s+t<=1?[a,c,b]:[b,c,d],weights=s+t<=1?[1-s-t,t,s]:[1-t,1-s,s+t-1];
    trackedPosition.set(0,0,0);trackedNormal.set(0,0,0);
    for(let j=0;j<3;j++){
      trackedPosition.addScaledVector(samplePosition.fromArray(positions,ids[j]*3),weights[j]);
      trackedNormal.addScaledVector(sampleNormal.fromBufferAttribute(geometry.attributes.normal,ids[j]),weights[j]);
    }
    rig.updateWorldMatrix(true,false);normalTransform.getNormalMatrix(rig.matrixWorld);
    trackedPosition.applyMatrix4(rig.matrixWorld);trackedNormal.applyMatrix3(normalTransform).normalize();
    lightOrigin.copy(trackedPosition).addScaledVector(trackedNormal,-.18);lightCamera.position.copy(lightOrigin);
  }
  function updateInternalLight(now){
    if(now-lastLightUpdate<80)return;
    trackInternalLight();
    scene.overrideMaterial=distanceMaterial;renderer.setClearColor(0xffffff);
    try{lightCamera.update(renderer,scene);}finally{scene.overrideMaterial=null;renderer.setClearColor(clearColor);}
    lastLightUpdate=now;
  }
  // Static cables and attachment ferrules share the world-space pins.
  const cableMaterial=new T.LineBasicMaterial({color:'#bfae89',transparent:true,opacity:.38});
  // Gold hardware has its own restrained metallic gradient. Share the
  // textile clock so Pause and reduced motion also stop the shimmer.
  const ferruleGeometry=new T.SphereGeometry(.031,20,14);
  const ferruleMaterial=new T.ShaderMaterial({transparent:true,
    uniforms:{uTime:material.uniforms.uTime,uReveal:material.uniforms.uReveal},
    vertexShader:`varying vec3 goldNormal;varying vec3 goldWorld;
      void main(){vec4 w=modelMatrix*vec4(position,1.);goldWorld=w.xyz;
        goldNormal=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
        gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uTime;uniform float uReveal;varying vec3 goldNormal;varying vec3 goldWorld;
      void main(){vec3 N=normalize(goldNormal),V=normalize(cameraPosition-goldWorld);
        vec3 L=normalize(vec3(-.4,.85,1.));
        float gradient=smoothstep(-.65,.85,dot(N,L));
        vec3 gold=mix(vec3(.18,.09,.023),vec3(.78,.52,.16),gradient);
        float highlight=pow(max(0.,dot(N,normalize(L+V))),26.);
        float shimmer=.92+.08*sin(uTime*.32+goldWorld.y*1.7);
        gold+=vec3(1.,.87,.57)*highlight*2.6*shimmer;
        gl_FragColor=vec4(gold,smoothstep(.25,.85,uReveal));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  for(const n of pins){const p=new T.Vector3().fromArray(rest,n*3),top=p.clone().add(new T.Vector3(p.x*.06,1.8,p.z*.10));
    rig.add(new T.Line(new T.BufferGeometry().setFromPoints([p,top]),cableMaterial));const ferrule=new T.Mesh(ferruleGeometry,ferruleMaterial);ferrule.position.copy(p);rig.add(ferrule);}


  // Compact scene controls are separate from the website's method navigation.
  const toolbar=document.createElement('div');toolbar.className='lumen-controls';
  const hint=document.createElement('span');hint.textContent='Drag to orbit · Scroll down to continue';toolbar.append(hint);
  const reset=document.createElement('button');reset.type='button';reset.textContent='Reset view';toolbar.append(reset);section.append(toolbar);
  const sendBeam=document.createElement('button');sendBeam.type='button';sendBeam.textContent='Replay journey';toolbar.append(sendBeam);
  sendBeam.addEventListener('click',()=>{
    // Explicit replay also works with the fabric paused, without unpausing it.
    material.uniforms.uManualSignal.value=0;
    idleSince=performance.now();journeyHoldUntil=idleSince+12000;activeUntil=idleSince+16000;wake();
  });
  const motionDefaults={orbit:100,strength:130,speed:155,touch:100,key:100},motionSettings={...motionDefaults};
  let liveStrength=motionDefaults.strength/100,liveSpeed=motionDefaults.speed/100,idleSince=performance.now(),interacting=false;
  const settings=document.createElement('details');settings.className='lumen-settings';
  const settingsSummary=document.createElement('summary');settingsSummary.textContent='Motion settings';settings.append(settingsSummary);
  const settingsPanel=document.createElement('div');settingsPanel.className='lumen-settings-panel';settingsPanel.hidden=true;document.body.append(settingsPanel);toolbar.append(settings);
  const settingInputs=[];
  const beamRow=document.createElement('label'),beamName=document.createElement('span'),beamOutput=document.createElement('output'),beamInput=document.createElement('input');
  beamName.textContent='Beam brightness';beamInput.type='range';beamInput.min='0';beamInput.max='300';beamInput.step='5';beamInput.value='250';beamInput.id='lumen-beam';beamInput.setAttribute('aria-label','Beam brightness');beamOutput.htmlFor=beamInput.id;beamOutput.textContent='250%';
  beamRow.append(beamName,beamOutput,beamInput);settingsPanel.append(beamRow);
  beamInput.addEventListener('input',()=>{material.uniforms.uBeamBrightness.value=Number(beamInput.value)/100;beamOutput.textContent=beamInput.value+'%';wake();});
  for(const [key,title,max] of [['orbit','Automatic orbit',200],['strength','Billow strength',150],['speed','Wave speed',180],['touch','Responsiveness',150],['key','Key light',150]]){
    const row=document.createElement('label'),name=document.createElement('span'),output=document.createElement('output'),input=document.createElement('input');
    name.textContent=title;input.type='range';input.min='0';input.max=String(max);input.step='5';input.value=String(motionSettings[key]);input.id='lumen-'+key;
    input.setAttribute('aria-label',title);output.htmlFor=input.id;output.textContent=input.value+'%';row.append(name,output,input);settingsPanel.append(row);
    input.addEventListener('input',()=>{motionSettings[key]=Number(input.value);output.textContent=input.value+'%';wake();});
    settingInputs.push({key,input,output});
  }
  const restore=document.createElement('button');restore.type='button';restore.textContent='Reset motion';
  restore.addEventListener('click',()=>{Object.assign(motionSettings,motionDefaults);for(const {key,input,output} of settingInputs){input.value=String(motionSettings[key]);output.textContent=input.value+'%';}wake();});settingsPanel.append(restore);
  const note=document.createElement('p');note.textContent='Orbit resumes after 4 seconds idle. Changes last until reload.';settingsPanel.append(note);
  settings.addEventListener('toggle',()=>{settingsPanel.hidden=!settings.open;idleSince=performance.now();wake();});
  function holdOrbit(){idleSince=performance.now();if(journeyHoldUntil)journeyHoldUntil=idleSince+12000;}
  canvas.addEventListener('keydown',holdOrbit);
  reset.addEventListener('click',holdOrbit);
  controls.addEventListener('start',()=>{interacting=true;holdOrbit();});
  controls.addEventListener('end',()=>{interacting=false;viewMoved=true;holdOrbit();});
  canvas.tabIndex=0;canvas.removeAttribute('aria-hidden');canvas.setAttribute('role','img');canvas.setAttribute('aria-label','LUMEN suspended silk sculpture. Drag to orbit and pinch with two fingers to zoom. The fabric responds to your direction: move across it to guide its light, and click or press Enter to send a swell through it. Scroll down to continue to the AI Curve. Arrow keys rotate, plus and minus zoom, and Home resets the view.');
  controls.enableDamping=!reduced.matches;
  const pause=document.querySelector('#motion-toggle');let paused=reduced.matches,visible=true,contextLost=false,pageHidden=false,frameId=0,last=0,time=0,activeUntil=0,frameCount=0,measureStart=0;
  // Keep all fabric controls in one aligned row on phones, matching the
  // previously approved mobile composition.
  const mobileControls=matchMedia('(max-width:700px)'),pauseHome=pause?.parentNode,pauseNext=pause?.nextSibling;
  const curveLink=document.createElement('a');curveLink.className='lumen-curve-link';curveLink.href='#horizon';curveLink.textContent='Continue to the AI Curve ↓';section.append(curveLink);
  function fitMobileControls(){
    // Phones keep Pause motion in the hero (the system toolbar is not offered there).
    if(mobileControls.matches){if(pause&&pauseHome)pauseHome.insertBefore(pause,pauseNext);hint.textContent='Drag to orbit · Pinch to zoom';}
    else {if(pause&&pauseHome)pauseHome.insertBefore(pause,pauseNext);hint.textContent='Drag to orbit · Scroll down to continue';}
  }
  mobileControls.addEventListener('change',fitMobileControls);fitMobileControls();
  function label(){if(pause){pause.hidden=false;pause.textContent=paused?'Play motion':'Pause motion';pause.setAttribute('aria-pressed',String(paused));}section.dataset.motion=paused?'paused':'playing';}
  pause?.addEventListener('click',()=>{paused=!paused;last=0;label();wake();});
  // Long, overlapping waves (roughly 19–37 seconds) travel through the
  // folds. The smooth pin falloff fixes both position and the local tangent.
  // Evaluate from rest each frame: orbit/zoom never add strain or impulses.
  // Damped anisotropic membrane. Fixed 120 Hz steps, free boundaries and
  // fixed supports. Skip the integration once the last disturbance decays.
  const pressure=new Float32Array(N),velocity=new Float32Array(N);
  let carry=0,remaining=0;
  function strike({u,v,sign},amplitude=1){
    if(!Number.isFinite(u+v))return;
    for(let i=0;i<N;i++){
      const dx=(uv[2*i]-u)/.039,dy=(uv[2*i+1]-v)/.065;
      const r=dx*dx+dy*dy;
      if(r<9)velocity[i]=T.MathUtils.clamp(velocity[i]+sign*freedom[i]*amplitude*2.45*Math.exp(-r)*motionSettings.touch/100,-3,3);
    }
    remaining=6;
  }
  function solvePressure(dt){
    if(remaining<=0)return;
    carry+=Math.min(dt,.05);
    const h=1/120,stride=NX+1,kx=(NX*.23)**2,ky=(NY*.43)**2;
    while(carry>=h){
      carry-=h;
      for(let i=0;i<N;i++){
        if(!freedom[i])continue;
        const x=i%stride,p=pressure[i];
        const du=(x?pressure[i-1]:p)+(x<NX?pressure[i+1]:p)-2*p;
        const dv=(i>=stride?pressure[i-stride]:p)+(i<N-stride?pressure[i+stride]:p)-2*p;
        velocity[i]+=h*(kx*du+ky*dv-18*p-3.1*velocity[i]);
      }
      for(let i=0;i<N;i++)pressure[i]+=h*velocity[i];
    }
    remaining-=dt;
    if(remaining<=0){pressure.fill(0);velocity.fill(0);carry=0;}
  }

  // ── Learned motion ────────────────────────────────────────────────────
  // A full cloth simulation (fabric, gravity, wind, stretch) was run offline.
  // Its movement is distilled into a few shapes and their recorded rhythms.
  // The page recombines real recorded motion, never the same way twice.
  let learned=null,learnedLevel=0,gustLevel=0,gustUntil=0;
  const gustLoop={at:0};
  fetch('assets/fabric/motion.bin?v=1').then(res=>res.ok?res.arrayBuffer():Promise.reject(Error('motion'))).then(raw=>{
    const head=new Uint32Array(raw,0,6),[K,GX,GY,CALM,GUST]=head,scale=new Float32Array(raw,24,K),data=new Int16Array(raw,24+K*4),W=GX+1,count=W*(GY+1)*3;
    const shapes=new Float32Array(K*N*3);
    for(let k=0;k<K;k++)for(let n=0;n<N;n++){const x=Math.min(GX-1e-4,uv[n*2]*GX),y=Math.min(GY-1e-4,uv[n*2+1]*GY),c=Math.floor(x),w=Math.floor(y),a=x-c,b=y-w,q=k*count+(w*W+c)*3;
      for(let e=0;e<3;e++)shapes[(k*N+n)*3+e]=((data[q+e]*(1-a)+data[q+3+e]*a)*(1-b)+(data[q+W*3+e]*(1-a)+data[q+W*3+3+e]*a)*b)/32767*scale[k]*freedom[n];}
    const rhythm=data.subarray(K*count);
    learned={K,CALM,GUST,shapes,rhythm,mix:new Float32Array(K),clock:0,voices:[{at:20,from:0,age:7},{at:CALM*.6,from:0,age:0}]};wake();
  }).catch(()=>{});
  function readRhythm(at,first,length,weight){const L=learned,f=Math.min(length-1.001,Math.max(0,at)),i=Math.floor(f),t=f-i,q=(first+i)*L.K;for(let k=0;k<L.K;k++)L.mix[k]+=weight*(L.rhythm[q+k]*(1-t)+L.rhythm[q+L.K+k]*t)/8192;}
  function advanceLearned(dt){
    const L=learned;learnedLevel+=(1-learnedLevel)*(1-Math.exp(-dt*.5));L.mix.fill(0);
    // Two recordings overlap. As one fades, it jumps to a new moment, unseen.
    const LONG=14,rate=24*.62*liveSpeed/1.55;let sum=0;
    for(const voice of L.voices){voice.age+=dt*liveSpeed/1.55;if(voice.age>=LONG){voice.age-=LONG;const half=L.CALM/2,room=Math.max(1,half-LONG*24*.62-4);voice.at=(Math.random()<.5?0:half)+Math.random()*room;}
      voice.at+=dt*rate;voice.w=Math.sin(Math.PI*voice.age/LONG)**2;sum+=voice.w;}
    window.oslSilkMotion=T.MathUtils.clamp(.16*liveStrength*liveSpeed/1.55+.10*Math.sin(time*.31)+.75*gustLevel+touch.strength*.12,0,1);
    gustLevel+=((performance.now()<gustUntil?1:0)-gustLevel)*(1-Math.exp(-dt*.8));
    for(const voice of L.voices)readRhythm(voice.at,0,L.CALM,voice.w/Math.max(.001,sum)*(1-gustLevel));
    if(gustLevel>.002){gustLoop.at+=dt*24*.8;if(gustLoop.at>L.GUST-2)gustLoop.at=0;readRhythm(gustLoop.at,L.CALM,L.GUST,gustLevel);}
  }
  function step(dt){
    solvePressure(dt);
    // Begin in an established breeze; rendered time prevents return-to-tab jumps.
    const easing=1-Math.exp(-dt*2);
    // An optional score lifts the breeze a little with its own energy.
    liveStrength+=(motionSettings.strength/100*(1+.16*(window.oslMusicLevel||0))-liveStrength)*easing;
    liveSpeed+=(motionSettings.speed/100-liveSpeed)*easing;
    time+=dt*liveSpeed;
    // The visitor's touch: a few millimetres of lift beneath the hand and one
    // travelling swell per click. Like the breeze, both are evaluated from
    // rest, scaled by pin freedom, and return to exactly zero; nothing
    // accumulates and the anchors never move.
    const response=motionSettings.touch/100,lift=touch.strength*.052*response*touch.sign;
    const swells=ripples.filter(r=>r.age<RIPPLE_LIFE);
    // Layered wind. A slow envelope of gusts and lulls, one broad front that
    // crosses the cloth and passes, and a light flutter along the free hems.
    // All of it scales the authored breeze; none of it accumulates.
    if(learned)advanceLearned(dt);
    const L=learned,shape=L?learnedLevel*Math.min(1.25,liveStrength/1.3):0,quiet=1-.72*learnedLevel*(L?1:0);
    const envelope=.92+.20*Math.sin(time*.071+1.3)+.12*Math.sin(time*.113+4.1)*Math.sin(time*.029+.4),front=((time*.052)%2.4)-.5;
    moveCloth(lift,swells,response,envelope,front,1.728*liveStrength*quiet);
    if(shape)addShapes(shape);
  }
  // The same area-weighted normals three.js computes, written for this one mesh.
  function clothNormals(){
    const attribute=geometry.attributes.normal,M=attribute.array,P=positions,I=baseIndex;M.fill(0);
    for(let i=0;i<I.length;i+=3){
      const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,bx=P[b],by=P[b+1],bz=P[b+2],cx=P[c]-bx,cy=P[c+1]-by,cz=P[c+2]-bz,ax=P[a]-bx,ay=P[a+1]-by,az=P[a+2]-bz;
      const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax;
      M[a]+=x;M[a+1]+=y;M[a+2]+=z;M[b]+=x;M[b+1]+=y;M[b+2]+=z;M[c]+=x;M[c+1]+=y;M[c+2]+=z;
    }
    for(let i=0;i<M.length;i+=3){const x=M[i],y=M[i+1],z=M[i+2],l=1/(Math.sqrt(x*x+y*y+z*z)||1);M[i]=x*l;M[i+1]=y*l;M[i+2]=z*l;}
    attribute.needsUpdate=true;
  }
  // Every wave here is sin(time*rate+place). Its place on the cloth never
  // changes, so the sine and cosine of each place are worked out once and
  // turned with the clock: the same motion, without trigonometry per thread.
  const WAVES=[[.23,(u,v)=>v*2.2-u*3.8],[.17,(u,v)=>u*5.1-v*3.4],[.33,(u,v)=>v*4.2-u*8],[.41,(u,v)=>u*10.2-v*5.3+1.1],[1.7,(u,v)=>v*13-u*29],[2.3,(u,v)=>u*19-v*37+2]];
  const place=new Float32Array(N*12);
  for(let n=0;n<N;n++)WAVES.forEach(([,phase],w)=>{const a=phase(uv[n*2],uv[n*2+1]);place[n*12+w*2]=Math.sin(a);place[n*12+w*2+1]=Math.cos(a);});
  function moveCloth(lift,swells,response,envelope,front,drive){
    const P=place,out=positions,R=rest,touched=lift||swells.length>0,liveliness=liveStrength;
    const s0=Math.sin(time*.23),c0=Math.cos(time*.23),s1=Math.sin(time*.17),c1=Math.cos(time*.17),s2=Math.sin(time*.33),c2=Math.cos(time*.33),
      s3=Math.sin(time*.41),c3=Math.cos(time*.41),s4=Math.sin(time*1.7),c4=Math.cos(time*1.7),s5=Math.sin(time*2.3),c5=Math.cos(time*2.3);
    for(let n=0,k=0,p=0;n<N;n++,k+=3,p+=12){
      const u=uv[n*2],v=uv[n*2+1],weight=freedom[n];
      let rise=0;
      if(touched&&weight>0){
        if(lift){const dx=R[k]-touch.x,dy=R[k+1]-touch.y,dz=R[k+2]-touch.z;rise+=lift*Math.exp(-(dx*dx+dy*dy+dz*dz)/.42);}
        for(const r of swells){
          const dx=R[k]-r.x,dy=R[k+1]-r.y,dz=R[k+2]-r.z,front=Math.sqrt(dx*dx+dy*dy+dz*dz)-RIPPLE_SPEED*r.age;
          const envelope=T.MathUtils.smoothstep(r.age,0,.35)*Math.exp(-r.age/2.2);
          // A soft crest with a shallow trailing trough reads as air
          // passing beneath silk, not as a rubber-sheet oscillation.
          rise+=r.sign*.065*response*envelope*(Math.exp(-front*front/.24)-.38*Math.exp(-(front+.85)*(front+.85)/.30));
        }
        rise*=weight;
      }
      rise+=pressure[n]*weight;
      const swell=s0*P[p+1]+c0*P[p],undertow=s1*P[p+3]+c1*P[p+2];
      // A quiet counter-wave keeps the hem alive as the broad canopy turns.
      const ripple=.75*(s2*P[p+5]+c2*P[p+4])+.25*(s3*P[p+7]+c3*P[p+6]),hem=.55+.45*v*v;
      // 20% above the previous approved breeze (1.44 × 1.20).
      // Depth-led airflow lifts the folds; restrained lateral travel preserves
      // the silhouette. Keep the slow timing and exact anchor falloff unchanged.
      const x=(u*.9+v*.3-front)/.26,xx=x*x,gust=xx<18?envelope+.22*Math.exp(-xx):envelope;
      const breeze=weight*drive*gust;
      const flutter=hemWeight[n]*weight*liveliness*gust*(.010*(s4*P[p+9]+c4*P[p+8])+.006*(s5*P[p+11]+c5*P[p+10]));
      // Touch travels along the breeze's own depth-led airflow. Following
      // surface normals would push the rolled, overlapping lip against itself.
      out[k]=R[k]+breeze*(.024*swell+.012*undertow)+.18*rise;
      out[k+1]=R[k+1]+breeze*hem*(.075*swell+.025*ripple)+.58*hem*rise+.8*flutter;
      out[k+2]=R[k+2]+breeze*(.13*swell+.055*undertow+.018*ripple)+rise+flutter;
    }
  }
  // Four recorded shapes at a time, so the cloth is walked five times, not twenty.
  function addShapes(shape){
    const {K,mix,shapes}=learned,size=N*3,out=positions;
    for(let k=0;k<K;k+=4){
      const a=mix[k]*shape,b=k+1<K?mix[k+1]*shape:0,c=k+2<K?mix[k+2]*shape:0,d=k+3<K?mix[k+3]*shape:0;
      const A=shapes.subarray(k*size,(k+1)*size),B=k+1<K?shapes.subarray((k+1)*size,(k+2)*size):A,C=k+2<K?shapes.subarray((k+2)*size,(k+3)*size):A,D=k+3<K?shapes.subarray((k+3)*size,(k+4)*size):A;
      for(let i=0;i<size;i++)out[i]+=a*A[i]+b*B[i]+c*C[i]+d*D[i];
    }
  }
  const hemWeight=new Float32Array(N);for(let n=0;n<N;n++){const u=uv[n*2],v=uv[n*2+1],e=Math.min(1,Math.min(u,1-u,v,1-v)/.16);hemWeight[n]=1-e*e*(3-2*e);}
  const RIPPLE_SPEED=material.uniforms.uRippleSpeed.value,RIPPLE_LIFE=7;
  const touch={x:0,y:0,z:0,target:null,strength:0,sign:1},ripples=[];
  let hoverEvent=null;
  const restSample=new T.Vector3(),airflow=new T.Vector3(),cameraLocal=new T.Vector3(),rigInverse=new T.Matrix4();
  // Barycentric sampling of the rest surface, matching the a,c,b / b,c,d index order.
  function sampleRest(u,v){
    const x=T.MathUtils.clamp(u,0,.999999)*NX,y=T.MathUtils.clamp(v,0,.999999)*NY;
    const col=Math.floor(x),row=Math.floor(y),s=x-col,t=y-row,a=row*(NX+1)+col,b=a+1,c=a+NX+1,d=c+1;
    const ids=s+t<=1?[a,c,b]:[b,c,d],weights=s+t<=1?[1-s-t,t,s]:[1-t,1-s,s+t-1];
    restSample.set(0,0,0);
    for(let j=0;j<3;j++){restSample.x+=rest[ids[j]*3]*weights[j];restSample.y+=rest[ids[j]*3+1]*weights[j];restSample.z+=rest[ids[j]*3+2]*weights[j];}
    // Lift toward the viewer along the airflow direction used in step().
    rig.updateWorldMatrix(true,false);rigInverse.copy(rig.matrixWorld).invert();
    cameraLocal.copy(camera.position).applyMatrix4(rigInverse).sub(restSample);
    airflow.set(.18,.58*(.55+.45*v*v),1);
    return {u,v,x:restSample.x,y:restSample.y,z:restSample.z,sign:airflow.dot(cameraLocal)>=0?1:-1};
  }
  function surfaceAt(clientX,clientY){
    const r=canvas.getBoundingClientRect();
    pointer.set((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2);
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObject(cloth)[0];
    return hit?.uv?sampleRest(hit.uv.x,hit.uv.y):null;
  }
  function sendLight(point){
    if(point)lastAim={x:point.x,y:point.y,z:point.z};
    if(!point||paused||!motionSettings.touch)return;
    if(ripples.length>=4)ripples.shift();
    strike(point);
    window.dispatchEvent(new CustomEvent('fabric:air',{detail:point.u*1.6-.8}));
    ripples.push({...point,age:0});
    activeUntil=performance.now()+RIPPLE_LIFE*1000;wake();
  }
  let airLast=null,airNext=0;
  function updateTouch(dt){
    // A passing hand pushes a weak front just ahead of the cursor. Raycast
    // once per display frame, including the small gap before the cloth edge.
    if(hoverEvent&&!hoverEvent.clear&&!reduced.matches&&!paused&&!galaxy&&!dive){
      const now=performance.now(),p=hoverEvent;
      if(airLast&&now>airNext&&now-airLast.t<115){
        const dx=p.x-airLast.x,dy=p.y-airLast.y,len=Math.hypot(dx,dy);
        const speed=len/Math.max(8,now-airLast.t);
        if(speed>.22){
          const lead=Math.min(34/speed,30)/Math.max(8,now-airLast.t);
          const hit=surfaceAt(p.x+dx*lead,p.y+dy*lead);
          if(hit){strike(hit,Math.min(.138,.048*speed));airNext=now+70}
        }
      }
      airLast={x:p.x,y:p.y,t:now};
    }
    if(dive&&dive.q>.12)hoverEvent={clear:true};
    if(hoverEvent){touch.target=hoverEvent.clear?null:surfaceAt(hoverEvent.x,hoverEvent.y);if(touch.target&&touch.strength<.02)Object.assign(touch,{x:touch.target.x,y:touch.target.y,z:touch.target.z});hoverEvent=null;}
    const want=touch.target&&motionSettings.touch?1:0;
    // The lantern follows with a slight, graceful lag; it fades more slowly than it appears.
    touch.strength+=(want-touch.strength)*(reduced.matches?1:1-Math.exp(-dt*(want?2.6:1.2)));
    if(touch.target){const glide=reduced.matches?1:1-Math.exp(-dt*5.5);touch.x+=(touch.target.x-touch.x)*glide;touch.y+=(touch.target.y-touch.y)*glide;touch.z+=(touch.target.z-touch.z)*glide;touch.sign=touch.target.sign;}
    if(!paused)for(const r of ripples)r.age+=dt;
    while(ripples.length&&ripples[0].age>=RIPPLE_LIFE)ripples.shift();
    material.uniforms.uHover.value.set(touch.x,touch.y,touch.z,touch.strength);
    material.uniforms.uTouch.value=motionSettings.touch/100;
    material.uniforms.uRipples.value.forEach((slot,i)=>{const r=ripples[i];if(r)slot.set(r.x,r.y,r.z,r.age);else slot.w=-1;});
  }
  let width=0,height=0,initial=true,homeDistance=9;
  // Present the reverse three-quarter view on first load: two distinct peaks,
  // a deep central valley, and the broad right-hand fall approved in review.
  const direction=new T.Vector3(-.39,.13,-.91).normalize();
  let portraitLift=0,frameLeft=0,panelLift=0;
  function mobileFrame(fraction){
    camera.setViewOffset(width,height,frameLeft*fraction,portraitLift*fraction,width,height);
  }
  function resize(){
    const zoomRatio=initial?1:camera.position.distanceTo(controls.target)/homeDistance;
    // With the system open the canvas fills the whole viewport and the
    // method panel floats over its lower part, so the sky continues behind
    // the copy. The sculpture is framed in the clear region above the panel.
    const exploring=document.body.classList.contains('exploring-system');
    width=section.clientWidth;height=exploring?canvas.clientHeight||section.clientHeight:section.clientHeight;if(!width||!height)return;
    // The toolbar row above the panel is kept clear of the hem as well.
    const panel=exploring?Math.max(0,Math.min(height*.7,height-section.clientHeight)):0,lift=panel?panel+56:0,clear=height-lift;panelLift=lift;
    section.parentElement?.style.setProperty('--panel-height',panel+'px');
    renderer.setPixelRatio(pixelRatio(width,height));renderer.setSize(width,height,false);resizeTargets();camera.aspect=width/height;if(lift)camera.setViewOffset(width,height,0,lift/2,width,height);else camera.clearViewOffset();camera.updateProjectionMatrix();
    const portrait=!exploring&&width<=700&&height>width;
    const widePhone=!exploring&&height<=500&&width<=960&&width>=height;
    portraitLift=portrait?height*(width/height<.51?.121:.14):widePhone?-height*.014:0;
    frameLeft=portrait?-width*.016:widePhone?-width*.075:0;
    if(portraitLift)mobileFrame(1);
    material.uniforms.uViewportHeight.value=height;
    material.uniforms.uViewportSize.value.set(width,height);
    material.uniforms.uProjectionY.value=camera.projectionMatrix.elements[5];
    // Recompose portrait as a narrower, deep hanging canopy; all pins/cables
    // stay attached because the entire installation receives the same scale.
    rig.scale.x=Math.min(1,Math.max(.37,width/clear/1.7));rig.scale.y=1;
    rig.scale.z=portrait?Math.min(1,width/height*1.8):1;
    if(portrait)rig.scale.x=T.MathUtils.clamp(.93*width/height,.36,.72);
    const vertical=3.5,horizontal=7.2*rig.scale.x;
    homeDistance=Math.max(vertical/.88*height/clear,horizontal/(camera.aspect*.92))/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))+1.55;
    if(portrait)homeDistance*=1.15;else if(widePhone)homeDistance*=1.10;
    controls.minDistance=homeDistance*.5;
    controls.maxDistance=homeDistance*1.35;
    controls.target.set(0,.10,0);
    const view=initial?direction:camera.position.clone().sub(controls.target).normalize();
    // Preserve the user's relative immersion through orientation/layout changes.
    camera.position.copy(controls.target).addScaledVector(view,T.MathUtils.clamp(homeDistance*zoomRatio,controls.minDistance,controls.maxDistance));
    initial=false;controls.update();wake();
  }
  // ── Idle camera ───────────────────────────────────────────────────────
  // On the hero the view is never quite still: it breathes about a degree
  // around wherever it rests. If the visitor turns the silk and lets go, it
  // waits, then eases to the nearest composed pose so the lockup is framed
  // cleanly again. With the system open the visitor keeps full control.
  const restPoses=[direction.clone(),new T.Vector3(-.66,.15,-.74).normalize(),new T.Vector3(-.12,.19,-.97).normalize()];
  const breath={theta:0,phi:0,level:0},idleView=new T.Spherical(),idleOffset=new T.Vector3();let poseEase=null,viewMoved=false;
  const playSilk=document.createElement('button');
  playSilk.type='button';playSilk.className='silk-play';playSilk.textContent='In Motion';
  section.querySelector('.copy a').before(playSilk);
  const track=new T.Vector3();

  // ── Silk in motion ────────────────────────────────────────────────────
  // One unbroken descent, from the whole drape to a single opening between two
  // threads: about four thousand times closer. The sculpture hands over to a
  // woven structure that shares its threads, its position and its camera.
  const THREAD=.00215,DEEPEST=.0027,ACROSS=21100/(2*Math.PI),DOWN=9650/(2*Math.PI);
  // Scale: the drape is read as one metre of silk, so a thread is about 0.3 mm.
  const METRES=1/7.2;
  // One unbroken flyover: a low sweep across the drape, a long gradual descent,
  // one close pass over the fibres, and a climb back out to the whole silk.
  // Seconds, and how deep the lens is at each.
  const FILM_KEYS=[[0,0],[3,.03],[6.4,.20],[9.6,.50],[12.3,.79],[13.5,.875],[14.5,.80],[16.6,.48],[19.3,.18],[21.8,.03],[23.6,0]],FILM_END=24.6;
  const filmSlope=FILM_KEYS.map((k,i)=>{if(!i||i===FILM_KEYS.length-1)return 0;const [t0,q0]=FILM_KEYS[i-1],[t1,q1]=k,[t2,q2]=FILM_KEYS[i+1],a=(q1-q0)/(t1-t0),b=(q2-q1)/(t2-t1);return a*b<=0?0:2*a*b/(a+b);});
  function filmDepth(t){let i=0;while(i<FILM_KEYS.length-2&&t>FILM_KEYS[i+1][0])i++;const [t0,q0]=FILM_KEYS[i],[t1,q1]=FILM_KEYS[i+1],h=t1-t0,x=T.MathUtils.clamp((t-t0)/h,0,1),x2=x*x,x3=x2*x;
    return q0*(2*x3-3*x2+1)+h*filmSlope[i]*(x3-2*x2+x)+q1*(3*x2-2*x3)+h*filmSlope[i+1]*(x3-x2);}
  // Averaged over a moment either side, so the climb and descent have no corners.
  function softDepth(t){let sum=0;for(let i=-3;i<=3;i++)sum+=filmDepth(t+i*.3)*(4-Math.abs(i));return sum/16;}
  let micro=null,microQuad=null,microLoad=null,microLevel=0,dive=null,leaving=0;
  function inside(){return microLevel>.999;}
  function loadMicro(){return microLoad??=import('./fabric-micro.js?v=27').then(async({createMicro})=>{
    micro=createMicro(T,{light:tier.light,targetType});micro.setSize(hdr.width,hdr.height);
    microQuad=new T.Mesh(new T.PlaneGeometry(2,2),micro.lens);microQuad.frustumCulled=false;microQuad.renderOrder=50;microQuad.visible=false;
    // Build the shaders before they are needed, so the descent never stutters.
    const warm=new T.Scene();for(const m of [micro.weave,micro.settle,micro.lens]){const q=new T.Mesh(microQuad.geometry,m);q.frustumCulled=false;warm.add(q);}
    const before=renderer.getRenderTarget();renderer.setRenderTarget(micro.target);const ready=renderer.compileAsync?.(warm,camera);renderer.setRenderTarget(before);await Promise.race([ready,new Promise(r=>setTimeout(r,2500))]);
    // One unseen drawing of each, for the same reason.
    micro.render(pass,0);micro.lens.uniforms.uAlpha.value=0;microQuad.visible=true;pass(micro.lens,hdr);microQuad.visible=false;fsQuad.material=downMaterial;renderer.setRenderTarget(before);
    scene.add(microQuad);
  }).catch(error=>{microLoad=null;throw error;});}
  const spot={P:new T.Vector3(),du:new T.Vector3(),dv:new T.Vector3(),x:new T.Vector3(),y:new T.Vector3(),n:new T.Vector3(),flip:1};
  function clothPoint(u,v,out){
    const x=T.MathUtils.clamp(u,0,.999999)*NX,y=T.MathUtils.clamp(v,0,.999999)*NY,c=Math.floor(x),w=Math.floor(y),a=x-c,b=y-w,n=index(c,w);out.set(0,0,0);
    for(const [k,f] of [[n,(1-a)*(1-b)],[n+1,a*(1-b)],[n+NX+1,(1-a)*b],[n+NX+2,a*b]]){out.x+=positions[k*3]*f;out.y+=positions[k*3+1]*f;out.z+=positions[k*3+2]*f;}
    return rig.localToWorld(out);
  }
  const probeA=new T.Vector3(),probeB=new T.Vector3();
  function readSpot(u,v,toEye){
    clothPoint(u,v,spot.P);const eu=1.6/NX,ev=1.6/NY;
    spot.du.copy(clothPoint(u+eu,v,probeA)).sub(clothPoint(u-eu,v,probeB)).multiplyScalar(1/(2*eu));
    spot.dv.copy(clothPoint(u,v+ev,probeA)).sub(clothPoint(u,v-ev,probeB)).multiplyScalar(1/(2*ev));
    spot.n.crossVectors(spot.du,spot.dv).normalize();
    // Always describe the face that looks at the visitor.
    if(toEye)spot.flip=spot.n.dot(toEye)<0?-1:1;
    spot.n.multiplyScalar(spot.flip);spot.y.copy(spot.dv).addScaledVector(spot.n,-spot.dv.dot(spot.n)).normalize();spot.x.crossVectors(spot.y,spot.n);
    return spot;
  }
  // ── The controls ──────────────────────────────────────────────────────
  // Nothing is named or measured. The film plays by itself; a drag, scroll or
  // pinch takes it over; the light behind the silk is the visitor's to choose.
  const bar=document.createElement('div');bar.className='silk-bar';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','Silk in motion');
  bar.innerHTML='<div class="silk-lights" role="group" aria-label="Light behind the silk"></div><p class="silk-hint"></p><button type="button" class="silk-again">Continue</button><button type="button" class="silk-close">Close</button>';
  section.append(bar);
  const lightsRow=bar.querySelector('.silk-lights'),filmHint=bar.querySelector('.silk-hint'),again=bar.querySelector('.silk-again'),closeSilk=bar.querySelector('.silk-close');
  const behindGoal=new T.Vector3(.050,.125,.36),LIGHTS={Blue:[.050,.125,.36],Moon:[.16,.21,.32],Gold:[.34,.17,.045]};let lightNow='Blue';
  function backlight(name){if(!LIGHTS[name])return;lightNow=name;behindGoal.set(...LIGHTS[name]);section.querySelectorAll('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.light===name)));}
  for(const name in LIGHTS){const b=document.createElement('button');b.type='button';b.dataset.light=name;b.innerHTML='<i></i>'+name;b.addEventListener('click',()=>{backlight(name);wake();});lightsRow.append(b);}
  backlight('Blue');
  // film: playing. explore: the visitor has taken over. after: the film has ended.
  let silkMode='',archived=false;
  function setMode(mode){
    silkMode=mode;bar.hidden=!mode;section.dataset.silk=mode;document.body.classList.toggle('silk-shot',!!mode);
    again.textContent=mode==='after'?'Play again':'Continue';again.hidden=mode==='explore'&&!dive?.film;
    filmHint.textContent=mode==='film'?'Drag to explore':mode==='explore'?'Drag to glide across the silk':'';
  }
  const speak=(q,depth)=>window.dispatchEvent(new CustomEvent('fabric:depth',{detail:{q,depth}}));
  function travel(q){if(!dive)return;takeOver();dive.goal=T.MathUtils.clamp(q,0,1.13);dive.cap=.42;dive.leaving=false;if(q>1)dive.snapWant=1;wake();}
  // From film to visitor, without a jump: the lens stays exactly where it is.
  function takeOver(){const d=dive;if(!d?.film||d.film.held)return;d.film.held=true;d.goal=T.MathUtils.clamp(d.q,0,.985);d.vel=0;d.uGoal=d.u;d.vGoal=d.v;d.snapWant=0;setMode('explore');wake();}
  function resumeFilm(){
    const d=dive;if(!d?.film)return;const f=d.film;
    f.dq=d.q-softDepth(f.t);f.held=false;f.since=0;f.u=d.u;f.v=d.v;d.leaving=false;setMode('film');wake();
  }
  async function startDive(at,goal=.985,film=false){
    if(galaxy||dive||mapState&&!mapState.lesson)return;
    try{await loadMicro();}catch{return;}
    if(galaxy||dive||mapState&&!mapState.lesson)return;
    // In the lesson the same lens travels, but the lesson keeps the page.
    const lesson=!!mapState;if(!lesson)window.scrollTo({top:0,behavior:'instant'});
    let point=at;
    if(!point){const r=canvas.getBoundingClientRect(),spots=portraitLift>0?[[.60,.42],[.55,.40],[.62,.46]]:[[.60,.52],[.56,.50],[.64,.58],[.50,.55]];for(const [x,y] of spots){point=surfaceAt(r.left+r.width*x,r.top+(r.height-(lesson?panelLift:0))*y);if(point)break;}}
    point??={u:.42,v:.55};
    // Stay clear of the gathers and hems, where the cloth is too tightly folded to enter.
    const u=T.MathUtils.clamp(point.u,.05,.95),v=T.MathUtils.clamp(point.v,.05,.95);
    arrival=null;poseEase=null;viewMoved=false;reframe=null;
    const eyeDir=camera.position.clone().sub(clothPoint(u,v,probeA).clone());readSpot(u,v,eyeDir);
    dive={lesson,air:1,rest:0,deep:DEEPEST*Math.max(1,.86/(width/height)),q:0,vel:0,goal,cap:.105,u,v,uGoal:u,vGoal:v,snap:0,snapWant:1,t:0,position:camera.position.clone(),target:controls.target.clone(),D0:eyeDir.length(),dir0:eyeDir.normalize(),up:new T.Vector3(0,1,0),
      tiltX:0,tiltY:0,hand:0,handX:0,handY:0,px:0,py:0,leaving:false,many:film?0:.55,pulse:null,blend:film?1:0,film:null};
    if(film&&!reduced.matches){dive.film={t:0,u,v,dq:0,since:9,held:false,gust:false};backlight('Blue');}else if(film)dive.goal=.68;
    dive.along=spot.y.dot(probeA.set(0,1,0))<0?-1:1;
    controls.enabled=false;document.body.classList.add('silk-dive');if(!lesson)setMode(dive.film?'film':'explore');
    if(paused&&!reduced.matches){paused=false;label();}
    if(!lesson)closeSilk.focus({preventScroll:true});speak(0,true);wake();
  }
  function leaveDive(){if(!dive)return;if(dive.q>1)return;takeOver();if(!dive.lesson)setMode('explore');dive.goal=0;dive.cap=.62;dive.leaving=true;dive.snapWant=0;wake();}
  function endDive(through,stay=false,home=false){
    const d=dive;dive=null;setFine(false);material.uniforms.uClose.value=0;controls.enabled=true;document.body.classList.remove('silk-dive');speak(0,false);
    // The idle breathing starts again from nothing, so the landing has no step in it.
    breath.theta=breath.phi=breath.level=0;
    camera.up.set(0,1,0);if(portraitLift)mobileFrame(1);else if(d.lesson&&panelLift)camera.setViewOffset(width,height,0,panelLift/2,width,height);fingers.clear();section.dataset.clothDragging='false';
    if(through){
      // On the far side of the cloth is the same night, and the silk again.
      controls.target.set(0,.10,0);camera.position.copy(controls.target).addScaledVector(direction,homeDistance);camera.lookAt(controls.target);
      if(!reduced.matches){material.uniforms.uReveal.value=.0001;mountedAt=performance.now()+350;arrival=true;}
      leaving=1;setMode('after');
    }else if(stay){controls.target.copy(home?d.target:lookAt);if(home)camera.position.copy(d.position);leaving=0;microLevel=0;viewMoved=true;setMode('after');}
    else{controls.target.copy(d.target);camera.position.copy(d.position);leaving=0;microLevel=0;viewMoved=true;setMode('');}
    if(d.lesson&&mapState)frameTool(mapState.focus);
    controls.update();if(!d.lesson&&!silkMode&&(document.activeElement===document.body||bar.contains(document.activeElement)))playSilk.focus({preventScroll:true});idleSince=performance.now();wake();
  }
  function closeAfter(){if(silkMode!=='after')return;setMode('');viewMoved=true;idleSince=performance.now();playSilk.focus({preventScroll:true});wake();}
  function fadeMicro(dt){
    if(!dive&&microLevel>0){microLevel=leaving?Math.max(0,microLevel-dt/1.5):0;if(micro)micro.uniforms.uTime.value+=dt;}
    if(microQuad){microQuad.visible=microLevel>.002;micro.lens.uniforms.uAlpha.value=microLevel*microLevel*(3-2*microLevel);}
    // Seen whole, the drape needs a stronger lamp for moonlight and gold to read.
    const whole=1+(lightNow==='Gold'?1.15:lightNow==='Moon'?.9:0)*(dive?1-T.MathUtils.smoothstep(dive.q,.05,.35):1);
    material.uniforms.uBehind.value.lerp(track.copy(behindGoal).multiplyScalar(whole),reduced.matches?1:1-Math.exp(-dt*1.3));
  }
  const diveDir=new T.Vector3(),microDir=new T.Vector3(),lookAt=new T.Vector3(),upNow=new T.Vector3(),axisX=new T.Vector3(),axisY=new T.Vector3(),axisZ=new T.Vector3();
  const toLocal=(v,out)=>out.set(v.dot(spot.x),v.dot(spot.y),v.dot(spot.n));
  // ── A still view ──────────────────────────────────────────────────────
  // When the visitor asks for stillness and the lens has come to rest, the air
  // eases to nothing. Then every frame adds one more finely shifted drawing of
  // the same threads, until the smallest fibres are resolved. Any movement,
  // light or touch returns at once to the living view. The film never holds.
  let stillWanted=false,held=0,seen=null;
  const HOLD=tier.light?40:96;
  function setFine(on){
    if(fine===on)return;fine=on;held=0;seen=null;if(micro)micro.hold(on);
    const next=pixelRatio(width,height);if(Math.abs(next/renderer.getPixelRatio()-1)>.04)renderer.setPixelRatio(next);resizeTargets();
  }
  function settleAir(dt){
    const d=dive,calm=!d.film||d.film.held,resting=calm&&!d.leaving&&!fingers.size&&Math.abs(d.goal-d.q)<.006&&Math.abs(d.vel)<.004&&Math.hypot((d.uGoal-d.u)*ACROSS,(d.vGoal-d.v)*DOWN)<.02;
    d.rest=resting?d.rest+dt:0;
    const quiet=paused||reduced.matches||stillWanted,want=calm&&quiet&&d.rest>.3?0:1;
    d.air=want?Math.min(1,d.air+dt*1.2):d.air*Math.exp(-dt*2.2);if(d.air<.004)d.air=0;
    // The last hair of travel is finished before the hold, never cut short.
    const settled=Math.abs(d.goal-d.q)<.0007&&Math.abs(d.vel)<.0006;
    setFine(quiet&&!d.air&&microLevel>.02&&d.rest>.6&&(fine||settled));
    if(fine){d.q=d.goal;d.vel=0;d.u=d.uGoal;d.v=d.vGoal;}
  }
  // True only while nothing in the picture has changed since the hold began.
  function holding(){
    if(!fine||!dive)return 0;const U=micro.uniforms,now=[],hair=Math.max(4e-4,U.uPixel.value*U.uRo.value.length()*.15);
    for(const k of ['uRo','uRight','uUp','uForward','uKey','uTint','uGlow','uHand','uBase'])now.push(...U[k].value.toArray());
    for(const k of ['uTime','uGust','uPulse','uMany','uMood','uDetail','uOpen','uGold'])now.push(U[k].value);
    if(!seen||now.some((v,i)=>Math.abs(v-seen[i])>(i<3?hair:i>17&&i<21?.003:4e-4))){seen=now;held=0;}
    return held=Math.min(HOLD+1,held+1);
  }
  function advanceDive(dt){
    const d=dive,smooth=T.MathUtils.smoothstep;settleAir(dt);d.t+=dt*d.air;
    const film=d.film&&!d.film.held?d.film:null;d.blend+=((film?1:0)-d.blend)*(1-Math.exp(-dt*1.5));
    if(film){
      if(!paused){film.t+=dt;film.since+=dt;}
      const t=film.t,was=d.q;d.q=softDepth(t)+film.dq*(1-smooth(film.since,0,2.4));d.vel=dt>0?(d.q-was)/dt:0;d.goal=.7;d.snapWant=0;
      d.px=d.py=0;d.hovering=false;
      // The pass follows the gold thread, in thread spacings per second.
      // Ground speed follows height, so the silk always passes at the same calm rate.
      if(!paused){const D=d.D0*Math.pow(d.deep/d.D0,d.q),pace=.30*D*smooth(t,3.5,9)*(1-smooth(t,17.1,20.6)),run=T.MathUtils.lerp(Math.max(1.5,spot.dv.length()),THREAD*DOWN,microLevel);film.v+=d.along*pace*dt/run;
        // The flight line settles over the gold thread.
        if(d.gold!==undefined)film.u+=((d.gold-.42)*spot.flip/ACROSS-film.u)*(1-Math.exp(-dt*.9*smooth(t,8.6,11)));}
      d.u=d.uGoal=film.u;d.v=d.vGoal=T.MathUtils.clamp(film.v,.02,.98);
      const many=smooth(t,10.2,15);d.many=Math.max(d.many,many);
      if(!film.gust&&t>11.6){film.gust=true;gustLoop.at=0;gustUntil=performance.now()+2600;window.dispatchEvent(new CustomEvent('fabric:gust'));}
      // The light behind changes with the pass: blue, moonlight, gold, and blue again.
      const name=t<11.4?'Blue':t<13?'Moon':t<16.2?'Gold':'Blue';if(film.light!==name){film.light=name;backlight(name);}
    }else{
    // Speed is even in scale, not in distance: every second is the same number of times closer.
    const want=T.MathUtils.clamp((d.goal-d.q)*1.7,-d.cap,d.cap);
    if(reduced.matches){d.q=d.goal;d.vel=0;}else{d.vel+=(want-d.vel)*(1-Math.exp(-dt*2.6));d.q+=d.vel*dt;}
    if(!d.leaving)d.many=Math.max(d.many,.55);
    // Asked for the threads, the lens comes down beside the gold one, on any screen.
    if(d.onGold&&d.gold!==undefined&&Math.abs(spot.flip*d.u*ACROSS-d.gold)<4)d.uGoal=(d.gold-.5)*spot.flip/ACROSS;
    }
    d.q=T.MathUtils.clamp(d.q,0,1.13);
    if(film&&film.t>=FILM_END){endDive(false,true,true);return;}
    if(d.leaving&&d.q<.006){endDive(false);return;}
    if(d.q>1.118){endDive(true);return;}
    const glide=1-Math.exp(-dt*7);d.u+=(d.uGoal-d.u)*glide;d.v+=(d.vGoal-d.v)*glide;
    d.tiltX+=(d.px-d.tiltX)*(1-Math.exp(-dt*2.2));d.tiltY+=(d.py-d.tiltY)*(1-Math.exp(-dt*2.2));
    d.snap+=(((d.goal>1||d.snapWant)?1:0)-d.snap)*(1-Math.exp(-dt*(d.goal>1?3:1.2)));
    readSpot(d.u,d.v);
    // Among the threads the lens rides one steady plane, so a fold passing
    // through the sculpture above can never tip the view.
    const steady=d.film?1:smooth(d.q,.20,.34);d.hold??={n:spot.n.clone(),y:spot.y.clone()};
    // The film keeps one slowly settled horizon from its descent to its landing.
    if(d.film){if(d.q>.30)d.settled=true;if(!d.settled){const k=1-Math.exp(-dt*1.1);if(spot.n.dot(d.hold.n)>.2)d.hold.n.lerp(spot.n,k).normalize();if(spot.y.dot(d.hold.y)>.2)d.hold.y.lerp(spot.y,k).normalize();}}
    else if(steady<1){if(steady<=0){d.hold.n.copy(spot.n);d.hold.y.copy(spot.y);}else{const k=(1-Math.exp(-dt*5))*(1-steady);d.hold.n.lerp(spot.n,k).normalize();d.hold.y.lerp(spot.y,k);}}
    if(steady>0){spot.n.lerp(d.hold.n,steady).normalize();spot.y.lerp(d.hold.y,steady).addScaledVector(spot.n,-spot.y.dot(spot.n)).normalize();spot.x.crossVectors(spot.y,spot.n);}
    const q=Math.min(1,d.q),D=d.D0*Math.pow(d.deep/d.D0,q),past=Math.max(0,d.q-1)/.118;
    // From wherever the visitor stood, turn gently to a raking view across the threads, then straight into the opening.
    const lowPass=d.blend,arc=d.film?.t??0;
    const turn=T.MathUtils.lerp(smooth(q,.24,.62),T.MathUtils.smootherstep(q,.14,.70),d.film?1:0),leanRest=.74*(1-smooth(q,.60,.99)*.55)*(1-smooth(d.q,.955,1.0)*(d.goal>1?1:.62)),lean=T.MathUtils.lerp(leanRest,1.00-.16*T.MathUtils.smootherstep(q,.62,.88),lowPass),spin=T.MathUtils.lerp(2.25+.16*Math.sin(d.t*.07),2.10-1.00*T.MathUtils.smootherstep(arc,6,18.6),lowPass);
    microDir.copy(spot.n).multiplyScalar(Math.cos(lean)).addScaledVector(spot.x,Math.sin(lean)*Math.cos(spin)+d.tiltX*.16*turn).addScaledVector(spot.y,Math.sin(lean)*Math.sin(spin)+d.tiltY*.13*turn).normalize();
    diveDir.copy(d.dir0);
    // In from one side, out by the other: a banked arc over the peaks, never a retraced path.
    const S=T.MathUtils.smootherstep,sweepIn=S(arc,0,5.5)*(1-S(arc,5.5,12)),sweepOut=S(arc,12.9,18.1)*(1-S(arc,18.1,23.6));
    if(d.film){diveDir.applyAxisAngle(probeA.set(0,1,0),d.blend*(-.42*sweepIn+.46*sweepOut));diveDir.y-=d.blend*.10*(sweepIn+sweepOut);diveDir.normalize();}
    diveDir.lerp(microDir,turn).normalize();
    if(d.film){
      // The lens rides an averaged surface, so ripples in the cloth never shake it.
      d.ground??=spot.P.clone();d.ground.lerp(spot.P,1-Math.exp(-dt*3.2));d.start??=d.position.clone().addScaledVector(d.dir0,-d.D0);
      const near=S(q,0,.34),truck=d.blend*(-.80*sweepIn+.80*sweepOut)*(1-near*.8);
      probeB.set(d.dir0.z,0,-d.dir0.x).normalize().multiplyScalar(truck*Math.min(1,width/height));
      upNow.copy(d.start).lerp(d.ground,near);
      camera.position.copy(upNow).addScaledVector(diveDir,D).add(probeB);
      lookAt.copy(d.target).lerp(upNow,near).add(probeB);
    }else{
    camera.position.copy(spot.P).addScaledVector(diveDir,D);
    lookAt.copy(d.target).lerp(spot.P,smooth(q,0,.26));
    }
    upNow.set(0,1,0).lerp((d.film?d.along<0:spot.y.dot(probeA.set(0,1,0))<0)?probeB.copy(spot.y).negate():spot.y,turn).normalize();camera.up.copy(upNow);
    if(portraitLift)mobileFrame(1-smooth(q,.02,.22));else if(d.lesson&&panelLift)camera.setViewOffset(width,height,0,panelLift/2*(1-smooth(q,.02,.22)),width,height);
    camera.lookAt(lookAt);camera.updateMatrixWorld();
    material.uniforms.uClose.value=smooth(q,.03,.24);
    microLevel=1-T.MathUtils.smootherstep(Math.log(D),Math.log(.17),Math.log(.50));
    const threads=D/THREAD,U=micro.uniforms;
    // Shared coordinates: the same thread numbers as the cloth itself.
    let X=spot.flip*d.u*ACROSS,Y=d.v*DOWN;
    const k=d.snap*smooth(q,.80,.97);X+=(Math.floor(X)+.5-X)*k;Y+=(Math.floor(Y)+.5-Y)*k;
    // The weave keeps one origin while the lens glides, so nothing in it can jump.
    if(d.bx===undefined||Math.abs(X-d.bx)>160||Math.abs(Y-d.by)>160){d.bx=2*Math.floor(X/2);d.by=2*Math.floor(Y/2);}
    const bx=d.bx,by=d.by;U.uBase.value.set(bx,by);
    if(d.gold===undefined)d.gold=2*Math.floor(X/2)+2;U.uGold.value=d.gold;
    axisX.setFromMatrixColumn(camera.matrixWorld,0);axisY.setFromMatrixColumn(camera.matrixWorld,1);axisZ.setFromMatrixColumn(camera.matrixWorld,2).negate();
    toLocal(axisX,U.uRight.value);toLocal(axisY,U.uUp.value);toLocal(axisZ,U.uForward.value);
    toLocal(diveDir,U.uRo.value).multiplyScalar(threads*(1-past*4.2));U.uRo.value.x+=X-bx;U.uRo.value.y+=Y-by;
    const tan=Math.tan(T.MathUtils.degToRad(camera.fov/2)),aspect=width/height;
    U.uFrame.value.set(tan*aspect,tan,0,0);U.uPixel.value=2*tan/micro.target.height;U.uTime.value+=paused?0:dt*d.air;U.uDetail.value=1-smooth(threads,14,95);U.uOpen.value=1-smooth(threads,7,52);
    U.uGust.value=gustLevel*(paused?0:d.air);
    // Only the fibres are drawn finer. The weave stays silk: smoother when still, never harder.
    U.uFine.value=fine?U.uOpen.value:0;
    // One gold light runs just ahead of the lens. Later, others wake around it.
    if(d.pulse===null)d.pulse=Y-d.along*4.5;
    if(!paused){const lead=d.along*(d.film&&d.film.t<10?2.2:0)+Y,pull=film?T.MathUtils.clamp((lead-d.pulse)*d.along*.55,-1.2,2.2):0;d.pulse+=d.along*((film?2.15*smooth(film.t,5,8.2):2.6)+pull)*dt*d.air;}
    // In the film the light comes up from behind, passes the lens at its closest, and runs on.
    if(film){const D0=Math.max(4,threads*.55);d.pulse=Y+d.along*D0*T.MathUtils.lerp(-1.1,1.5,smooth(film.t,10.4,16));}
    U.uPulse.value=((d.pulse%36)+36)%36;U.uWay.value=d.along;U.uMany.value=d.many;d.mood=(d.mood??0)+((d.leaving?0:smooth(q,.44,.68)*(1-smooth(q,.90,.985)*.75))-(d.mood??0))*(1-Math.exp(-dt*2.5));U.uMood.value=d.mood;U.uHeart.value.set(d.gold,Y);    U.uTint.value.copy(lightTint);U.uGlow.value.copy(material.uniforms.uBehind.value).multiplyScalar(.80);
    const slope=Math.max(.15,-U.uForward.value.z);U.uFocus.value=Math.max(.35,(U.uRo.value.z-.14)/slope);
    U.uLens.value=T.MathUtils.lerp(1.7,2.5,smooth(q,.55,.95))*(1-smooth(past,0,.35)*.7)*(d.film?.72:1);micro.lens.uniforms.uRadius.value=micro.target.height*.017;
    U.uKey.value.copy(U.uRight.value).multiplyScalar(-.55+d.tiltX*.75).addScaledVector(U.uUp.value,.62+d.tiltY*.55).addScaledVector(U.uForward.value,-.55).normalize();
    // The hand's lamp, where the pointer's ray meets the cloth.
    d.hand+=((d.hovering?1:0)-d.hand)*(1-Math.exp(-dt*2.4));
    probeA.copy(U.uForward.value).addScaledVector(U.uRight.value,d.px*tan*aspect).addScaledVector(U.uUp.value,d.py*tan);
    if(probeA.z<-.05){const reach=-U.uRo.value.z/probeA.z,hx=U.uRo.value.x+probeA.x*reach+bx,hy=U.uRo.value.y+probeA.y*reach+by;const f=1-Math.exp(-dt*6);if(d.hand<.03){d.handX=hx;d.handY=hy;}d.handX+=(hx-d.handX)*f;d.handY+=(hy-d.handY)*f;}
    U.uHand.value.set(d.handX-bx,d.handY-by,Math.max(.45,threads*.13),d.hand*.62);
    section.dataset.depth=d.q.toFixed(3);
    if((d.told=(d.told||0)+dt)>.12){d.told=0;speak(d.q,true);}
  }
  // ── The contract for on-page controls (js/fabric-controls.js) ─────────
  // Everything outside this file moves the fabric through these few calls, so a
  // future version can replace the whole scene and keep the same controls.
  function seek(q){
    if(galaxy||mapState&&!mapState.lesson)return false;
    q=T.MathUtils.clamp(q,0,.985);
    if(q<.03){if(dive){leaveDive();if(dive)dive.cap=.22;}else closeAfter();return true;}
    if(!dive){startDive(null,q).then(()=>{if(dive&&!dive.film)dive.onGold=q>.6;});return true;}
    travel(q);if(dive){dive.cap=.12;dive.onGold=q>.6;}return true;
  }
  function movement(level){
    const k=T.MathUtils.clamp(level,0,2);stillWanted=k<.05;motionSettings.strength=Math.round(motionDefaults.strength*k);motionSettings.speed=Math.round(motionDefaults.speed*(.45+.55*Math.min(k,1.6)));
    for(const {key,input,output} of settingInputs){input.value=String(motionSettings[key]);output.textContent=motionSettings[key]+'%';}wake();
  }
  // While an earlier version covers the stage, this one rests.
  function standAside(on){archived=on;if(on){if(dive)endDive(false);setMode('');suspend();}else wake();}
  window.oslFabric={seek,light:name=>{backlight(name);wake();},movement,rest:standAside,warm:()=>loadMicro().catch(()=>{}),get ready(){return !galaxy&&!mapState;},get depth(){return dive?dive.q:0;},get lightName(){return lightNow;}};
  window.dispatchEvent(new CustomEvent('fabric:ready'));
  playSilk.addEventListener('click',()=>startDive(null,.985,true));for(const type of ['pointerenter','focus'])playSilk.addEventListener(type,()=>{loadMicro().catch(()=>{});},{once:true});
  closeSilk.addEventListener('click',()=>dive?leaveDive():closeAfter());
  again.addEventListener('click',()=>{if(dive?.film)resumeFilm();else if(!dive)startDive(null,.985,true);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dive&&silkMode==='after'){e.preventDefault();closeAfter();}});
  document.addEventListener('keydown',e=>{if(!dive)return;
    if(e.key==='Escape'){e.preventDefault();if(dive.lesson)e.stopPropagation();leaveDive();return;}
    if(['+','=','-','_'].includes(e.key)){e.preventDefault();e.stopPropagation();travel(dive.goal+(e.key==='-'||e.key==='_'?-.06:.06));}
    else if(e.key.startsWith('Arrow')&&!e.target.closest?.('[data-keys=own]')){e.preventDefault();e.stopPropagation();slide(e.key==='ArrowLeft'?90:e.key==='ArrowRight'?-90:0,e.key==='ArrowUp'?90:e.key==='ArrowDown'?-90:0);}
  },{capture:true});
  // Scrolling goes closer while the film or the view it leaves is open. Pinching over the silk
  // opens it at that point. Ordinary scrolling on the page is untouched.
  section.addEventListener('wheel',e=>{
    if(dive){e.preventDefault();const unit=e.deltaMode===1?18:1;travel(dive.goal+(e.ctrlKey?-e.deltaY*.0045:e.deltaY*unit*.00042));return;}
    if((e.ctrlKey||silkMode==='after')&&e.target===canvas&&!mapState&&!galaxy){e.preventDefault();if(e.deltaY<0){const p=surfaceAt(e.clientX,e.clientY);if(p)startDive(p,.30);}else if(!e.ctrlKey){const p=surfaceAt(e.clientX,e.clientY);if(p)startDive(p,.30);}}
  },{passive:false});
  canvas.addEventListener('dblclick',e=>{if(dive||mapState||galaxy)return;const p=surfaceAt(e.clientX,e.clientY);if(p)startDive(p,.70);});
  // Drag glides across the cloth, at the scale you are looking at.
  function slide(dx,dy){
    const d=dive;if(!d)return;takeOver();const scale=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*d.D0*Math.pow(d.deep/d.D0,Math.min(1,d.q))/height;
    if(d.snap>.02){const k=d.snap*T.MathUtils.smoothstep(Math.min(1,d.q),.80,.97),X=spot.flip*d.u*ACROSS,Y=d.v*DOWN;d.u=d.uGoal=(X+(Math.floor(X)+.5-X)*k)*spot.flip/ACROSS;d.v=d.vGoal=(Y+(Math.floor(Y)+.5-Y)*k)/DOWN;}
    d.snap=0;d.snapWant=0;d.onGold=false;
    probeA.setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(-dx*scale);probeB.setFromMatrixColumn(camera.matrixWorld,1).multiplyScalar(dy*scale);probeA.add(probeB);
    // Deep down, move by whole thread spacings; higher up, by the cloth's own stretch.
    const deep=microLevel,ru=T.MathUtils.lerp(spot.du.length(),THREAD*ACROSS,deep),rv=T.MathUtils.lerp(spot.dv.length(),THREAD*DOWN,deep);
    d.uGoal=T.MathUtils.clamp(d.uGoal+probeA.dot(spot.x)*spot.flip/ru,.04,.96);d.vGoal=T.MathUtils.clamp(d.vGoal+probeA.dot(spot.y)/rv,.04,.96);wake();
  }
  const fingers=new Map();let spread=0;
  canvas.addEventListener('pointerdown',e=>{if(!dive)return;
    // Still over the whole drape: a drag simply turns the silk, as it always has.
    if(dive.film&&!dive.film.held&&dive.q<.075){endDive(false,true);return;}
    e.stopImmediatePropagation();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);spread=0;section.dataset.clothDragging='true';},{capture:true});
  canvas.addEventListener('pointermove',e=>{if(!dive)return;
    const r=canvas.getBoundingClientRect();if(e.pointerType!=='touch'&&(!dive.film||dive.film.held)){dive.px=T.MathUtils.clamp((e.clientX-r.left)/r.width*2-1,-1,1);dive.py=T.MathUtils.clamp(1-(e.clientY-r.top)/r.height*2,-1,1);dive.hovering=true;}
    const last=fingers.get(e.pointerId);if(!last)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;last.x=e.clientX;last.y=e.clientY;
    if(fingers.size===2){const [a,b]=[...fingers.values()],now=Math.hypot(a.x-b.x,a.y-b.y);if(spread)travel(dive.goal+Math.log(now/spread)*.17);spread=now;}
    else if(dive.q>.10)slide(dx,dy);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{fingers.delete(e.pointerId);spread=0;if(dive&&!fingers.size)section.dataset.clothDragging='false';});
  canvas.addEventListener('pointerleave',()=>{if(dive)dive.hovering=false;});
  window.addEventListener('resize',()=>{if(dive){const d=dive;endDive(false);d.position=null;resetView();}});
  canvas.addEventListener('webglcontextlost',()=>{if(dive)endDive(false);setMode('');playSilk.hidden=true;});canvas.addEventListener('webglcontextrestored',()=>playSilk.hidden=false);
  function updateIdleCamera(now,dt){
    const calm=!paused&&!reduced.matches&&!interacting&&!galaxy&&!arrival&&!document.body.classList.contains('exploring-system');
    idleView.setFromVector3(idleOffset.copy(camera.position).sub(controls.target));
    if(calm&&viewMoved&&now-idleSince>2200){
      controls.target.lerp(track.set(0,.10,0),1-Math.exp(-dt*1.1));
    }
    if(calm&&viewMoved&&!poseEase&&now-idleSince>9000){
      let best=restPoses[0],bestAngle=Infinity;const facing=idleOffset.clone().normalize();
      for(const pose of restPoses){const angle=facing.angleTo(pose);if(angle<bestAngle){bestAngle=angle;best=pose;}}
      const to=new T.Spherical().setFromVector3(best.clone().multiplyScalar(homeDistance));
      // Take the shorter way round.
      let turn=to.theta-idleView.theta;turn=Math.atan2(Math.sin(turn),Math.cos(turn));
      poseEase={theta:idleView.theta,phi:idleView.phi,radius:idleView.radius,turn,tilt:to.phi-idleView.phi,dolly:to.radius-idleView.radius,start:now};
      breath.theta=breath.phi=breath.level=0;viewMoved=false;
    }
    if(poseEase){
      if(!calm)poseEase=null;
      else{
        const t=Math.min(1,(now-poseEase.start)/3400),e=t*t*t*(t*(t*6-15)+10);
        idleView.theta=poseEase.theta+poseEase.turn*e;idleView.phi=poseEase.phi+poseEase.tilt*e;idleView.radius=poseEase.radius+poseEase.dolly*e;
        camera.position.copy(controls.target).add(idleOffset.setFromSpherical(idleView));if(t>=1)poseEase=null;return;
      }
    }
    breath.level+=((calm&&now-idleSince>2500?1:0)-breath.level)*(1-Math.exp(-dt*.5));
    const clock=material.uniforms.uAmbientTime.value,theta=(portraitLift>0?.032:.063)*Math.sin(clock*.105)*breath.level,phi=.021*Math.sin(clock*.083+1)*breath.level;
    idleView.theta+=theta-breath.theta;idleView.phi=T.MathUtils.clamp(idleView.phi+phi-breath.phi,.22,Math.PI-.22);breath.theta=theta;breath.phi=phi;
    camera.position.copy(controls.target).add(idleOffset.setFromSpherical(idleView));
  }
  function resetView(){if(dive?.lesson){leaveDive();return;}controls.target.set(0,.10,0);camera.position.copy(controls.target).addScaledVector(direction,homeDistance);breath.theta=breath.phi=0;poseEase=null;viewMoved=false;controls.update();activeUntil=performance.now()+2200;wake();}
  reset.addEventListener('click',resetView);
  canvas.addEventListener('keydown',event=>{
    if(event.key==='Home'){event.preventDefault();resetView();return;}
    if(['+','=','-'].includes(event.key)){event.preventDefault();const offset=camera.position.clone().sub(controls.target);const distance=T.MathUtils.clamp(offset.length()*(event.key==='-'?1.12:1/1.12),controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).add(offset.setLength(distance));controls.update();wake();return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();
    const spherical=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    spherical.theta+=event.key==='ArrowLeft'?.10:event.key==='ArrowRight'?-.10:0;spherical.phi=T.MathUtils.clamp(spherical.phi+(event.key==='ArrowUp'?-.08:event.key==='ArrowDown'?.08:0),.22,Math.PI-.22);
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(spherical));controls.update();wake();
  });
  controls.addEventListener('start',()=>{section.dataset.clothDragging='true';activeUntil=performance.now()+3000;wake();});
  controls.addEventListener('change',()=>{activeUntil=performance.now()+1800;wake();});
  controls.addEventListener('end',()=>{section.dataset.clothDragging='false';activeUntil=performance.now()+2400;wake();});

  // ── Sky ───────────────────────────────────────────────────────────────
  // Parallax stars above the shared sky.
  const sky={dusk:{value:reduced.matches||!document.documentElement.classList.contains('ai-intro')?1:0},explore:{value:0}};
  {
    let seed=1704;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
    const COUNT=tier.stars,pos=new Float32Array(COUNT*3),star=new Float32Array(COUNT*3);
    for(let i=0;i<COUNT;i++){
      // A few nearer, softer stars in front of a deeper field.
      // Three depths: a few near, soft stars; a middle field; a far, fine dust.
      // Each shell moves at its own rate as the view orbits.
      const near=i<COUNT*.05,far=i>COUNT*.42,r=near?9+5*rnd():far?44+24*rnd():15+19*Math.pow(rnd(),.7),th=rnd()*6.2832,y=-.15+1.15*rnd(),rr=Math.sqrt(1-y*y);
      pos[i*3]=Math.cos(th)*rr*r;pos[i*3+1]=y*r*.8+1;pos[i*3+2]=Math.sin(th)*rr*r;
      star[i*3]=near?.16+.10*rnd():far?.10+.10*Math.pow(rnd(),2):.07+.12*Math.pow(rnd(),2.5);star[i*3+1]=rnd();star[i*3+2]=rnd()<.08?1:0;
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aStar',new T.BufferAttribute(star,3));
    const field=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
      uniforms:{uTime:material.uniforms.uTime,uPixel:{value:1},uDusk:sky.dusk,uExplore:sky.explore,uBuffer:{value:new T.Vector2(1,1)},uPhone:{value:tier.light&&innerWidth<=700?1:0}},
      vertexShader:`attribute vec3 aStar;uniform float uTime;uniform float uPixel;uniform float uExplore;varying float vAlpha;varying float vGold;varying float vSoft;
        void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
          float depth=-mv.z;gl_PointSize=clamp(aStar.x*uPixel/max(1.,depth),1.3,9.);
          // Farther stars are dimmer; low stars fade so the page edge stays clean navy.
          float far=smoothstep(14.,62.,depth),low=smoothstep(-.03,.13,normalize(position-vec3(0.,1.,0.)).y+uExplore*.34);
          float twinkle=.78+.22*sin(uTime*(.35+aStar.y*.6)+aStar.y*40.);
          vAlpha=mix(.95,.30,far)*low*twinkle;vGold=aStar.z;vSoft=smoothstep(.15,.2,aStar.x);}`,
      fragmentShader:`uniform vec2 uBuffer;uniform float uPhone;uniform float uExplore;varying float vAlpha;varying float vGold;varying float vSoft;
        void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
          vec3 c=mix(vec3(.80,.87,1.),vec3(1.,.84,.55),vGold);
          // The field thins behind the lockup so type always sits on quiet navy.
          vec2 s=gl_FragCoord.xy/uBuffer;
          c*=1.-.8*(1.-uExplore)*mix((1.-smoothstep(.32,.50,s.x))*(1.-smoothstep(.36,.54,s.y)),1.-smoothstep(.34,.56,s.y),uPhone);
          c*=mix(1.,smoothstep(.02,.15,s.y),uExplore);
          // Near stars are slightly out of focus, like a lens resolving the silk.
          float glow=mix(exp(-d*4.)+exp(-d*22.)*.6,exp(-d*2.2)*.42,vSoft);
          gl_FragColor=vec4(c,.70*glow*vAlpha);}`}));
    field.renderOrder=-2;field.frustumCulled=false;skyScene.add(field);
    sky.field=field;
  }
  const raycaster=new T.Raycaster(),pointer=new T.Vector2();let down=null,nodeButtons=[];
  // One temporary label, attached to the actual deformed surface projection.
  let highlightedNode=-1;
  const nodeLabel=document.createElement('div');nodeLabel.className='lumen-node-label';nodeLabel.hidden=true;section.append(nodeLabel);
  function highlightNode(id){
    if(highlightedNode===id)return;
    highlightedNode=id;
    document.querySelectorAll('.method-entry').forEach((entry,i)=>entry.classList.toggle('lumen-node-highlight',i===id));
    nodeLabel.textContent=id>=0?window.OSL_METHOD?.raw[id]?.[0]||nodeButtons[id]?.textContent||'':'';
    holdOrbit();activeUntil=performance.now()+1800;wake();
  }
  function updateNodeLabel(){
    const clip=material.uniforms.uNodeClip.value[highlightedNode];
    nodeLabel.hidden=!clip||clip.w<=0||Math.abs(clip.x)>clip.w||Math.abs(clip.y)>clip.w||Math.abs(clip.z)>clip.w||!document.body.classList.contains('exploring-system');
    if(nodeLabel.hidden)return;
    const r=canvas.getBoundingClientRect(),parent=section.getBoundingClientRect();
    const x=(clip.x/clip.w*.5+.5)*r.width,y=(.5-clip.y/clip.w*.5)*r.height;
    nodeLabel.style.left=`${r.left-parent.left+Math.max(8,Math.min(r.width-nodeLabel.offsetWidth-8,x+12))}px`;
    nodeLabel.style.top=`${r.top-parent.top+Math.max(8,Math.min(r.height-nodeLabel.offsetHeight-8,y-28))}px`;
  }
  function entryIndex(target){return [...document.querySelectorAll('.method-entry')].indexOf(target.closest?.('.method-entry'));}
  document.addEventListener('pointerover',e=>{const id=entryIndex(e.target);if(id>=0)highlightNode(id);});
  document.addEventListener('pointerout',e=>{if(entryIndex(e.target)>=0&&entryIndex(e.relatedTarget||document)!==entryIndex(e.target))highlightNode(entryIndex(document.activeElement));});
  document.addEventListener('focusin',e=>{const id=entryIndex(e.target);if(id>=0)highlightNode(id);});
  document.addEventListener('focusout',e=>{if(entryIndex(e.target)>=0)highlightNode(-1);});
  controls.addEventListener('start',()=>highlightNode(-1));
  canvas.addEventListener('pointerleave',()=>highlightNode(entryIndex(document.activeElement)));
  canvas.addEventListener('pointercancel',()=>{down=null;highlightNode(-1);});
  canvas.addEventListener('keydown',()=>highlightNode(-1));
  function pickNode(e){
    if(dive||!document.body.classList.contains('exploring-system'))return -1;
    const r=canvas.getBoundingClientRect();let closest=-1,distance=e.pointerType==='touch'?22:14;
    pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObject(cloth)[0];if(!hit?.uv)return -1;
    material.uniforms.uNodeClip.value.forEach((clip,i)=>{
      const node=nodeUniforms[i];
      if(clip.w<=0||Math.abs(clip.z)>clip.w||node.z<=0)return;
      // A foreground fold must not make an unrelated rear node selectable.
      if(Math.hypot((hit.uv.x-node.x)*1.65,hit.uv.y-node.y)>.065)return;
      const d=Math.hypot((clip.x/clip.w*.5+.5)*r.width-(e.clientX-r.left),(.5-clip.y/clip.w*.5)*r.height-(e.clientY-r.top));
      if(d<distance){distance=d;closest=i;}
    });
    return closest;
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons||e.pointerType==='touch')return;
    const closest=pickNode(e);
    highlightNode(closest>=0?closest:entryIndex(document.activeElement));
  });
  // Core-path anchors sit on the foreground free panel, not behind its
  // rolled-over lip. Other filtered tool nodes retain their established UVs.
  // Intent below the main gather; disciplines fan across the middle;
  // preservation/publication rise toward the rear gather. Not random scatter.
  const lightPositions=[[.48,.77],[.67,.66],[.35,.75],[.25,.69],[.23,.53],[.33,.46],[.42,.40],[.58,.39],[.68,.44],[.80,.48],[.83,.36],[.81,.68],[.79,.28],[.72,.21],[.62,.27],[.90,.56],[.18,.43],[.54,.90],[.73,.53],[.64,.18]];
  // Editorial chapters, not an execution log. Only one short route plays at
  // once. Retired tools and supporting experiments remain discoverable but
  // are not presented as mandatory stages of the operating workflow.
  // Project the actual animated vertices into the hero's clipping rectangle.
  let mapState=null,reframe=null;
  const lights=document.createElement('div');lights.className='silk-map';
  lights.setAttribute('role','group');lights.setAttribute('aria-label','Instruments on the silk');
  section.append(lights);
  const dots=lightPositions.map((_,i)=>{
    const b=document.createElement('button');b.type='button';
    b.setAttribute('aria-label',window.OSL_METHOD?.raw[i]?.[0]||'Instrument '+(i+1));
    b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('silk-pick',{detail:i})));
    for(const ev of ['pointerenter','focus'])b.addEventListener(ev,()=>highlightNode(i));
    for(const ev of ['pointerleave','blur'])b.addEventListener(ev,()=>highlightNode(-1));
    lights.append(b);return b;
  });
  const axes=new Float32Array(20),farWarp=new T.Vector3(),nearWarp=new T.Vector3();
  function positionLights(){
    if(!mapState)return;
    const r=canvas.getBoundingClientRect(),p=section.getBoundingClientRect();
    dots.forEach((b,i)=>{
      const c=material.uniforms.uNodeClip.value[i];
      const x=r.left-p.left+(.5+.5*c.x/c.w)*r.width,y=r.top-p.top+(.5-.5*c.y/c.w)*r.height;
      b.hidden=c.w<=0||x<10||x>p.width-10||y<10||y>p.height-10;
      if(!b.hidden)b.style.transform='translate3d('+(x-11)+'px,'+(y-11)+'px,0) rotate('+axes[i]+'rad)';
    });
  }
  function frameTool(id,zoom=false){
    if(paused||reduced.matches||interacting)return;
    const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const home=new T.Spherical().setFromVector3(direction);
    const offset=id<0?0:(lightPositions[id][0]-.5)*.52;
    const turn=home.theta+offset-from.theta;
    reframe={from,turn:Math.atan2(Math.sin(turn),Math.cos(turn)),tilt:home.phi-from.phi,
      radius:zoom?.74:id<0?1:.966,t:0,duration:zoom?3.6:1.8};
  }
  function advanceFrame(dt){
    if(!reframe||paused)return;
    const f=reframe;f.t=Math.min(1,f.t+dt/f.duration);
    const u=T.MathUtils.smootherstep(f.t,0,1);
    const pose=new T.Spherical(T.MathUtils.lerp(f.from.radius,homeDistance*f.radius,u),f.from.phi+u*f.tilt,f.from.theta+u*f.turn);
    camera.position.copy(controls.target).add(idleOffset.setFromSpherical(pose));
    if(f.t===1)reframe=null;
  }
  controls.addEventListener('start',()=>reframe=null);
  reset.addEventListener('click',()=>reframe=null);
  document.addEventListener('silk-hover',e=>highlightNode(e.detail));
  document.addEventListener('silk-example',e=>{
    if(paused)pause?.click();
    if(e.detail===1)sendLight(sampleRest(.59,.73));
    else frameTool(8,camera.position.distanceTo(controls.target)>homeDistance*.85);
    wake();
  });
  document.addEventListener('silk-map',e=>{
    const entering=!mapState;
    mapState=e.detail;reframe=null;highlightNode(-1);
    if(dive?.lesson){
      // Another page of the lesson: climb back out. Leaving the lesson: the weave dissolves into the drape.
      if(mapState){leaveDive();dive.cap=.5;}
      else{const seen=reduced.matches?0:microLevel;endDive(false);microLevel=seen;leaving=1;}
    }
    const state=mapState;
    dots.forEach((b,i)=>{
      const selected=state?.focus===i;b.classList.remove('is-arriving');
      b.classList.toggle('is-current',selected);
      b.classList.toggle('is-dim',!!state&&state.ids.length>0&&!selected&&!(state.focus>=0?false:state.ids.includes(i)));
      b.classList.toggle('is-lit',!!state&&(selected||state.focus<0&&state.ids.includes(i)));
      b.setAttribute('aria-pressed',String(selected));
    });
    if(!state||state.focus<0){journeyHoldUntil=0;material.uniforms.uManualSignal.value=-1;resumeAmbient()}
    requestAnimationFrame(()=>{
      if(mapState!==state)return;
      resize();
      if(!state){resetView();return}
      if(entering&&!paused&&!reduced.matches)camera.position.sub(controls.target).normalize().multiplyScalar(homeDistance*1.12).add(controls.target);
      if(!dive)frameTool(state.focus);wake();
    });
    wake();
  });

  const ambientJourneys=[
    {name:'Intent → Judgment → Creation → Output',ids:[0,17,1,12]}
  ];
  let ambientChapter=0;
  const defaultJourney=ambientJourneys[0].ids;let journeyIds=defaultJourney,journeyHoldUntil=0;
  function resumeAmbient(){
    material.uniforms.uElectricSegment.value=-1;
    setJourney(ambientJourneys[ambientChapter].ids);
    section.dataset.lumenChapter=ambientJourneys[ambientChapter].name;
    material.uniforms.uSignalTime.value=0;
  }
  function setJourney(ids){
    journeyIds=ids;
    const points=[[.5,54/80],...ids.map(i=>lightPositions[i]),[98/128,12/80]];
    const count=ids.length===1?0:Math.min(8,points.length-1);material.uniforms.uJourneyCount.value=count;
    for(let i=0;i<count;i++)material.uniforms.uJourney.value[i].set(...points[i],...points[i+1]);
  }
  resumeAmbient();
  document.addEventListener('lumen-journey',event=>{
    const ids=event.detail?.route;if(!Array.isArray(ids)||!ids.length||ids.some(i=>!Number.isInteger(i)||!lightPositions[i]))return;
    const selectedIndex=ids.indexOf(event.detail?.nodeId);
    material.uniforms.uElectricSegment.value=reduced.matches||ids.length<2?-1:Math.max(1,selectedIndex);
    setJourney(ids);section.dataset.lumenChapter='Selected tool';material.uniforms.uManualSignal.value=0;journeyHoldUntil=performance.now()+12000;activeUntil=performance.now()+16000;wake();
  });
  // Record taps on the section's capture phase so a hero-page touch, whose
  // canvas pointerdown is withheld from the orbit controls, can still light the silk.
  section.addEventListener('pointerdown',e=>{if(e.target===canvas)down={x:e.clientX,y:e.clientY};},{capture:true});
  canvas.addEventListener('pointerup',e=>{
    const origin=down;down=null;if(!origin||Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>7)return;
    const nearest=pickNode(e);
    if(nearest>=0)nodeButtons[nearest]?.click();
    else if(!dive||dive.q<.12)sendLight(surfaceAt(e.clientX,e.clientY));
  });
  // A mouse or pen carries a lantern across the silk. Touch has no hover,
  // so on phones the light arrives only with a deliberate tap.
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    hoverEvent=e.buttons?{clear:true}:{x:e.clientX,y:e.clientY};
    activeUntil=Math.max(activeUntil,performance.now()+2600);wake();
  });
  canvas.addEventListener('pointerleave',()=>{hoverEvent={clear:true};activeUntil=Math.max(activeUntil,performance.now()+2600);wake();});
  // A click keeps its lantern; only an actual orbit drag sets it down.
  controls.addEventListener('change',()=>{if(interacting)hoverEvent={clear:true};});
  // Keyboard parity: Enter or Space sends light outward from the input suspension.
  canvas.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();
    sendLight(sampleRest(nodeUniforms[0].x,nodeUniforms[0].y));
  });
  // Existing method buttons remain the semantic source of truth. Their visible
  // decoration is replaced with material-space lights, including selection.
  function syncNodes(){nodeButtons=[...section.querySelectorAll('.woven-node')];
    if(!nodeButtons.length){[0,1,2,3,4].forEach((i)=>nodeUniforms[i].set(.22+i*.14,.36+(i%2)*.2,1,0));return;}
    nodeButtons.slice(0,20).forEach((b,i)=>{
      const selected=mapState?mapState.focus===i:b.getAttribute('aria-pressed')==='true';
      const retired=i===15||i===16;
      nodeUniforms[i].set(...lightPositions[i],i===highlightedNode?1:retired&&!selected?(b.hidden?0:.4):journeyIds.includes(i)?1:b.hidden?.55:1,i===highlightedNode?2:selected?1:0);
    });
  }
  const nodeProjection=new T.Matrix4(),nodeSample=new T.Vector3(),nodeVertex=new T.Vector3();
  function projectNodeLights(){
    camera.updateMatrixWorld();rig.updateWorldMatrix(true,false);
    material.uniforms.uViewProjection.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    nodeProjection.multiplyMatrices(material.uniforms.uViewProjection.value,rig.matrixWorld);
    nodeUniforms.forEach((node,i)=>{
      const x=Math.min(.999999,node.x)*NX,y=Math.min(.999999,node.y)*NY;
      const col=Math.floor(x),row=Math.floor(y),s=x-col,t=y-row,a=row*(NX+1)+col,b=a+1,c=a+NX+1,d=c+1;
      const ids=s+t<=1?[a,c,b]:[b,c,d],weights=s+t<=1?[1-s-t,t,s]:[1-t,1-s,s+t-1];
      nodeSample.set(0,0,0);for(let j=0;j<3;j++)nodeSample.addScaledVector(nodeVertex.fromArray(positions,ids[j]*3),weights[j]);
      if(mapState){
        nearWarp.fromArray(positions,a*3).applyMatrix4(nodeProjection);
        farWarp.fromArray(positions,c*3).applyMatrix4(nodeProjection);
        axes[i]=Math.atan2((nearWarp.y-farWarp.y)*height,(farWarp.x-nearWarp.x)*width);
      }
      material.uniforms.uNodeClip.value[i].set(nodeSample.x,nodeSample.y,nodeSample.z,1).applyMatrix4(nodeProjection);
    });
  }
  // ── HDR pipeline ──────────────────────────────────────────────────────
  // sky → canvas (display-referred) · installation → half-float target with
  // premultiplied coverage · bloom from values above the highlight threshold
  // (gold nodes, anchors, beacons) · one composite: AgX, sRGB, dither.
  const floatTargets=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const targetType=floatTargets?T.HalfFloatType:T.UnsignedByteType;
  const hdr=new T.WebGLRenderTarget(4,4,{type:targetType,samples:tier.samples,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const bloomLevels=tier.light?2:3;
  const bloomDown=Array.from({length:bloomLevels},()=>new T.WebGLRenderTarget(2,2,{type:targetType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}));
  const bloomUp=Array.from({length:bloomLevels-1},()=>new T.WebGLRenderTarget(2,2,{type:targetType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}));
  const fsVertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const passOptions={depthTest:false,depthWrite:false,toneMapped:false};
  const downMaterial=new T.ShaderMaterial({...passOptions,uniforms:{tSrc:{value:null},uTexel:{value:new T.Vector2()},uThreshold:{value:-1}},vertexShader:fsVertex,
    fragmentShader:`uniform sampler2D tSrc;uniform vec2 uTexel;uniform float uThreshold;varying vec2 vUv;
      vec3 pick(vec2 p){vec4 s=texture2D(tSrc,p);if(uThreshold<0.)return s.rgb;
        // Only light brighter than the silk itself feeds the bloom.
        float a=clamp(s.a,0.,1.);vec3 c=s.rgb/max(a,.0001);float m=max(c.r,max(c.g,c.b));
        return min(c*max(0.,m-uThreshold)/max(m,.0001)*a,vec3(6.));}
      void main(){vec2 h=uTexel;
        vec3 c=pick(vUv)*4.+pick(vUv+h)+pick(vUv-h)+pick(vUv+vec2(h.x,-h.y))+pick(vUv+vec2(-h.x,h.y));
        gl_FragColor=vec4(c/8.,1.);}`});
  const upMaterial=new T.ShaderMaterial({...passOptions,uniforms:{tSrc:{value:null},tAdd:{value:null},uTexel:{value:new T.Vector2()}},vertexShader:fsVertex,
    fragmentShader:`uniform sampler2D tSrc;uniform sampler2D tAdd;uniform vec2 uTexel;varying vec2 vUv;
      void main(){vec2 h=uTexel*.5;
        vec3 c=texture2D(tSrc,vUv+vec2(-h.x*2.,0.)).rgb+texture2D(tSrc,vUv+vec2(h.x*2.,0.)).rgb+texture2D(tSrc,vUv+vec2(0.,h.y*2.)).rgb+texture2D(tSrc,vUv+vec2(0.,-h.y*2.)).rgb
          +2.*(texture2D(tSrc,vUv+vec2(-h.x,h.y)).rgb+texture2D(tSrc,vUv+vec2(h.x,h.y)).rgb+texture2D(tSrc,vUv+vec2(h.x,-h.y)).rgb+texture2D(tSrc,vUv+vec2(-h.x,-h.y)).rgb);
        gl_FragColor=vec4(c/12.+texture2D(tAdd,vUv).rgb,1.);}`});
  const composite=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,premultipliedAlpha:true,
    uniforms:{tScene:{value:hdr.texture},tBloom:{value:null},uBloom:{value:floatTargets?.55:0}},vertexShader:fsVertex,
    fragmentShader:`uniform sampler2D tScene;uniform sampler2D tBloom;uniform float uBloom;varying vec2 vUv;
      void main(){vec4 s=texture2D(tScene,vUv);float a=clamp(s.a,0.,1.);
        // Tone-map the surface colour, not its coverage: thin silk stays thin.
        gl_FragColor=vec4(s.rgb/max(a,.0001),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // AgX is deliberately neutral; return a little of the silk's warmth.
        float luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=max(mix(vec3(luma),gl_FragColor.rgb,1.2),0.);
        vec3 glow=min(texture2D(tBloom,vUv).rgb*uBloom,vec3(1.));
        float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        gl_FragColor=vec4(gl_FragColor.rgb*a+glow+(n-.5)/255.*a,a);}`});
  const fsScene=new T.Scene(),fsCamera=new T.Camera(),fsQuad=new T.Mesh(new T.PlaneGeometry(2,2),composite);fsQuad.frustumCulled=false;fsScene.add(fsQuad);
  function resizeTargets(){
    const ratio=renderer.getPixelRatio(),w=Math.max(2,Math.round(width*ratio)),h=Math.max(2,Math.round(height*ratio));
    hdr.setSize(w,h);
    bloomDown.forEach((target,i)=>target.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));
    bloomUp.forEach((target,i)=>target.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));
    micro?.setSize(w,h);
  }
  function pass(material,target){fsQuad.material=material;renderer.setRenderTarget(target);renderer.render(fsScene,fsCamera);}
  function present(){
    if(microQuad?.visible){const n=holding();if(n<=HOLD)micro.render(pass,n?1-1/(n+7):dive?T.MathUtils.clamp(.90-Math.abs(dive.vel)*6,.25,.90):.5,n);section.dataset.still=n>HOLD?'done':n?'settling':'';
      // Finished: the picture stays on the glass, and the machine rests.
      if(n>HOLD&&inside())return;}
    renderer.setRenderTarget(null);renderer.setClearColor(0x000000,0);renderer.render(skyScene,camera);
    renderer.setRenderTarget(hdr);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,camera);
    if(composite.uniforms.uBloom.value>0){
      let source=hdr;
      bloomDown.forEach((target,i)=>{downMaterial.uniforms.tSrc.value=source.texture;downMaterial.uniforms.uTexel.value.set(1/source.width,1/source.height);downMaterial.uniforms.uThreshold.value=i?-1:1.9;pass(downMaterial,target);source=target;});
      for(let i=bloomLevels-2;i>=0;i--){upMaterial.uniforms.tSrc.value=source.texture;upMaterial.uniforms.tAdd.value=bloomDown[i].texture;upMaterial.uniforms.uTexel.value.set(1/source.width,1/source.height);pass(upMaterial,bloomUp[i]);source=bloomUp[i];}
      composite.uniforms.tBloom.value=source.texture;
    }
    renderer.autoClear=false;pass(composite,null);renderer.autoClear=true;renderer.setClearColor(clearColor,1);
  }
  function canRender(){return visible&&!archived&&!document.hidden&&!pageHidden&&!contextLost;}
  let arrivalEntries=[];
  function updateNodeArrivals(){
    const levels=material.uniforms.uNodeArrival.value;levels.fill(0);
    const count=material.uniforms.uJourneyCount.value;
    const duration=Math.max(9,(count-1)*1.65+2.4);
    const phase=material.uniforms.uManualSignal.value>=0?material.uniforms.uManualSignal.value:material.uniforms.uSignalTime.value%duration;
    // Segment zero joins the input suspension to the first system node.
    // The final suspension is not a table entry. Selection remains untouched.
    for(let j=0;j<Math.min(journeyIds.length,count);j++){
      const t=phase-j*1.65;
      const level=T.MathUtils.smoothstep(t,.30,.50)*(1-T.MathUtils.smoothstep(t,.65,1.85));
      levels[journeyIds[j]]=Math.max(levels[journeyIds[j]],level);
    }
    if(mapState&&mapState.focus>=0){
      const id=count>0&&phase>.95&&phase<journeyIds.length*1.65+.6?journeyIds[Math.floor((phase-.95)/1.65)]??-1:-1;
      if(id!==mapState.arriving){
        mapState.arriving=id;
        dots.forEach((b,i)=>b.classList.toggle('is-arriving',id===i));
        document.querySelectorAll('.loom-list [data-tool]').forEach(b=>b.classList.toggle('is-arriving',+b.dataset.tool===id));
      }
    }
    if(!arrivalEntries.length)arrivalEntries=[...document.querySelectorAll('.method-entry')];
    arrivalEntries.forEach((entry,i)=>{
      const value=levels[i].toFixed(3);
      if(entry.dataset.lumenArrival===value)return;
      entry.dataset.lumenArrival=value;
      entry.style.setProperty('--lumen-arrival',value);
      entry.style.setProperty('--lumen-arrival-percent',`${(levels[i]*100).toFixed(1)}%`);
      entry.classList.toggle('lumen-arriving',levels[i]>.002);
    });
  }
  function suspend(){cancelAnimationFrame(frameId);frameId=0;last=0;frameCount=0;measureStart=0;}
  function wake(){if(!frameId&&canRender())frameId=requestAnimationFrame(render);}
  // Up close, a run of late frames is answered within a moment, not after several
  // seconds: the picture softens so the travel stays smooth. At rest it sharpens
  // again, up to whatever this machine has shown it can carry.
  let late=0,easy=0,ceiling=1;
  function keepPace(lag){
    if(!dive){late=easy=0;ceiling=1;return;}
    if(fine||paused||lag>.6)return;
    if(lag>.040){late++;easy=0;}else{late=Math.max(0,late-.34);easy=lag<.024?easy+1:0;}
    const resting=!dive.film&&dive.rest>.8;let next=resolutionScale;
    if(late>=4){late=0;next=Math.max(.58,resolutionScale*.8);if(resting)ceiling=Math.max(.58,next);}
    else if(resting&&easy>45){easy=0;next=Math.min(ceiling,resolutionScale+.14);}
    if(Math.abs(next-resolutionScale)<.01)return;
    resolutionScale=next;slow=fast=0;renderer.setPixelRatio(pixelRatio(width,height));resizeTargets();
  }
  function render(now){frameId=0;if(!canRender())return;
    const lag=(now-(last||now))/1000,dt=Math.min(.05,lag);last=now;keepPace(lag);
    if(!paused&&material.uniforms.uManualSignal.value>=0.){
      material.uniforms.uManualSignal.value+=dt;
      if(material.uniforms.uManualSignal.value>Math.max(9,(material.uniforms.uJourneyCount.value-1)*1.65+2.4)){material.uniforms.uManualSignal.value=-1;material.uniforms.uSignalTime.value=0;}
    }
    if(mapState?.focus>=0)journeyHoldUntil=now+1000;
    if(journeyHoldUntil&&now>journeyHoldUntil&&material.uniforms.uManualSignal.value<0){journeyHoldUntil=0;resumeAmbient();}
    if(!paused){
      material.uniforms.uAmbientTime.value+=dt;
      material.uniforms.uSignalTime.value+=dt;
      // Advance only after the last thread has fully faded. The cycle length
      // includes a quiet interval; never layer multiple chapters together.
      const chapterDuration=Math.max(9,(material.uniforms.uJourneyCount.value-1)*1.65+2.4);
      if(!journeyHoldUntil&&material.uniforms.uManualSignal.value<0&&material.uniforms.uSignalTime.value>=chapterDuration){
        ambientChapter=(ambientChapter+1)%ambientJourneys.length;resumeAmbient();
      }
      step(dt);if(!inside()){geometry.attributes.position.needsUpdate=true;clothNormals();}
    }
    // Rotate the viewpoint, never the pinned sculpture. Time-based movement
    // is frame-rate independent, with a gentle ramp after manual interaction.
    if(!paused&&!reframe&&!interacting&&highlightedNode<0&&!settings.open&&document.body.classList.contains('exploring-system')){
      const idleRamp=T.MathUtils.clamp((now-idleSince-4000)/3000,0,1);
      const orbitAngle=-.025*(motionSettings.orbit/100)*idleRamp*idleRamp*(3-2*idleRamp)*dt;
      const offset=camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(camera.up,orbitAngle);camera.position.copy(controls.target).add(offset);
    }
    if(dive)advanceDive(dt);else if(mapState)advanceFrame(dt);else updateIdleCamera(now,dt);
    fadeMicro(dt);
    if(galaxy)advanceGalaxy(dt);
    else{
      // Return visits: the silk condenses out of the navy while the camera
      // settles into the approved pose. Any interaction hands control over.
      if(!reduced.matches&&material.uniforms.uReveal.value<1){
        const t=T.MathUtils.clamp((now-mountedAt-250)/2600,0,1);
        material.uniforms.uReveal.value=t*t*(3-2*t);
        if(t>=1)showInvite();
      }else if(material.uniforms.uReveal.value<1){material.uniforms.uReveal.value=1;showInvite();}
      if(arrival){
        if(interacting||reduced.matches)arrival=null;
        else{
          const t=T.MathUtils.clamp((now-mountedAt)/3600,0,1),e=1-Math.pow(1-t,3);
          const home=new T.Spherical().setFromVector3(direction.clone().multiplyScalar(homeDistance));
          home.theta+=(1-e)*.16;home.phi-=(1-e)*.05;home.radius*=1+(1-e)*.085;
          camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(home));
          if(t>=1)arrival=null;
        }
      }
    }
    cableMaterial.opacity=.38*T.MathUtils.smoothstep(material.uniforms.uReveal.value,.25,.85);
    // Unrevealed silk must not write depth and silhouette the stars behind it.
    cloth.visible=!inside()&&(galaxy?galaxy.t>.18:material.uniforms.uReveal.value>.002);


    sky.field.material.uniforms.uPixel.value=height*renderer.getPixelRatio()*.5*camera.projectionMatrix.elements[5];
    sky.field.material.uniforms.uBuffer.value.set(width*renderer.getPixelRatio(),height*renderer.getPixelRatio());
    // The sky lowers gently when the system opens, and returns when it closes.
    const skyGoal=document.body.classList.contains('exploring-system')?1:0;
    sky.explore.value=reduced.matches?skyGoal:sky.explore.value+(skyGoal-sky.explore.value)*(1-Math.exp(-dt*1.3));
    updateTouch(dt);updateBeam(dt);if(inside())shaft.visible=false;
    if(!dive)controls.update();syncNodes();updateNodeArrivals();projectNodeLights();positionLights();updateNodeLabel();material.uniforms.uTime.value=time;if(!inside()){sortCloth();updateInternalLight(now);}present();
    canvas.dataset.time=time.toFixed(3);canvas.dataset.drop='1';
    if(!measureStart)measureStart=now;frameCount++;
    if(now-measureStart>2000){const fps=frameCount*1000/(now-measureStart);section.dataset.lumenFps=fps.toFixed(0);section.dataset.lumenRatio=renderer.getPixelRatio().toFixed(2);
      // During the film the picture may soften to keep pace, but never pops sharper mid-shot.
      const scaleWas=resolutionScale;if(dive)fast=-1;
      // A held view may take its time over each frame; that says nothing about speed.
      if(fine)governorWindows=0;
      // Hysteresis prevents repeated buffer reallocations near a threshold.
      if(!paused&&!galaxy&&!interacting&&++governorWindows>1){
        const low=tier.light?26:44, high=tier.light?36:56;
        slow=fps<low?slow+1:0;fast=fps>high?fast+1:0;
        if(cooldown>0)cooldown--;
        else if(slow>=2||fast>=4){
          const next=T.MathUtils.clamp(resolutionScale+(slow>=2?-.12:.06),.58,1);
          slow=fast=0;
          if(next!==resolutionScale){
            resolutionScale=next;cooldown=2;
            renderer.setPixelRatio(pixelRatio(width,height));resizeTargets();
          }
        }
      }else{slow=fast=0;}
      section.dataset.lumenAzimuth=controls.getAzimuthalAngle().toFixed(3);
      // A new size empties the canvas: draw again at once, so no frame is ever blank.
      if(resolutionScale!==scaleWas)present();
      frameCount=0;measureStart=now;}
    if(!paused||dive||microLevel>0||now<activeUntil||galaxy||material.uniforms.uReveal.value<1||Math.abs(skyGoal-sky.explore.value)>.003)wake();
  }
  // ── Key light ─────────────────────────────────────────────────────────
  // A stage light rigged high to the right of the approved view. The visitor
  // aims it: the pointer, or a tap, sets where it lands. Left alone it rests
  // on the main peak at a lower level. It never wanders on its own.
  const beamRig={aim:new T.Vector3(),goal:new T.Vector3(),source:new T.Vector3(),level:0,ready:false};
  // The visible shaft is a real volume: each pixel marches a short way
  // through the cone and gathers light where the ray is inside the beam,
  // densest on the axis and thinning toward the silk. No dust, no flicker.
  const shaftMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.FrontSide,toneMapped:false,
    defines:{STEPS:tier.light?8:16},
    uniforms:{uStrength:{value:0},uColor:{value:beamColor},uApex:{value:new T.Vector3()},uAxis:{value:new T.Vector3(0,-1,0)},uLength:{value:1}},
    vertexShader:`varying vec3 vShaft;void main(){vec4 w=modelMatrix*vec4(position,1.);vShaft=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uStrength;uniform vec3 uColor;uniform vec3 uApex;uniform vec3 uAxis;uniform float uLength;varying vec3 vShaft;
      void main(){vec3 rd=normalize(vShaft-cameraPosition);
        float stride=2.3*uLength*.2839/float(STEPS),jitter=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),sum=0.;
        for(int i=0;i<STEPS;i++){
          vec3 p=vShaft+rd*stride*(float(i)+jitter)-uApex;float along=dot(p,uAxis),radial=length(p-uAxis*along);
          float inside=exp(-pow(radial/max(along*.2839,.001),2.)*2.4)*step(0.,along)*step(along,uLength);
          sum+=inside*smoothstep(0.,.22,along/uLength)*(1.-.6*along/uLength);
        }
        float a=sum*stride*uStrength*uStrength*.055;
        vec3 o=uColor*a;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`});
  const shaft=new T.Mesh(new T.ConeGeometry(1,1,40,1,true),shaftMaterial);shaft.frustumCulled=false;shaft.renderOrder=2;scene.add(shaft);
  const beamUp=new T.Vector3(0,1,0),beamTmp=new T.Vector3(),beamQuat=new T.Quaternion();
  function restToWorld(p){return beamTmp.set(p.x,p.y,p.z).applyMatrix4(rig.matrixWorld);}
  function updateBeam(dt){
    rig.updateWorldMatrix(true,false);
    const homeOffset=direction.clone().multiplyScalar(homeDistance),forward=homeOffset.clone().negate().normalize();
    const right=new T.Vector3().crossVectors(forward,beamUp).normalize();
    beamRig.source.set(0,.1,0).addScaledVector(right,5.2).addScaledVector(beamUp,5.4).addScaledVector(homeOffset.clone().normalize(),2.4);
    const guided=touch.target&&touch.strength>.05;
    if(guided)beamRig.goal.copy(restToWorld(touch.target));
    else if(lastAim)beamRig.goal.copy(restToWorld(lastAim));
    else{const p=sampleRest(.53,.42);beamRig.goal.copy(restToWorld(p));}
    if(!beamRig.ready){beamRig.aim.copy(beamRig.goal);beamRig.ready=true;}
    const glide=reduced.matches?1:1-Math.exp(-dt*1.6);beamRig.aim.lerp(beamRig.goal,glide);
    const want=(guided?1:.55)*motionSettings.key/100*material.uniforms.uReveal.value*(galaxy?0:1);
    beamRig.level+=(want-beamRig.level)*(reduced.matches?1:1-Math.exp(-dt*1.4));
    const dir=beamRig.aim.clone().sub(beamRig.source),length=dir.length();dir.normalize();
    material.uniforms.uBeamPos.value.copy(beamRig.source);material.uniforms.uBeamDir.value.copy(dir);material.uniforms.uBeamStrength.value=beamRig.level;
    // The visible shaft: apex at the lamp, opening toward the silk.
    const spread=Math.tan(Math.acos(.962))*length;
    shaft.scale.set(spread,length,spread);shaft.position.copy(beamRig.source).addScaledVector(dir,length*.5);
    beamQuat.setFromUnitVectors(beamUp,dir.clone().negate());shaft.quaternion.copy(beamQuat);
    shaftMaterial.uniforms.uStrength.value=beamRig.level;shaft.visible=beamRig.level>.01;
    shaftMaterial.uniforms.uApex.value.copy(beamRig.source);shaftMaterial.uniforms.uAxis.value.copy(dir);shaftMaterial.uniforms.uLength.value=length;
  }
  let lastAim=null;
  let mountedAt=performance.now();let arrival=!reduced.matches;
  // ── Opening ───────────────────────────────────────────────────────────
  // First visit in a session (html.ai-intro, set before first paint). Eight
  // seconds: two gold orbs kindle, light runs out of them along the skyline of
  // the two peaks, fine threads spread from it into open mesh, the mesh fills into silk, and the
  // name rises. Any input completes it quickly; reduced motion never plays it.
  const html=document.documentElement;
  let galaxy=null;
  const anchorIds=[...pins];
  const SEG=leadPath.length;
  function buildGalaxy(){
    const uniforms={uHead:{value:0},uFade:{value:0},uTime:{value:0},uRatio:{value:renderer.getPixelRatio()},uView:{value:new T.Vector2(1,1)},
      uAnchorA:{value:new T.Vector3()},uAnchorB:{value:new T.Vector3()},uSources:{value:new T.Vector2(...sources)},uTips:{value:[0,1,2,3].map(()=>new T.Vector4())},uBeaconA:{value:0},uBeaconB:{value:0}};
    // The strand rides the living cloth as short rounded segments, a few
    // pixels wide at any distance. Each pixel measures its own distance to the
    // line, so sharp turns at the fittings stay clean. The brightest segment
    // wins where two meet; nothing doubles up.
    const strandGeometry=new T.BufferGeometry(),from=new Float32Array((SEG-1)*12),to=new Float32Array((SEG-1)*12),shape=new Float32Array((SEG-1)*12),order=[];
    for(let i=0;i<SEG-1;i++){for(let k=0;k<4;k++)shape.set([i/(SEG-1),k&1?1:-1,k&2?1:-1],(i*4+k)*3);order.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);}
    strandGeometry.setAttribute('position',new T.BufferAttribute(from,3).setUsage(T.DynamicDrawUsage));
    strandGeometry.setAttribute('aTo',new T.BufferAttribute(to,3).setUsage(T.DynamicDrawUsage));
    strandGeometry.setAttribute('aShape',new T.BufferAttribute(shape,3));strandGeometry.setIndex(order);
    const strandMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,premultipliedAlpha:true,toneMapped:false,
      blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      vertexShader:`attribute vec3 aTo;attribute vec3 aShape;uniform vec2 uView;uniform float uRatio;varying float vAt;varying vec2 vPoint;varying vec2 vFrom;varying vec2 vTo;
        void main(){mat4 m=projectionMatrix*modelViewMatrix;vec4 a=m*vec4(position,1.),b=m*vec4(aTo,1.);
          vec2 p=a.xy/max(a.w,.02)*uView*.5,q=b.xy/max(b.w,.02)*uView*.5,d=q-p;float l=length(d);d=l>.001?d/l:vec2(1.,0.);
          float pad=22.*uRatio;vec2 at=(aShape.y<0.?p-d*pad:q+d*pad)+vec2(-d.y,d.x)*aShape.z*pad;
          gl_Position=vec4(at/(uView*.5),0.,1.);vAt=aShape.x;vPoint=at/uRatio;vFrom=p/uRatio;vTo=q/uRatio;}`,
      fragmentShader:`uniform float uHead;uniform float uFade;uniform vec2 uSources;varying float vAt;varying vec2 vPoint;varying vec2 vFrom;varying vec2 vTo;
        void main(){vec2 line=vTo-vFrom;float along=clamp(dot(vPoint-vFrom,line)/max(dot(line,line),.0001),0.,1.),x=length(vPoint-vFrom-line*along);
          float at=vAt+along/${SEG-1}.,behind=uHead-min(abs(at-uSources.x),abs(at-uSources.y));if(behind<0.)discard;
          float ends=smoothstep(0.,.05,vAt)*smoothstep(1.,.93,vAt),young=exp(-max(behind,0.)*13.);
          float core=exp(-x*x*1.15),halo=(exp(-x*x*.055)*.13+exp(-x*.30)*.075)*smoothstep(22.,14.,x);
          vec3 c=(vec3(1.,.67,.24)*core*(.95+1.5*young)+vec3(1.,.50,.10)*halo*(.8+1.9*young))*ends*uFade;
          gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`});
    const strand=new T.Mesh(strandGeometry,strandMaterial);strand.frustumCulled=false;strand.renderOrder=3;scene.add(strand);
    // Points of light: the two gold fittings, then the four travelling tips
    // that leave them. No rays and no sparkle.
    const beaconGeometry=new T.BufferGeometry();
    beaconGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3));
    beaconGeometry.setAttribute('aKind',new T.BufferAttribute(new Float32Array([0,1,2,3,4,5]),1));
    const beaconMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,premultipliedAlpha:true,toneMapped:false,
      vertexShader:`attribute float aKind;uniform float uRatio;uniform float uBeaconA;uniform float uBeaconB;uniform vec3 uAnchorA;uniform vec3 uAnchorB;uniform vec4 uTips[4];
        varying float vAlpha;varying float vOrb;
        void main(){int k=int(aKind-1.5);vec4 tip=uTips[k<0?0:k];vec3 p=aKind<.5?uAnchorA:aKind<1.5?uAnchorB:tip.xyz;vOrb=aKind<1.5?1.:0.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          vAlpha=aKind<.5?uBeaconA:aKind<1.5?uBeaconB:tip.w;
          gl_PointSize=(vOrb>.5?150.:64.)*uRatio;}`,
      fragmentShader:`varying float vAlpha;varying float vOrb;
        void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float edge=(1.-d)*(1.-d);
          // An orb kindles from a deep ember to warm white, and warms the air near it.
          float heat=smoothstep(.15,1.,vAlpha);
          vec3 orb=mix(vec3(1.,.42,.08),vec3(1.,.88,.62),heat)*exp(-d*620.)*3.4+vec3(1.,.58,.17)*(exp(-d*70.)*.42+exp(-d*14.)*.11+exp(-d*3.4)*.035)*edge;
          vec3 c=mix(vec3(1.,.86,.60)*exp(-d*110.)*2.2+vec3(1.,.60,.18)*(exp(-d*12.)*.28+exp(-d*3.)*.05)*edge,orb,vOrb);
          vec3 o=c*vAlpha;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`});
    const beacons=new T.Points(beaconGeometry,beaconMaterial);beacons.frustumCulled=false;beacons.renderOrder=-1;scene.add(beacons);
    const anchors=anchorIds.map(n=>new T.Vector3().fromArray(rest,n*3)),lead=anchors[0].y>=anchors[1].y?0:1;
    return {strand,strandGeometry,strandMaterial,beacons,beaconGeometry,beaconMaterial,uniforms,anchors,lead,t:0,rate:1,revealed:false,unveiled:false};
  }
  const voidColor=new T.Color('#0c1834'),navyColor=new T.Color('#1d2f4e'),homeTarget=new T.Vector3(0,.10,0);
  const GALAXY_SECONDS=8;
  function hurryGalaxy(){if(galaxy&&galaxy.t<.97)galaxy.rate=Math.max(galaxy.rate,(1-galaxy.t)*GALAXY_SECONDS/1.4);}
  const titleCard=section.querySelector('.fabric-title');
  const strandPoints=new Float32Array(SEG*3);
  function layStrand(g){
    const m=rig.matrixWorld.elements;
    for(let i=0;i<SEG;i++){
      const q=leadPath[i],x=Math.min(.999999,Math.max(0,q.x))*NX,y=Math.min(.999999,Math.max(0,q.y))*NY,c=Math.floor(x),w=Math.floor(y),s=x-c,t=y-w,n=index(c,w);
      let X=0,Y=0,Z=0;for(const [k,f] of [[n,(1-s)*(1-t)],[n+1,s*(1-t)],[n+NX+1,(1-s)*t],[n+NX+2,s*t]]){X+=positions[k*3]*f;Y+=positions[k*3+1]*f;Z+=positions[k*3+2]*f;}
      strandPoints[i*3]=m[0]*X+m[4]*Y+m[8]*Z+m[12];strandPoints[i*3+1]=m[1]*X+m[5]*Y+m[9]*Z+m[13];strandPoints[i*3+2]=m[2]*X+m[6]*Y+m[10]*Z+m[14];
    }
    // A drawn thread, not a contour: ease out the small folds, but keep the
    // line fixed to both gold fittings.
    const held=anchorIds.map(n=>{let best=0,near=Infinity;for(let i=0;i<SEG;i++){const d=Math.hypot(leadPath[i].x-uv[n*2],leadPath[i].y-uv[n*2+1]);if(d<near){near=d;best=i;}}
      const x=positions[n*3],y=positions[n*3+1],z=positions[n*3+2];strandPoints.set([m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]],best*3);return best;});
    // The cloth gathers tightly under each fitting; the strand passes straight over it.
    for(const h of held)for(const side of [-1,1]){const from=h+side*15;if(from<0||from>=SEG)continue;
      for(let j=1;j<15;j++){const f=j/15;for(let axis=0;axis<3;axis++)strandPoints[(h+side*j)*3+axis]=strandPoints[h*3+axis]*(1-f)+strandPoints[from*3+axis]*f;}}
    for(let pass=0;pass<48;pass++)for(let axis=0;axis<3;axis++){let last=strandPoints[axis];for(let i=1;i<SEG-1;i++){const here=strandPoints[i*3+axis];if(!held.includes(i))strandPoints[i*3+axis]=last*.25+here*.5+strandPoints[i*3+3+axis]*.25;last=here;}}
    const {position,aTo}=g.strandGeometry.attributes;
    for(let i=0;i<SEG-1;i++)for(let k=0;k<4;k++)for(let axis=0;axis<3;axis++){position.array[(i*4+k)*3+axis]=strandPoints[i*3+axis];aTo.array[(i*4+k)*3+axis]=strandPoints[i*3+3+axis];}
    position.needsUpdate=aTo.needsUpdate=true;
  }
  function advanceGalaxy(dt){
    const g=galaxy;g.t=Math.min(1,g.t+dt*g.rate/GALAXY_SECONDS);
    window.oslOpening=g.t*GALAXY_SECONDS;
    const u=g.t,ease=x=>x*x*x*(x*(x*6-15)+10),part=(a,b)=>ease(T.MathUtils.clamp((u-a)/(b-a),0,1)),U=g.uniforms;
    if(portraitLift)mobileFrame(T.MathUtils.smootherstep(u,.35,.92));
    U.uTime.value+=dt;U.uRatio.value=renderer.getPixelRatio();U.uView.value.set(width*renderer.getPixelRatio(),height*renderer.getPixelRatio());
    rig.updateWorldMatrix(true,false);layStrand(g);
    U.uAnchorA.value.copy(g.anchors[g.lead]).applyMatrix4(rig.matrixWorld);U.uAnchorB.value.copy(g.anchors[1-g.lead]).applyMatrix4(rig.matrixWorld);
    // First the two orbs kindle. Then light runs out of both of them at once,
    // down every side; the inner pair meet in the valley.
    U.uBeaconA.value=T.MathUtils.smoothstep(u,.010,.105);U.uBeaconB.value=T.MathUtils.smoothstep(u,.045,.140);
    const head=T.MathUtils.clamp((u-.145)/.255,0,1),drawn=.47*head*head*(3-2*head)*(.55+.45*head);
    U.uHead.value=head>0?drawn:-1;U.uFade.value=1-part(.55,.82);
    const [far,main]=sources[0]<sources[1]?sources:[sources[1],sources[0]],middle=(main-far)/2;
    [[far,-1,far],[far,1,middle],[main,-1,middle],[main,1,1-main]].forEach(([from,way,room],i)=>{
      const reach=(from+way*Math.min(drawn,room))*(SEG-1),k=Math.max(0,Math.min(SEG-2,Math.floor(reach))),tip=U.uTips.value[i];
      galaxyClose.fromArray(strandPoints,k*3).lerp(tipNext.fromArray(strandPoints,k*3+3),T.MathUtils.clamp(reach-k,0,1));
      tip.set(galaxyClose.x,galaxyClose.y,galaxyClose.z,head>0?T.MathUtils.smoothstep(drawn,.0,.03)*(1-T.MathUtils.smoothstep(drawn,room*.80,room*1.06)):0);
    });
    const leave=1-T.MathUtils.smoothstep(u,.80,.96);U.uBeaconA.value*=leave;U.uBeaconB.value*=leave;
    material.uniforms.uArrive.value=u;
    material.uniforms.uReveal.value=part(.48,.92);
    sky.dusk.value=part(.34,.92);
    clearColor.copy(voidColor).lerp(navyColor,sky.dusk.value);renderer.setClearColor(clearColor);
    // One continuous pull-back, from close beside the strand to the approved pose.
    controls.maxDistance=Infinity;
    const k=ease(T.MathUtils.clamp((u+.10)/1.07,0,1));
    galaxyClose.copy(U.uAnchorA.value).lerp(U.uAnchorB.value,.52);galaxyClose.y-=.42;
    controls.target.copy(galaxyClose).lerp(homeTarget,k);
    const home=new T.Spherical().setFromVector3(direction.clone().multiplyScalar(homeDistance));
    home.theta+=(1-k)*.62;home.phi=T.MathUtils.clamp(home.phi+(1-k)*.10,.2,Math.PI-.22);home.radius*=1-(1-k)*.56;
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(home));
    if(u>=.74&&!g.unveiled){g.unveiled=true;unveilTitle();}
    if(u>=.88&&!g.revealed){g.revealed=true;revealPage();}
    if(u>=1)finishGalaxy();
  }
  const galaxyClose=new T.Vector3(),tipNext=new T.Vector3();
  function unveilTitle(){
    if(!titleCard)return;
    titleCard.classList.add('is-unveiling');
    titleCard.style.opacity='1';
  }
  function revealPage(){
    const enter=[{opacity:0,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}];
    const header=document.querySelector('.site-header');
    [...section.querySelectorAll('.copy > :not(.fabric-title)')].forEach((el,i)=>el.animate(enter,{duration:1100,delay:120+i*140,easing:'cubic-bezier(.16,.76,.18,1)',fill:'both'}));
    header?.animate([{opacity:0},{opacity:1}],{duration:1100,delay:250,easing:'ease-out',fill:'both'});
    pause?.animate([{opacity:0},{opacity:1}],{duration:1000,delay:500,easing:'ease-out',fill:'both'});
    document.querySelector('.silk-skip')?.remove();
    html.classList.remove('ai-intro');
  }
  function finishGalaxy(){
    const g=galaxy;galaxy=null;
    window.oslOpening=null;
    if(!g.unveiled)unveilTitle();
    if(!g.revealed)revealPage();
    material.uniforms.uArrive.value=-1;
    scene.remove(g.strand,g.beacons);g.strandGeometry.dispose();g.strandMaterial.dispose();g.beaconGeometry.dispose();g.beaconMaterial.dispose();
    document.querySelector(".silk-skip")?.remove();
    material.uniforms.uReveal.value=1;clearColor.copy(navyColor);renderer.setClearColor(clearColor);sky.dusk.value=1;
    controls.target.copy(homeTarget);controls.maxDistance=homeDistance*1.35;
    arrival=null;showInvite(1800);
  }
  if(html.classList.contains('ai-intro')){
    if(reduced.matches)html.classList.remove('ai-intro');
    else{
      galaxy=buildGalaxy();arrival=null;
      const skip=document.createElement('button');
      skip.type='button';skip.className='silk-skip';skip.textContent='Skip intro';
      skip.onclick=()=>{
        if(!galaxy)return;
        galaxy.t=1;advanceGalaxy(0);
        section.querySelectorAll('.copy *, .motion-toggle').forEach(el=>el.getAnimations().forEach(anim=>{
          if(anim.effect?.getTiming().iterations===1)anim.finish();
        }));
        document.querySelector('.site-header')?.getAnimations().forEach(a=>{if(a.effect?.getTiming().iterations===1)a.finish()});
        canvas.focus({preventScroll:true});
      };
      document.body.append(skip);
      try{sessionStorage.setItem('osl-ai-galaxy','1');}catch{}
      clearColor.copy(voidColor);renderer.setClearColor(clearColor);
      for(const type of ['pointerdown','wheel','keydown','touchstart'])addEventListener(type,hurryGalaxy,{passive:true});
    }
  }
  // ── Invitation ────────────────────────────────────────────────────────
  // One quiet line once the silk has arrived. It leaves after the first
  // gesture and stays away for the rest of the session.
  const invite=document.createElement('p');invite.className='lumen-invite';invite.textContent='The fabric responds to your direction';section.append(invite);
  let inviteShown=false,hoverHold=0;
  function inviteSeen(){try{return sessionStorage.getItem('osl-fabric-invite')==='1';}catch{return false;}}
  function showInvite(delay=600){
    if(inviteShown||inviteSeen())return;inviteShown=true;
    setTimeout(()=>{if(!invite.classList.contains('is-leaving')){invite.classList.add('is-visible');setTimeout(dismissInvite,6500);}},delay);
  }
  function dismissInvite(){
    if(invite.classList.contains('is-leaving'))return;
    try{sessionStorage.setItem('osl-fabric-invite','1');}catch{}
    if(!invite.classList.contains('is-visible')){inviteShown=true;invite.classList.add('is-leaving');return;}
    invite.classList.add('is-leaving');
  }
  canvas.addEventListener('pointerup',()=>{if(invite.classList.contains('is-visible'))dismissInvite();});
  controls.addEventListener('start',()=>{if(invite.classList.contains('is-visible'))dismissInvite();});
  canvas.addEventListener('pointermove',e=>{
    // A few seconds of guiding the light counts as having understood it.
    if(e.pointerType==='touch'||!invite.classList.contains('is-visible'))return;
    hoverHold+=Math.min(50,e.timeStamp-(canvas._lastMove||e.timeStamp));canvas._lastMove=e.timeStamp;
    if(hoverHold>2600)dismissInvite();
  });
  new ResizeObserver(resize).observe(section);
  // Even a sliver of visible textile keeps moving; pause remains intentional.
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();else suspend();},{threshold:0}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{suspend();if(!document.hidden)wake();});
  window.addEventListener('pagehide',()=>{pageHidden=true;suspend();});
  window.addEventListener('pageshow',()=>{pageHidden=false;suspend();wake();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;last=0;controls.enableDamping=!reduced.matches;label();wake();});
  new MutationObserver(wake).observe(section.querySelector('.woven-nodes')||section,{subtree:true,attributes:true,attributeFilter:['hidden','aria-pressed']});
  new MutationObserver(()=>{controls.enableZoom=false;if(!document.body.classList.contains('exploring-system')){highlightNode(-1);settings.open=false;settingsPanel.hidden=true;}wake();}).observe(document.body,{attributes:true,attributeFilter:['class']});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;suspend();toolbar.hidden=true;fallback('WebGL context lost');});
  canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;toolbar.hidden=false;section.dataset.lumen='ready';section.dataset.clothReady='true';resize();wake();});
  step(0);geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals();
  // A visitor in the preview stays in the preview: the story link opens the post's preview too.
  // Preview styling is scoped to this build, so the approved page is untouched.
  document.body.classList.add('fabric-next');
  {const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='css/fabric-next.css?v=20261111-next10';document.head.append(sheet);}
  section.dataset.lumen='ready';section.dataset.clothReady='true';section.dataset.clothDragging='false';label();resize();resetView();
  // ?pose=1|2 previews the other composed rest poses, as ?light= previews the hour.
  const previewPose=restPoses[Number(new URLSearchParams(location.search).get('pose'))];
  if(previewPose&&previewPose!==restPoses[0]){camera.position.copy(controls.target).addScaledVector(previewPose,homeDistance);controls.update();arrival=null;}
  wake();
}
})();
