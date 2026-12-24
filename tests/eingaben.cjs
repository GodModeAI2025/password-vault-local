// Playwright mit Firefox und Chrome. Sucht im frischen Browserprofil nach Feldinhalten, die dort nicht stehen dürfen. Nur erfundene Daten.
'use strict'
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'eingaben-test-'))
// Unter https wie auf der Website, denn bei file:// legt Chrome keine Formularvorschläge an. Alle Anfragen werden abgefangen.
const url='https://test.invalid/password-vault-local/',control=url+'kontrolle'
// Gegenprobe: ein Feld ohne Schutz. Erst wenn sein Inhalt im Profil steht, zählt ein leeres Suchergebnis.
const pages={[url]:fs.readFileSync(path.resolve(__dirname,'../index.html')),[control]:'<!doctype html><title>Kontrolle</title><form onsubmit="this.hidden=true;return false"><input id="kontrolle"></form>'}
const ENTRY={enTitle:'SPURtitel',enUser:'SPURnutzer',enUrl:'SPURadresse',enPass:'SPURkennwort',enTotp:'SPURTOTPGEHEIM',enNotes:'SPURnotiz'}
const OTHER={vaultSearch:'SPURsuche',pqcRecipientPub:'SPURempfaenger',pqcPlainInput:'SPURklartext',pqcCipherOut:'SPURpaketaus',pqcCipherIn:'SPURpaketein',importPw:'SPURsicherung'}

