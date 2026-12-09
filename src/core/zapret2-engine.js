const path=require('node:path');
const registry=require('../config/flowseal-2.0.0.json');
const byId=new Map(registry.strategies.map(s=>[s.id,s]));
function buildZapret2Args({engineRoot,hostListPath,googleHostListPath=hostListPath,generalHostListPath=hostListPath,profile}){
  const strategy=byId.get(profile.strategy);if(!strategy)return null;
  const discord=profile.services.includes('discord'),youtube=profile.services.includes('youtube');
  const args=[`--wf-tcp-out=${discord?'80,443,2053,2083,2087,2096,8443':'80,443'}`,`--wf-udp-out=${discord?'443,19294-19344,50000-50100':'443'}`];
  for(const file of ['blobs.lua','zapret-lib.lua','zapret-antidpi.lua'])args.push('--lua-init=@'+path.join(engineRoot,'zapret2','lua',file));
  const values={'@ALL@':hostListPath,'@GOOGLE@':googleHostListPath,'@GENERAL@':generalHostListPath};
  let count=0;
  if(strategy.youtubeWs&&youtube){
    args.push('--wf-tcp-empty=1','--ipcache-hostname=1');
    for(const file of ['wssize-compensate.lua','wssize-retry.lua'])args.push('--lua-init=@'+path.join(engineRoot,'zapret2','lua',file));
    args.push('--name=GooglevideoWS','--filter-tcp=443','--hostlist-domains=googlevideo.com','--payload=all','--in-range=-s1','--lua-desync=wssize_first_retry','--lua-desync=wssize_compensate','--in-range=x','--lua-desync=wssize:wsize=1:scale=1','--payload=tls_client_hello','--lua-desync=multidisorder:pos=1,midsld-1:ip_id=zero');
    count++;
  }
  for(const group of strategy.groups){
    if(group.name.startsWith('Discord')&&!discord || group.name==='Youtube'&&!youtube)continue;
    if(group.name==='Domain TLS'&&!discord&&!profile.customDomains.length && !group.tokens.includes('--hostlist=@ALL@'))continue;
    if(count++)args.push('--new');
    args.push(...group.tokens.map(t=>t.replace(/@(?:ALL|GOOGLE|GENERAL)@/g,m=>values[m])));
  }
  return args;
}
module.exports={registry,buildZapret2Args};
