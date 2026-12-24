'use strict'
const $=q=>document.querySelector(q), tel='tel:+37378022111',profileURL='https://stilio.md/ro/salons/Amme-Hair-and-nail-studio',map='https://www.google.com/maps/search/?api=1&query=AMME%20Studio%20Mircea%20cel%20B%C4%83tr%C3%A2n%2013%2F2%20Chi%C8%99in%C4%83u&query_place_id=ChIJHewx8wt9yUARSBFVMUF5vG4',ig='https://www.instagram.com/amme_hairstudio/'
const cats=['coloristica','manichiura','tunsori','sprancene','machiaj'],pics=['curls','nail','hair','eye','makeup'],staff=['mihaela','olga','elena','angela','brow','work'],works=['before','straight','curls','hair','nail','red','makeup','eye','pedi','hero'],menu=['search','quiz','gallery','team','reviews','tour','care','faq','contact']
const icon=i=>`<svg aria-hidden="true"><use href="#${i}"/></svg>`,img=(k,alt='',cls='')=>currentPicture(k,cls,alt)||`<img class="${cls} ${k==="hero"?"portrait":k}" alt="${alt}" src="${assetDir}${k}.${k==='logo'?'png':'jpg'}" ${['hero','logo',...pics].includes(k)?'':'loading="lazy"'}>`,link=(to,text,cls='')=>`<a class="${cls}" ${to.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''} href="${/^(https:|tel:|mailto:)/.test(to)?to:'#'+to}">${text}</a>`,btn=(to,t,i='',c='')=>link(to,(i?icon(i):'')+t,'btn '+c),row=(to,t,d='',k='')=>link(to,`${k?img(k):''}<span>${t}${d?`<small>${d}</small>`:''}</span><b>›</b>`,'row'),tag=t=>`<div class="tag">${t}</div>`,title=t=>`<h2>${t}</h2>`,para=t=>`<p>${t}</p>`,wrap=t=>`<div class="pad">${t}</div>`,fold=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-zа-я0-9]/g,'')
const params=new URLSearchParams(location.search)
const entry=document.body.dataset.entry
const assetDir=location.protocol==='file:'&&entry?'../assets/':'assets/'
if(entry&&catalog.some(x=>x.id===entry)){
 params.set('lang',document.documentElement.lang)
 if(location.protocol==='file:'){
   document.querySelector('base')?.remove()
   history.replaceState({},'','#service/'+entry)
 }else{
   history.replaceState({},'',new URL('./?'+params+'#service/'+entry,document.baseURI))
   document.querySelector('base')?.remove()
 }
}

let lang=params.get('lang')==='ru'?'ru':'ro',timer,query='',pause=false
try{if(!params.has('lang')&&localStorage.getItem('amme-lang')==='ru')lang='ru'}catch{}
const T=(ro,ru)=>lang==='ro'?ro:ru
const guidance=[['consult','balayage','airtouch','radacini','corectare'],['semi','clasic','gel','corectie','pedicu','pedi','ambele'],['scurt','mediu','lung','barbati','aranjare','coafura','lebel'],['pensat','vopsit','gene','laminare','micro'],['zi','seara','mireasa']]

