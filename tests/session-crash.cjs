// Real controls in a disposable profile. --pages opts into the public HTML file.
// Chromium terminates the renderer via CDP. WebKit only closes the tab.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright');
const live=process.argv.includes('--pages');
const engine=process.argv.includes('--webkit')?'webkit':'chromium';
const source=path.resolve(__dirname,'../index.html');
const target=(live?'https://godmodeai2025.github.io/':'https://test.invalid/')+'password-vault-local/';
const mark='PruefungA73',secret='NurImWegwerfprofil93';
const [action,buttons,write]=['Tresoreintrag',null,async p=>{
   await p.click('#btnStartDemo');await p.waitForSelector('#btnLockNow');await p.waitForTimeout(360);
   await p.click('#btnNewEntry');await p.fill('#enTitle',mark);await p.fill('#enPass',secret);await p.click('#entryForm [type=submit]');
   await p.waitForSelector('#entryDialog',{state:'hidden'});
 }];
async function scan(page){
  return page.evaluate(async([mark,secret])=>{
    const read=op=>new Promise((yes,no)=>{op.onsuccess=()=>yes(op.result);op.onerror=()=>no(op.error)});
    const all=[JSON.stringify(localStorage),JSON.stringify(sessionStorage)];
    for(const entry of await indexedDB.databases()){
      if(!entry.name)continue;
      const d=await read(indexedDB.open(entry.name));
      for(const name of d.objectStoreNames)all.push(JSON.stringify(await read(d.transaction(name).objectStore(name).getAll())));
      d.close();
    }
    return {plainMark:all.some(x=>x.includes(mark)),sensitive:all.some(x=>x.includes(secret))};
  },[mark,secret]);
}
async function check(browser,hold){
  const ctx=await browser.newContext({locale:'de-DE',reducedMotion:'reduce'});
  const data=fs.readFileSync(source),errors=[];
  await ctx.route('**/*',r=>{
    if((r.request().url()===target&&live)||/^(blob|data):/.test(r.request().url()))return r.continue();
    return r.fulfill({contentType:'text/html',body:r.request().url()===target?data:'<!doctype html>'});
  });
  const report={action,hold,engine,live,version:browser.version()};
  async function page(){
    const p=await ctx.newPage();p.setDefaultTimeout(9000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('dialog',d=>d.accept());
    const response=await p.goto(target);
    assert.equal(response.status(),200);
    assert((await response.body()).equals(data),'Die HTML-Datei weicht vom Projekt ab.');
    await p.waitForTimeout(430);
    return p;
  }
  try{
    const p=await page(),session=engine==='chromium'?await ctx.newCDPSession(p):null;
    await write(p);
    if(session){
      const crash=p.waitForEvent('crash');
      session.send('Page.crash').catch(()=>{});
      await crash;
      report.interruption='Page.crash';
    }else{
      await p.close();
      report.interruption='Tab closed';
    }
    const q=await page();
    Object.assign(report,await scan(q));
    assert(!report.sensitive);
     assert(!report.plainMark);
      assert(await q.isVisible('#masterPw'));
      await q.fill('#masterPw','demo2026');await q.click('#btnUnlockSubmit');await q.waitForSelector('#btnLockNow');
      report.retained=await q.evaluate(t=>document.body.innerText.includes(t),mark);
    assert(report.retained,'Letzte Änderung fehlt');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify(report));
  }finally{await ctx.close()}
}
(async()=>{
  const b=await pw[engine].launch(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  try{
    await check(b,false);
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
