'use strict'
// Acordul pentru cookie-uri și evenimentele GA4. Servește exportul de producție ca https://amme.md, fără acces la internet.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {chromium}=require('playwright')
const base=path.resolve(process.argv[2]||'../amme-export')
const types={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4'}
async function open(browser,host,id,pixel=''){
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 const google=[],meta=[]
 await context.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(/googletagmanager|google-analytics/.test(u.hostname)){google.push(u.href);return r.fulfill({contentType:'text/javascript',body:'document.cookie="_ga=test; path=/; domain=amme.md";document.cookie="_ga_TEST=test; path=/; domain=amme.md"'})}
  if(/facebook/.test(u.hostname)){meta.push(u.href);return r.fulfill({contentType:'text/javascript',body:'document.cookie="_fbp=test; path=/; domain=amme.md"'})}
  if(u.hostname!==host)return r.abort()
  const file=path.join(base,decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''))
  if(!fs.existsSync(file))return r.fulfill({status:404,body:''})
  let body=fs.readFileSync(file)
  if(file.endsWith('analytics.js'))body=body.toString().replace(/const gaID='[^']*'/,`const gaID='${id}'`).replace(/const pixelID='[^']*'/,`const pixelID='${pixel}'`)
  return r.fulfill({contentType:types[file.split('.').at(-1)]||'application/octet-stream',body})
 })
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4000)
 const events=()=>page.evaluate(()=>(window.dataLayer||[]).map(a=>Array.from(a)).filter(a=>a[0]==='event').map(a=>[a[1],a[2]]))
 const pixelCalls=()=>page.evaluate(()=>(window.fbq?.queue||[]).map(a=>Array.from(a)))
 return {context,page,google,meta,pixelCalls,errors,events,at:p=>page.goto('https://'+host+p)}
}
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 try{
  let t=await open(b,'amme.md','')
  await t.at('/')
  assert.equal(await t.page.locator('.cookies').count(),0,'fără ID nu apare întrebarea')
  await t.context.close()

  t=await open(b,'amme-site.example.workers.dev','G-TEST123','123456789012345')
  await t.at('/')
  await t.page.locator('[data-consent=yes]').tap()
  assert.deepEqual([t.google,t.meta],[[],[]],'adresa de probă nu trimite nimic')
  await t.context.close()

  t=await open(b,'amme.md','G-TEST123')
  const {page}=t
  await t.at('/')
  assert.ok(await page.locator('.cookies').isVisible())
  if(process.env.AMME_DEBUG)await page.screenshot({path:process.env.AMME_DEBUG+'cookies.png'})
  await page.locator('.lang').tap()
  assert.match(await page.locator('.cookies').innerText(),/Отклонить/)
  await page.locator('.lang').tap()
  assert.deepEqual(t.google,[],'nimic înainte de acord')
  // Căutarea merge și cu bara deschisă.
  await page.locator('main input').fill('manichiura')
  await page.waitForSelector('#results a')
  await t.at('/')
  await page.locator('[data-consent=no]').tap()
  assert.equal(await page.locator('.cookies').count(),0)
  await page.reload()
  assert.equal(await page.locator('.cookies').count(),0,'refuzul se ține minte')
  await page.locator('footer a[data-route=privacy]').tap()
  assert.deepEqual(t.google,[],'nimic după refuz')
  assert.equal(await page.evaluate(()=>document.cookie),'')

  // Setări: nebifat la început, Escape păstrează refuzul, salvarea bifată pornește statisticile.
  await page.locator('.consent [data-consent=settings]').tap()
  const box=page.locator('.cookies [name=stats]')
  assert.equal(await box.isChecked(),false)
  assert.equal(await page.locator('.dock').isVisible(),false)
  if(process.env.AMME_DEBUG)await page.screenshot({path:process.env.AMME_DEBUG+'cookies2.png'})
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.cookies').count(),0)
  assert.match(page.url(),/confidentialitate/)
  await page.locator('.consent [data-consent=settings]').tap()
  await box.check()
  await page.locator('[data-consent=save]').tap()
  await page.waitForFunction(()=>document.cookie.includes('_ga'))
  assert.equal(t.google.length,1)
  assert.match(await page.locator('.consent [role=status]').innerText(),/^Statistici: acceptate$/)
  const consent=await page.evaluate(()=>window.dataLayer.map(a=>Array.from(a)).filter(a=>a[0]==='consent').map(a=>a.slice(1)))
  assert.deepEqual(consent,[['default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'}],['update',{analytics_storage:'granted'}]])

  await t.at('/ro/airtouch.html?utm_source=instagram')
  // Linkurile externe nu se deschid în test.
  await page.evaluate(()=>window.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.dataset.route)e.preventDefault()}))
  await page.locator('.dock a').last().tap()
  await page.locator('.dock a[href^=tel]').tap()
  await page.locator('footer a[href*="google.com/maps"]').first().tap()
  await page.locator('footer a[href*="wa.me"]').tap()
  await page.locator('footer a[data-route=contact]').first().tap()
  await page.goBack()
  await page.waitForURL('**/airtouch.html*')
  const list=await t.events()
  assert.deepEqual(list.map(e=>e[0]),['page_view','amme_service_view','amme_booking_out','amme_call','amme_directions','amme_message','page_view','page_view','amme_service_view'])
  assert.match(list[0][1].page_location,/utm_source=instagram/)
  assert.deepEqual(list[2][1],{service_id:'airtouch',site_language:'ro'})

  await t.at('/ro/confidentialitate.html')
  await page.locator('footer [data-consent=settings]').tap()
  assert.equal(await box.isChecked(),true)
  await page.locator('.cookies [data-consent=no]').tap()
  assert.equal(await page.evaluate(()=>document.cookie),'','cookie-urile se șterg la retragere')
  const before=(await t.events()).length
  await page.locator('footer a[data-route=contact]').first().tap()
  assert.equal((await t.events()).length,before,'nimic după retragere')
  assert.deepEqual(t.meta,[],'fără ID, Meta nu se încarcă')
  assert.deepEqual(t.errors,[])
  await t.context.close()

  // Cu ambele ID-uri: o alegere veche se întreabă din nou, iar fiecare acord pornește doar serviciul lui.
  t=await open(b,'amme.md','G-TEST123','123456789012345')
  const q=t.page
  await q.addInitScript(()=>{if(!localStorage.getItem('amme-analytics'))localStorage.setItem('amme-analytics',JSON.stringify({ok:true,at:Date.now()}))})
  await t.at('/ro/airtouch.html')
  assert.ok(await q.locator('.cookies').isVisible(),'alegerea veche se cere din nou')
  assert.deepEqual([t.google,t.meta],[[],[]])
  await q.locator('.cookies [data-consent=settings]').tap()
  assert.equal(await q.locator('.cookies [name=ads]').isChecked(),false)
  await q.locator('.cookies [name=ads]').check()
  await q.locator('[data-consent=save]').tap()
  await q.waitForFunction(()=>document.cookie.includes('_fbp'))
  assert.deepEqual([t.google.length,t.meta.length],[0,1],'doar Meta')
  await q.evaluate(()=>window.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.dataset.route)e.preventDefault()}))
  await q.locator('.dock a').last().tap()
  await q.locator('.dock a[href^=tel]').tap()
  await q.locator('footer a[href*="google.com/maps"]').first().tap()
  await q.locator('footer a[data-route=contact]').first().tap()
  const service={content_ids:['airtouch'],content_type:'product'}
  assert.deepEqual(await t.pixelCalls(),[['set','autoConfig',false,'123456789012345'],['init','123456789012345'],['trackSingle','123456789012345','PageView'],['trackCustom','BookingClick',service],['track','Contact',service],['track','FindLocation',service],['trackSingle','123456789012345','PageView']])
  await q.locator('footer [data-consent=settings]').tap()
  await q.locator('.cookies [data-consent=no]').tap()
  assert.equal(await q.evaluate(()=>document.cookie),'')
  const sent=(await t.pixelCalls()).length
  await q.locator('footer a[data-route=privacy]').tap()
  assert.equal((await t.pixelCalls()).length,sent,'nimic spre Meta după retragere')
  await q.locator('.consent [data-consent=settings]').tap()
  await q.locator('.cookies [data-consent=yes]').tap()
  await q.waitForFunction(()=>document.cookie.includes('_ga'))
  assert.match(await q.locator('.consent [role=status]').innerText(),/^Statistici: acceptate · Reclame: acceptate$/)
  assert.deepEqual(t.errors,[])
  console.log('consent, events, withdrawal OK')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
