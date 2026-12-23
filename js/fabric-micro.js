/* The Fabric, close to: a real woven structure in three dimensions.
 * Every thread is a twisted bundle of filaments that passes over one neighbour
 * and under the next. Rays are marched through it, so the openings are true
 * openings: the night, and its blue light, show through them.
 * Units: 1 = the distance between two neighbouring threads.
 */
export function createMicro(T,{light=false,targetType}){
  const uniforms={
    uRo:{value:new T.Vector3(0,0,40)},uRight:{value:new T.Vector3(1,0,0)},uUp:{value:new T.Vector3(0,1,0)},uForward:{value:new T.Vector3(0,0,-1)},
    uFrame:{value:new T.Vector4(1,1,0,0)},uBase:{value:new T.Vector2()},uTime:{value:0},uGust:{value:0},uDetail:{value:0},uOpen:{value:0},uKey:{value:new T.Vector3(.4,.5,.8)},
    uBack:{value:1},uGlow:{value:new T.Vector3(.022,.085,.34)},uGold:{value:4},uPulse:{value:0},uWay:{value:-1},uMany:{value:0},uMood:{value:0},uHeart:{value:new T.Vector2()},uFocus:{value:40},uLens:{value:0},uPixel:{value:.001},uFine:{value:0},uTint:{value:new T.Vector3(1,1,1)},uHand:{value:new T.Vector4(0,0,0,0)}};
  const quad=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const weave=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms,defines:{STEPS:light?60:100,MOST:light?80:160},vertexShader:quad,
    fragmentShader:`precision highp float;
      uniform vec3 uRo,uRight,uUp,uForward,uKey,uTint,uGlow;uniform vec4 uFrame,uHand;uniform vec2 uBase;
      uniform vec2 uHeart;uniform float uWay,uMany,uMood,uOpen;uniform float uGust,uTime,uDetail,uBack,uGold,uPulse,uFocus,uLens,uPixel,uFine;varying vec2 vUv;
      const float PI=3.14159265,RISE=.118,YARN=.128;
      float hash(vec2 p){p=fract(p*vec2(.1031,.1030)+p.yx*.0973);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float hash1(float n){return fract(sin(n*12.9898)*43758.5453);}
      float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
      float parity(float n){return 1.-2.*mod(abs(n),2.);}
      // Which thread, which filament, how far along: filled by the last map().
      vec2 crossing;float alongYarn,yarnId,isWarp,strandId;
      // One thread: two rings of filaments around a centre, slowly twisted.
      float bundle(vec2 q,float s,float id){
        // Seen from afar the threads lie close, as silk does; they part on approach.
        float full=mix(1.8,1.,uOpen);q/=full;float r=length(q),solid=r-YARN;strandId=0.;
        if(uDetail<.004||solid>.16)return solid*full*mix(.8,1.,uOpen);
        // Hardly any twist, as in fine silk: the filaments drift side by side,
        // part to let light between them, and gather again at each crossing.
        float loose=.5-.5*cos(2.*PI*s),lay=.62+.42*hash1(id+3.),a=atan(q.y,q.x)+s*lay;
        float seg=2.*PI/25.,k=floor(a/seg+.5),n=mod(k,25.),h=hash1(n+id*7.1),drift=(h-.5)*.115*sin(s*1.7+h*30.),c=a-k*seg+drift;
        float ring=.101+.011*sin(s*(1.1+h)+h*40.)+loose*(.006+.024*h*h);
        float outer=length(vec2(cos(c),sin(c))*r-vec2(ring,0.))-(.0082+.0028*h);
        float seg2=2.*PI/17.,a2=a-s*.22+1.1,k2=floor(a2/seg2+.5),n2=mod(k2,17.),h2=hash1(n2+id*3.7+40.),c2=a2-k2*seg2;
        float inner=length(vec2(cos(c2),sin(c2))*r-vec2(.076+.007*sin(s*1.3+h2*30.),0.))-(.0088+.0024*h2);
        inner=min(inner,r-.056);
        // Here and there one filament has worked loose and floats above the rest.
        float seg3=2.*PI/6.,a3=a+s*.31+2.,k3=floor(a3/seg3+.5),h3=hash1(mod(k3,6.)+id*5.3+11.),c3=a3-k3*seg3+.22*sin(s*1.3+h3*20.);
        if(h3>.52)inner=min(inner,length(vec2(cos(c3),sin(c3))*r-vec2(.112+.034*(.5+.5*sin(s*(.8+h3)+h3*50.)),0.))-.0036);
        strandId=outer<inner?n+1.:40.+n2;
        return mix(solid,min(outer,inner)*.82,uDetail)*full*mix(.85,1.,uOpen);
      }
      vec2 warpCentre(float i,float y){float id=i+uBase.x;return vec2(i+.045*sin(y*.83+hash1(id)*30.)+.055*(hash1(id+9.)-.5),RISE*cos(PI*y)*parity(id+uBase.y));}
      vec2 weftCentre(float j,float x){float id=j+uBase.y;return vec2(j+.045*sin(x*.71+hash1(id+50.)*30.)+.055*(hash1(id+71.)-.5),-RISE*cos(PI*x)*parity(id+uBase.x));}
      float map(vec3 p){
        // Air moves the open weave very slightly, thread by thread.
        p.z-=.035*sin(p.x*.35+uTime*.31)*sin(p.y*.27-uTime*.23);
        // A gust arrives as a wave: the sheet lifts and the threads slide a little.
        if(uGust>.003){float wave=p.x*.42+p.y*.18-uTime*1.15;p.z-=uGust*(.20*sin(wave)+.07*sin(wave*2.3+1.));p.xy+=uGust*vec2(.060*sin(p.y*.55+uTime*.9),.045*sin(p.x*.5-uTime*.8));}
        float i=floor(p.x+.5),j=floor(p.y+.5);
        vec2 a=warpCentre(i,p.y),b=weftCentre(j,p.x);
        vec2 qa=vec2(p.x-a.x,p.z-a.y),qb=vec2(p.y-b.x,p.z-b.y);
        float da=bundle(qa,p.y,i+uBase.x),sa=strandId;
        float db=bundle(qb,p.x,j+uBase.y+500.),sb=strandId;
        float d;
        if(da<db){d=da;crossing=qa;alongYarn=p.y;yarnId=i+uBase.x;isWarp=1.;strandId=sa;}
        else{d=db;crossing=qb;alongYarn=p.x;yarnId=j+uBase.y;isWarp=0.;strandId=sb;}
        // A few loose fibres cross the openings, as they do in real silk.
        if(uDetail>.02){
          vec2 cell=floor(p.xy),f=p.xy-cell;float h=hash(cell+uBase);
          if(h<.26){
            // Both ends disappear into the threads on either side of the opening.
            float g=.22+.56*hash(cell+uBase+17.),g2=.22+.56*hash(cell+uBase+29.);
            vec2 from=vec2(-.03,g),along=vec2(1.06,g2-g);float t=clamp(dot(f-from,along)/dot(along,along),0.,1.),bow=sin(t*PI);
            float fibre=(length(vec3(f-from-along*t-vec2(0.,(h-.17)*.45*bow),p.z-.12*bow*(g-.5)))-.0055*uDetail)*.85;
            if(fibre<d){d=fibre;isWarp=2.;strandId=80.;crossing=vec2(0.);}
          }
        }
        return d;
      }
      // Light travelling in a thread: a bright head and a long, fading tail.
      float comet(float ahead,float tail){return ahead>0.?exp(-ahead*ahead*5.):exp(ahead*tail)*.72+exp(ahead*3.2)*.28;}
      float lead(float s){float a=mod((s-uPulse)*uWay+30.,36.)-30.;return comet(a,.42);}
      // Other threads wake in turn, outward from the first, each at its own pace.
      float woken(float id,float s,float across){
        if(uMany<.001)return 0.;
        float h=hash1(id*1.31+across*47.),away=abs(id-(across>.5?uHeart.x:uHeart.y));
        if(h>.46||(across>.5&&away<.5))return 0.;
        float gate=smoothstep(away,away+2.5,uMany*34.),k=hash1(id+across*19.+7.),way=k>.35?uWay:-uWay,span=17.+k*16.;
        if(across<.5)way=k>.5?1.:-1.;
        // Past the head is dark; behind it the tail runs back along the thread.
        float behind=mod(uTime*(1.7+4.6*h)-s*way+h*271.,span),front=span-behind;
        return gate*(exp(-behind*.50)*.72+exp(-behind*3.2)*.28+exp(-front*front*5.))*(.55+.45*k);
      }
      vec3 normalAt(vec3 p,float e){vec2 k=vec2(1.,-1.);
        return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
      // The night behind the silk: deep navy, one broad blue lamp, far soft stars.
      vec3 night(vec3 rd){
        vec2 s=rd.xy/max(.12,abs(rd.z));
        float lamp=exp(-dot(s-vec2(.10,.12),s-vec2(.10,.12))*1.5);
        vec3 c=mix(vec3(.0026,.0062,.022),vec3(.0050,.0165,.068),lamp);
        // More of the drape hangs beyond, far out of focus: soft folds of blue light.
        float v=s.x*2.1+.55*sin(s.y*1.25+.6+uTime*.05)+.22*sin(s.y*2.9-uTime*.07);
        float fold=pow(.5+.5*sin(v*3.1),4.)*.75+pow(.5+.5*sin(v*5.3+1.7+s.y*.6),7.)*.45;
        c+=uGlow*(fold*(.22+.78*lamp)*.50+pow(lamp,2.4)*.09)*uBack;
        c+=uGlow*vec3(1.7,1.25,.75)*pow(.5+.5*sin(v*3.1+.12),22.)*lamp*.55*uBack;
        vec2 g=s*13.,id=floor(g);float h=hash(id+5.);
        if(h>.93){vec2 at=vec2(.25)+.5*vec2(hash(id+11.),hash(id+23.));float d=length(g-id-at);
          c+=mix(vec3(.70,.82,1.),vec3(1.,.82,.52),step(.96,h))*exp(-d*d*1400.)*(.10+2.6*pow(hash(id+31.),3.));}
        return c;
      }
      void main(){
        // Held still, each drawing may look closer than a pixel: many are averaged.
        float px=uPixel*mix(1.,.45,uFine);int most=uFine>.5?MOST:STEPS;
        vec2 q=(vUv*2.-1.)*uFrame.xy+uFrame.zw;
        vec3 rd=normalize(uForward+uRight*q.x+uUp*q.y),ro=uRo;
        float t=0.,far=-1.;float SLAB=.36+uGust*.30;
        // Only the thin slab that holds the cloth is marched.
        if(abs(ro.z)>SLAB){float side=sign(ro.z);if(rd.z*side<-.0001)t=(side*SLAB-ro.z)/rd.z;else t=1e5;}
        far=abs(rd.z)>.0001?(sign(rd.z)*SLAB-ro.z)/rd.z:1e5;far=min(far,t+9.);
        bool hit=false;float d=0.,nearest=1.,nearAt=-1.,cover=1.;
        if(t<1e4)for(int n=0;n<MOST;n++){if(n>=most)break;
          d=map(ro+rd*t);float eps=max(.0006,px*t*.55);
          if(d<eps){hit=true;break;}
          float miss=d/max(.0002,px*t*1.7);if(miss<nearest){nearest=miss;nearAt=t;}
          t+=d*.86;if(t>far)break;
        }
        // A thread that covers part of a pixel is drawn as part of a pixel.
        if(!hit&&nearAt>0.){hit=true;t=nearAt;cover=1.-nearest;cover*=cover*(3.-2.*cover);}
        vec3 back=night(rd),color=back;float depth=hit?t:max(far,uFocus)+14.;
        if(hit){
          vec3 p=ro+rd*t;map(p);
          vec2 cs=crossing;float s=alongYarn,id=yarnId,wp=isWarp,filament=strandId;
          float e=max(.0016,px*t);vec3 N=normalAt(p,e),V=-rd;
          // The filament's own direction: along the thread, tilted by its twist.
          float r=length(cs),slope=wp>.5?-RISE*PI*sin(PI*p.y)*parity(id+floor(uBase.y)):RISE*PI*sin(PI*p.x)*parity(id+uBase.x);
          vec3 axis=wp>.5?normalize(vec3(0.,1.,slope)):normalize(vec3(1.,0.,slope));
          vec3 F=normalize(axis+cross(axis,N)*r*1.3*uDetail);F=normalize(F-N*dot(F,N)*.8);
          float nv=clamp(dot(N,V),0.,1.);
          // Closest of all, a filament is not a smooth rod: fine lines run along it,
          // left by the way silk is drawn, with a trace of its natural coating.
          vec3 side=normalize(cross(axis,N));float around=dot(vec3(cs,cs.x-cs.y),vec3(1.,1.,.5)),finest=uDetail*(1.-smoothstep(.0012,.0045,uPixel*t));
          float grain=0.;if(finest>.01){vec2 g=vec2(around*330.+filament*13.,s*5.);float a=soft(g),b=soft(g+vec2(.9,0.));grain=(soft(vec2(around*90.+filament,s*26.))-.5)*finest;N=normalize(N+side*(b-a)*.42*finest+axis*grain*.16);}
          // Contact: threads shade one another where they cross.
          float ao=0.,w=.55;for(int k=1;k<4;k++){float h=.045*float(k);ao+=w*max(0.,h-map(p+N*h));w*=.62;}ao=exp(-ao*9.);
          float sh=1.,st=.03;for(int k=0;k<7;k++){float h=map(p+uKey*st);sh=min(sh,7.*h/st);st+=max(.03,h);if(sh<.02)break;}sh=mix(.34,1.,clamp(sh,0.,1.));
          float wrap=clamp((dot(N,uKey)+.45)/1.45,0.,1.);
          // Silk filaments have a rounded triangular section. Light enters, bends
          // and leaves slightly separated by colour: that is silk's lustre.
          vec3 H=normalize(uKey+V);float th=dot(F,H);
          vec3 split=vec3(-.028,0.,.030)*uDetail;
          vec3 first=pow(max(vec3(0.),1.-pow(vec3(th)-.06+split,vec3(2.))),vec3(150.));
          float second=pow(max(0.,1.-(th+.10)*(th+.10)),22.);
          float gain=clamp(dot(N,H),0.,1.);
          float tone=.90+grain*.30+.16*(hash(vec2(filament,id+wp*300.))-.5)*uDetail+.05*sin(s*3.1+id);
          vec3 silk=vec3(.90,.875,.82)*tone;
          // Blue passes through the thin edges from behind; pearl stays in front.
          float thin=pow(1.-nv,2.1),below=.5-.5*N.z,through=(thin*.75+below*.65)*mix(.55,1.,ao);
          vec3 blue=uGlow*3.2*uBack;
          // Glass-clear fibroin: most of what a filament shows is the light behind it,
          // bent, with a little pearl scattered inside.
          float solid=1.-uDetail*.62;
          vec3 bent=night(normalize(rd-N*.55*nv+vec3(0.,0.,-.02)));
          float crest=pow(gain,46.),glow=pow(gain,9.),lean2=.35+.65*smoothstep(.55,.05,abs(th))+.22*sin(s*2.3+filament*2.1);
          color=silk*(wrap*sh*(.055+.42*(solid-.38))+.006)*mix(.45,1.,ao)+bent*silk*(1.-solid)*1.25;
          color+=silk*vec3(.014,.028,.070)*ao*(.6+.4*N.z);
          color+=(first*1.35+second*vec3(1.,.95,.86)*.24)*gain*gain*mix(.15,1.,sh)*ao;
          // Each filament carries its own long, fine line of light, broken where it
          // turns, with cool light bent around its far side.
          color+=vec3(1.,.965,.90)*(crest*1.75+glow*.20)*lean2*mix(.12,1.,sh)*mix(.4,1.,ao)*uDetail;
          color+=(uGlow*2.6+vec3(.03,.05,.09))*pow(clamp(dot(N,normalize(vec3(-uKey.xy,.25))),0.,1.),5.)*1.5*ao*uDetail;
          color+=blue*through*.42+mix(vec3(.62,.76,1.),vec3(1.),.35)*pow(1.-nv,3.4)*.55*mix(.3,1.,ao)*(.2+.8*wrap);
          // The visitor's hand is a warm lamp behind the cloth.
          float hand=exp(-dot(p.xy-uHand.xy,p.xy-uHand.xy)/max(.02,uHand.z*uHand.z))*uHand.w;
          color+=vec3(1.,.66,.28)*hand*(.16+through*.75+first.g*.3);
          // For the long pass the lamp is lowered: silk by night, edges first.
          // Threads turn to clear glass, carrying only their fine lines of light.
          float line=(crest*1.9+glow*.10)*lean2*mix(.25,1.,sh)*uDetail;
          vec3 glass=back*.46+color*(.17+.34*thin)+vec3(.96,.96,1.)*line*2.1+(uGlow*.75+vec3(.05,.065,.10))*pow(1.-nv,2.2)*ao;
          color=mix(color,glass,uMood);
          // Light runs in some filaments of a bundle and not in others.
          float strand=.20+1.5*pow(hash(vec2(filament+3.,id+wp*71.)),2.2);
          if(wp>.5&&wp<1.5&&abs(mod(id-uGold+200.,400.)-200.)<.5){
            // One gold thread is woven into the silk. Light still travels in it.
            float run=lead(s+uBase.y);
            vec3 metal=vec3(1.,.63,.21);
            color=metal*(wrap*sh*.10+.012)*mix(.3,1.,ao)+vec3(1.,.70,.32)*(first*4.2+second*.75)*gain*gain*sh+vec3(1.,.56,.17)*pow(1.-nv,3.)*.50*ao;
            // The light is inside the thread: brightest through its middle.
            color+=vec3(1.,.74,.36)*(crest*1.9+glow*.26)*lean2*mix(.15,1.,sh)*mix(.35,1.,ao)*max(uDetail,.35);
            float core=nv*nv*nv;color+=vec3(1.,.47,.10)*(.012+.050*core*ao+run*mix(.25,1.,ao)*(.30+1.45*core)*mix(1.,.35,uMood));
            // By night the thread is dark gold wire; the light in it does the work.
            color=mix(color,color*.8+vec3(1.,.50,.11)*(crest*1.1+glow*.10+.035+.10*pow(1.-nv,2.))+vec3(1.,.40,.055)*run*strand*(.5+2.6*nv*nv)+vec3(1.,.72,.34)*run*run*strand*nv*nv*nv*2.4,uMood);
          }else{
            // Its neighbours catch a little of that light.
            float gx=mod(p.x+uBase.x-uGold+200.,400.)-200.,run=lead(p.y+uBase.y);
            color+=vec3(1.,.46,.11)*exp(-gx*gx*.95)*(.035+.34*run)*(.30+thin);
          }
          if(uMany>.001&&wp<1.5){
            // Information, passing through ordinary silk: gold inside the thread,
            // following its filaments, and spilling onto whatever it crosses.
            vec2 at=p.xy+uBase;float wi=floor(at.x+.5),wj=floor(at.y+.5);
            float own=woken(id,s+(wp>.5?uBase.y:uBase.x),wp),core=nv*nv;
            color+=own*strand*(vec3(1.,.40,.055)*(.35+2.1*core)*mix(.4,1.,ao)+vec3(1.,.74,.36)*(own*core*nv*2.2+crest*1.2));
            float dx=at.x-wi,dy=at.y-wj,spill=wp>.5?woken(wj,at.x,0.)*exp(-dy*dy*7.):woken(wi,at.y,1.)*exp(-dx*dx*7.);
            color+=vec3(1.,.42,.08)*spill*(.06+.42*thin+.14*below)*ao;
          }
          if(wp>1.5)color=color*.75+(vec3(.30,.48,.95)*.18+first*.25)*(1.-.6*uMood);
          // Distance falls away into the night rather than into haze.
          float farther=1.-exp(-max(0.,t-uFocus*1.08)*.30);color=mix(color,color*.10+back*.40,farther*uMood);
          // From afar the weave is still silk: broad, slow sheen rolls across it.
          {vec2 g=p.xy+uBase;float roll=.5+.5*sin(g.x*.052+1.3*sin(g.y*.021+uTime*.10)+uTime*.16),far1=1.-smoothstep(.0,.85,uOpen);
            color*=mix(1.,.42+1.15*roll*roll,far1*.85);color+=vec3(.80,.90,1.)*pow(roll,7.)*(.10+.35*crest+.10*glow)*far1;}
          // It takes on the same blue as the drape it came from.
          color*=mix(vec3(.60,.80,1.12),vec3(1.),smoothstep(.0,.7,uOpen))*uTint;color=color/(1.+max(0.,max(color.r,max(color.g,color.b))-.9)*mix(.55,.24,uMood));
          color=mix(back,color,cover);if(cover<.5)depth=max(far,uFocus)+14.;
        }
        // Signed blur for the lens: in pixels, zero at the plane of focus.
        float blur=(depth-uFocus)/max(depth,.02)*uLens;
        gl_FragColor=vec4(max(color,vec3(0.)),clamp(blur,-1.,1.));
      }`});
  // A real lens: gather each pixel over a disc as wide as its own defocus.
  const lens=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,transparent:true,premultipliedAlpha:true,
    uniforms:{tWeave:{value:null},uTexel:{value:new T.Vector2()},uRadius:{value:10},uAlpha:{value:1},uTaps:{value:light?20:44}},defines:{MOST:light?48:120},vertexShader:quad,
    fragmentShader:`uniform sampler2D tWeave;uniform vec2 uTexel;uniform float uRadius,uAlpha,uTaps;varying vec2 vUv;
      void main(){vec4 here=texture2D(tWeave,vUv);float own=abs(here.a);
        // A half-pixel cross settles the finest edges before the lens blurs.
        vec3 sum=here.rgb;for(int k=0;k<4;k++){vec2 o=k<2?vec2(k==0?-1.:1.,.45):vec2(.45,k==2?-1.:1.);sum+=texture2D(tWeave,vUv+o*.72*uTexel).rgb;}
        sum*=.2;float total=1.;
        float turn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.9;
        for(int i=1;i<MOST;i++){float f=float(i);if(f>=uTaps)break;float r=sqrt(f/uTaps),a=f*2.3999632+turn;
          vec4 s=texture2D(tWeave,vUv+vec2(cos(a),sin(a))*r*uRadius*uTexel);
          // Sharp threads never bleed into the blur behind them.
          float reach=s.a>here.a?min(abs(s.a),own):abs(s.a);
          float w=smoothstep(r-.12,r+.05,reach+1.15/max(uRadius,1.));
          sum+=s.rgb*w;total+=w;}
        gl_FragColor=vec4(sum/total*uAlpha,uAlpha);}`});
  // Rays shift by a fraction of a pixel each frame and settle over time, so the
  // finest filaments become smooth lines instead of dots.
  const settle=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{tNew:{value:null},tOld:{value:null},uTexel:{value:new T.Vector2()},uKeep:{value:0},uFree:{value:0},uTan:{value:new T.Vector2(1,1)},uC:{value:[0,1,2,3].map(()=>new T.Vector3())},uP:{value:[0,1,2,3].map(()=>new T.Vector3())}},vertexShader:quad,
    fragmentShader:`uniform sampler2D tNew,tOld;uniform vec2 uTexel;uniform float uKeep,uFree;uniform vec2 uTan;uniform vec3 uC[4],uP[4];varying vec2 vUv;
      // Where this piece of cloth was a moment ago, so a moving lens stays crisp.
      vec2 before(vec2 uv){vec2 q=(uv*2.-1.)*uTan;vec3 rd=uC[3]+uC[1]*q.x+uC[2]*q.y;float t=-uC[0].z/min(rd.z,-.0001);
        vec3 v=t>0.&&t<60.?uC[0]+rd*t-uP[0]:rd;float w=dot(v,uP[3]);if(w<=.0001)return uv;return vec2(dot(v,uP[1]),dot(v,uP[2]))/w/uTan*.5+.5;}
      vec3 squeeze(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 open(vec3 c){return c/max(.02,1.-max(c.r,max(c.g,c.b)));}
      void main(){vec4 now=texture2D(tNew,vUv);vec3 lo=vec3(9.),hi=vec3(-9.);
        for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec3 c=squeeze(texture2D(tNew,vUv+vec2(x,y)*uTexel).rgb);lo=min(lo,c);hi=max(hi,c);}
        vec2 at=before(vUv);vec4 old=texture2D(tOld,at);float keep=(at.x<0.||at.y<0.||at.x>1.||at.y>1.)?0.:uKeep;vec3 past=squeeze(old.rgb);past=mix(clamp(past,lo,hi),past,uFree);
        gl_FragColor=vec4(open(mix(squeeze(now.rgb),past,keep)),mix(now.a,old.a,keep*.8));}`});
  const make=()=>new T.WebGLRenderTarget(4,4,{type:targetType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const target=make(),past=[make(),make()];let turn=0,frame=0;const lastBase=new T.Vector2();
  const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r-.5;};
  let draw=null,free=false;
  function render(pass,keep,held=0){
    draw=pass;frame=held||frame%16+1;settle.uniforms.uFree.value=held?1:0;const F=uniforms.uFrame.value;F.z=halton(frame,2)*2/target.width*F.x;F.w=halton(frame,3)*2/target.height*F.y;
    pass(weave,target);const to=past[turn],from=past[1-turn];turn=1-turn;
    settle.uniforms.tNew.value=target.texture;settle.uniforms.tOld.value=from.texture;settle.uniforms.uKeep.value=keep;
    const S=settle.uniforms,C=S.uC.value,P=S.uP.value,B=uniforms.uBase.value;C.forEach((v,i)=>P[i].copy(v));P[0].x+=lastBase.x-B.x;P[0].y+=lastBase.y-B.y;lastBase.copy(B);
    C[0].copy(uniforms.uRo.value);C[1].copy(uniforms.uRight.value);C[2].copy(uniforms.uUp.value);C[3].copy(uniforms.uForward.value);S.uTan.value.set(F.x,F.y);pass(settle,to);lens.uniforms.tWeave.value=to.texture;
  }
  return {uniforms,weave,lens,settle,target,render,
    // Held still: finer rays, a fuller lens, and nothing thrown away between drawings.
    hold(on){free=on;lens.uniforms.uTaps.value=on?(light?48:120):light?20:44;},
    // A change of size carries the picture over, so sharpness arrives without a cut.
    setSize(w,h){const k=light&&!free?.72:free&&light?.9:1;w=Math.max(2,Math.round(w*k));h=Math.max(2,Math.round(h*k));
      if(target.width!==w||target.height!==h){
        const old=past[1-turn];if(draw&&old.width>4){const next=make();next.setSize(w,h);settle.uniforms.tNew.value=old.texture;settle.uniforms.tOld.value=old.texture;settle.uniforms.uKeep.value=0;draw(settle,next);past[1-turn]=next;old.dispose();lens.uniforms.tWeave.value=next.texture;}
        for(const t of [target,...past])t.setSize(w,h);
      }
      lens.uniforms.uTexel.value.set(1/w,1/h);settle.uniforms.uTexel.value.set(1/w,1/h);}
  };
}
