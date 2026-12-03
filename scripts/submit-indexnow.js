'use strict';
const key='ad7903f78e04c516b2f6d1849a53ce07';
const host='aidiscovertools.com';
const base='https://'+host;
const paths=["/","/ai-cost-calculator.html","/ai-tool-scorecard.html","/ai-assistant-test-kit.html","/about.html","/best-free-ai-tools.html","/ai-tools-for-content-creators.html","/ai-tools-for-developers.html","/tools/motion/","/tools/anyword/","/tools/ocoya/","/tools/writer/","/tools/tabnine/"];
(async()=>{
  const keyLocation=base+'/'+key+'.txt';
  let verified=false;
  for(let i=0;i<12;i++){
    try{const r=await fetch(keyLocation,{signal:AbortSignal.timeout(10000),cache:'no-store'});verified=r.ok&&(await r.text()).trim()===key;}catch(e){console.log('Key check: '+e.message);}
    if(verified)break;
    await new Promise(resolve=>setTimeout(resolve,10000));
  }
  if(!verified)throw Error('Public key has not been deployed; no URLs submitted');
  const urlList=[];
  for(const p of paths){
    const r=await fetch(base+p,{signal:AbortSignal.timeout(15000)});
    const html=await r.text();
    if(!r.ok||new URL(r.url).hostname!==host||/<meta\s+name=["']robots["'][^>]*noindex/i.test(html))throw Error('Not a live indexable URL: '+p);
    const canonical=html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\bhref=["']([^"']+)["']/i)?.[1];
    if(!canonical||new URL(canonical).hostname!==host)throw Error('Missing production canonical: '+p);
    urlList.push(canonical);
  }
  const unique=[...new Set(urlList)];
  const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key,keyLocation,urlList:unique}),signal:AbortSignal.timeout(30000)});
  console.log('INDEXNOW HTTP '+r.status+' — '+unique.length+' URLs: '+JSON.stringify(unique));
  console.log((await r.text()).slice(0,1000));
  if(![200,202].includes(r.status))throw Error('IndexNow request not accepted: '+r.status);
})().catch(e=>{console.error(e);process.exitCode=1;});