// Firefox packt seine Sitzungsdateien mit LZ4 und einem eigenen Kopf.
function unpack(raw){
 if(raw.subarray(0,8).toString('latin1')!=='mozLz40\0')return raw
 const out=Buffer.alloc(raw.readUInt32LE(8));let i=12,o=0
 const length=n=>{if(n===15){let b;do n+=b=raw[i++];while(b===255)}return n}
 while(i<raw.length){
  const token=raw[i++],n=length(token>>4)
  raw.copy(out,o,i,i+n);i+=n;o+=n
  if(i>=raw.length)break
  const back=raw.readUInt16LE(i);i+=2
  for(let m=length(token&15)+4;m--;o++)out[o]=out[o-back]
 }
 return out
}
function find(profile,marks){
 const hits=[]
 for(const name of fs.readdirSync(profile,{recursive:true})){
  // Der Browser räumt nebenher Dateien weg, beschreibt sie gerade oder legt Sockets an.
  let data;try{data=unpack(fs.readFileSync(path.join(profile,name)))}catch{continue}
  for(const [field,mark] of Object.entries(marks))if(data.includes(mark)||data.includes(Buffer.from(mark,'utf16le')))hits.push([field,name])
 }
 return hits
}
async function main(name){
 const firefox=name==='firefox',profile=fs.mkdtempSync(path.join(dir,name+'-')),problems=new Set()
 const c=await (firefox?pw.firefox:pw.chromium).launchPersistentContext(profile,firefox?{}:{channel:'chrome'})
 try{
  const p=await c.newPage(),k=await c.newPage(),marks={masterPw:'demo2026'};let round=0
  p.setDefaultTimeout(9000);p.on('dialog',d=>d.accept())
  await c.route('**/*',r=>pages[r.request().url()]?r.fulfill({contentType:'text/html; charset=utf-8',body:pages[r.request().url()]}):r.abort())
  await k.goto(control);await p.goto(url)
  // Firefox verschluckt bei mehreren offenen Tabs die erste Eingabe nach einem Wechsel.
  const fill=async(tab,field,value)=>{for(let i=0;i<3;i++){await tab.fill(field,value);if(await tab.inputValue(field)===value)return}assert.fail(field)}
  // Ausgenommen sind nur Einstellungen ohne Tresorinhalt und die Masterpasswortfelder, die ihren eigenen Wert brauchen.
  const attributes=async()=>{
   for(const text of await p.evaluate(()=>[
    ...[...document.querySelectorAll('textarea,select:not(#autoLockSelect,#clipClearSelect),input:not([type=hidden],[type=checkbox],[type=range],[type=number],#masterPw,#masterPwConfirm)')].filter(el=>el.getAttribute('autocomplete')!=='off').map(el=>'autocomplete fehlt: '+(el.id||el.outerHTML)),
    ...['masterPw','masterPwConfirm'].filter(id=>document.getElementById(id).type!=='password').map(id=>'kein Passwortfeld: '+id),
    ...['enPass','enTotp','enNotes','pqcPlainInput'].filter(id=>document.getElementById(id).getAttribute('spellcheck')!=='false').map(id=>'spellcheck fehlt: '+id),
    ...[...document.querySelectorAll('[contenteditable]')].map(el=>'contenteditable, bitte eigens prüfen: '+(el.id||el.outerHTML))
   ]))problems.add(text)
  }
  const search=step=>{for(const [field,file] of find(profile,marks))problems.add(step+': '+field+' steht in '+file)}
  const written=mark=>{
   const files=find(profile,{mark}).map(([,file])=>file)
   return files.some(f=>/sessionstore|Sessions/.test(f))&&files.some(f=>/formhistory|Web Data/.test(f))
  }
  const check=async step=>{
   // Firefox schreibt den App-Tab erst, wenn er länger vorn stand. Nach 6 Sekunden fehlen dort getippte Werte.
   await attributes();await p.waitForTimeout(firefox?20000:6000)
   const mark='KONTROLLE'+(++round)+'X'
   await k.bringToFront();await k.reload();await fill(k,'#kontrolle',mark);await k.press('#kontrolle','Enter')
   for(let i=0;!written(mark);i++){assert.ok(i<60,step+': Gegenprobe steht nicht im Profil');await k.waitForTimeout(1000)}
   search(step);await p.bringToFront()
  }
  await p.click('#btnStartDemo');await p.waitForSelector('#btnLockNow')

  await p.locator('[data-edit]').first().click();await p.waitForSelector('#entryDialog[open]')
  for(const id of Object.keys(ENTRY)){marks['Demo '+id]=await p.inputValue('#'+id);assert.ok(marks['Demo '+id],id)}
  await check('nur geöffnet');await p.keyboard.press('Escape')

  Object.assign(marks,OTHER)
  await fill(p,'#vaultSearch',OTHER.vaultSearch);await p.click('[data-view=audit]');await attributes();await p.click('[data-view=pqc]')
  for(const id of ['pqcRecipientPub','pqcPlainInput','pqcCipherIn'])await fill(p,'#'+id,OTHER[id])
  await p.evaluate(value=>{document.querySelector('#pqcCipherOut').value=value},OTHER.pqcCipherOut)
  await attributes();await p.click('[data-view=generator]');marks.genOutput=await p.locator('#genOutput').textContent();assert.ok(marks.genOutput)
  await p.click('#btnBackup');await fill(p,'#importPw',OTHER.importPw)
  marks.vaultFileInput='SPURdatei';fs.writeFileSync(path.join(dir,'SPURdatei.vault.json'),'{}');await p.setInputFiles('#vaultFileInput',path.join(dir,'SPURdatei.vault.json'))
  await check('übrige Felder ausgefüllt');await p.keyboard.press('Escape')

  Object.assign(marks,ENTRY);await p.click('[data-view=vault]');await fill(p,'#vaultSearch','')
  await p.click('#btnNewEntry');for(const id in ENTRY)await fill(p,'#'+id,ENTRY[id])
  await check('Eintrag ausgefüllt')
  await p.click('#entryForm [type=submit]');await p.waitForSelector('#entryDialog',{state:'hidden'});assert.match(await p.locator('#entryList').textContent(),/SPURtitel/)
  await check('gespeichert')
  await p.click('#btnLockNow');await fill(p,'#masterPw',marks.masterPw)
  await check('gesperrt')
  await c.close();assert.ok(written('KONTROLLE'+round+'X'),'Gegenprobe nach dem Beenden');search('beendet')
 }finally{await c.close()}
 assert.deepEqual([...problems],[],name)
 console.log(name,'OK')
}
// Browser lassen sich einzeln wählen: firefox oder chrome.
;(async()=>{try{
 for(const name of (process.argv.slice(2).length?process.argv.slice(2):['firefox','chrome']))await main(name).catch(e=>{console.error(e);process.exitCode=1})
}finally{fs.rmSync(dir,{recursive:true,force:true})}})()
