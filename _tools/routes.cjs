'use strict'
const path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const folder=path.resolve(process.argv[2]||path.join(__dirname,'..'))
const read=f=>fs.readFileSync(path.join(folder,f),'utf8')
const ctx=vm.createContext({isPreview:true,buildOrigin:'https://rt-stelian.github.io/amme-preview/',matchMedia:()=>({matches:true})})
for(const f of ['content','search','studio','albums','sizes','seo','app'])vm.runInContext(read(f+'.js'),ctx,{filename:f,timeout:5000})
const {pages,catalog,view,stablePage,collection,staffServices,staffOrder,pathFor,personBooking}=vm.runInContext('({pages,catalog,view,stablePage,collection,staffServices,staffOrder,pathFor,personBooking})',ctx)
const stilio=JSON.parse(read('_tools/stilio.json')).servicii
// Fiecare rubrică din Stilio are exact un serviciu pe site, cu aceleași denumiri în ambele limbi.
for(const {ro,ru} of stilio)assert.equal(catalog.filter(s=>s.exact===ro&&s.rus===ru).length,1,'Stilio: '+ro)
assert.deepEqual([...catalog].filter(s=>!stilio.some(x=>x.ro===s.exact)).map(s=>s.id),['balayage','airtouch'])
const lastLink=dock=>dock.match(/href="([^"]+)"[^>]*>(?:(?!<a ).)*$/s)[1].replace(/&amp;/g,'&')
const routes=[...Object.keys(pages),'menu','quiz',...Array.from({length:6},(_,n)=>'idea/'+n),
...Array.from({length:5},(_,n)=>'guide/'+n),...Array.from({length:11},(_,n)=>'gallery/'+n),
...Array.from({length:10},(_,n)=>'work/'+n),...Array.from({length:5},(_,n)=>'tour/'+n),
...Object.keys(collection()).map(x=>'album/'+x),...staffOrder.flatMap(n=>staffServices(n).map(id=>'person/'+n+'/'+id))]
let count=0
for(const lang of ['ro','ru']){
 for(const route of new Set(routes)){
  const {header,main,dock,footer,meta,svc}=view(route,lang,'../'), body=header+main+dock+footer
  assert.equal(main.match(/<h1[\s>]/g)?.length,1,route)
  assert.doesNotMatch(meta+body,/undefined|\[object Object\]/,route)
  const json=JSON.parse(meta.match(/ld\+json">(.+?)<\/script>/)[1])
  const service=json['@graph'].find(s=>s['@type']==='Service')
  if(route==='home'){
   const cards=main.split('<section class="below">')[1].split('</section>')[0]
   const care=[...cards.matchAll(/<a [^>]*data-route="care"[^>]*>(.*?)<\/a>/gs)]
   assert.equal(care.length,1,lang+' must have one care link in the home cards')
   const name=care[0][1].replace(/<[^>]+>/g,'').trim()
   assert.ok(name.startsWith(lang==='ro'?'Igienă și produse':'Гигиена и средства'),lang+' care text must not depend on the image')
  }
  if(route.startsWith('service/')){
   assert.ok(service?.name&&main.includes(service.name),route)
   assert.ok(meta.includes('/'+lang+'/'+route.slice(8)+'.html'),route)
  }else assert.equal(service,undefined,route)
  if(route.startsWith('service/')){
   const item=catalog.find(x=>x.id===route.slice(8)),booked=item.action==='consult'?catalog.find(x=>x.id==='consult'):item
   if(item.action==='call')assert.equal(lastLink(dock),'tel:+37378022111')
   else{
    const target=new URL(lastLink(dock))
    assert.ok(header.includes(lastLink(dock)),route)
    assert.equal(target.origin+target.pathname,'https://booking.stilio.app/'+lang+'/L1_ujT',route)
    assert.deepEqual([...target.searchParams],[['serviceName',lang==='ru'?booked.rus:booked.exact]],route)
    if(booked.id==='consult')assert.doesNotMatch(main,/avans|предоплат/i,route)
    else assert.match(main,lang==='ro'?/avans/:/предоплат/i,route)
   }
  }
  if(route.startsWith('person/')){
   const [,n,chosen]=route.split('/'),target=personBooking(n,lang)
   assert.match(target,new RegExp('^https://stilio\\.md/'+lang+'/salons/Amme-Hair-and-nail-studio/specialist/[a-z0-9-]+$'))
   assert.equal(lastLink(dock),target,route)
   assert.ok(header.includes(target),route)
   assert.ok(main.includes('href="'+target+'"'),route)
   const item=catalog.find(x=>x.id===chosen)
   if(item&&!item.action)assert.ok(main.includes((lang==='ru'?item.rus:item.exact).trim()),route)
  }
  for(const [,name] of body.matchAll(/<img [^>]*src="\.\.\/([^"]+)"/g))assert.ok(fs.existsSync(path.join(folder,name)),name)
  for(const [,r] of body.matchAll(/data-route="([^"]+)"/g))assert.ok(fs.existsSync(path.join(folder,pathFor(stablePage(r),lang))),route+' '+r)
  count++
 }
}
view('service/airtouch','ro','../')
const ru=view('service/consult','ru','../')
assert.doesNotMatch(ru.meta,/AirTouch|4.000/)
assert.match(ru.meta,/Бесплатная/)
assert.match(ru.meta,/ru\/consult.html/)
assert.match(ru.main,/Бесплатно/)
console.log(count,'RO/RU route states OK, including free consultation after AirTouch')

