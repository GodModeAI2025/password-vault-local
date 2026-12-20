// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='Noble,computeTotp,dbGet,state'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
  if(['draft','chrome','both'].includes(profile))await p.addInitScript(mode=>{
    // Testdoubles für die beiden Plattformprofile, niemals in der Anwendung
    window.registered=[]
    if(mode!=='chrome')Object.defineProperty(window,'toolManager',{value:{registerTool:t=>registered.push(['draft',t])}})
    if(mode!=='draft')Object.defineProperty(document,'modelContext',{value:{registerTool:t=>registered.push(['chrome',t])}})
  },profile)
  await p.goto(url);await p.waitForTimeout(150)
  assert.ok(await p.evaluate(()=>!!window.testApi),errors.join('\n'))
  return p
 }
 try{
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    let data=[]
    for(const [kind,x] of registered){
      const schema=(kind==='draft'?x.naturalLanguageProperties:x).inputSchema
      data.push([kind,x.name,schema.type,await x.execute({json:'{"demo":1}'})])
    }
    return data
  })
  assert.equal(results.length,0)
  assert.equal(new Set(results.map(r=>r[1])).size,results.length)
  for(const [kind,name,type,result] of results){
   assert.equal(type,'object');assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(result&&Object.values(result).every(v=>['number','boolean'].includes(typeof v)),name)
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 const vectors=require('./fips203.json')
 assert.deepEqual(await p.evaluate(async({keyGen:g,encapDecap:e})=>{
   const unhex=x=>Uint8Array.from(x.match(/../g),a=>parseInt(a,16)),hex=u=>[...u].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
   const {Noble:{kem},computeTotp}=testApi,pair=kem.keygen(unhex(g.d+g.z)),enc=kem.encapsulate(unhex(e.ek),unhex(e.m))
   return [hex(pair.publicKey)===g.ek,hex(pair.secretKey)===g.dk,hex(enc.cipherText)===e.c,hex(enc.sharedSecret)===e.k,hex(kem.decapsulate(unhex(e.c),unhex(e.dk)))===e.k,await computeTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',59,8)]
 },vectors),[true,true,true,true,true,'94287082'])
 await click('#btnStartDemo');await p.waitForSelector('#btnLockNow')
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}}}))
 for(const [key,field,name] of [['user','username','Benutzername kopieren'],['pw','password','Passwort kopieren']]){
   const b=p.locator('[data-copy-'+key+']').first()
   assert.equal(await b.textContent(),name)
   await b.press('Enter')
   assert.ok(await b.evaluate((el,{key,field})=>{
     const x=testApi.state.items.find(item=>item.id===el.getAttribute('data-copy-'+key))
     return copied===x[field]&&!el.getAttribute('aria-label').includes(copied)
   },{key,field}))
 }
 const reveal=p.locator('[data-reveal]').first()
 await reveal.press('Enter');assert.match(await reveal.textContent(),/verbergen/)
 await reveal.press('Enter');assert.match(await reveal.textContent(),/anzeigen/)
 await click('[data-view=pqc]');await click('#btnPqcSelfTest')
 await p.waitForFunction(()=>document.querySelector('#pqcSelfTestOut').textContent.includes('bestanden'))
 await click('#btnUseOwnPub');await click('#btnPqcEncVault');await p.waitForFunction(()=>document.querySelector('#pqcCipherOut').value)
 await fill('#pqcCipherIn',await val('#pqcCipherOut'));await click('#btnPqcDecrypt');await p.waitForSelector('#btnPqcMergeDecrypted')
 assert.match(await txt('#pqcDecryptedOut'),/Eintragspaket/)
 await fill('#pqcCipherIn','{}');await click('#btnPqcDecrypt');await p.waitForSelector('#btnPqcMergeDecrypted',{state:'hidden'})
 const env=await p.evaluate(()=>testApi.dbGet('vault'));assert.equal(env.iterations,600000);assert.equal(env.hash,'SHA-512')
 await fill('#pqcPlainInput','SYNTHETIC_991');await click('#btnLockNow')
 assert.equal(await val('#pqcPlainInput'),'');assert.equal(await txt('#entryList'),'')
 await p.reload();await p.waitForTimeout(200);await fill('#masterPw','demo2026');await click('#btnUnlockSubmit');await p.waitForSelector('#btnLockNow')
 const q=await page();await q.click('#btnImportOnLock');await q.setInputFiles('#vaultFileInput',{name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(env))});await q.fill('#importPw','demo2026');await q.click('#btnImportReplace');await q.waitForSelector('#btnLockNow')
 assert.equal(await q.evaluate(()=>testApi.state.items.length),await p.evaluate(()=>testApi.state.items.length))
 const key=await q.locator('[data-edit]').first().getAttribute('data-edit')
 const targetEntry=q.locator('[data-edit="'+key+'"]')
 await targetEntry.click();await q.click('#btnDelEntry')
 assert.ok(await q.isVisible('#entryDialog'));await q.keyboard.press('Escape')
 await targetEntry.click();q.removeAllListeners('dialog')
 q.on('dialog',d=>{assert.equal(d.message(),'Den gerade geöffneten Eintrag endgültig aus diesem Tresor löschen?');d.accept()})
 await q.click('#btnDelEntry');await q.waitForSelector('#entryDialog',{state:'hidden'})
 await q.reload();await q.fill('#masterPw','demo2026');await q.click('#btnUnlockSubmit');await q.waitForSelector('#btnLockNow')
 assert.equal(await targetEntry.count(),0)
 const concurrent=await page('',p.context())
 await concurrent.fill('#masterPw','demo2026');await concurrent.click('#btnUnlockSubmit');await concurrent.waitForSelector('#btnLockNow')
 const add=async(tab,name)=>{
  await tab.click('#btnNewEntry');await tab.fill('#enTitle',name);await tab.fill('#enPass',name+'-secret')
  await tab.click('#entryForm [type=submit]');await tab.waitForSelector('#entryDialog',{state:'hidden'})
 }
 await add(p,'SYNTHETIC_A')
 const current=await p.evaluate(()=>testApi.dbGet('vault'))
 await add(concurrent,'SYNTHETIC_B')
 await concurrent.waitForSelector('#downloadConflict')
 assert.deepEqual(await concurrent.evaluate(()=>testApi.dbGet('vault')),current)
 const copy=concurrent.waitForEvent('download');await concurrent.click('#downloadConflict')
 assert.match((await copy).suggestedFilename(),/konfliktkopie/)
 await concurrent.click('#dismissCopy');assert.ok(await concurrent.isVisible('#downloadConflict'))
 await concurrent.click('#btnBackup')
 const waiting=concurrent.waitForEvent('download');await concurrent.click('#btnExportVault')
 const file=await waiting
 assert.match(file.suggestedFilename(),/konfliktkopie/)
 const buffer=fs.readFileSync(await file.path())
 assert.doesNotMatch(buffer.toString(),/SYNTHETIC_|demo2026/)
 assert.notEqual(JSON.parse(buffer).ciphertext,current.ciphertext)
 await concurrent.keyboard.press('Escape');await concurrent.click('#btnLockNow')
 assert.doesNotMatch(await concurrent.locator('body').textContent(),/SYNTHETIC_B/)
 const target=await page();await target.click('#btnImportOnLock')
 await target.setInputFiles('#vaultFileInput',{name:'Konflikt.vault.json',mimeType:'application/json',buffer})
 await target.fill('#importPw','demo2026');await target.click('#btnImportReplace');await target.waitForSelector('#btnLockNow')
 assert.ok(await target.evaluate(()=>testApi.state.items.some(x=>x.title==='SYNTHETIC_B'&&x.password==='SYNTHETIC_B-secret')&&!testApi.state.items.some(x=>x.title==='SYNTHETIC_A')))
 await p.reload();await p.fill('#masterPw','demo2026');await p.click('#btnUnlockSubmit');await p.waitForSelector('#btnLockNow')
 assert.ok(await p.evaluate(()=>testApi.state.items.some(x=>x.title==='SYNTHETIC_A')&&!testApi.state.items.some(x=>x.title==='SYNTHETIC_B')))
 {
  const screen=await page()
  await screen.setViewportSize({width:320,height:800})
  await screen.click('#btnStartDemo')
  await screen.click('[data-view=audit]')
  const fixes=screen.locator('[data-fix]')
  assert.ok(await fixes.count()>=3)
  for(let i=0;i<await fixes.count();i++){
   const target=screen.getByRole('button',{name:'Eintrag bearbeiten · Hinweis '+(i+1),exact:true})
   assert.equal(await target.count(),1)
   const id=await fixes.nth(i).getAttribute('data-fix')
   await target.press('Enter')
   assert.equal(await screen.inputValue('#enId'),id)
   await screen.keyboard.press('Escape')
  }
  await screen.click('#btnLockNow')
  assert.equal(await fixes.count(),0)
  assert.ok(await screen.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await screen.context().close()
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
