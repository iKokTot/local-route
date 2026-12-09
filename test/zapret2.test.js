const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {buildEngineArgs}=require('../src/core/engine');const {registry}=require('../src/core/zapret2-engine');
test('imported Lua actions match the pinned upstream strategy snapshots in order',()=>{
  for(const s of registry.strategies){
    const body=fs.readFileSync(path.join(__dirname,'fixtures/flowseal-2.0.0',s.file),'utf8').replace(/\^\r?\n/g,' ');
    for(const group of s.groups){
      const part=body.split('--new').find(p=>p.includes('--name="'+group.name+'"'));
      assert(part,s.file+' '+group.name);
      const expected=(part.match(/--lua-desync=(?:[^\s"^]|"[^"]*")+/g)||[]).map(t=>t.replaceAll('"',''));
      assert.deepEqual(group.tokens.filter(t=>t.startsWith('--lua-desync=')),expected,s.file+' '+group.name);
    }
  }
});
test('Zapret2 profiles stay scoped and load their separate Lua engine; legacy remains unchanged',()=>{
  assert.equal(registry.strategies.length,24);
  for(const s of registry.strategies){
    const args=buildEngineArgs({engineRoot:'ENGINE',hostListPath:'ALL',googleHostListPath:'GOOGLE',generalHostListPath:'GENERAL',profile:{services:['youtube','discord'],strategy:s.id}});
    assert(args.includes('--lua-init=@'+path.join('ENGINE','zapret2','lua','blobs.lua')));
    assert(!args.some(t=>t.includes('%')||t.includes('@ALL@')||t.startsWith('--ipset')||t.startsWith('--template')||t.startsWith('--import')));
    const sections=[];let current=[];for(const token of args){if(token==='--new'){sections.push(current);current=[];}else current.push(token);}sections.push(current);
    for(const group of sections){if(!group.includes('--name=Discord Voice'))assert(group.some(t=>t.startsWith('--hostlist=')||t==='--hostlist-domains=googlevideo.com'),s.id);}
    const youtube=buildEngineArgs({engineRoot:'ENGINE',hostListPath:'ALL',profile:{services:['youtube'],strategy:s.id}});
    assert(!youtube.some(t=>t.includes('Discord')||t.includes('19294')));
  }
  assert(!buildEngineArgs({engineRoot:'ENGINE',hostListPath:'ALL',profile:{services:['youtube'],strategy:'fs1104Alt12'}}).some(t=>t.startsWith('--lua-')));
});
test('new sing-box version, runtime path and reviewed manifest agree',()=>{
  const {execFileSync}=require('node:child_process');
  const executable=path.resolve(__dirname,'../engine/sing-box/sing-box-1.14.8-windows-amd64/sing-box.exe');
  if(process.platform==='win32')assert.match(execFileSync(executable,['version'],{windowsHide:true,encoding:'utf8'}),/^sing-box version 1\.14\.8/);
  require('../scripts/engine-integrity').verifyEngines(path.resolve(__dirname,'../engine'),require('../src/config/engine-lock.json'));
});
