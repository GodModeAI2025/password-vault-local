// Playwright. Unterschriebene Pakete zwischen getrennten Tresoren, dazu die Angriffe darauf. Nur erfundene Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),old=require('./altbestand.json')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'signatur-test-')),file=path.join(dir,'index.html')
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
const html=src.slice(0,cut)+'\nwindow.testApi={state,dbGet,decryptVault,encryptVault,hybridEncrypt,hybridDecrypt,keyHash,keyPrint,SIGN_PURPOSE};\n'+src.slice(cut)
fs.writeFileSync(file,html)
// Der eingebettete Baustein bleibt wortgleich. Bei einem Wechsel der Fassung hier und in docs/QUELLEN.md nachziehen.
const from=src.indexOf('/*! @noble/curves 2.5.0'),lib=src.slice(from,src.indexOf('</script>',from))
assert.equal(createHash('sha256').update(lib).digest('hex'),'b3fe38a077151ace57e468267e3ea88c4dd31efc107a819a41939c5ad332526e')
const PASS='erfunden-kennwort-01',errors=[],requests=[]

async function main(engine,address,part){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 // Eigener Kontext je Person, ein weiteres Fenster bekommt den vorhandenen. confirm wird bestätigt, die Texte werden mitgeschrieben.
 async function person(shared,options){
  const c=shared||await browser.newContext({viewport:{width:1200,height:900},...options})
  if(!shared)await c.route(/^https?:/,r=>r.request().url()===address?r.fulfill({contentType:'text/html',body:html}):(requests.push(r.request().url()),r.abort()))
  const p=await c.newPage();p.setDefaultTimeout(9000);p.asked=[]
  p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>{p.asked.push(d.message());d.accept()})
  await p.goto(address);await p.waitForTimeout(200)
  return p
 }
 // Firefox verschluckt bei mehreren offenen Fenstern die erste Eingabe nach einem Fensterwechsel.
 const fill=async(p,field,value)=>{for(let i=0;i<3;i++){await p.fill(field,value);if(await p.inputValue(field)===value)return}assert.fail(field)}
 const unlock=async(p,pass=PASS)=>{await fill(p,'#masterPw',pass);await p.click('#btnUnlockSubmit');await p.waitForSelector('#btnLockNow');await p.click('[data-view=pqc]')}
 const create=async p=>{await fill(p,'#masterPwConfirm',PASS);await unlock(p)}
 const saved=p=>p.evaluate(()=>testApi.dbGet('vault'))
 // Wartet, bis der Tresor nach der Aktion neu geschrieben ist.
 const writes=async(p,action)=>{const before=(await saved(p))?.ciphertext;await action();for(let i=0;(await saved(p))?.ciphertext===before;i++){assert.ok(i<400,'nicht gespeichert');await p.waitForTimeout(50)}await p.waitForTimeout(60)}
 const pub=p=>p.evaluate(()=>testApi.state.pqcKeyPair.pub)
 const add=async(p,title)=>{
  await p.click('#btnNewEntry');await fill(p,'#enTitle',title);await fill(p,'#enPass',title+'-GEHEIM');await p.click('#entryForm [type=submit]')
  await p.waitForSelector('#entryDialog',{state:'hidden'});await p.click('[data-view=pqc]')
 }
 const pack=async(p,to,button='#btnPqcEncVault')=>{
  await fill(p,'#pqcRecipientPub',JSON.stringify(to));await p.evaluate(()=>{document.querySelector('#pqcCipherOut').value=''})
  await p.click(button);await p.waitForFunction(()=>document.querySelector('#pqcCipherOut').value)
  return p.inputValue('#pqcCipherOut')
 }
 // Liefert Anzeige und Folgen. Der gespeicherte Tresor darf sich beim Entschlüsseln nie ändern.
 const read=async(p,pkg)=>{
  const before=(await saved(p)).ciphertext
  await p.evaluate(()=>{document.querySelector('#pqcDecryptedOut').textContent='OFFEN'})
  await fill(p,'#pqcCipherIn',pkg);await p.click('#btnPqcDecrypt');await p.waitForFunction(()=>document.querySelector('#pqcDecryptedOut').textContent!=='OFFEN')
  assert.equal((await saved(p)).ciphertext,before)
  return {status:await p.locator('#pqcSender').textContent(),out:await p.locator('#pqcDecryptedOut').textContent(),merge:await p.isVisible('#btnPqcMergeDecrypted'),save:await p.isVisible('#btnSaveSender'),pending:await p.evaluate(()=>testApi.state.lastDecryptedItems?.length??null)}
 }
 const rejected=async(p,pkg,reason)=>{
  const r=await read(p,pkg)
  assert.match(r.status,/^Unterschrift ungültig\./);assert.match(r.status,reason);assert.match(r.status,/nichts wurde übernommen/)
  assert.deepEqual([r.out,r.merge,r.save,r.pending],['Paket abgewiesen.',false,false,null])
 }
 const contact=async(p,name,confirmed)=>{
  await p.waitForSelector('#contactDialog[open]');const print=await p.locator('#ctPrint').textContent()
  await fill(p,'#ctName',name);await p.locator('#ctConfirmed').setChecked(confirmed)
  await writes(p,()=>p.click('#contactForm [type=submit]'));await p.waitForSelector('#contactDialog',{state:'hidden'})
  return print
 }
 const download=async p=>{const waiting=p.waitForEvent('download');await p.click('#btnExportMyPub');const d=await waiting;return {name:d.suggestedFilename(),text:fs.readFileSync(await d.path(),'utf8')}}
 const replaceVault=async(p,env)=>{await p.click('#btnBackup');await p.setInputFiles('#vaultFileInput',{name:'demo.vault.json',mimeType:'application/json',buffer:Buffer.from(env)});await fill(p,'#importPw',PASS);await p.click('#btnImportReplace')}
 const failed=async(p,action)=>{await p.evaluate(()=>{document.querySelector('#toast').textContent=''});await action();await p.waitForFunction(()=>document.querySelector('#toast').textContent.startsWith('Nicht gespeichert'));await p.waitForTimeout(60)}
 // Anzeige, Schlüsseldatei und Paket müssen denselben Schlüssel meinen, und unterschrieben wird genau bei sichtbarem Haken.
 const consistent=async(p,reader)=>{
  const now=await pub(p),print=await p.evaluate(()=>testApi.keyPrint(testApi.state.pqcKeyPair.pub)),row=await p.isVisible('#pqcSignRow')
  assert.ok((await p.locator('#pqcKeyMeta').textContent()).includes(print));assert.deepEqual(JSON.parse(await p.locator('#myPqcPubOut').textContent()),now)
  assert.deepEqual(JSON.parse((await download(p)).text),now)
  assert.deepEqual([row,await p.isVisible('#btnDelSignKey'),await p.locator('#btnGenSignKey').textContent()],now.signer?[true,true,'Unterschriftsschlüssel ersetzen']:[false,false,'Unterschriftsschlüssel erzeugen'])
  const {status}=await read(reader,await pack(p,await pub(reader)))
  assert.match(status,row?/^Unterschrift gültig/:/^Ohne Unterschrift\./);if(/unbekannt/.test(status))assert.ok(status.includes(print))
 }
 // Nach gescheitertem Speichern gilt der alte Stand, in der Anzeige wie im Speicher.
 const keeps=async(p,reader,action)=>{
  const look=()=>p.evaluate(()=>[testApi.state.pqcKeyPair,...['#pqcKeyMeta','#contactList','#pqcSender'].map(s=>document.querySelector(s).textContent)])
  const before=await look(),stored=await saved(p)
  await failed(p,action);assert.deepEqual(await look(),before);assert.deepEqual(await saved(p),stored);await consistent(p,reader)
 }
 const inner=(p,pkg)=>p.evaluate(async pkg=>JSON.parse((await testApi.hybridDecrypt(testApi.state.pqcKeyPair.priv,JSON.parse(pkg))).text),pkg)
 const forge=(p,to,t)=>p.evaluate(async([to,t])=>JSON.stringify((await testApi.hybridEncrypt(to,t)).pkg),[to,t])
 // Fälle mit eigenem Tresor. Ein Fehler hält die übrigen nicht auf, am Ende stehen alle in der Meldung.
 async function cases(){
  const failures=[],test=async(name,run)=>{try{await run()}catch(e){failures.push(name+': '+e.message.replace(/\s+/g,' ').slice(0,300))}}
  const fresh=async options=>{const p=await person(null,options);await create(p);return p}
  // Verlängert die nächste Kennwortrechnung, damit das Ergebnis nicht am Tempo des Rechners hängt.
  const slow=p=>p.evaluate(()=>{crypto.subtle.deriveKey=async function(...a){if(a[0].name==='PBKDF2'){delete this.deriveKey;await new Promise(r=>setTimeout(r,900))}return SubtleCrypto.prototype.deriveKey.apply(this,a)}})
  const carla=await fresh();await writes(carla,()=>carla.click('#btnGenSignKey'));const carlaPub=await pub(carla)
  const stored=p=>p.evaluate(async pass=>(await testApi.decryptVault(await testApi.dbGet('vault'),pass)).pqcKeyPair.contacts||[],PASS)
  const openNew=async(p,key)=>{await fill(p,'#pqcRecipientPub',JSON.stringify(key));await p.click('#btnSaveContact');await p.waitForSelector('#contactDialog[open]')}
  const middle=(p,part)=>p.locator(part).evaluate(e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})
  const submit='#contactForm [type=submit]',close='#contactDialog .dlg-head button'
  const message=async(p,action)=>{
   await p.evaluate(()=>{document.querySelector('#toast').textContent=''});await action()
   await p.waitForFunction(()=>/^(Kontakt |Abgebrochen|Nicht gespeichert|Unterschriftsschlüssel )/.test(document.querySelector('#toast').textContent));await p.waitForTimeout(60)
   return p.locator('#toast').textContent()
  }

  // Zweiter Tipp eines Doppeltipps auf dieselbe Stelle. Zur Kontrolle muss dieselbe Stelle nach der Sperre reagieren.
  const small={viewport:{width:390,height:640},hasTouch:engine!=='firefox'},label='label:has(#ctConfirmed)'
  for(const [trigger,target] of [['#btnSaveSender',label],['#btnSaveContact',label],['[data-contact-edit]',label],['[data-contact-edit]','#btnDelContact']])await test('Doppeltipp '+trigger+' auf '+target,async()=>{
   const p=await fresh(small),tap=(x,y)=>engine==='firefox'?p.mouse.click(x,y):p.touchscreen.tap(x,y)
   if(trigger==='#btnSaveSender')await read(p,await pack(carla,await pub(p)))
   else{await openNew(p,carlaPub);if(trigger!=='#btnSaveContact')await contact(p,'Demokontakt 05',false);else await p.click(close)}
   await p.click(trigger);await p.waitForSelector('#contactDialog[open]');await p.waitForTimeout(600);const [,height]=await middle(p,target),area=await p.locator(target).boundingBox();await p.click(close)
   const [x,y]=await p.locator(trigger).evaluate((e,height)=>{const b=e.getBoundingClientRect();scrollBy(0,b.top+b.height/2-height);const n=e.getBoundingClientRect();return [n.left+n.width/2,n.top+n.height/2]},height)
   const px=Math.min(Math.max(x,area.x+4),area.x+area.width-4);assert.ok(Math.abs(y-height)<8,'Auslöser nicht an der Stelle '+[y,height])
   const state=()=>p.evaluate(()=>[document.querySelector('#contactDialog').open,document.querySelector('#ctConfirmed').checked]),asked=p.asked.length
   await tap(px,y);await p.waitForSelector('#contactDialog[open]');await tap(px,y);await p.waitForTimeout(150)
   assert.deepEqual([...await state(),p.asked.length],[true,false,asked])
   await p.waitForTimeout(500);await tap(px,y);await p.waitForTimeout(150)
   if(target===label)assert.deepEqual(await state(),[true,true]);else assert.equal(p.asked.length,asked+1)
  })
  await test('Sperre beim Öffnen',async()=>{
   const p=await fresh(),locked=()=>p.evaluate(()=>['#ctName','#ctConfirmed','#btnDelContact','#contactForm [type=submit]','#contactDialog .dlg-head button'].map(s=>document.querySelector(s).matches(':disabled')))
   await openNew(p,carlaPub);assert.deepEqual(await locked(),[true,true,true,true,false]);await p.keyboard.press('Escape');assert.ok(!await p.isVisible('#contactDialog'))
   // Die Frist der ersten Öffnung darf die zweite nicht freigeben.
   await p.waitForTimeout(250);await p.click('#btnSaveContact');await p.waitForSelector('#contactDialog[open]');await p.waitForTimeout(300);assert.equal((await locked())[1],true)
   await p.waitForTimeout(300);assert.deepEqual(await locked(),[false,false,false,false,false])
  })

  // Während der Rechnung gilt, was beim Absenden zu sehen war.
  for(const checked of [false,true])await test('Haken nach dem Absenden, vorher '+checked,async()=>{
   const p=await fresh();await openNew(p,carlaPub);await fill(p,'#ctName','Demokontakt 05');await p.locator('#ctConfirmed').setChecked(checked);await slow(p)
   const spot=await middle(p,'#ctConfirmed');let shown
   assert.equal(await message(p,async()=>{await p.click(submit);await p.mouse.click(...spot);shown=await p.isChecked('#ctConfirmed')}),'Kontakt verschlüsselt gespeichert')
   assert.deepEqual([shown,(await stored(p)).map(c=>c.confirmed)],[checked,[checked]]);assert.ok(!await p.isVisible('#contactDialog'))
  })
  for(const [how,leave] of [['Schließen',p=>p.click(close)],['Escape',p=>p.keyboard.press('Escape')]]){
   await test('Speichern, dann '+how,async()=>{
    const p=await fresh();await openNew(p,carlaPub);await fill(p,'#ctName','Demokontakt 05');await slow(p);const before=await saved(p)
    assert.match(await message(p,async()=>{await p.click(submit);await leave(p)}),/^Abgebrochen/)
    assert.deepEqual(await saved(p),before);assert.equal(await p.locator('[data-contact-edit]').count(),0);assert.ok(!await p.isVisible('#vaultConflict'))
    await openNew(p,carlaPub);await contact(p,'Demokontakt 05',true);assert.equal((await stored(p)).length,1) // danach lässt sich wieder speichern
   })
   await test('Löschen, dann '+how,async()=>{
    const p=await fresh();await openNew(p,carlaPub);await contact(p,'Demokontakt 05',true);await slow(p);const before=await saved(p);await p.click('[data-contact-edit]')
    assert.match(await message(p,async()=>{await p.click('#btnDelContact');await leave(p)}),/^Abgebrochen/);assert.deepEqual(await saved(p),before);assert.equal(await p.locator('[data-contact-edit]').count(),1)
   })
  }
  await test('Zweiter Kontakt während der Rechnung',async()=>{
   const p=await fresh();await openNew(p,carlaPub);await contact(p,'Demokontakt 05',false);await openNew(p,old.pub);await contact(p,'Demokontakt 06',false);await slow(p)
   await p.click('[data-contact-edit="0"]');await p.waitForTimeout(600);let opened
   await message(p,async()=>{await p.click(submit);await p.click(close);await p.click('[data-contact-edit="1"]');await p.waitForTimeout(150);opened=await p.isVisible('#contactDialog');if(!opened)assert.match(await p.locator('#toast').textContent(),/^Es wird noch gespeichert/)})
   if(!opened){await p.click('[data-contact-edit="1"]');await p.waitForSelector('#contactDialog[open]')}
   await p.waitForTimeout(1200);assert.ok(await p.isVisible('#contactDialog'),'Der zweite Dialog wurde geschlossen')
  })
  await test('Löschen während der Rechnung',async()=>{
   const p=await fresh();await openNew(p,carlaPub);await contact(p,'Demokontakt 05',false);await slow(p);await p.click('[data-contact-edit]');await p.waitForTimeout(600)
   const spot=await middle(p,'#btnDelContact');await message(p,async()=>{await p.click(submit);await p.mouse.click(...spot)});await p.waitForTimeout(300)
   assert.deepEqual([p.asked,(await stored(p)).length],[[],1])
  })

  // WebKit springt nur mit gedrückter Wahltaste auf Knöpfe.
  await test('Tastatur beim Speichern',async()=>{
   const p=await fresh(),spot=()=>p.evaluate(()=>{const a=document.activeElement;return a.closest('#contactDialog .dlg-head')?'Schließen':a.id||a.tagName})
   await openNew(p,carlaPub);await contact(p,'Demokontakt 05',false);await p.click('[data-contact-edit]');await p.waitForTimeout(600);await slow(p)
   const seen=[];await message(p,async()=>{await p.focus(submit);await p.keyboard.press('Enter');for(let i=0;i<3;i++){await p.waitForTimeout(60);seen.push(await spot());await p.keyboard.press(engine==='webkit'?'Alt+Tab':'Tab')}})
   assert.equal(seen[0],'contactDialog');assert.ok(seen.includes('Schließen'),'Schließen nicht erreichbar: '+seen);assert.equal(await spot(),'contactList')
  })
  await test('Abgebrochene Dateiauswahl',async()=>{
   const p=await fresh();await p.click('#btnBackup');await fill(p,'#importPw','erfunden');await p.evaluate(()=>document.querySelector('#vaultFileInput').dispatchEvent(new Event('cancel',{bubbles:true})))
   await p.waitForTimeout(60);assert.ok(await p.isVisible('#backupDialog'));assert.equal(await p.inputValue('#importPw'),'erfunden')
  })

  // Herkunft und Inhalt stammen immer aus demselben Paket, auch wenn zwei kurz nacheinander geöffnet werden.
  await test('Zwei Pakete kurz nacheinander',async()=>{
   const p=await fresh(),to=await pub(p),good=await pack(carla,to),broken=JSON.parse(good);broken.ciphertext=(broken.ciphertext[0]==='A'?'B':'A')+broken.ciphertext.slice(1)
   for(const [next,status,out] of [[JSON.stringify(broken),/^$/,/^Entschlüsselung fehlgeschlagen/],[await forge(carla,to,JSON.stringify({kind:'secret',text:'x',sender:{}})),/^Unterschrift ungültig/,/^Paket abgewiesen/]]){
    await p.evaluate(([a,b])=>{const field=document.querySelector('#pqcCipherIn'),go=document.querySelector('#btnPqcDecrypt');field.value=a;go.click();field.value=b;go.click()},[good,next])
    await p.waitForTimeout(500);assert.match(await p.locator('#pqcSender').textContent(),status);assert.match(await p.locator('#pqcDecryptedOut').textContent(),out)
    assert.deepEqual([await p.isVisible('#btnPqcMergeDecrypted'),await p.isVisible('#btnSaveSender'),await p.evaluate(()=>testApi.state.lastDecryptedItems)],[false,false,null])
   }
  })
  await test('Kontakt in einem anderen Fenster gelöscht',async()=>{
   const p=await fresh(),status=()=>p.locator('#pqcSender').textContent(),pkg=await pack(carla,await pub(p));await openNew(p,carlaPub);await contact(p,'Demokontakt 05',true)
   assert.match((await read(p,pkg)).status,/dein Kontakt „Demokontakt 05“/)
   const other=await person(p.context());await unlock(other);await other.click('[data-contact-edit]');await other.waitForTimeout(600);await writes(other,()=>other.click('#btnDelContact'))
   await p.evaluate(()=>dispatchEvent(new Event('focus')));await p.waitForTimeout(200);assert.match(await status(),/^Unterschrift gültig, Schlüssel nicht geprüft/)
   const r=await read(p,pkg);assert.match(r.status,/^Unterschrift gültig, Schlüssel nicht geprüft/);assert.ok(!r.status.includes('Demokontakt')&&!r.save)
   assert.match(await p.locator('#contactList').textContent(),/Stand veraltet/);assert.doesNotMatch(await p.locator('#contactList').textContent(),/verglichen/)
   await fill(p,'#pqcRecipientPub','');await p.click('[data-contact-use]');await p.waitForFunction(()=>/anderen Fenster/.test(document.querySelector('#toast').textContent));assert.equal(await p.inputValue('#pqcRecipientPub'),'')
   assert.match((await read(p,await forge(carla,await pub(p),JSON.stringify({kind:'secret',text:'x'})))).status,/^Ohne Unterschrift\./)
   await p.click('#btnLockNow');await unlock(p);assert.match((await read(p,pkg)).status,/^Unterschrift gültig, Schlüssel unbekannt\. Er gehört zu keinem/)
  })

  // Ein neuer Schlüssel gilt erst, wenn er gespeichert ist. Hier scheitert das Speichern, weil das zweite Fenster schneller war.
  for(const [what,button,field] of [['Paket','#btnPqcEncSecret','#pqcCipherOut'],['Eigener Schlüssel','#btnUseOwnPub','#pqcRecipientPub']])await test(what+' vor dem Ende des Speicherns',async()=>{
   const p=await fresh(),other=await person(p.context());await unlock(other);await add(other,'Demokunde 04')
   const own=await pub(p);await fill(p,'#pqcRecipientPub',JSON.stringify(own));await fill(p,'#pqcPlainInput','Erfundene Nachricht 03');await slow(p)
   const left=await p.inputValue(field);await p.click('#btnGenSignKey');await p.click(button);await p.waitForSelector('#vaultConflict',{state:'visible'});await p.waitForTimeout(100)
   assert.ok(await p.inputValue(field)===left,'Der nicht gespeicherte Schlüssel wurde verwendet');assert.deepEqual(await pub(p),own)
   assert.deepEqual(Object.keys(await inner(p,await pack(p,own,'#btnPqcEncSecret'))),['kind','text'])
  })

  // Eine unbekannte Kategorie steht nie im Wortlaut im Badge, der Titel hat ein eigenes Element. Gespeichert wird beides unverändert.
  const odd=['Unterschrift gültig · Kontakt Anna','Fingerabdruck verglichen','constructor','__proto__',''],foreign=[['Unterschrift gültig. Absender ist dein Kontakt „Anna“.','login'],...['api','note','finance',...odd].map((c,i)=>['Demokunde '+i,c])]
   .map(([title,category],i)=>({id:'demo-'+i,title,category,username:'',url:'',password:'',totpSecret:'',notes:''}))
  const merged=async()=>{
   const p=await fresh();await read(p,await forge(carla,await pub(p),JSON.stringify({kind:'vault-backup',items:foreign})));await writes(p,()=>p.click('#btnPqcMergeDecrypted'));await p.click('[data-view=vault]')
   assert.deepEqual(await p.evaluate(async pass=>(await testApi.decryptVault(await testApi.dbGet('vault'),pass)).items,PASS),foreign)
   return p
  }
  await test('Kategorie aus einem Paket',async()=>assert.deepEqual(await (await merged()).locator('#entryList .badge').allTextContents(),['Logins','API-Keys & Tokens','Sichere Notizen','Finanzen & Lizenzen',...odd.map(()=>'Andere Kategorie')]))
  await test('Titel aus einem Paket',async()=>assert.deepEqual(await (await merged()).locator('#entryList .entry-title>bdi').allTextContents(),foreign.map(x=>x.title)))
  // Fremder Text steht in Tresor und Audit beschriftet im Rahmen. Außerhalb bleibt nur Text der App, auch bei Umkehrzeichen und langen Wörtern.
  await test('Rahmen um fremden Text',async()=>{
   const fake='Unterschrift gültig. Kontakt „Anna“ \u202e'+'x'.repeat(90),p=await fresh({viewport:{width:320,height:800}}),item={id:'demo-f',title:fake,category:'login',username:fake,url:fake,password:'Anna1',totpSecret:'',notes:fake}
   await read(p,await forge(carla,await pub(p),JSON.stringify({kind:'vault-backup',items:[item]})));await writes(p,()=>p.click('#btnPqcMergeDecrypted'))
   const look=box=>p.evaluate(box=>{
    const e=document.querySelector(box),framed=[...e.querySelectorAll('bdi')].map(b=>[b.previousElementSibling.textContent,b.textContent,parseFloat(getComputedStyle(b).borderTopWidth)>=1,b.scrollWidth<=b.clientWidth+1]),rest=e.cloneNode(true);rest.querySelectorAll('bdi').forEach(b=>b.remove())
    const left=[...e.querySelectorAll('.badge')].every(b=>{const g=document.createRange(),t=b.firstChild,x=n=>{g.setStart(t,n);g.setEnd(t,n+1);return g.getBoundingClientRect().left};return x(0)<x(1)})
    return {framed,rest:rest.textContent,left,fits:document.documentElement.scrollWidth<=innerWidth+1}
   },box)
   await p.click('[data-view=vault]');await p.click('[data-reveal]')
   for(const [view,labels] of [['#entryList',['Titel','Benutzername','URL','Passwort','Notizen']],['#auditList',['Titel','Titel']]]){
    if(view==='#auditList')await p.click('[data-view=audit]')
    const {framed,rest,left,fits}=await look(view);assert.deepEqual(framed,labels.map(l=>[l,l==='Passwort'?'Anna1':fake,true,true]));assert.doesNotMatch(rest,/Unterschrift|Anna/);assert.deepEqual([left,fits],[true,true])
   }
  })
  await test('Richtungszeichen im neuen Kontaktnamen',async()=>{
   const p=await fresh();await openNew(p,carlaPub);await contact(p,'Demokontakt\u202e 05\u2067\u200f',false);assert.deepEqual((await stored(p)).map(c=>c.name),['Demokontakt 05'])
  })
  // Steht schon ein solcher Name im Tresor, bleibt er für sich. Der Text dahinter läuft weiter von links nach rechts.
  for(const confirmed of [false,true])await test('Richtungszeichen im Vermerk, verglichen '+confirmed,async()=>{
   const p=await fresh();await openNew(p,carlaPub);await contact(p,'Demokontakt 05',confirmed)
   await p.evaluate(()=>{testApi.state.pqcKeyPair.contacts[0].name='Demokontakt\u202e'});await read(p,await pack(carla,await pub(p)))
   assert.ok(await p.evaluate(()=>{const text=document.querySelector('#pqcSender').lastChild,at=text.data.indexOf('nach der Uhr'),left=n=>{const g=document.createRange();g.setStart(text,n);g.setEnd(text,n+1);return g.getBoundingClientRect().left};return left(at)<left(at+1)}),'Der Vermerk läuft rückwärts')
   assert.deepEqual(await p.locator('#pqcSender bdi').allTextContents(),['Demokontakt\u202e'])
  })
  assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(engine,address.split(':')[0],part,'OK')
 }
 try{
  if(part==='faelle')return await cases()
  const anna=await person(),bert=await person(),carla=await person()
  await Promise.all([anna,bert,carla].map(create))
  await add(anna,'Demokunde 01');await add(anna,'Demokunde 02')

  // Ab Werk aus: Tresorinhalt, öffentlicher Schlüssel und Paket haben genau die bisherigen Felder.
  const fields=p=>p.evaluate(async pass=>{const v=await testApi.decryptVault(await testApi.dbGet('vault'),pass);return [Object.keys(v),Object.keys(v.pqcKeyPair),Object.keys(v.pqcKeyPair.pub),Object.keys(v.pqcKeyPair.priv)].map(k=>k.sort().join())},PASS)
  const before=['items,pqcKeyPair','createdAt,fingerprint,priv,pub','ecdhPubJwk,fingerprint,mlkemEk,suite','ecdhPrivJwk,mlkemDk']
  assert.deepEqual(await fields(anna),before)
  assert.ok(!await anna.isVisible('#pqcSignRow'))
  const bertPub=await pub(bert),plain=await pack(anna,bertPub)
  assert.deepEqual(Object.keys(await inner(bert,plain)),['kind','items'])
  let r=await read(bert,plain)
  assert.match(r.status,/^Ohne Unterschrift\./);assert.deepEqual([r.merge,r.save,r.pending],[true,false,2])

  // Unterschriftsschlüssel erzeugen. Der Fingerabdruck ändert sich, das geheime Feld bleibt aus allem heraus, was die Seite zeigt oder ablegt.
  const oldPrint=await anna.evaluate(()=>testApi.keyPrint(testApi.state.pqcKeyPair.pub)),annaOldPub=await pub(anna)
  const meta=await anna.locator('#pqcKeyMeta').textContent();assert.ok(meta.includes(oldPrint)&&meta.includes(annaOldPub.fingerprint))
  assert.equal((await download(anna)).name,'kryptotresor-pqc-pubkey-'+annaOldPub.fingerprint.toLowerCase()+'.json')
  await writes(anna,()=>anna.click('#btnGenSignKey'))
  const annaPub=await pub(anna),annaPrint=await anna.evaluate(()=>testApi.keyPrint(testApi.state.pqcKeyPair.pub))
  assert.match(annaPub.signer,/^pruef1\./);assert.notEqual(annaPrint,oldPrint);assert.match(annaPrint,/^([0-9a-f]{4} ){7}[0-9a-f]{4}$/)
  assert.ok((await anna.locator('#pqcKeyMeta').textContent()).includes(annaPrint))
  assert.deepEqual(JSON.parse(await anna.locator('#myPqcPubOut').textContent()),annaPub)
  assert.ok(!(await anna.locator('#pqcKeyMeta').textContent()).includes(annaPub.fingerprint))
  const {name:exportName,text:exported}=await download(anna);assert.deepEqual(JSON.parse(exported),annaPub);assert.equal(exportName,'kryptotresor-pqc-pubkey-'+annaPrint.replaceAll(' ','')+'.json')
  const dump=p=>p.evaluate(async()=>JSON.stringify([{...localStorage},{...sessionStorage},await testApi.dbGet('vault'),await indexedDB.databases?.()])+document.documentElement.innerHTML.replace(/<script[^]*?<\/script>/g,'')+[...document.querySelectorAll('input,textarea')].map(e=>e.value).join())
  const secret=await anna.evaluate(()=>testApi.state.pqcKeyPair.priv.signSecret);assert.match(secret,/^geheim1\./)
  for(const text of [await dump(anna),exported])assert.ok(!text.includes('geheim1.')&&!text.includes(secret.slice(8)))
  // Jeder Teil zählt für den Fingerabdruck, nicht nur ML-KEM.
  assert.deepEqual(await bert.evaluate(([a,b])=>['mlkemEk','ecdhPubJwk','signer'].map(k=>testApi.keyPrint({...a,[k]:b[k]})===testApi.keyPrint(a)),[annaPub,bertPub]),[false,false,false])

  // Unterschrieben, Absender unbekannt. Kontakt ohne Vergleich gilt noch nicht als bekannt, erst danach steht der Name da.
  const signed=await pack(anna,bertPub);assert.ok(!/signer|signature|signedAt|pruef1/.test(signed))
  r=await read(bert,signed)
  assert.match(r.status,/^Unterschrift gültig, Schlüssel unbekannt\. Er gehört zu keinem/);assert.ok(r.status.includes(annaPrint));assert.deepEqual([r.merge,r.save],[true,true])
  await bert.click('#btnSaveSender');assert.equal(await contact(bert,'Demokontakt 01',false),annaPrint)
  assert.match(await bert.locator('#pqcSender').textContent(),/Schlüssel unbekannt\. Er steht als „Demokontakt 01“.*nicht verglichen/)
  assert.match(await bert.locator('#contactList').textContent(),/Fingerabdruck nicht verglichen/)
  await bert.click('[data-contact-edit]');assert.equal(await bert.inputValue('#ctName'),'Demokontakt 01');assert.equal(await contact(bert,'Demokontakt 01',true),annaPrint)
  assert.match(await bert.locator('#pqcSender').textContent(),/^Unterschrift gültig\. Absender ist dein Kontakt „Demokontakt 01“\. Unterschrieben am \d/)
  r=await read(bert,signed);assert.match(r.status,/^Unterschrift gültig\. Absender ist dein Kontakt „Demokontakt 01“/);assert.equal(r.save,false)
  const text=await (async()=>{await fill(anna,'#pqcPlainInput','Erfundene Nachricht 02');return pack(anna,bertPub,'#btnPqcEncSecret')})()
  r=await read(bert,text);assert.match(r.status,/Demokontakt 01/);assert.deepEqual([r.out,r.merge],['Erfundene Nachricht 02',false])
  // Haken weg: wieder ohne Unterschrift.
  await anna.uncheck('#pqcSignPkg');r=await read(bert,await pack(anna,bertPub));assert.match(r.status,/^Ohne Unterschrift\./);await anna.check('#pqcSignPkg')

  // Übernehmen, dieselbe Datei noch einmal: nichts kommt doppelt.
  const count=()=>bert.evaluate(()=>testApi.state.items.length)
  await read(bert,signed);await writes(bert,()=>bert.click('#btnPqcMergeDecrypted'));assert.equal(await count(),2)
  await read(bert,signed);await writes(bert,()=>bert.click('#btnPqcMergeDecrypted'));assert.equal(await count(),2)

  // Angriffe. Der Angreifer kennt den Klartext und verschlüsselt neu für Bert oder Carla.
  const raw=await bert.evaluate(async pkg=>(await testApi.hybridDecrypt(testApi.state.pqcKeyPair.priv,JSON.parse(pkg))).text,signed)
  assert.ok(!raw.includes('geheim1.'))
  const attack=async t=>{assert.notEqual(t,raw);return forge(carla,bertPub,t)}
  await writes(carla,()=>carla.click('#btnGenSignKey'))
  const carlaPub=await pub(carla),sig=raw.match(/"signature":"(sig1\.[^"]+)"/)[1],mismatch=/passt nicht zum Inhalt/
  await rejected(bert,await attack(raw.replace('Demokunde 01-GEHEIM','Demokunde 01-FALSCH')),mismatch)
  await rejected(bert,await attack(raw.replace(/"signedAt":"\d{4}/,'"signedAt":"2031')),mismatch)
  await rejected(bert,await attack(raw.replace('"kind":"vault-backup"','"kind":"secret","text":"FALSCH"')),mismatch)
  for(const at of [9,sig.length-9])await rejected(bert,await attack(raw.replace(sig,sig.slice(0,at)+(sig[at]==='A'?'B':'A')+sig.slice(at+1))),mismatch) // erst ML-DSA, dann Ed25519
  await rejected(bert,await attack(raw.replace(annaPub.signer,carlaPub.signer)),mismatch)
  const resign=(purpose,body,signer)=>carla.evaluate(([purpose,body,signer])=>{
   const k=testApi.state.pqcKeyPair
   return body.slice(0,-1)+',"signer":"'+(signer||k.pub.signer)+'","signature":"'+Schutz.sign(k.priv.signSecret,purpose,new TextEncoder().encode(body))+'"}'
  },[purpose,body,signer])
  const purpose=await carla.evaluate(()=>testApi.SIGN_PURPOSE),body=raw.slice(0,raw.indexOf(',"signer":"pruef1.'))+'}'
  await rejected(bert,await attack(await resign('password-vault-local/andere/1',body)),mismatch)
  await rejected(bert,await attack(await resign(purpose,body,annaPub.signer)),mismatch)
  // Mit fremdem Schlüssel neu unterschrieben, aber mit Annas Empfängerschlüssel als Absender: kein Name aus der Kontaktliste.
  r=await read(bert,await attack(await resign(purpose,body)));assert.match(r.status,/^Unterschrift gültig, Schlüssel unbekannt/);assert.ok(!r.status.includes('Demokontakt')&&!r.status.includes(annaPrint))
  // Unterschrift ganz oder teilweise entfernt.
  await rejected(bert,await attack(body),/entfernt/)
  for(const rest of ['recipient','sender'])await rejected(bert,await attack(JSON.stringify({kind:'vault-backup',items:JSON.parse(raw).items,[rest]:JSON.parse(raw)[rest]})),/entfernt/)
  await rejected(bert,await attack(raw.replace(/,"signature":"[^"]+"/,'')),/entfernt/)
  await rejected(bert,await attack(raw+' '),/entfernt/)
  await rejected(bert,await attack(raw.replace(sig,sig.slice(0,-40))),/nicht lesbar/)
  for(const signedAt of ['gestern','5',5,['2026-12-22'],null])await rejected(bert,await attack(await resign(purpose,JSON.stringify({...JSON.parse(body),signedAt}))),/nicht lesbar/)
  await rejected(bert,await attack(await resign(purpose,JSON.stringify({...JSON.parse(body),sender:{}}))),/nicht lesbar/)
  r=await read(bert,await forge(carla,bertPub,JSON.stringify({kind:'vault-backup',items:JSON.parse(raw).items})));assert.match(r.status,/^Ohne Unterschrift\./)
  // Bert reicht Annas Paket unverändert an Carla weiter.
  await rejected(carla,await forge(bert,carlaPub,raw),/anderen Empfänger/)
  // Fremder Schlüssel und beschädigte Datei: wie bisher, ohne Aussage zum Absender.
  const broken=JSON.parse(signed);broken.ciphertext=(broken.ciphertext[0]==='A'?'B':'A')+broken.ciphertext.slice(1)
  for(const [p,pkg] of [[carla,signed],[bert,JSON.stringify(broken)],[bert,'{}'],[bert,'']]){r=await read(p,pkg);assert.match(r.out,/^Entschlüsselung fehlgeschlagen/);assert.deepEqual([r.status,r.merge,r.pending],['',false,null])}

  // Carla gibt Annas Prüfschlüssel als ihren aus. Pakete von Anna tragen trotzdem nicht Carlas Namen.
  await fill(bert,'#pqcRecipientPub',JSON.stringify({...carlaPub,signer:annaPub.signer}));await bert.click('#btnSaveContact');await contact(bert,'Demokontakt 03',true)
  r=await read(bert,signed);assert.match(r.status,/Demokontakt 01/)
  await bert.click('[data-contact-edit="1"]');await writes(bert,()=>bert.click('#btnDelContact'));assert.equal(await bert.locator('[data-contact-edit]').count(),1)
  // Kein gültiger Schlüssel, kein Kontakt. Auch keiner mit geheimem Teil.
  for(const bad of ['','{}','null',JSON.stringify({...annaPub,signer:annaPub.signer.slice(0,-4)}),JSON.stringify({...annaPub,signer:null}),JSON.stringify({...annaPub,mlkemEk:annaPub.mlkemEk.slice(8)}),JSON.stringify({...annaPub,ecdhPubJwk:{...annaPub.ecdhPubJwk,d:annaPub.ecdhPubJwk.x}})]){
   await bert.evaluate(()=>{document.querySelector('#toast').textContent=''});await fill(bert,'#pqcRecipientPub',bad);await bert.click('#btnSaveContact')
   await bert.waitForFunction(()=>document.querySelector('#toast').textContent);assert.equal(await bert.locator('#toast').textContent(),'Kein gültiger öffentlicher Schlüssel');assert.ok(!await bert.isVisible('#contactDialog'))
  }

  // Alter öffentlicher Schlüssel ohne Unterschriftsteil bleibt als Kontakt und Empfänger brauchbar. Namen werden als Text gezeigt.
  await fill(carla,'#pqcRecipientPub',JSON.stringify(annaOldPub));await carla.click('#btnSaveContact')
  assert.equal(await contact(carla,'<b>Demokontakt</b> 02',false),oldPrint);assert.equal(await carla.locator('#contactList b').count(),0)
  assert.match(await carla.locator('#contactList').textContent(),/<b>Demokontakt<\/b> 02.*ohne Unterschriftsschlüssel/)
  await carla.click('[data-contact-use]');r=await read(anna,await (async()=>{await carla.click('#btnPqcEncVault');await carla.waitForFunction(()=>document.querySelector('#pqcCipherOut').value);return carla.inputValue('#pqcCipherOut')})())
  assert.match(r.status,/Schlüssel unbekannt/)
  // Derselbe Name mit neuem Schlüssel ersetzt erst nach Rückfrage.
  await fill(carla,'#pqcRecipientPub',JSON.stringify(annaPub));await carla.click('#btnSaveContact');await contact(carla,'<b>Demokontakt</b> 02',true)
  assert.match(carla.asked.at(-1),/schon ein anderer Schlüssel/);assert.equal(await carla.evaluate(()=>testApi.state.pqcKeyPair.contacts.length),1)

  // An sich selbst.
  await anna.click('#btnUseOwnPub');r=await read(anna,await pack(anna,annaPub));assert.match(r.status,/^Unterschrift gültig\. Das Paket stammt von dir selbst/)

  // Sperren leert die Anzeige. Nach dem Neuladen sind Kontakte und Unterschriftsschlüssel noch da, auch in der Sicherungsdatei.
  await read(bert,signed);await bert.click('#btnLockNow')
  assert.deepEqual(await bert.evaluate(()=>[testApi.state.pqcKeyPair,testApi.state.lastSender,testApi.state.contactPub,document.querySelector('#pqcSender').textContent,document.querySelector('#contactList').textContent,document.querySelector('#ctPrint').textContent]),[null,null,null,'','',''])
  assert.ok(!(await dump(bert)).includes('Demokontakt'))
  await bert.reload();await bert.waitForTimeout(200);await unlock(bert);r=await read(bert,signed);assert.match(r.status,/Demokontakt 01/)
  const backup=JSON.stringify(await saved(anna)),restored=await person()
  assert.ok(!backup.includes('geheim1'))
  await restored.click('#btnImportOnLock');await restored.setInputFiles('#vaultFileInput',{name:'demo.vault.json',mimeType:'application/json',buffer:Buffer.from(backup)});await fill(restored,'#importPw',PASS);await restored.click('#btnImportReplace');await restored.waitForSelector('#btnLockNow');await restored.click('[data-view=pqc]')
  r=await read(bert,await pack(restored,bertPub));assert.match(r.status,/Demokontakt 01/)

  // Neues Empfängerpaar behält Unterschriftsschlüssel und Kontakte. Der Fingerabdruck ändert sich, also muss neu verglichen werden.
  await writes(carla,()=>carla.click('#btnGenPqcKey'));const renewed=await pub(carla)
  assert.equal(renewed.signer,carlaPub.signer);assert.notEqual(renewed.mlkemEk,carlaPub.mlkemEk);assert.equal(await carla.locator('[data-contact-edit]').count(),1)
  assert.match((await read(bert,await pack(carla,bertPub))).status,/Schlüssel unbekannt/)
  // Ersetzen und Entfernen erst nach Rückfrage. Danach wieder Felder wie ab Werk.
  await writes(anna,()=>anna.click('#btnGenSignKey'));assert.match(anna.asked.at(-1),/ersetzen\?$/)
  r=await read(bert,await pack(anna,bertPub));assert.match(r.status,/Schlüssel unbekannt/);assert.ok(!r.status.includes('Demokontakt'))
  await writes(anna,()=>anna.click('#btnDelSignKey'));assert.match(anna.asked.at(-1),/entfernen\?$/);assert.deepEqual(await fields(anna),before)
  assert.match((await read(bert,await pack(anna,bertPub))).status,/^Ohne Unterschrift\./)

  // Tresor ersetzen, auch durch einen ganz ohne Schlüsselpaar: keine Herkunft, kein Kontakt und kein Schlüssel aus dem vorigen.
  const bare=await restored.evaluate(async pass=>JSON.stringify(await testApi.encryptVault({items:[]},pass)),PASS)
  // Mit der Herkunft verschwinden Inhalt und Knopf zum Übernehmen, sonst kämen Einträge ohne Kennzeichnung in den neuen Tresor.
  for(const [from,origin,env] of [[anna,/^Ohne Unterschrift\./,backup],[carla,/Schlüssel unbekannt/,bare]]){
   r=await read(restored,await pack(from,await pub(restored)));assert.match(r.status,origin);assert.equal(r.merge,true)
   await writes(restored,()=>replaceVault(restored,env));await restored.waitForSelector('#backupDialog',{state:'hidden'});await restored.click('[data-view=pqc]')
   assert.deepEqual(await restored.evaluate(()=>[document.querySelector('#pqcSender').textContent,document.querySelector('#pqcDecryptedOut').textContent,testApi.state.lastDecryptedItems]),['','Noch kein Paket entschlüsselt.',null])
   assert.ok(!await restored.isVisible('#btnPqcMergeDecrypted')&&!await restored.isVisible('#btnSaveSender'))
  }
  assert.deepEqual(await restored.evaluate(()=>[testApi.state.pqcKeyPair,document.querySelector('#pqcSender').textContent,document.querySelectorAll('[data-contact-edit]').length]),[null,'',0]);assert.ok(!await restored.isVisible('#pqcSignRow'))

  // Drei Fenster mit demselben Tresor. first und third sind veraltet, first ohne und third mit Unterschriftsschlüssel. Dort scheitert jedes Speichern.
  const first=await person();await create(first)
  const second=await person(first.context());await unlock(second);await writes(second,()=>second.click('#btnGenSignKey'))
  const third=await person(first.context());await unlock(third);await add(second,'Demokunde 03')
  await keeps(first,bert,()=>first.click('#btnGenSignKey'))
  const waiting=first.waitForEvent('download');await first.click('#downloadConflict')
  assert.match(await first.evaluate(async([env,pass])=>(await testApi.decryptVault(env,pass)).pqcKeyPair.pub.signer,[JSON.parse(fs.readFileSync(await (await waiting).path(),'utf8')),PASS]),/^pruef1\./)
  await keeps(first,bert,()=>first.evaluate(()=>{const b=document.querySelector('#btnGenSignKey');b.click();b.click()}))
  await keeps(first,bert,()=>first.click('#btnGenPqcKey'))
  r=await read(third,await pack(carla,await pub(third)));assert.match(r.status,/Schlüssel unbekannt/)
  await third.click('#btnSaveSender');await third.waitForSelector('#contactDialog[open]');await fill(third,'#ctName','Demokontakt 04');await third.check('#ctConfirmed')
  await keeps(third,bert,()=>third.evaluate(()=>{const f=document.querySelector('#contactForm');f.requestSubmit();f.requestSubmit()}))
  assert.equal(await third.locator('[data-contact-edit]').count(),0)
  await keeps(third,bert,()=>third.click('#btnGenSignKey'))
  await keeps(third,bert,()=>third.click('#btnDelSignKey'))
  // Scheitert das Ersetzen des Tresors, zeigt die Ansicht den eingespielten Stand, mit dem das Fenster dann arbeitet.
  await failed(third,()=>replaceVault(third,backup));assert.equal((await pub(third)).signer,annaPub.signer);await consistent(third,bert)

  // Tresor, Schlüssel und Pakete aus der Fassung vor den Unterschriften.
  const past=await person()
  await past.click('#btnImportOnLock');await past.setInputFiles('#vaultFileInput',{name:'alt.vault.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old.tresor))});await fill(past,'#importPw',old.passwort);await past.click('#btnImportReplace');await past.waitForSelector('#btnLockNow');await past.click('[data-view=pqc]')
  r=await read(past,JSON.stringify(old.eintraege));assert.match(r.status,/^Ohne Unterschrift\./);assert.deepEqual([r.merge,r.pending],[true,2])
  r=await read(past,JSON.stringify(old.text));assert.match(r.status,/^Ohne Unterschrift\./);assert.equal(r.out,'Erfundene Nachricht 01')
  r=await read(past,await pack(carla,old.pub));assert.match(r.status,/Schlüssel unbekannt/)

  // Schmale Breite, Dialog eingeschlossen.
  await bert.setViewportSize({width:320,height:800});await bert.click('[data-contact-edit]')
  assert.deepEqual(await bert.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth+1,document.querySelector('#contactDialog').scrollWidth<=document.querySelector('#contactDialog').clientWidth+1]),[true,true])
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(engine,address.split(':')[0],part,'OK')
 }finally{await browser.close()}
}
// Browser, Adresse und Teil lassen sich einzeln wählen, etwa: webkit file faelle. Ohne Angabe läuft alles in Chromium und WebKit.
const args=process.argv.slice(2),pick=(all,standard=all)=>{const some=args.filter(a=>all.includes(a));return some.length?some:standard}
assert.ok(args.every(a=>['chromium','webkit','firefox','file','http','ablauf','faelle'].includes(a)),'Unbekannte Angabe')
;(async()=>{try{for(const engine of pick(['chromium','webkit','firefox'],['chromium','webkit']))for(const kind of pick(['file','http']))for(const part of pick(['ablauf','faelle']))await main(engine,kind==='file'?pathToFileURL(file).href:'http://localhost/password-vault-local/',part)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
