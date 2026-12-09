const test=require('node:test');const assert=require('node:assert/strict');const path=require('node:path');const crypto=require('node:crypto');
const {spawnOwned,terminateChild}=require('../src/platform/windows');
const {freePort}=require('../src/core/vless-check');const {listenerReady}=require('../src/core/telegram-proxy');
test('bundled Telegram core receives secret over stdin through the process supervisor',{skip:process.platform!=='win32'},async t=>{
  require('../scripts/build-process-host').buildHost();
  const executable=path.resolve(__dirname,'../engine/tg-ws/local-route-tg.exe');
  const secret=crypto.randomBytes(16).toString('hex'),port=await freePort();
  const args=['--host','127.0.0.1','--port',String(port),'--secret-stdin','--pool-size','0','--no-cfproxy'];
  assert(!args.some(arg=>arg.includes(secret)));
  const child=spawnOwned(executable,args,{cwd:path.dirname(executable),stdio:['pipe','pipe','pipe'],windowsHide:true});
  t.after(()=>terminateChild(child));
  let failure;child.on('error',error=>{failure=error;});
  child.stdout.on('data',()=>{});child.stderr.on('data',()=>{});
  child.stdin.on('error',()=>{});child.stdin.end(secret+'\n');
  for(let n=0;n<60;n++){
    if(failure)throw failure;
    if(child.exitCode!==null)throw Error('Telegram core exited before listener readiness');
    if(await listenerReady(port,50))return;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.fail('Core did not receive stdin or did not open its listener');
});
