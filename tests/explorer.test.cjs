const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/fabric-explorer.js'),'utf8');
const {chapters,routes,samples}=vm.runInNewContext(source.slice(source.indexOf('const chapters='),source.indexOf('const panel='))+';({chapters,routes,samples})');
test('Five guide stops each have a demonstration and a valid thread',()=>{
 assert.equal(chapters.length,5);
 chapters.forEach(([name,,description,id])=>{
  assert(name&&description&&samples[id]&&routes[id].includes(id));
 });
});
test('All twenty instruments have examples and bounded routes, with past experiments isolated',()=>{
 assert.equal(samples.length,20);
 assert.equal(routes.length,20);
 routes.forEach((r,i)=>{
  assert(r.includes(i)&&r.length<=7&&r.every(v=>v>=0&&v<20));
  assert.equal(r.length===1,[15,16].includes(i));
  assert(samples[i].every(Boolean));
 });
});