function results(q){
const key=fold(q)
const direct={vopsitpar:'nuanta',firealbe:'radacini',балаяж:'balayage',эйртач:'airtouch',корни:'radacini',маникюрспокрытием:'semi',парикмахер:'mediu',пряди:'balayage',блонд:'blond',брюнет:'nuanta',ногти:'semi',маникюр:'semi',педикюр:'pedicu',стрижка:'mediu',брови:'pensat',tuns:'mediu',manichiura:'semi',vopsit:'nuanta',balaiage:'balayage',окрашиваниеволос:'nuanta'}
const terms=q.trim().split(/\s+/).map(fold).filter(Boolean)
return catalog.map((x,j)=>{
let names=[x.id,x.title,x.exact,content.ru[60+j][3],x.rus].map(fold)
let val=fold([x.keys,x.group,x.extra].join(' '))
let rank=x.id===direct[key]?100:names.includes(key)?95:terms.length&&terms.every(t=>names.some(n=>n.includes(t)))?80:terms.length&&terms.every(t=>val.includes(t)||names.some(n=>n.includes(t)))?40:0
return {x,rank}
}).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank).map(a=>a.x)
}
function note(event,key=''){
let source=params.get('utm_source')||'direct'
let detail={event,service:catalog.some(x=>x.id===key)?key:'',language:lang,source:/^(google|instagram|facebook|meta|tiktok|ig|fb|direct)$/i.test(source)?source:'other'}
window.dispatchEvent(new CustomEvent('amme:metric',{detail}))
 if(event==='booking_start')window.pendingBooking=key
 if(event==='booking_out'||event==='call')window.pendingBooking=null
}
const chat=()=>btn(ig,T('Trimite o fotografie pe Instagram','Отправить фото в Instagram'),'ig')
function foot(h,m){
return `<div class="foot"><div>${link('home',img('footerlogo','AMME Hair & Nails Studio'))}${para(T('Studio de coafură, coloristică și îngrijire în Ciocana, Chișinău.','Студия причёсок, окрашивания и ухода на Чеканах, Кишинёв.'))}${link('privacy',T('Confidențialitate','Конфиденциальность'))}<small>© AMME 2026<br>${legalName} · IDNO ${legalID}</small></div><div><b>${h[9]}</b>${cats.map((x,j)=>link('cat/'+j,h[11+j*3])).join('')}</div><div><b>AMME Studio</b>${link('story',storyTitle())}${[2,3,4,6,7].map(j=>link(menu[j],m[2+j*2])).join('')}${link('visit',visitTitle())}${link('after',afterTitle())}${link('photos',photoTitle())}${link('videos',videoTitle())}</div><div><b>${m[18]}</b>${link(map,icon('pin')+h[49])}${link('contact',studioHours())}${link(tel,icon('tel')+'078 022 111')}${link(ig,icon('ig')+'@amme_hairstudio')}${link(whatsappURL,'WhatsApp')}${link(mailURL,mailAddress)}${link(map,'Google Maps')}${link(bookingURL,'Stilio')}</div></div>`
}
function highlights(p){
return `<section class="feature">${tag(T('Acces rapid','Быстрый выбор'))}${title(T('Servicii și tarife','Услуги и цены'))}<div class="quick">${[63,62,80].map((j,i)=>row('service/'+catalog[j-60].id,p[j][3],p[j][4],['straight','curls','nail'][i])).join('')}</div></section>`
}
function reason(p){
return `<section class="feature why">${tag(T('Prima vizită','Первый визит'))}${title(T('De ce AMME?','Почему AMME?'))}<div class="quick">${[[T('Consultația de coloristică','Консультация колориста'),T('Arată ce îți place. Ai 15 minute gratuite pentru a discuta culoarea și istoricul părului.','Покажи пример. За 15 бесплатных минут обсуди цвет и историю волос.')],[T('Testul pe șuviță','Тест на пряди'),T('Dacă este nevoie de test, cei 500 MDL se scad din prețul vopsirii atunci când te programezi.','Если нужен тест, при записи на окрашивание вычтем его стоимость в 500 MDL из цены процедуры.')],[T('Vezi cum lucrăm','Видишь, как мы работаем'),T('La manichiură și pedichiură folosim instrumente dezinfectate și sterilizate.','Для маникюра и педикюра инструменты дезинфицируются и стерилизуются.')]].map(([t,d],i)=>link(['service/consult','service/test','care'][i],`<b>${t}</b>${para(d)}`)).join('')}</div>${chat()}</section>`
}

