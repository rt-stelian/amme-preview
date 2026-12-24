'use strict'
const siteRoot=new URL('.',document.currentScript.src)
const mediaReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const firstParams=new URLSearchParams(location.search)
const trafficSource=(()=>{
 const src=firstParams.get('utm_source')?.toLowerCase()
 if(src)return /^(google|google_maps|maps|instagram|facebook|meta|tiktok|ig|fb|chatgpt|gemini|bing|direct)$/.test(src)?src:'other'
 try{
  const ref=new URL(document.referrer).hostname
  return ['chatgpt','gemini','google','bing','instagram','facebook','tiktok'].find(p=>ref.split('.').includes(p))||'other'
 }catch{return 'direct'}
})()
const lookup=new Map()
for(const r of Object.keys(pages))for(const l of ['ro','ru']){
 lookup.set(pathFor(r,l),[r,l]);lookup.set(studioPath(r,l),[r,l])
}
function address(r,l){
 const target=new URL(location.protocol==='file:'?pathFor(stablePage(r),l):studioPath(stablePage(r),l),siteRoot)
 if(!listed(r))target.hash=r
 return target
}
function routeAtLocation(){
 let [r,l]=lookup.get(location.pathname.slice(siteRoot.pathname.length))||[document.body.dataset.route,document.documentElement.lang]
 const legacy=location.hash.slice(1).split('?')[0]
 if(/^(?:home|search|menu|quiz|gallery|photos|videos|team|reviews|contact|faq|visit|after|story|privacy|care|tour|service|cat|person|book|guide|idea|album|work)(?:\/[a-zA-Z0-9-]+){0,2}$/.test(legacy))r=legacy
 const oldLanguage=new URLSearchParams(location.search).get('lang')
 if(legacy&&['ro','ru'].includes(oldLanguage))l=oldLanguage
 if(r==='gallery/0')r='gallery'
 if(r.startsWith('service/')&&!listed(r))r='search'
 return [r,l]
}
function draw(focus=false){
 clearTimeout(timer);clearTimeout(window.ammeWait)
 const [route,language]=routeAtLocation()
 document.querySelector('.media-view[open]')?.close()
 if(window.pendingBooking&&!route.startsWith('book/')){note('left_before_stilio',window.pendingBooking);window.pendingBooking=null}
 const pagePrefix=location.pathname.slice(siteRoot.pathname.length).includes('/')?'../':''
 const {header,main,dock,footer,meta,page,id,s,svc,groups,p}=view(route,language,pagePrefix)
 document.documentElement.lang=lang
 document.body.dataset.route=route
 document.head.querySelectorAll('[data-seo]').forEach(el=>el.remove())
 document.head.insertAdjacentHTML('beforeend',meta)
 for(const [selector,value] of [['header',header],['main',main],['.dock',dock],['footer',footer]]){
   const holder=$(selector);holder.innerHTML=value
 }
 if(focus)$('main').focus({preventScroll:true})
 if(page==='book'&&s&&!s.action&&window.pendingBooking!==id)note('booking_start',id)
 if(page==='service'&&s)note('service_view',id)
 let mapBox=$('.map')
if(mapBox)mapBox.ontoggle=()=>{if(mapBox.open&&!mapBox.querySelector('iframe')){let frame=document.createElement('iframe');frame.title=p[52][3];frame.src='https://maps.google.com/maps?q='+encodeURIComponent('AMME Studio Mircea cel Bătrân 13/2 Chișinău')+'&hl='+lang+'&output=embed';frame.referrerPolicy='no-referrer';mapBox.append(frame)}}
if($('input')){
if(page==='search'){
let input=$('input')
input.value=query
function update(){
query=input.value;let terms=ammeSearchTerms(query)
let matches=ammeSearch(query);clearTimeout(window.ammeWait);const additional=terms?extras(-1,terms):'';if(query.trim()&&!matches.length&&!additional)window.ammeWait=setTimeout(()=>{if(input.isConnected)note('empty_search')},900);
$('#results').innerHTML=query.trim()?(additional+matches.map(svc).join(''))||para(T('Niciun rezultat. Încearcă alt cuvânt sau alege o categorie.','Ничего не найдено. Попробуй другое слово или выбери категорию.'))+groups:tag(p[2][4])+[0,3,20].map(j=>svc(catalog[j])).join('')+tag(p[2][14])+groups
}
input.oninput=update;update()
}else{
$('input').onfocus=()=>{query='';navigate('search');$('input').focus({preventScroll:true})}
}
}
}

