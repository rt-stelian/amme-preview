'use strict'
// Acordul pentru cookie-uri și evenimentele GA4. Servește exportul de producție ca https://amme.md, fără acces la internet.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {chromium}=require('playwright')
const base=path.resolve(process.argv[2]||'../amme-export')
const types={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4'}
async function open(browser,host,id){
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 const google=[]
 await context.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(/googletagmanager|google-analytics/.test(u.hostname)){google.push(u.href);return r.fulfill({contentType:'text/javascript',body:'document.cookie="_ga=test; path=/; domain=amme.md";document.cookie="_ga_TEST=test; path=/; domain=amme.md"'})}
  if(u.hostname!==host)return r.abort()
  const file=path.join(base,decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''))
  if(!fs.existsSync(file))return r.fulfill({status:404,body:''})
  let body=fs.readFileSync(file)
  if(file.endsWith('analytics.js'))body=body.toString().replace(/const gaID='[^']*'/,`const gaID='${id}'`)
  return r.fulfill({contentType:types[file.split('.').at(-1)]||'application/octet-stream',body})
 })
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4000)
 const events=()=>page.evaluate(()=>(window.dataLayer||[]).map(a=>Array.from(a)).filter(a=>a[0]==='event').map(a=>[a[1],a[2]]))
 return {context,page,google,errors,events,at:p=>page.goto('https://'+host+p)}
}
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 try{
  let t=await open(b,'amme.md','')
  await t.at('/')
  assert.equal(await t.page.locator('.cookies').count(),0,'fără ID nu apare întrebarea')
  await t.context.close()

  t=await open(b,'amme-site.example.workers.dev','G-TEST123')
  await t.at('/')
  await t.page.locator('[data-consent=yes]').tap()
  assert.deepEqual(t.google,[],'adresa de probă nu trimite nimic')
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
  const box=page.locator('.cookies [name=analytics]')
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
  assert.match(await page.locator('.consent [role=status]').innerText(),/ai acceptat/)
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
  assert.deepEqual(t.errors,[])
  console.log('consent, events, withdrawal OK')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