function render(route=location.hash){
clearTimeout(timer)
document.querySelector('.media-view[open]')?.close()
if(window.pendingBooking&&!location.hash.startsWith('#book/')){note('left_before_stilio',window.pendingBooking);window.pendingBooking=null}
let [page,id,a,b]=route.slice(1).split('?')[0].split('/'),p=content[lang],h=p[0],m=p[1],n=Number(id)||0,body='',label='',to='search',cta=h.at(-1),s=catalog.find(x=>x.id===id),i=catalog.indexOf(s),g=cats.indexOf(s?.group)
const reviews=profileURL.replace('/ro/','/'+lang+'/'),st=bookingURL
const cat=j=>row('cat/'+j,h[11+j*3],h[12+j*3],pics[j]),groups=pics.map((_,j)=>cat(j)).join(''),svc=x=>{let v=p[60+catalog.indexOf(x)];return row('service/'+x.id,v[3],v[4])},score=link('reviews',`<span>${icon('star')}${h[6]}</span><span>${icon('star')}${h[7]}</span>`,'score'),search=`<label class="search">${icon('search')}<input type="search" autocomplete="off" aria-label="${h[8]}" placeholder="${innerWidth<365?T('Caută un serviciu','Поиск услуг'):h[8]}"></label>`,consult='service/consult'
function action(target,t){to=target;cta=t}
document.documentElement.lang=lang
$('header').innerHTML=`<div class="bar"><button class="lang" data-op="lang">${h[0]}</button>${link('home',img('logo','AMME Hair & Nails Studio'),'brand')}<nav>${[0,2,3,4,8].map(j=>link(menu[j],[T('Servicii','Услуги'),'',T('Lucrări','Работы'),m[8],m[10],'','','',T('Contact','Контакты')][j])).join('')}</nav>${btn('search',h.at(-1),'cal','dark')}<button class="burger" aria-label="${m[1]}" data-op="menu">${icon(page==='menu'?'x':'menu')}</button></div>`
if(page==='menu'){label=m[1];body=menu.map((v,j)=>row(v,m[2+j*2])).join('')+extraMenu()}
else if(page==='search'){label=p[2][1];body=title(p[2][2])+search+'<div id="results"></div>';action('quiz',m[4])}
else if(page==='cat'&&cats[n]){
label=h[11+n*3];body=img(pics[n],label,'cover')+title(T('Alege serviciul','Выбери услугу'))+catalog.filter(x=>x.group===cats[n]).map(svc).join('')+extras(n)+btn('gallery/'+[0,3,4,10,5][n],m[6])+btn('faq',m[16]);action(n?'guide/'+n:'quiz',m[4])
}else if(page==='service'&&s){
let v=p[60+i],k=({balayage:'before',airtouch:'straight',pedicu:'pedi',pedi:'pedi',consult:'room',lebel:'products',corectare:'team',nuanta:'hero',test:'room',radacini:'hair',gel:'red'})[id]||pics[g]
label=v[1];body=link('gallery/'+[0,3,4,10,5][g],img(k,v[3],'cover'))+tag(v[2])+title(v[3])+`<strong>${v[4]}</strong>`+para(v[5])+pricesExtra(id)+factsFor(s)+workSamples(id)+row('gallery/'+[0,3,4,10,5][g],v[6],v[7],pics[g])+moreService(s,g,p)+(v.length>15&&id!=='test'?row(consult,v[12],v[13],'room'):'')+btn(g===1?'care':'faq',v.at(-3));action(s.action==='consult'?consult:s.action==='call'?tel:'book/'+id,s.action?v.at(-1):T('Programează-te','Записаться'))
}else if(page==='quiz'){
let v=p[4];label=v[1];body=title(v[2])+tag(v[3])+Array.from({length:6},(_,j)=>row('idea/'+j,v[4+j*2])).join('')+tag(v[16])+[1,2,3,4].map(j=>row('guide/'+j,h[11+3*j],h[12+3*j],pics[j])).join('');action(consult,v.at(-1))
}else if(page==='idea'&&n>=0&&n<6&&Number.isInteger(n)){
let v=p[5+n];label=v[1];body=tag(v[2])+title(v[3])+img(['straight','hero','team','before','curls','room'][n],v[3],'cover')+title(v[4])+para(v[5])+btn('service/'+['airtouch','radacini','corectare','balayage','blond','consult'][n],v[6])+btn('gallery',v[7]);action(consult,v.at(-1))
}else if(page==='gallery'){
n=Number.isInteger(n)&&n>=0&&n<=10?n:0
label=p[24][1];body=newGallery(n,p);action('cat/'+([0,0,0,1,2,4,0,0,0,2,3][n]),m[2])
}else if(page==='videos'){
 label=videoTitle();body=title(T('Din culisele studioului','За кулисами студии'))+albumGrid(filmIDs)+viewAlbums()
}else if(page==='photos'){
 label=photoTitle();body=title(T('Descoperă AMME','Знакомство с AMME'))+albumGrid(placeIDs)+viewVideos()+row('contact',m[18],studioHours())
}else if(page==='album'&&Object.hasOwn(collection(),id)){
 const [heading,items,target]=collection()[id]
 label=filmIDs.includes(id)?videoTitle():placeIDs.includes(id)?photoTitle():id.startsWith('staff')?p[44][1]:id==='past'?storyTitle():p[24][1]
 body=showsAlbum(id)
 if(target)action('service/'+target,T('Vezi serviciul','Об услуге'))
 else if(id==='street')action('contact',m[18])
 else if(id.startsWith('staff'))action('person/'+id.slice(5),T('Vezi profilul','О мастере'))
 else action(st,T('Programare Stilio','Запись в Stilio'))
}else if(page==='work'&&works[n]){
let v=p[34+n],d='service/'+['balayage','airtouch','tonare-blond','nuanta','french','semi','seara','gene','pedicu','aranjare'][n];label=v[1];body=img(works[n],v[2],'full')+title(v[2])+tag(v[3])+para(v[4])+btn(n<3?consult:n===4?'service/semi':d,v[5])+chat()+btn('gallery',v[6]);action(n===4?'service/semi':d,n===4?T('Manichiură','Маникюр'):v.at(-1))
}else if(page==='team'){
let v=p[44];label=v[1];body=img('team',label,'cover group-shot')+title(v[2])+para(T('Cunoaște specialistele, vezi ce servicii oferă și în ce limbi poți discuta cu ele.','Познакомься с мастерами, посмотри их услуги и узнай, на каких языках они говорят.'))+staffOrder.map(j=>staffCard(j)).join('')+row('album/people',T('Echipa în imagini','Команда в фотографиях'))+row('story',storyTitle())+btn(reviews,v[3])
}else if(page==='person'&&staff[n]){
// Preserve the old Stilio eyebrow route, now covered by the confirmed lash & brow specialist.
if(n===4)n=3
label=p[44][1];body=staffPage(n,a,svc,p)
action('service/'+(staffServices(n).includes(a)?a:staffServices(n)[0]),T('Vezi serviciul','К услуге'))
}else if(page==='reviews'){
let v=p[51];label=v[1];body=title(v[2])+score+tag(v[5])+[6,10,14,18].map((j,k)=>`<article><b>${v[j]}</b><blockquote>${v[j+1]}</blockquote><small>${v[j+2]}</small>${link(['person/0','person/1','person/2','service/mireasa'][k],v[j+3],'accent')}</article>`).join('')+btn(map,v[22])+btn(reviews,v[23])+btn(ig,T('AMME pe Instagram','AMME в Instagram'),'ig')+submittedOpinions()
}else if(page==='contact'){
 label=p[52][1];body=contactPage(p[52])
}else if(page==='care'){
 label=p[53][1];body=carePage()
}else if(page==='faq'){
 label=p[54][1];body=faqPage()
}else if(page==='visit'){
 label=visitTitle();body=visitPage()
}else if(page==='after'){
 label=afterTitle();body=afterPage()
}else if(page==='story'){
 label=storyTitle();body=storyPage()
}
if(page==='tour'){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)pause=true
let photos=['room','mirror','products','work','team'];if(!photos[n])n=0
let next=n===4?'contact':'tour/'+(n+1),caption=T(['Bun venit în Ciocana','La AMME, în fața oglinzii','Îngrijire pentru părul tău','În timpul machiajului','Echipa care te întâmpină'],['Добро пожаловать на Чеканы','У зеркала в AMME','Уход за волосами','Макияж в процессе','Тебя встречает команда'])[n]
label=m[12];body=`<div class="film">${img(photos[n],caption,'film-photo')}<progress value="${n+1}" max="5"></progress>${title(caption)}<button data-op="pause" ${matchMedia('(prefers-reduced-motion: reduce)').matches?'hidden':''}>${pause?T('Reia','Продолжить'):T('Pauză','Пауза')}</button>${link(next,T('Continuă →','Дальше →'))}</div>`
if(!pause&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setTimeout(()=>{history.replaceState({inside:true},'','#'+next);render();window.scrollTo(0,0)},4000)
}
if(page==='book'&&s&&!s.action){
let v=p[60+i],name=lang==='ru'?s.rus:s.exact
label=p[108][1]
let groupLabel=['Hairstyle','Manichiură/Pedichiură','Hairstyle',['gene','duo'].includes(id)?T('Gene','Ресницы'):T('Sprâncene','Брови'),T('Machiaj','Макияж')][g]
body=tag(T('Serviciul ales','Твоя услуга'))+title(v[3])+`<strong>${v[4]}</strong>`+(id==='test'?para(strand()):g===0&&id!=='consult'?para(dye()):'')+para(advance())+tag(T('În catalogul Stilio','В каталоге Stilio'))+para(T('Copiază denumirea și lipește-o în căutarea Stilio. Deschide categoria „'+groupLabel+'”, selectează serviciul și continuă cu specialistul și ora. Confirmă în Stilio.','Скопируй название и вставь его в поиск Stilio. Открой раздел «'+groupLabel+'», выбери услугу, мастера и время. Подтверди запись в Stilio.'))+`<button class="btn copy" data-op="copy">${icon('copy')}<span>${name}</span></button><small role="status">${T('Apasă pentru a copia','Нажми, чтобы скопировать')}</small>`+para(T('Compară durata și tariful înainte de confirmare.','Сверь время и стоимость перед подтверждением.'))+row('service/'+s.id,T('Înapoi la detalii','К описанию услуги'))+row('search',p[108][2])
action(st,T('Continuă în Stilio','Перейти в Stilio'))
}
if(page==='privacy'){
label=T('Confidențialitate','Конфиденциальность')
body=title(T('Despre această versiune','Об этой версии'))+para(T('24 decembrie 2026 · AMME Hair & Nails Studio. Limba aleasă se salvează în browser și poate fi eliminată prin ștergerea datelor site-ului. Căutările se procesează local.','24 декабря 2026 · AMME Hair & Nails Studio. Выбранный язык хранится в браузере. Его можно сбросить, очистив данные сайта. Поиск работает локально.'))+para(T('Pagina folosește Google Fonts. Furnizorii de găzduire și fonturi primesc date tehnice de conectare. Site-ul nu colectează fotografii sau formulare de programare. Stilio, Instagram, WhatsApp și Google Maps (inclusiv când deschizi harta) procesează separat informațiile pe care le trimiți acolo.','Страница использует Google Fonts. Сервисы хостинга и шрифтов получают технические данные подключения. Этот сайт не собирает фотографии и заявки. Stilio, Instagram, WhatsApp и Google Maps (включая открытие карты) отдельно обрабатывают отправленные им сведения.'))+para(legalName+' · IDNO '+legalID)+btn(mailURL,mailAddress)+btn(tel,'AMME · 078 022 111','tel')
}
if(page==='guide'&&guidance[n]){
label=m[4];body=title(h[11+n*3])+guidance[n].map(k=>svc(catalog.find(x=>x.id===k))).join('')+chat();action('cat/'+n,m[2])
}

if(page==='search')action(st,T('Direct în Stilio','Сразу в Stilio'))
if(!label){
body=`<section class="intro"><div class="hero">${img('hero','AMME')}<div>${link('contact',h[1],'tag')}<h1>${h[2]}<em>${h[3]}</em></h1>${para(h[4])}${link(consult,`<span>${h[5]}</span><span>${p[4].at(-1)} · 15 ${T('min','мин')}</span>`,'offer')}${score}</div></div><div class="catalog">${score}${search}<div class="sub">${title(h[9])}${link('quiz',h[10],'accent')}</div>${groups}${btn('quiz',m[4])}</div></section>`+highlights(p)+
`<section class="below"><div>${tag(h[26])}${title(h[27])}${link('work/0',img('before',h[28],'full'))}${row('work/0',h[28],h[29])}${btn('gallery',h[31])}</div><div>${link('team',img('team',h[32],'full'))}${row('team',h[32],h[33])}</div><article>${title(h[35])}<blockquote>${h[36]}</blockquote><small>${h[37]}</small>${btn('reviews',h[38],'star')}</article><div>${link('tour',img('room',h[39],'cover'))}${row('tour',h[39],h[40])}${row('videos',videoTitle())}</div><div>${link('care',img('products',h[42],'full desk'))}${row('care',h[42],h[43],'products')}</div></section>${reason(p)}${homeInfo()}<section class="more">${row('faq',h[45],h[46])}${row('contact',h[48],h[49]+' · '+studioHours(),'mirror')}${btn(tel,'078 022 111','tel')}</section>`
}
if(label&&['photos','videos','team','contact','tour','care','privacy','faq','reviews','menu','story','visit'].includes(page))action(st,T('Programare Stilio','Запись в Stilio'))


if(page==='after')action(ig,T('Scrie pe Instagram','Написать в Instagram'))
let buttons=`${btn(tel,h.at(-2),'tel')}${btn(to,cta,'cal','dark')}`
$('main').innerHTML=label?`<section class="panel"><div class="title"><button data-op="back" aria-label="${T('Înapoi','Назад')}">‹</button>${label}${link('home',icon('x'),'close')}</div>${body}<div class="desk actions">${buttons}</div></section>`:body
$('.dock').innerHTML=buttons
$('footer').innerHTML=foot(h,m)
let desk=$('.bar>.btn')
if(label)desk.outerHTML=btn(to,cta,'cal','dark')
if(label){
let head=$('.panel h2')
if(!head)head=$('.panel .title')
if(head.tagName==='H2'){let t=document.createElement('h1');t.className='heading';t.textContent=head.textContent;head.replaceWith(t)}else{head.setAttribute('role','heading');head.setAttribute('aria-level','1')}
}
document.title=(label?(page==='service'?p[60+i][3]:label)+' · ':'')+'AMME Hair & Nails Studio · '+p[52][2]
if(location.hash){$('main').focus({preventScroll:true})}
if(page==='book'&&window.pendingBooking!==id)note('booking_start',id)
if(page==='service'&&s&&/^https?:$/.test(location.protocol)){
 let host=new URL('./'+lang+'/'+id+'.html',location.href)
 let share=document.createElement('button');share.className='btn';share.textContent=T('Distribuie serviciul','Поделиться услугой')
 share.onclick=async()=>{try{if(navigator.share)await navigator.share({title:document.title,url:host.href});else{await navigator.clipboard.writeText(host.href);share.textContent=T('Link copiat','Ссылка скопирована')}}catch(e){if(e.name!=='AbortError')share.textContent=host.href}}
 $('.panel .actions').before(share)
}
$('.close')?.setAttribute('aria-label',T('Închide','Закрыть'))
let mapBox=$('.map')
if(mapBox)mapBox.ontoggle=()=>{if(mapBox.open&&!mapBox.querySelector('iframe')){let frame=document.createElement('iframe');frame.title=p[52][3];frame.src='https://maps.google.com/maps?q='+encodeURIComponent('AMME Studio Mircea cel Bătrân 13/2 Chișinău')+'&hl='+lang+'&output=embed';frame.referrerPolicy='no-referrer';mapBox.append(frame)}}
if($('input')){
if(page==='search'){
let input=$('input')
input.value=query
function update(){
query=input.value;let terms=query.trim().split(/\s+/).map(fold)
let matches=results(query);clearTimeout(window.ammeWait);const additional=query.trim()?extras(-1,query):'';if(query.trim()&&!matches.length&&!additional)window.ammeWait=setTimeout(()=>{if(input.isConnected)note('empty_search')},900);
$('#results').innerHTML=query.trim()?(matches.map(svc).join('')+additional)||para(T('Niciun rezultat. Încearcă alt cuvânt sau alege o categorie.','Ничего не найдено. Попробуй другое слово или выбери категорию.'))+groups:tag(p[2][4])+[0,3,20].map(j=>svc(catalog[j])).join('')+tag(p[2][14])+groups
}
input.oninput=update;update()
}else{
$('input').onfocus=()=>{query='';history.pushState({inside:true},'','#search');render();window.scrollTo(0,0);$('input').focus({preventScroll:true})}
}
}
}
const scrollFx=()=>document.body.classList.toggle('scrolled',scrollY>8)
window.addEventListener('scroll',scrollFx,{passive:true})
function fitKeyboard(){
let vv=window.visualViewport
let h=vv&&vv.scale===1&&document.activeElement?.tagName==='INPUT'?Math.max(0,innerHeight-vv.height-vv.offsetTop):0
document.documentElement.style.setProperty('--kb',h+'px')
}
window.visualViewport?.addEventListener('resize',fitKeyboard)
window.visualViewport?.addEventListener('scroll',fitKeyboard)
document.addEventListener('focusout',()=>setTimeout(fitKeyboard,40))
function back(){if(history.state?.inside)history.back();else location.hash='home'}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented)return
 const current=e.target.closest?.('details[open]')||document.querySelector('main details[open]')
 if(current){current.open=false;current.querySelector('summary')?.focus();return}
 if(e.target.matches?.('input')&&e.target.value)return
 back()
})
document.addEventListener('click',async e=>{
let op=e.target.closest('[data-op]')?.dataset.op,anchor=e.target.closest('a[href^="#"]')
if(anchor&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
e.preventDefault();if(anchor.hash.startsWith('#service/'))note('service_view',anchor.hash.split('/')[1])
let dest=anchor.hash
if(dest==='#search')query=''
if(dest==='#tour')pause=matchMedia('(prefers-reduced-motion: reduce)').matches
if(location.hash==='#menu')history.replaceState({inside:true},'',dest);else if(dest!==location.hash){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'',dest)}
render();window.scrollTo(0,0);return
}

let ext=e.target.closest('a')
if(ext&&/stilio\.md|booking\.stilio\.app|^tel:|instagram\.com|wa\.me/.test(ext.href))note(ext.href.startsWith('tel:')?'call':(/instagram\.com|wa\.me/.test(ext.href))?'message':(ext.href.endsWith('/booking')||ext.href===bookingURL)?'booking_out':'profile',location.hash.split('/')[1])
if(op==='lang'){let opened=[...document.querySelectorAll('details')].map(x=>x.open);lang=lang==='ro'?'ru':'ro';let u=new URL(location.href);if(location.protocol!=='file:'){u.searchParams.set('lang',lang);history.replaceState(history.state,'',u)};try{localStorage.setItem('amme-lang',lang)}catch{};render();document.querySelectorAll('details').forEach((x,j)=>x.open=!!opened[j]);$('.lang')?.focus({preventScroll:true})}
if(op==='back'||op==='menu'&&location.hash==='#menu')back()
else if(op==='menu'){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'','#menu');render();window.scrollTo(0,0)}
if(op==='pause'){pause=!pause;render()}
if(op==='copy'){let el=$('.copy span'),message=$('[role=status]');try{await navigator.clipboard.writeText(el.textContent);message.textContent=T('Denumire copiată','Название скопировано')}catch{let r=document.createRange();r.selectNodeContents(el);let sel=getSelection();sel.removeAllRanges();sel.addRange(r);message.textContent=T('Copiază textul selectat','Скопируй выделенный текст')}}
})
history.scrollRestoration='manual'
window.addEventListener('popstate',()=>{render();window.scrollTo(0,history.state?.y||0)})
window.addEventListener('pagehide',()=>{if(window.pendingBooking)note('left_before_stilio',window.pendingBooking)})
render();scrollFx()