const scrollFx=()=>document.body.classList.toggle('scrolled',scrollY>8)
window.addEventListener('scroll',scrollFx,{passive:true})
function fitKeyboard(){
 const vv=window.visualViewport
 const h=vv&&vv.scale===1&&document.activeElement?.tagName==='INPUT'?Math.max(0,innerHeight-vv.height-vv.offsetTop):0
 document.documentElement.style.setProperty('--kb',h+'px')
}
window.visualViewport?.addEventListener('resize',fitKeyboard)
window.visualViewport?.addEventListener('scroll',fitKeyboard)
document.addEventListener('focusout',()=>setTimeout(fitKeyboard,40))
function navigate(r,replace=false,l=lang){
 if(r==='gallery/0')r='gallery'
 const dest=address(r,l)
 const active=document.activeElement?.dataset?.route
 if(!replace)history.replaceState({...history.state,y:scrollY,focus:active||r},'')
 if(r==='search'&&current!=='search')query=''
 if(r==='tour')pause=mediaReduced()
 const state={inside:true}
 if(replace||current==='menu'||dest.href===location.href)history.replaceState({...history.state,focus:null,y:0},'',dest)
 else history.pushState(state,'',dest)
 draw(true);window.scrollTo(0,0)
}
function back(){
 if(history.state?.inside)history.back()
 else if(current!=='home')navigate(parentFor(current),true)
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented)return
 const d=e.target.closest?.('details[open]')||document.querySelector('main details[open]')
 if(d){d.open=false;d.querySelector('summary')?.focus();return}
 if(e.target.matches?.('input')&&e.target.value){e.preventDefault();e.target.value='';e.target.oninput();return}
 back()
})
document.addEventListener('click',async e=>{
 const op=e.target.closest('[data-op]')?.dataset.op,anchor=e.target.closest('a')
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
 if(anchor?.dataset.route){
   e.preventDefault()
   navigate(anchor.dataset.route)
   return
 }
 if(anchor&&/stilio\.md|booking\.stilio\.app|^tel:|instagram\.com|wa\.me|google\.com\/maps/.test(anchor.href)){
   note(anchor.href.startsWith('tel:')?'call':/instagram\.com|wa\.me/.test(anchor.href)?'message':anchor.href.includes('google.com/maps')?'directions':anchor.href.endsWith('/booking')?'booking_out':'profile',current.split('/')[1])
 }
 if(!op)return
 e.preventDefault()
 if(op==='lang'){
  const expanded=[...document.querySelectorAll('details')].map(x=>x.open)
  const oldY=scrollY
  navigate(current,true,otherLang())
  document.querySelectorAll('details').forEach((d,i)=>d.open=!!expanded[i])
  window.scrollTo(0,oldY)
  $('.lang')?.focus({preventScroll:true})
 }else if(op==='back'||op==='menu'&&current==='menu')back()
 else if(op==='menu')navigate('menu')
 else if(op==='pause'){pause=!pause;draw()}
 else if(op==='share'){
   const link=address(current,lang).href,btn=e.target.closest('button')
   try{if(navigator.share)await navigator.share({title:document.title,url:link})
    else{await navigator.clipboard.writeText(link);btn.textContent=T('Link copiat','Ссылка скопирована')}}
   catch(err){if(err.name!=='AbortError')btn.textContent=link}
 }else if(op==='copy'){
  const el=$('.copy span'),message=$('[role=status]')
  try{await navigator.clipboard.writeText(el.textContent);message.textContent=T('Denumire copiată','Название скопировано')}
  catch{const r=document.createRange();r.selectNodeContents(el);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);message.textContent=T('Copiază textul selectat','Скопируй выделенный текст')}
 }
})
history.scrollRestoration='manual'
window.addEventListener('popstate',()=>{
 const state=history.state||{}
 draw(true);window.scrollTo(0,state.y||0)
 if(state.focus)[...document.querySelectorAll('main [data-route]')].find(a=>a.dataset.route===state.focus)?.focus({preventScroll:true})
})
window.addEventListener('pagehide',()=>{if(window.pendingBooking)note('left_before_stilio',window.pendingBooking)})
const [start,locale]=routeAtLocation()
if(location.hash&&listed(start)&&/^https?:$/.test(location.protocol))history.replaceState({},'',address(start,locale))
draw();scrollFx()

