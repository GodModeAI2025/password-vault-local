// An unexpected network request fails this test. Only disposable browser profiles.
const assert=require("node:assert/strict")
const path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url")
const {chromium,webkit}=require("playwright")
const local=path.resolve(__dirname,"../index.html")
const web="https://godmodeai2025.github.io/"+path.basename(path.dirname(local))+"/"
const online=process.argv.includes("--pages")
async function check(browser,width){
 const context=await browser.newContext({viewport:{width,height:890},colorScheme:width<500?"dark":"light"})
 const p=await context.newPage()
 const issues=[]
 p.setDefaultTimeout(7500)
 p.on("pageerror",err=>issues.push(err.message))
 p.on("dialog",d=>d.accept())
 await context.route(/^https?:/,r=>{
    if(online&&r.request().url()===web&&r.request().isNavigationRequest())return r.continue()
    issues.push(new URL(r.request().url()).hostname)
    return r.abort()
 })
 await context.routeWebSocket(/^wss?:/,s=>{issues.push('WebSocket');s.close()})
 try{
    const response=await p.goto(online?web:pathToFileURL(local).href)
    if(online)assert.ok((await response.body()).equals(fs.readFileSync(local)))
    const click=selector=>p.locator(selector).click()
    await p.waitForTimeout(300)
    await click("#btnStartDemo");await p.waitForSelector("#btnLockNow")
    const ids=await p.locator("[data-edit]").evaluateAll(els=>els.map(e=>e.dataset.edit))
    assert.equal(ids.length,6)
    for(const id of ids){
       await click('[data-edit="'+id+'"]')
       await p.waitForSelector("#entryDialog")
       if(id==="e-6")assert.equal(await p.inputValue("#enUrl"),"")
       else assert.ok(new URL(await p.inputValue("#enUrl")).hostname.endsWith(".example"))
       const user=await p.inputValue("#enUser")
       assert.ok(!user.includes("@")||user.endsWith(".example"))
       await p.keyboard.press("Escape")
    }
    await click("#btnLockNow");await p.waitForSelector("#entryList",{state:"hidden"})
    assert.deepEqual(issues,[])
    const delta=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(delta<=1,"Überbreite "+delta)
    if(process.env.QA_OUTPUT)await p.screenshot({path:path.join(process.env.QA_OUTPUT,"demo-"+browser.browserType().name()+"-"+width+".png")})
    console.log("OK",browser.browserType().name(),width,online?"Pages":"Datei","keine externe Demoanfrage")
 }finally{await context.close()}
}
;(async()=>{
  for(const type of [chromium,webkit]){
    const browser=await type.launch()
    try{for(const width of [320,1320])await check(browser,width)}
    finally{await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1})
