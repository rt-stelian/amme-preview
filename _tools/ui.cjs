'use strict'
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),http=require('node:http')
const {chromium}=require('playwright')
const base=path.resolve(process.argv[2]||path.join(__dirname,'..'))
const debug=process.env.AMME_DEBUG
const failed=[]
const sub='/amme-preview/'
const srv=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const dest=path.resolve(base,url.pathname.slice(sub.length)+(url.pathname.endsWith('/')?'index.html':''))
 if(!url.pathname.startsWith(sub)||!dest.startsWith(base+path.sep)||!fs.existsSync(dest)||!fs.statSync(dest).isFile()){
 res.statusCode=404;res.end('Missing');failed.push(url.pathname);return}
 res.setHeader('content-type',({js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4'})[dest.split('.').at(-1)]||'application/octet-stream')
 fs.createReadStream(dest).pipe(res)
})
async function run(){
 const origin='http://127.0.0.1:'+srv.address().port+sub
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 const files=['index.html',...['ro','ru'].flatMap(l=>fs.readdirSync(path.join(base,l)).filter(f=>f.endsWith('.html')).map(f=>l+'/'+f))]
 let cases=0
 async function checkLinkNames(p){
  const unnamed=await p.getByRole('link',{name:/^\s*$/}).evaluateAll(ls=>ls.map(a=>a.getAttribute('href')))
  assert.deepEqual(unnamed,[],p.url()+' unnamed links: '+unnamed.join(', '))
  if(await p.locator('body[data-route="home"]').count()){
   const section=p.locator('.below')
   const care=section.locator('a[data-route="care"]')
   assert.equal(await care.count(),1)
   const title=await p.locator('html').getAttribute('lang')==='ru'?/^Гигиена и средства/:/^Igienă și produse/
   assert.equal(await section.getByRole('link',{name:title}).count(),1)
   assert.ok(await care.locator('img').isVisible())
  }
 }
 async function page(w){
  const p=await b.newPage({viewport:{width:w,height:w<500?780:900},reducedMotion:'reduce',hasTouch:w<600})
  await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
  p.on('pageerror',e=>{console.error('JS',e.message,p.url());failed.push(e.message)})
  p.setDefaultTimeout(3000)
  // Bara pentru cookie-uri are propriul test, consent.cjs.
  await p.addInitScript(()=>localStorage.setItem('amme-analytics',JSON.stringify({v:2,stats:false,ads:false,at:Date.now()})))
  return p
 }
 try{
  const p=await page(390)
  await p.goto(origin+'?v=4#home')
  const sel=x=>p.locator(x).first()
  const nav=async r=>{await sel('main a[data-route="'+r+'"]').click()}
  const quick=async(w,h)=>{await p.setViewportSize({width:w,height:h});const m=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,h:document.querySelectorAll('main h1').length,route:document.body.dataset.route,lang:document.documentElement.lang}))
    assert.ok(m.x<=0,JSON.stringify(m));assert.equal(m.h,1,JSON.stringify(m)); cases++}
  await quick(390,844)
  if(debug)await p.screenshot({path:debug+'home.png'})
  await p.locator('input').tap()
  await p.locator('input').fill('balayage preț')
  assert.equal(await sel('#results a').getAttribute('data-route'),'service/balayage')
  await nav('service/balayage')
  assert.match(p.url(),/ro\/balayage\.html$/)
  await sel('.return').click()
  await p.waitForURL('**/ro/servicii.html')
  assert.equal(await p.locator('input').inputValue(),'balayage preț')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.route),'service/balayage')
  await p.locator('input').fill('маникюр цена')
  assert.ok(await p.locator('#results [data-route="service/semi"]').count())
  await p.locator('input').press('Escape')
  assert.equal(await p.locator('input').inputValue(),'')
  await p.goto(origin+'ro/airtouch.html')
  assert.ok(p.url().endsWith('/ro/airtouch.html'))
  await p.locator('.lang').tap()
  assert.ok(p.url().endsWith('ru/airtouch.html'))
  const booking=()=>p.locator('.dock a').last().getAttribute('href').then(x=>{const u=new URL(x);return [u.hostname+u.pathname,u.searchParams.get('serviceName')]})
  assert.deepEqual(await booking(),['booking.stilio.app/ru/L1_ujT','Consultație Coloristică'])
  await nav('service/consult')
  assert.ok(p.url().endsWith('/ru/consult.html'),p.url())
  const tags=()=>p.evaluate(()=>({lang:document.documentElement.lang,meta:document.querySelector('meta[name=description]').content,og:document.querySelector('meta[property="og:url"]').content,service:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='Service')?.name}))
  const meta=await tags()
  assert.equal(meta.lang,'ru');assert.match(meta.meta,/бесплатн/i);assert.match(meta.og,/ru\/consult.html$/);assert.doesNotMatch(JSON.stringify(meta),/4.000|AirTouch/);assert.match(meta.service,/онсул/)
  assert.deepEqual(await booking(),['booking.stilio.app/ru/L1_ujT','Consultație Coloristică'])
  assert.doesNotMatch(await p.locator('main').innerText(),/предоплат/i)
  await p.goto(origin+'?v=4#book/gene')
  assert.match(p.url(),/ro\/gene\.html$/)
  assert.deepEqual(await booking(),['booking.stilio.app/ro/L1_ujT','Laminare gene '])
  await p.locator('.lang').tap()
  assert.deepEqual(await booking(),['booking.stilio.app/ru/L1_ujT','Ламинирование ресниц'])
  await sel('main a[data-route="person/3/gene"]').tap()
  assert.equal(await p.locator('.dock a').last().getAttribute('href'),'https://stilio.md/ru/salons/Amme-Hair-and-nail-studio/specialist/angela-lash-z-k-2')
  await p.goto(origin+'?v=4&lang=ru#service/airtouch')
  assert.match(p.url(),/ru\/airtouch.html$/)
  await sel('main [data-album]').click()
  assert.equal(await p.locator('dialog[open]').count(),1)
  await p.keyboard.press('ArrowRight');await p.keyboard.press('Escape')
  await p.locator('dialog[open]').waitFor({state:'hidden'})
  await p.goto(origin+'ro/servicii.html')
  await p.fill('input','zzzz')
  assert.ok((await sel('#results').innerText()).includes('Nu am găsit acest serviciu'))
  for(const w of [320,375,390,768,959,960,1024,1440]){
   for(const file of ['index.html','ru/index.html','ro/airtouch.html','ru/consult.html','ro/manichiura-pedichiura.html','ru/contact.html','ro/lucrari.html','ru/intrebari.html','ro/echipa.html']){
    await p.goto(origin+file,{waitUntil:'domcontentloaded'})
    await quick(w,w>680?930:790)
    await checkLinkNames(p)
    if(debug&&w===1440&&file==='index.html')await p.screenshot({path:debug+'desk.png'})
    if(debug&&w===375&&file==='ro/airtouch.html')await p.screenshot({path:debug+'air.png'})
   }
  }
  console.log('navigation, metadata, booking, search, keyboard, mobile/desktop OK',cases)
  let checked=0
  await Promise.all([320,390,1440].map(async w=>{
    const page1=await page(w)
    for(const f of files){
     await page1.goto(origin+f,{waitUntil:'domcontentloaded'})
     await checkLinkNames(page1)
     const m=await page1.evaluate(()=>({h:document.querySelectorAll('main h1').length,meta:document.querySelectorAll('meta[name=description]').length,route:document.body.dataset.route,x:document.documentElement.scrollWidth-innerWidth,lang:document.documentElement.lang,href:document.querySelector('link[rel=canonical]').href}))
     if(m.x>0||m.h!==1||m.meta!==1||!m.href.endsWith(f.replace(/index\.html$/,''))||m.lang!==(f.startsWith('ru/')?'ru':'ro'))failed.push([f,m])
     checked++
    }
  }))
  console.log('HTML rendered in browser',checked, 'errors',failed.length)
  assert.deepEqual(failed,[])
 }finally{await b.close()}
}
srv.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e,failed.slice(0,4));process.exitCode=1}).finally(()=>srv.close()))

