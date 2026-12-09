// Import reviewed upstream BAT data; never execute service.bat or its scripts.
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const source=path.resolve(process.argv[2]);
const strategies=[];
for(const file of fs.readdirSync(source).filter(f=>/^general(?: \(.*\))?\.bat$/.test(f)).sort()){
  if(file==='general (ALT5).bat')continue; // SYN-data strategy needs separate scope verification.
  const body=fs.readFileSync(path.join(source,file),'utf8');
  const groups=[];
  for(const part of body.replace(/\^\r?\n/g,' ').split('--new')){
    const name=/--name="([^"]+)"/.exec(part)?.[1];
    if(!['Domain Quic','Discord Voice','Discord Media','Youtube','Domain TLS'].includes(name))continue;
    let tokens=(part.match(/--(?:[^\s"^]|"[^"]*")+/g)||[]).map(t=>t.replaceAll('"',''));
    const host=name==='Domain Quic'?'@ALL@':name==='Youtube'?'@GOOGLE@':name==='Domain TLS' && tokens.some(t=>t.includes('list-google.txt'))?'@ALL@':'@GENERAL@';
    tokens=tokens.filter(t=>!/^--(?:hostlist|import|ipset)/.test(t));
    if(name!=='Discord Voice')tokens.push('--hostlist='+host);
    if(tokens.some(t=>t.includes('%')))throw Error('Unexpanded token: '+file);
    groups.push({name,tokens});
  }
  if(!groups.some(g=>g.name==='Domain Quic')||!groups.some(g=>g.name==='Domain TLS'))throw Error('Incomplete rules: '+file);
  const label=file==='general.bat'?'Standard':file.match(/\((.*)\)/)[1];
  strategies.push({id:'fs200'+label.replaceAll(' ',''),label:'Zapret2 '+label,file,sourceSha256:crypto.createHash('sha256').update(body).digest('hex'),groups});
}
const standard=strategies.find(s=>s.id==='fs200Standard');
strategies.push({...standard,id:'fs200StandardWS',label:'Zapret2 Standard · YouTube WS',youtubeWs:true});
fs.writeFileSync(path.resolve(__dirname,'../src/config/flowseal-2.0.0.json'),JSON.stringify({release:'2.0.0',archiveSha256:'d684dd566ff286a4c4fc5615e06455058859f01e98142e2853468a9509ac3d70',strategies},null,2)+'\n');
console.log('Imported '+strategies.length+' scoped strategies');
