const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const js=fs.readFileSync(require('node:path').join(__dirname,'../js/fabric-next.js'),'utf8');
const T={MathUtils:{clamp:(v,a,b)=>Math.min(b,Math.max(a,v))}};
for(const factor of [1,1.5])test('Impulse propagation and decay at mesh scale '+factor,()=>{
 const NX=128*factor,NY=80*factor,N=(NX+1)*(NY+1);
 const uv=new Float32Array(2*N),freedom=new Float32Array(N).fill(1);
 const center=NY/2*(NX+1)+NX/2;
 for(let i=0;i<N;i++){uv[i*2]=i%(NX+1)/NX;uv[i*2+1]=Math.floor(i/(NX+1))/NY}
 freedom[center+1]=0;
 const solver=js.slice(js.indexOf('const pressure='),js.indexOf('function step(dt)'));
 const {strike,solvePressure,pressure}=Function('NX','NY','N','uv','freedom','T','motionSettings',solver+';return {strike,solvePressure,pressure}')(NX,NY,N,uv,freedom,T,{touch:100});
 strike({u:.5,v:.5,sign:1});
 solvePressure(.05);
 assert(pressure[center]>.04);
 const neighbor=center-16*factor;
 assert(Math.abs(pressure[neighbor])<.00001);
 for(let j=0;j<9;j++)solvePressure(.05);
 assert(Math.abs(pressure[neighbor])>.00001);
 assert.equal(pressure[center+1],0);
 for(let j=0;j<110;j++)solvePressure(.05);
 assert(pressure.every(x=>Math.abs(x)<.001));
});
test('Sustained load reduces resolution and sustained headroom restores it',()=>{
 const block=js.slice(js.indexOf('if(!paused&&!galaxy&&!interacting&&++governorWindows'),js.indexOf('section.dataset.lumenAzimuth'));
 const run=Function('T','frames',`let resolutionScale=1,slow=0,fast=0,cooldown=0,governorWindows=0;
 const paused=false,galaxy=null,interacting=false,tier={light:false},width=1280,height=720,renderer={setPixelRatio(){}},pixelRatio=()=>1,resizeTargets=()=>{};
 for(const fps of frames){${block}}return resolutionScale`);
 const load=Array(30).fill(24);
 assert.equal(run(T,load),.58);
 assert.equal(run(T,load.concat(Array(60).fill(60))),1);
 assert.equal(run(T,[60,60,26,60]),1);
});
