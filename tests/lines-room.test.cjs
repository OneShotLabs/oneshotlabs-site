const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(require('path').join(__dirname,'../js/ai-lines-wall.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const totals={W:0,L:0,P:0};
const card={schemaVersion:1,source:'oneshotlines.com',issue:'01',dates:'DEC 12',generatedAt:'2026-12-12T10:00:00Z',season:{college:totals,nfl:totals,all:totals},weeks:[],current:[{id:'A',league:'NFL',teamShort:'Example',postedLineDisplay:'+1'}],recent:[]};
test('Reject broken publications and accept valid off-season data',()=>{
 const valid=vm.runInNewContext(part('const totals=t=>','function kickTime')+';validPublication');
 assert.ok(valid(card));assert.ok(valid({...card,current:[]}));
 for(const input of [null,{}, {...card,source:'unknown'}, {...card,season:{}},{...card,current:[null]},{...card,current:[{...card.current[0],result:'unknown'}]}])assert.ok(!valid(input));
});
test('No refresh while hidden or before five minutes. Retain last good card, skip stale data and illuminate a new grade once',async()=>{
 let events=0;let now=0,reads=0,builds=0,flashes=0,next=null;
 const env={Date:{now:()=>now,parse:Date.parse},LIVE:true,ready:true,dragging:false,Event,window:{dispatchEvent(e){assert.equal(e.type,'fabric:grade');events++}},document:{hidden:false},innerHeight:720,section:{getBoundingClientRect:()=>({top:0,bottom:720}),querySelector:()=>null,dataset:{},classList:{add(){},remove(){}}},publication:async()=>{reads++;return next},feed:card,selectedPanel:null,phoneBox:{contains:()=>false},mode:'wall',build:()=>{builds++},update(){},wake(){},still:()=>false,rows:[{p:{id:'A',result:'W'},r:{classList:{add:()=>flashes++}}}]};
 const poll=vm.runInNewContext(part('let refreshing=false','if(LIVE){')+';refreshBoard',env);
 now=299999;await poll();assert.equal(reads,0);now++;env.document.hidden=true;await poll();assert.equal(reads,0);
 env.document.hidden=false;await poll();assert.equal(reads,1);assert.equal(env.feed,card);
 now+=300000;next={...card,generatedAt:'2026-12-11T10:00:00Z'};await poll();assert.equal(builds,0);
 now+=300000;next={...card,generatedAt:'2026-12-12T11:00:00Z',current:[{...card.current[0],result:'W'}]};await poll();assert.equal(builds,1);assert.equal(flashes,1);assert.equal(events,1);
 now+=300000;await poll();assert.equal(builds,1);assert.equal(flashes,1);assert.equal(events,1);
});
test('Camera stays continuous across all cues and returns to full room',()=>{
 const cam=vm.runInNewContext(part('const clamp=','const ease=')+part('const CAM=','let selectedPanel=')+';camAt',{layout:{width:2560},W:1280});
 let last=cam(0,.5);
 for(let i=1;i<=1000;i++){const c=cam(i/1000,.5);assert.ok(c.z>=1&&c.z<=1.72);assert.ok(Math.abs(c.x-last.x)<14);last=c;}
 assert.equal(last.z,1);assert.equal(last.x,1280);
});
test('The name arrives before the camera move and stays on the phone through the ledger',()=>{
 const env={mode:'phone',window:{},still:()=>false};
 const sample=vm.runInNewContext(part('const clamp=','const ease=')+part('const PLAY=','// Starts when')+part('const T={ap:', 'const FEED_URL=')+part('function identityAt','function identify')+
   ';t0=0;(ms,top=0)=>{t0=0;const {p}=playAt(ms);return {...identityAt(mode==="phone",p,top,still()),p}}',env);
 assert.equal(sample(0,.29).visible,true);
 assert.equal(sample(0,.45).visible,false);
 assert.equal(sample(8000,.45).visible,true);
 for(const ms of [0,500,1500,3200,8000,60000])assert.ok(sample(ms).visible);
 assert.ok(Math.abs(sample(1500).p-.30)<1e-8);
 assert.equal(sample(2000).titled,false);
 assert.equal(sample(3100).titled,true);
 env.still=()=>true;assert.ok(sample(100).visible&&sample(100).titled);
 env.mode='wall';assert.equal(sample(100).visible,false);
 env.still=()=>false;
 assert.equal(sample(0,.23).visible,false);
 assert.ok(sample(500).visible);
 assert.equal(sample(2500).visible,false);
 assert.ok(sample(11000).titled);
});
