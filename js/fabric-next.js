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
  function pixelRatio(w,h){return Math.max(.25,Math.min(devicePixelRatio||1,tier.maxRatio,Math.sqrt(tier.budget/Math.max(1,w*h)))*resolutionScale);}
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
  geometry.setAttribute('aCavity',new T.BufferAttribute(cavity,2));geometry.setAttribute('aFree',new T.BufferAttribute(freedom,1));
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
    vertexShader:`attribute float thickness;attribute vec3 restPosition;attribute vec2 aCavity;attribute float aFree;varying float vThickness;varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vRest;varying vec2 vCavity;varying float vFree;
      void main(){vThickness=thickness;vCavity=aCavity;vFree=aFree;vUv=uv;vRest=restPosition;vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vNormal=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;
      uniform float uTime;uniform float uNodeStyle;uniform float uNodeMaxPx;uniform float uViewportHeight;uniform float uProjectionY;uniform vec4 uNodes[20];
      uniform samplerCube uLightDepth;uniform vec3 uLightOrigin;uniform float uDepthBias;
      uniform vec4 uNodeClip[20];uniform mat4 uViewProjection;uniform vec2 uViewportSize;
      varying float vThickness;varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vRest;varying vec2 vCavity;varying float vFree;
      float foldBias=.04;
      uniform vec4 uHover;uniform vec4 uRipples[4];uniform float uRippleSpeed;uniform float uTouch;uniform float uReveal;uniform float uArrive;
      uniform vec3 uBeamPos;uniform vec3 uBeamDir;uniform vec3 uBeamColor;uniform float uBeamStrength;uniform vec3 uLightTint;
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
        vec2 warp=vUv*vec2(2400.,1680.)+vec2(sin(vUv.y*87.)*.45,sin(vUv.x*110.)*.3);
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
        // Arrival: the weave lays in where the stars land, suspension points
        // first and hem last, and the silk fills behind it. Return visits
        // and reduced motion use the single global reveal instead.
        float reveal=uReveal,lattice=0.;
        if(uArrive>=0.){
          float land=.64+.12*vFree+.07*vUv.y;
          reveal=max(smoothstep(land+.005,land+.085,uArrive),smoothstep(.93,1.,uArrive));
          // Yarn, not a grid: each thread wanders a little and carries its own weight of light.
          vec2 grid=vUv*vec2(128.,80.)+vec2(vnoise(vUv*vec2(7.,58.))-.5,vnoise(vUv*vec2(64.,6.)+9.)-.5)*1.1,cell=abs(fract(grid)-.5),cellWidth=fwidth(grid);
          vec2 weight=vec2(hash21(vec2(floor(grid.x+.5),3.)),hash21(vec2(7.,floor(grid.y+.5))));
          float lines=max((1.-smoothstep(0.,cellWidth.x*1.5+.015,.5-cell.x))*(.25+.95*weight.x*weight.x),(1.-smoothstep(0.,cellWidth.y*1.5+.015,.5-cell.y))*(.25+.95*weight.y*weight.y));
          lattice=lines*smoothstep(land-.02,land+.015,uArrive)*(1.-smoothstep(land+.03,land+.10,uArrive));
          color+=vec3(1.,.86,.60)*lattice*.7;
        }
        color*=uLightTint;
        color*=mix(.55,1.,reveal);
        gl_FragColor=vec4(color,max(opacity*reveal,lattice*.24));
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
  material.uniforms.uLightTint={value:lightTint};material.uniforms.uBeamColor={value:beamColor};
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
    const envelope=.92+.20*Math.sin(time*.071+1.3)+.12*Math.sin(time*.113+4.1)*Math.sin(time*.029+.4),front=((time*.052)%2.4)-.5;
    for(let n=0;n<N;n++){
      const k=n*3,u=uv[n*2],v=uv[n*2+1],weight=freedom[n];
      let rise=0;
      if(weight>0&&(lift||swells.length)){
        if(lift){const dx=rest[k]-touch.x,dy=rest[k+1]-touch.y,dz=rest[k+2]-touch.z;rise+=lift*Math.exp(-(dx*dx+dy*dy+dz*dz)/.42);}
        for(const r of swells){
          const front=Math.hypot(rest[k]-r.x,rest[k+1]-r.y,rest[k+2]-r.z)-RIPPLE_SPEED*r.age;
          const envelope=T.MathUtils.smoothstep(r.age,0,.35)*Math.exp(-r.age/2.2);
          // A soft crest with a shallow trailing trough reads as air
          // passing beneath silk, not as a rubber-sheet oscillation.
          rise+=r.sign*.065*response*envelope*(Math.exp(-front*front/.24)-.38*Math.exp(-(front+.85)*(front+.85)/.30));
        }
        rise*=weight;
      }
      rise+=pressure[n]*weight;
      const swell=Math.sin(time*.23-u*3.8+v*2.2),undertow=Math.sin(time*.17+u*5.1-v*3.4);
      // A quiet counter-wave keeps the hem alive as the broad canopy turns.
      const ripple=.75*Math.sin(time*.33-u*8.0+v*4.2)+.25*Math.sin(time*.41+u*10.2-v*5.3+1.1),hem=.55+.45*v*v;
      // 20% above the previous approved breeze (1.44 × 1.20).
      // Depth-led airflow lifts the folds; restrained lateral travel preserves
      // the silhouette. Keep the slow timing and exact anchor falloff unchanged.
      const gust=envelope+.22*Math.exp(-Math.pow((u*.9+v*.3-front)/.26,2));
      const breeze=weight*1.728*liveStrength*gust;
      const flutter=hemWeight[n]*weight*liveStrength*gust*(.010*Math.sin(time*1.7-u*29+v*13)+.006*Math.sin(time*2.3+u*19-v*37+2));
      // Touch travels along the breeze's own depth-led airflow. Following
      // surface normals would push the rolled, overlapping lip against itself.
      positions[k]=rest[k]+breeze*(.024*swell+.012*undertow)+.18*rise;
      positions[k+1]=rest[k+1]+breeze*hem*(.075*swell+.025*ripple)+.58*hem*rise+.8*flutter;
      positions[k+2]=rest[k+2]+breeze*(.13*swell+.055*undertow+.018*ripple)+rise+flutter;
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
    if(hoverEvent&&!hoverEvent.clear&&!reduced.matches&&!paused&&!shot&&!galaxy){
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
  let portraitLift=0,frameLeft=0;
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
    const panel=exploring?Math.max(0,Math.min(height*.7,height-section.clientHeight)):0,lift=panel?panel+56:0,clear=height-lift;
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
  const playSilk=document.createElement('button'),transport=document.createElement('div');
  playSilk.type='button';playSilk.className='silk-play';playSilk.textContent='Silk in motion';
  section.querySelector('.copy a').before(playSilk);
  transport.className='silk-console';transport.hidden=true;
  transport.innerHTML='<span>Silk in motion</span><progress aria-label="Camera sequence" max="24" value="0"></progress><button class="silk-exit" type="button">Exit</button>';
  section.append(transport);
  const meter=transport.querySelector('progress'),exitShot=transport.querySelector('button');
  let shot=null;
  function finishShot(restore=true){
    if(!shot)return;
    const previous=shot;
    if(portraitLift)mobileFrame(1);
    controls.minDistance=homeDistance*.5;
    shot=null;transport.hidden=true;document.body.classList.remove('silk-shot');
    if(restore){
      controls.target.copy(previous.target);
      camera.position.copy(previous.position);
      controls.update();
    }else{
      // Preserve the interrupted lens position and blend the target back on idle.
      viewMoved=true;
    }
    if(document.activeElement===exitShot)playSilk.focus({preventScroll:true});
    idleSince=performance.now();wake();
  }
  function startShot(){
    if(galaxy||shot)return;
    window.scrollTo({top:0,behavior:'instant'});
    if(paused){paused=false;label();}
    arrival=null;poseEase=null;viewMoved=false;
    const offset=camera.position.clone().sub(controls.target);
    shot={t:0,position:camera.position.clone(),target:controls.target.clone(),
      start:new T.Spherical().setFromVector3(offset)};
    transport.hidden=false;document.body.classList.add('silk-shot');
    exitShot.focus({preventScroll:true});
    material.uniforms.uSignalTime.value=0;wake();
  }
  // A single move, composed relative to the lens at the moment of entry.
  // A gentle push to the gather, a raking pass over the hem, then a wide reveal.
  const lens=new T.Spherical(),track=new T.Vector3();
  function advanceShot(dt){
    if(paused)return;
    const t=shot.t=Math.min(24,shot.t+dt),base=shot.start;
    const ease=(a,b)=>T.MathUtils.smootherstep(t,a,b);
    const push=ease(0,9)-ease(15,24),sweep=ease(2,15)-ease(15,24);
    if(portraitLift)mobileFrame(1-ease(0,4)+ease(20,24));
    lens.set(T.MathUtils.lerp(base.radius,homeDistance*(portraitLift>0?.646:.515),push),
      T.MathUtils.clamp(base.phi-.19*push+.29*sweep,.26,Math.PI-.26),
      base.theta-.34*push+.69*sweep);
    track.set(-.44*push+.92*sweep,.46*push-.77*sweep,0);
    if(portraitLift>0)track.x*=.38;
    controls.target.copy(shot.target).add(track);
    camera.position.copy(controls.target).add(idleOffset.setFromSpherical(lens));
    // Macro dolly targets a moving point on the actual surface, even after an orbit.
    const macro=ease(5,10.8)-ease(13.5,18.9);
    if(macro>0){
      const u=.42+.14*ease(7,16),v=.64;
      const x=u*NX,y=v*NY,i=Math.floor(x),j=Math.floor(y);
      track.set(0,0,0);
      for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){
        const weight=(a?x-i:1-x+i)*(b?y-j:1-y+j);
        track.addScaledVector(restSample.fromArray(positions,index(i+a,j+b)*3),weight);
      }
      rig.localToWorld(track);
      controls.target.lerp(track,macro);
      controls.minDistance=homeDistance*(.5-.46*macro);
      lens.radius=T.MathUtils.lerp(lens.radius,portraitLift?.99:.78,macro);
      camera.position.copy(controls.target).add(idleOffset.setFromSpherical(lens));
    }
    meter.value=t;
    if(t>=24)finishShot();
  }
  playSilk.onclick=startShot;exitShot.onclick=()=>finishShot();
  controls.addEventListener('start',()=>finishShot(false));
  canvas.addEventListener('keydown',()=>finishShot(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shot)finishShot()});
  window.addEventListener('resize',()=>{if(shot){finishShot();resize()}});
  window.addEventListener('scroll',()=>{if(shot&&scrollY>60)finishShot()},{passive:true});
  reduced.addEventListener('change',()=>finishShot());
  canvas.addEventListener('webglcontextlost',()=>{finishShot();playSilk.hidden=true});
  canvas.addEventListener('webglcontextrestored',()=>playSilk.hidden=false);

  function updateIdleCamera(now,dt){
    if(shot){advanceShot(dt);return;}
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
  function resetView(){controls.target.set(0,.10,0);camera.position.copy(controls.target).addScaledVector(direction,homeDistance);breath.theta=breath.phi=0;poseEase=null;viewMoved=false;controls.update();activeUntil=performance.now()+2200;wake();}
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
    if(!document.body.classList.contains('exploring-system'))return -1;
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
      frameTool(state.focus);wake();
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
    else sendLight(surfaceAt(e.clientX,e.clientY));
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
  }
  function pass(material,target){fsQuad.material=material;renderer.setRenderTarget(target);renderer.render(fsScene,fsCamera);}
  function present(){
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
  function canRender(){return visible&&!document.hidden&&!pageHidden&&!contextLost;}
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
  function render(now){frameId=0;if(!canRender())return;
    const dt=Math.min(.05,(now-(last||now))/1000);last=now;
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
      step(dt);geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals();
    }
    // Rotate the viewpoint, never the pinned sculpture. Time-based movement
    // is frame-rate independent, with a gentle ramp after manual interaction.
    if(!paused&&!reframe&&!interacting&&highlightedNode<0&&!settings.open&&document.body.classList.contains('exploring-system')){
      const idleRamp=T.MathUtils.clamp((now-idleSince-4000)/3000,0,1);
      const orbitAngle=-.025*(motionSettings.orbit/100)*idleRamp*idleRamp*(3-2*idleRamp)*dt;
      const offset=camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(camera.up,orbitAngle);camera.position.copy(controls.target).add(offset);
    }
    if(mapState)advanceFrame(dt);else updateIdleCamera(now,dt);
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
    cloth.visible=galaxy?galaxy.t>.56:material.uniforms.uReveal.value>.002;


    sky.field.material.uniforms.uPixel.value=height*renderer.getPixelRatio()*.5*camera.projectionMatrix.elements[5];
    sky.field.material.uniforms.uBuffer.value.set(width*renderer.getPixelRatio(),height*renderer.getPixelRatio());
    // The sky lowers gently when the system opens, and returns when it closes.
    const skyGoal=document.body.classList.contains('exploring-system')?1:0;
    sky.explore.value=reduced.matches?skyGoal:sky.explore.value+(skyGoal-sky.explore.value)*(1-Math.exp(-dt*1.3));
    updateTouch(dt);updateBeam(dt);
    controls.update();syncNodes();updateNodeArrivals();projectNodeLights();positionLights();updateNodeLabel();material.uniforms.uTime.value=time;sortCloth();updateInternalLight(now);present();
    canvas.dataset.time=time.toFixed(3);canvas.dataset.drop='1';
    if(!measureStart)measureStart=now;frameCount++;
    if(now-measureStart>2000){const fps=frameCount*1000/(now-measureStart);section.dataset.lumenFps=fps.toFixed(0);section.dataset.lumenRatio=renderer.getPixelRatio().toFixed(2);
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
      section.dataset.lumenAzimuth=controls.getAzimuthalAngle().toFixed(3);frameCount=0;measureStart=now;}
    if(!paused||now<activeUntil||galaxy||material.uniforms.uReveal.value<1||Math.abs(skyGoal-sky.explore.value)>.003)wake();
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
  const mountedAt=performance.now();let arrival=!reduced.matches;
  // ── Galaxy arrival ────────────────────────────────────────────────────
  // First visit in a session (html.ai-intro, set before first paint): the
  // silk's own fibres begin as a slow spiral of ivory and gold stars in deep
  // space. They stream inward and settle onto the textile, suspension points
  // first and the hem last, and the silk condenses where they land. The
  // headline and navigation arrive after it. Any input completes the passage
  // quickly; reduced motion never plays it.
  const html=document.documentElement;
  let galaxy=null;
  const anchorIds=[...pins];
  // ── Arrival ───────────────────────────────────────────────────────────
  // A slow ballet. One gold node glows in midnight while stars bloom at many
  // depths around it and turn together, unhurried, as the camera glides
  // through them. A single italic word, "introducing", surfaces and
  // dissolves. Then the stars flow down in long, curving phrases into the
  // silk; the second node kindles like a far star; the fabric condenses;
  // and only then does its name rise out of the background.
  function buildGalaxy(){
    let seed=20261004;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2831853*rnd());
    const fibres=[];const stride=2*tier.mesh;for(let y=0;y<=NY;y+=stride)for(let x=0;x<=NX;x+=stride)fibres.push(index(x,y));
    const F=fibres.length,FIELD=260,HAZE=46,COUNT=F+FIELD+HAZE;
    const start=new Float32Array(COUNT*3),target=new Float32Array(COUNT*3),seedData=new Float32Array(COUNT*4),arm=new Float32Array(COUNT);
    const anchors=anchorIds.map(n=>new T.Vector3().fromArray(rest,n*3));
    const lead=anchors[0].y>=anchors[1].y?0:1;
    for(let i=0;i<COUNT;i++){
      let q;
      if(i<F){
        const n=fibres[i],d0=Math.hypot(rest[n*3]-anchors[0].x,rest[n*3+2]-anchors[0].z),d1=Math.hypot(rest[n*3]-anchors[1].x,rest[n*3+2]-anchors[1].z);
        arm[i]=d0<=d1*1.15?0:1;
        // A loose, softly flattened swirl of stars at many depths around the node.
        const r=2.2+11*Math.pow(rnd(),.75),th=rnd()*6.2832+r*.18,y=gauss()*(1.1+r*.16);
        q=[Math.cos(th)*r,y,Math.sin(th)*r];
        // Anchors first, hem last; a gentle wave rather than a cue.
        seedData[i*4]=.35+.12*freedom[n]+.07*uv[n*2+1]+.04*rnd();
      }else if(i<F+FIELD){
        const r=15+13*rnd(),th=rnd()*6.2832,ph=Math.acos(2*rnd()-1);
        q=[r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph)*.6,r*Math.sin(ph)*Math.sin(th)];
        seedData[i*4]=9;arm[i]=0;
      }else{
        const r=3+9*rnd(),th=rnd()*6.2832;q=[Math.cos(th)*r,gauss()*1.5,Math.sin(th)*r];
        seedData[i*4]=9;arm[i]=0;
      }
      start[i*3]=q[0];start[i*3+1]=q[1];start[i*3+2]=q[2];
      seedData[i*4+1]=i<F?.034+.05*Math.pow(rnd(),3):i<F+FIELD?.05+.08*rnd():.9+1.2*rnd();
      seedData[i*4+2]=i>=F+FIELD?2:rnd()<.14?1:0;
      seedData[i*4+3]=rnd();
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(target,3).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('aStart',new T.BufferAttribute(start,3));
    geometry.setAttribute('aSeed',new T.BufferAttribute(seedData,4));
    geometry.setAttribute('aArm',new T.BufferAttribute(arm,1));
    const uniforms={uIntro:{value:0},uSpin:{value:0},uPixel:{value:1},uTime:{value:0},uRatio:{value:renderer.getPixelRatio()},
      uFocus:{value:10},uDof:{value:1},uNode:{value:new T.Vector3()},uAnchorA:{value:new T.Vector3()},uAnchorB:{value:new T.Vector3()},uBeaconA:{value:0},uBeaconB:{value:0},uFlare:{value:0}};
    const starMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,toneMapped:false,
      vertexShader:`attribute vec3 aStart;attribute vec4 aSeed;attribute float aArm;
        uniform float uIntro;uniform float uSpin;uniform float uPixel;uniform float uTime;uniform float uFocus;uniform float uDof;uniform vec3 uNode;uniform vec3 uAnchorA;uniform vec3 uAnchorB;
        varying float vAlpha;varying float vKind;varying float vSoft;
        vec3 swirl(vec3 p,vec3 c,float a){vec3 q=p-c;float cs=cos(a),sn=sin(a);return c+vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z);}
        void main(){
          bool fibre=aSeed.x<5.,haze=aSeed.z>1.5;
          // Long phrases: each star travels for a third of the arrival, eased at both ends.
          float ts=fibre?(uIntro-aSeed.x)/.27:0.,t=clamp(ts,0.,1.);
          float e=t*t*t*(t*(t*6.-15.)+10.);
          // Each star breathes in place with its own slow orbit, so nothing is ever still.
          vec3 drift=vec3(sin(uTime*.21+aSeed.w*40.),cos(uTime*.17+aSeed.w*31.)*.6,cos(uTime*.19+aSeed.w*27.))*.18;
          vec3 s=uNode+swirl(aStart,vec3(0.),uSpin*(.8+.4*aSeed.w))+drift;
          vec3 pivot=aArm<.5?uAnchorA:uAnchorB;
          vec3 goal=fibre?position:s;
          vec3 p=mix(s,goal,e);
          // A rising arc and a spiral about the anchor: a leap, then a soft landing.
          p.y+=sin(3.14159*e)*(.6+.9*aSeed.w)*(fibre?1.:0.);
          p=swirl(p,pivot,(1.-e)*(1.4+.6*aSeed.w)*(fibre?1.:0.));
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
          float px=aSeed.y*(fibre?mix(1.,.72,e):1.)*uPixel/max(.1,-mv.z);
          // Depth of field: the lens is focused on the node, then on the silk.
          // Stars off that plane open into soft discs and give up brightness.
          float coc=haze?0.:abs(-mv.z-uFocus)/max(.1,-mv.z)*uPixel*.0035*uDof;px+=coc;
          // Near stars swell and soften, like a lens focused beyond them.
          vSoft=haze?0.:smoothstep(4.,10.,px);
          gl_PointSize=haze?clamp(px,4.,170.):clamp(px,1.2,fibre?22.:16.);
          float twinkle=.76+.24*sin(uTime*(.9+aSeed.w*1.4)+aSeed.w*43.);
          float bloom=smoothstep(.02+aSeed.w*.06,.12+aSeed.w*.06,uIntro);
          vAlpha=haze?.040*smoothstep(.02,.14,uIntro)*(1.-smoothstep(.36,.62,uIntro))
            :fibre?twinkle*bloom*(1.-smoothstep(.86,1.,uIntro))*mix(1.,.38,vSoft)*(1.-.92*smoothstep(1.,1.25,ts))/(1.+coc*coc*.02)
            :.315*twinkle*bloom*(1.-smoothstep(.62,.95,uIntro))/(1.+coc*coc*.02);
          vKind=aSeed.z;
        }`,
      fragmentShader:`varying float vAlpha;varying float vKind;varying float vSoft;
        void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
          float sharp=exp(-d*5.)+exp(-d*28.)*.8,soft=exp(-d*1.8)*(1.-d*.6);
          float glow=vKind>1.5?exp(-d*2.4)*(1.-d):mix(sharp,soft,vSoft);
          vec3 c=vKind>1.5?vec3(.26,.36,.62):mix(vec3(.88,.92,1.),vec3(1.,.80,.44),vKind);
          vec3 o=c*glow*vAlpha;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`});
    const stars=new T.Points(geometry,starMaterial);stars.frustumCulled=false;scene.add(stars);
    // Threads. Each landing star draws a short streak along its flight, then
    // stretches along the weave to its neighbours: one segment down the warp
    // and one across the weft. Together they lay in the lattice the silk
    // fills. Two vertices per segment: the star itself, and a trailing end.
    const selfIds=[],nextIds=[],tStart=[],tSeed=[],tArm=[],tEnd=[];
    for(let i=0;i<F;i++){
      const n=fibres[i],x=n%(NX+1),y=(n-x)/(NX+1);
      for(const weft of [0,1]){
        const to=weft?(y+stride<=NY?index(x,y+stride):-1):(x+stride<=NX?index(x+stride,y):-1);if(to<0)continue;
        for(const end of [0,1]){selfIds.push(n);nextIds.push(to);tStart.push(start[i*3],start[i*3+1],start[i*3+2]);tSeed.push(seedData[i*4],seedData[i*4+1],seedData[i*4+2],seedData[i*4+3]);tArm.push(arm[i]);tEnd.push(end,weft);}
      }
    }
    const threadGeometry=new T.BufferGeometry(),threadPos=new Float32Array(selfIds.length*3),threadNext=new Float32Array(selfIds.length*3);
    threadGeometry.setAttribute('position',new T.BufferAttribute(threadPos,3).setUsage(T.DynamicDrawUsage));
    threadGeometry.setAttribute('aNext',new T.BufferAttribute(threadNext,3).setUsage(T.DynamicDrawUsage));
    threadGeometry.setAttribute('aStart',new T.BufferAttribute(new Float32Array(tStart),3));
    threadGeometry.setAttribute('aSeed',new T.BufferAttribute(new Float32Array(tSeed),4));
    threadGeometry.setAttribute('aArm',new T.BufferAttribute(new Float32Array(tArm),1));
    threadGeometry.setAttribute('aEnd',new T.BufferAttribute(new Float32Array(tEnd),2));
    const threadMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,toneMapped:false,
      vertexShader:`attribute vec3 aStart;attribute vec3 aNext;attribute vec4 aSeed;attribute float aArm;attribute vec2 aEnd;
        uniform float uIntro;uniform float uSpin;uniform float uTime;uniform vec3 uNode;uniform vec3 uAnchorA;uniform vec3 uAnchorB;
        varying float vAlpha;varying float vGold;
        vec3 swirl(vec3 p,vec3 c,float a){vec3 q=p-c;float cs=cos(a),sn=sin(a);return c+vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z);}
        // The same flight as the star it belongs to.
        vec3 path(float t){float e=t*t*t*(t*(t*6.-15.)+10.);
          vec3 drift=vec3(sin(uTime*.21+aSeed.w*40.),cos(uTime*.17+aSeed.w*31.)*.6,cos(uTime*.19+aSeed.w*27.))*.18;
          vec3 s=uNode+swirl(aStart,vec3(0.),uSpin*(.8+.4*aSeed.w))+drift;
          vec3 p=mix(s,position,e);p.y+=sin(3.14159*e)*(.6+.9*aSeed.w);
          return swirl(p,aArm<.5?uAnchorA:uAnchorB,(1.-e)*(1.4+.6*aSeed.w));}
        void main(){
          float ts=(uIntro-aSeed.x)/.27;
          vec3 p=path(clamp(ts-aEnd.x*.024,0.,1.));
          // Landed: the trailing end travels along the weave to the next crossing.
          float lay=smoothstep(1.,1.28,ts);
          if(aEnd.x>.5)p=mix(p,aNext,lay);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          float flight=smoothstep(.04,.2,ts)*(1.-smoothstep(.92,1.04,ts))*(1.-aEnd.y)*.24*(1.-aEnd.x*.9);
          float laid=lay*(1.-smoothstep(1.16,1.42,ts))*.17*(.4+1.2*aSeed.w);
          vAlpha=max(flight,laid)*(1.-smoothstep(.95,1.,uIntro));vGold=aSeed.z;
        }`,
      fragmentShader:`varying float vAlpha;varying float vGold;
        void main(){vec3 o=mix(vec3(.92,.94,1.),vec3(1.,.82,.50),.35+.65*vGold)*vAlpha;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`});
    const threads=new T.LineSegments(threadGeometry,threadMaterial);threads.frustumCulled=false;scene.add(threads);
    // Beacons: 0 the lead node, 1 the distant second node, 2–3 their nebulae.
    const beaconGeometry=new T.BufferGeometry();
    beaconGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));
    beaconGeometry.setAttribute('aKind',new T.BufferAttribute(new Float32Array([0,1,2,3]),1));
    const beaconMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,premultipliedAlpha:true,toneMapped:false,
      vertexShader:`attribute float aKind;uniform float uRatio;uniform float uTime;uniform float uBeaconA;uniform float uBeaconB;uniform float uFlare;uniform float uIntro;uniform vec3 uAnchorA;uniform vec3 uAnchorB;
        varying float vKind;varying float vAlpha;varying float vFlare;
        void main(){bool b=aKind==1.||aKind==3.;vec3 p=b?uAnchorB:uAnchorA;
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vKind=aKind;vFlare=b?uFlare:0.;
          float pulse=.86+.14*sin(uTime*1.1+aKind*2.);
          gl_PointSize=(aKind<1.5?(aKind<.5?52.:42.+40.*uFlare):560.)*uRatio;
          vAlpha=aKind<.5?uBeaconA*pulse:aKind<1.5?uBeaconB*pulse*(1.+.9*uFlare)
            :(aKind<2.5?.22*smoothstep(0.,.10,uIntro)*(1.-smoothstep(.5,.9,uIntro)):.16*uBeaconB*(1.-smoothstep(.75,.95,uIntro)));}`,
      fragmentShader:`varying float vKind;varying float vAlpha;varying float vFlare;
        void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
          vec3 c;
          if(vKind<1.5){float core=exp(-d*110.),halo=exp(-d*10.)*.34+exp(-d*3.)*.08;c=vec3(1.,.95,.82)*core*4.+vec3(1.,.76,.36)*halo;
            float glint=(exp(-abs(q.y)*60.)*exp(-abs(q.x)*3.5)+exp(-abs(q.x)*60.)*exp(-abs(q.y)*3.5))*vFlare*.55;c+=vec3(1.,.90,.70)*glint;}
          else c=vec3(.20,.32,.60)*exp(-d*3.2)*(1.-d);
          vec3 o=c*vAlpha;gl_FragColor=vec4(o,min(1.,max(o.r,max(o.g,o.b))));}`});
    const beacons=new T.Points(beaconGeometry,beaconMaterial);beacons.frustumCulled=false;beacons.renderOrder=-1;scene.add(beacons);
    return {stars,beacons,threads,threadGeometry,threadMaterial,selfIds,nextIds,geometry,beaconGeometry,material:starMaterial,beaconMaterial,uniforms,fibres,anchors,lead,t:0,rate:1,revealed:false,unveiled:false};
  }
  const voidColor=new T.Color('#0c1834'),navyColor=new T.Color('#1d2f4e'),homeTarget=new T.Vector3(0,.10,0);
  // Phones arrive faster: the whole intro rests in about 12 s instead of 18.
  const GALAXY_SECONDS=matchMedia('(max-width:700px)').matches?8.8:13;
  function hurryGalaxy(){if(galaxy&&galaxy.t<.97)galaxy.rate=Math.max(galaxy.rate,(1-galaxy.t)*GALAXY_SECONDS/1.4);}
  // "introducing": one italic word, surfacing and dissolving mid-drift.
  const overture=document.createElement('p');overture.className='lumen-overture';overture.textContent='introducing';overture.setAttribute('aria-hidden','true');section.append(overture);
  const titleCard=section.querySelector('.fabric-title');
  function advanceGalaxy(dt){
    const g=galaxy;g.t=Math.min(1,g.t+dt*g.rate/GALAXY_SECONDS);
    const u=g.t,ease=x=>x*x*x*(x*(x*6-15)+10),U=g.uniforms;
    if(portraitLift)mobileFrame(T.MathUtils.smootherstep(u,.35,.92));
    U.uIntro.value=u;U.uSpin.value+=dt*.05*(1-u*.8);U.uTime.value+=dt;
    U.uPixel.value=height*renderer.getPixelRatio()*.5*camera.projectionMatrix.elements[5];
    rig.updateWorldMatrix(true,false);
    const node=g.anchors[g.lead].clone().applyMatrix4(rig.matrixWorld);
    U.uNode.value.copy(node);
    U.uAnchorA.value.copy(g.anchors[g.lead]).applyMatrix4(rig.matrixWorld);U.uAnchorB.value.copy(g.anchors[1-g.lead]).applyMatrix4(rig.matrixWorld);
    const target=g.geometry.attributes.position.array,m=rig.matrixWorld.elements;
    for(let i=0;i<g.fibres.length;i++){const n=g.fibres[i]*3,x=positions[n],y=positions[n+1],z=positions[n+2];
      target[i*3]=m[0]*x+m[4]*y+m[8]*z+m[12];target[i*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];target[i*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];}
    g.geometry.attributes.position.needsUpdate=true;
    // The thread ends follow the living cloth too.
    const threadPos=g.threadGeometry.attributes.position.array,threadNext=g.threadGeometry.attributes.aNext.array;
    for(let j=0;j<g.selfIds.length;j++){
      let n=g.selfIds[j]*3,x=positions[n],y=positions[n+1],z=positions[n+2];
      threadPos[j*3]=m[0]*x+m[4]*y+m[8]*z+m[12];threadPos[j*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];threadPos[j*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
      n=g.nextIds[j]*3;x=positions[n];y=positions[n+1];z=positions[n+2];
      threadNext[j*3]=m[0]*x+m[4]*y+m[8]*z+m[12];threadNext[j*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];threadNext[j*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
    }
    g.threadGeometry.attributes.position.needsUpdate=true;g.threadGeometry.attributes.aNext.needsUpdate=true;
    material.uniforms.uArrive.value=u;
    U.uFocus.value=camera.position.distanceTo(controls.target);U.uDof.value=1-ease(T.MathUtils.clamp((u-.55)/.35,0,1));
    U.uBeaconA.value=T.MathUtils.smoothstep(u,0,.05)*(1-T.MathUtils.smoothstep(u,.86,.98));
    const kindle=T.MathUtils.smoothstep(u,.60,.66);
    U.uBeaconB.value=kindle*(1-T.MathUtils.smoothstep(u,.88,.98));
    U.uFlare.value=kindle*(1-T.MathUtils.smoothstep(u,.66,.80));
    material.uniforms.uReveal.value=ease(T.MathUtils.clamp((u-.66)/.26,0,1));
    sky.dusk.value=ease(T.MathUtils.clamp((u-.50)/.44,0,1));
    clearColor.copy(voidColor).lerp(navyColor,sky.dusk.value);renderer.setClearColor(clearColor);
    // One continuous glide: from far above and to the side, through the field,
    // into the approved pose. No holds, no cuts.
    controls.maxDistance=Infinity;
    const k=ease(T.MathUtils.clamp(u/.96,0,1));
    controls.target.copy(node).lerp(homeTarget,ease(T.MathUtils.clamp((u-.25)/.70,0,1)));
    const home=new T.Spherical().setFromVector3(direction.clone().multiplyScalar(homeDistance));
    home.theta+=(1-k)*1.05;home.phi=T.MathUtils.clamp(home.phi-(1-k)*.55,.2,Math.PI-.22);home.radius*=1+(1-k)*1.5;
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(home));
    // The overture word: in with the bloom, out before the stars descend.
    const word=T.MathUtils.smoothstep(u,.10,.21)*(1-T.MathUtils.smoothstep(u,.34,.45));
    overture.style.opacity=word.toFixed(3);
    overture.style.filter=`blur(${((1-word)*7).toFixed(2)}px)`;
    overture.style.letterSpacing=`${(.10+(1-T.MathUtils.smoothstep(u,.10,.30))*.10).toFixed(3)}em`;
    // The name rises once the fabric is mostly formed.
    if(u>=.84&&!g.unveiled){g.unveiled=true;unveilTitle();}
    if(u>=.93&&!g.revealed){g.revealed=true;revealPage();}
    if(u>=1)finishGalaxy();
  }
  function unveilTitle(){
    if(!titleCard)return;
    titleCard.classList.add('is-unveiling');
    titleCard.style.opacity='1';
  }
  function revealPage(){
    const enter=[{opacity:0,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}];
    const header=document.querySelector('.site-header');
    [...section.querySelectorAll('.copy > :not(.fabric-title)')].forEach((el,i)=>el.animate(enter,{duration:1600,delay:900+i*260,easing:'cubic-bezier(.16,.76,.18,1)',fill:'both'}));
    header?.animate([{opacity:0},{opacity:1}],{duration:1600,delay:1400,easing:'ease-out',fill:'both'});
    pause?.animate([{opacity:0},{opacity:1}],{duration:1200,delay:1700,easing:'ease-out',fill:'both'});
    html.classList.remove('ai-intro');
  }
  function finishGalaxy(){
    const g=galaxy;galaxy=null;
    if(!g.unveiled)unveilTitle();
    if(!g.revealed)revealPage();
    material.uniforms.uArrive.value=-1;
    scene.remove(g.stars,g.beacons,g.threads);g.threadGeometry.dispose();g.threadMaterial.dispose();g.geometry.dispose();g.beaconGeometry.dispose();g.material.dispose();g.beaconMaterial.dispose();
    document.querySelector(".silk-skip")?.remove();
    overture.remove();
    material.uniforms.uReveal.value=1;clearColor.copy(navyColor);renderer.setClearColor(clearColor);sky.dusk.value=1;
    controls.target.copy(homeTarget);controls.maxDistance=homeDistance*1.35;
    arrival=null;showInvite(2600);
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
    setTimeout(()=>{if(!invite.classList.contains('is-leaving'))invite.classList.add('is-visible');},delay);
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
