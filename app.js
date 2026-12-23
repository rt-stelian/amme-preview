'use strict'
const $=q=>document.querySelector(q), tel='tel:+37378022111',profileURL='https://stilio.md/ro/salons/Amme-Hair-and-nail-studio',map='https://www.google.com/maps/search/?api=1&query=AMME%20Studio%20Mircea%20cel%20B%C4%83tr%C3%A2n%2013%2F2%20Chi%C8%99in%C4%83u&query_place_id=ChIJHewx8wt9yUARSBFVMUF5vG4',ig='https://www.instagram.com/amme_hairstudio/'
const cats=['coloristica','manichiura','tunsori','sprancene','machiaj'],pics=['curls','nail','hair','eye','makeup'],staff=['mihaela','olga','elena','angela','brow','work'],works=['before','straight','curls','hair','nail','red','makeup','eye','pedi','hero'],menu=['search','quiz','gallery','team','reviews','tour','care','faq','contact']
const icon=i=>`<svg aria-hidden="true"><use href="#${i}"/></svg>`,img=(k,alt='',cls='')=>`<img class="${cls} ${k==="hero"?"portrait":k}" alt="${alt}" src="assets/${k}.${k==='logo'?'png':'jpg'}" ${['hero','logo',...pics].includes(k)?'':'loading="lazy"'}>`,link=(to,text,cls='')=>`<a class="${cls}" ${to.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''} href="${/^(https:|tel:)/.test(to)?to:'#'+to}">${text}</a>`,btn=(to,t,i='',c='')=>link(to,(i?icon(i):'')+t,'btn '+c),row=(to,t,d='',k='')=>link(to,`${k?img(k):''}<span>${t}${d?`<small>${d}</small>`:''}</span><b>›</b>`,'row'),tag=t=>`<div class="tag">${t}</div>`,title=t=>`<h2>${t}</h2>`,para=t=>`<p>${t}</p>`,wrap=t=>`<div class="pad">${t}</div>`,fold=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-zа-я0-9]/g,'')
const params=new URLSearchParams(location.search)
const entry=document.body.dataset.entry
if(entry&&catalog.some(x=>x.id===entry)){
 params.set('lang',document.documentElement.lang)
 history.replaceState({},'',new URL('./?'+params+'#service/'+entry,document.baseURI))
 document.querySelector('base')?.remove()
}

let lang=params.get('lang')==='ru'?'ru':'ro',timer,query='',pause=false
try{if(!params.has('lang')&&localStorage.getItem('amme-lang')==='ru')lang='ru'}catch{}
const T=(ro,ru)=>lang==='ro'?ro:ru
const guidance=[['consult','balayage','airtouch','radacini','corectare'],['semi','clasic','gel','corectie','pedicu','pedi','ambele'],['scurt','mediu','lung','barbati','aranjare','coafura','lebel'],['pensat','vopsit','gene','laminare','micro'],['zi','seara','mireasa']]
const teams=[[0,1],[2],[0,1],[4,3],[5]]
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
return `<div class="foot"><div>${link('home',img('logo','AMME Hair & Nails Studio'))}${para(T('Studio de coafură, coloristică și îngrijire în Ciocana, Chișinău.','Студия причёсок, окрашивания и ухода на Чеканах, Кишинёв.'))}${link('privacy',T('Confidențialitate','Конфиденциальность'))}<small>© AMME 2026</small></div><div><b>${h[9]}</b>${cats.map((x,j)=>link('cat/'+j,h[11+j*3])).join('')}</div><div><b>AMME Studio</b>${[2,3,4,6,7].map(j=>link(menu[j],m[2+j*2])).join('')}</div><div><b>${m[18]}</b>${link(map,icon('pin')+h[49])}${link('contact',T('Zilnic 10–19 · verifică orarul','Ежедневно 10–19 · уточнить'))}${link(tel,icon('tel')+'078 022 111')}${link(ig,icon('ig')+'@amme_hairstudio')}${link(map,'Google Maps ↗')}</div></div>`
}
function serviceExtras(s,g,p){
let f=teams[g],id=s.id
if(id==='gene')f=[3,4]
if(['pensat','vopsit','laminare','toate','micro','microc'].includes(id))f=[4]
let out=tag(T('Înainte de vizită','До визита'))
if(g===0)out+=para(T('Lungimea, densitatea și istoricul culorii influențează bugetul. Pentru colorări complexe stabilim etapele, durata și costul estimat la consultație.','Длина, густота и предыдущие окрашивания влияют на бюджет. Для сложного окрашивания обсудим этапы, время и цену на консультации.'))
if(['airtouch','balayage','consult','tehnici','blond','corectare'].includes(id))out+=`<details><summary>AirTouch ${T('sau','или')} Balayage?</summary>${para(T('AirTouch separă șuvițele cu aer, Balayage pune accente de lumină pe lungimi. Rezultatul poate dura câteva luni. Tonarea periodică ajută la păstrarea nuanței.','AirTouch разделяет пряди воздухом, Balayage расставляет световые акценты по длине. Результат может сохраняться несколько месяцев. Тонирование помогает поддерживать оттенок.'))}${row('service/test',p[61][3],p[61][4])}</details>`
if(id==='french')out+=row('service/semi',p[80][3],p[80][4],'nail')
if(id==='semi')out+=row('service/french',p[88][3],p[88][4],'red')
if(id==='micro')out+=row('service/microc',p[98][3],p[98][4])
out+=tag(T('Echipă · verifică disponibilitatea','Команда · уточни доступность'))+f.map(j=>row('person/'+j+'/'+id,p[45+j][2],p[45+j][3],staff[j])).join('')
let j=[6,14,10,null,18][g]
if(j)out+=`<article>${tag(p[51][j])}<blockquote>${p[51][j+1]}</blockquote><small>${p[51][j+2]}</small>${link('reviews',p[1][10]+' →','accent')}</article>`
return out+chat()
}
function highlights(p){
let r=p[0]
return `<section class="feature">${tag(T('Acces rapid','Быстрый выбор'))}${title(T('Servicii și tarife','Услуги и цены'))}<div class="quick">${[62,65,80].map((j,i)=>row('service/'+catalog[j-60].id,p[j][3],p[j][4],['curls','hair','nail'][i])).join('')}</div></section>`
}
function reason(p){
return `<section class="feature why">${tag(T('Prima vizită','Первый визит'))}${title(T('De ce AMME?','Почему AMME?'))}<div class="quick">${[[T('Alegi împreună cu stilistul','Выбираешь со стилистом'),T('Arată ce îți place. Ai 15 minute gratuite pentru a discuta culoarea și istoricul părului.','Покажи пример. За 15 бесплатных минут обсуди цвет и историю волос.')],[T('Știi la ce să te aștepți','Знаешь, чего ожидать'),T('Înainte de colorarea complexă discuți etapele, timpul și costul estimat.','До сложного окрашивания обсуди этапы, время и ориентировочную цену.')],[T('Vezi cum lucrăm','Видишь, как мы работаем'),T('La manichiură și pedichiură folosim instrumente dezinfectate și sterilizate.','Для маникюра и педикюра инструменты дезинфицируются и стерилизуются.')]].map(([t,d],i)=>link(['service/consult','service/airtouch','care'][i],`<b>0${i+1}　${t} ›</b>${para(d)}`)).join('')}</div>${chat()}</section>`
}

function render(){
clearTimeout(timer)
if(window.pendingBooking&&!location.hash.startsWith('#book/')){note('left_before_stilio',window.pendingBooking);window.pendingBooking=null}
let [page,id,a,b]=location.hash.slice(1).split('?')[0].split('/'),p=content[lang],h=p[0],m=p[1],n=Number(id)||0,body='',label='',to='search',cta=h.at(-1),s=catalog.find(x=>x.id===id),i=catalog.indexOf(s),g=cats.indexOf(s?.group)
const reviews=profileURL.replace('/ro/','/'+lang+'/'),st=reviews+'/booking'
const cat=j=>row('cat/'+j,h[11+j*3],h[12+j*3],pics[j]),groups=pics.map((_,j)=>cat(j)).join(''),svc=x=>{let v=p[60+catalog.indexOf(x)];return row('service/'+x.id,v[3],v[4])},score=link('reviews',`<span>${icon('star')}${h[6]}</span><span>${icon('star')}${h[7]}</span>`,'score'),search=`<label class="search">${icon('search')}<input type="search" autocomplete="off" aria-label="${h[8]}" placeholder="${innerWidth<365?T('Caută un serviciu','Поиск услуг'):h[8]}"></label>`,consult='service/consult'
function action(target,t){to=target;cta=t}
document.documentElement.lang=lang
$('header').innerHTML=`<div class="bar"><button class="lang" data-op="lang">${h[0]}</button>${link('home',img('logo','AMME Hair & Nails Studio'),'brand')}<nav>${[0,2,3,4,8].map(j=>link(menu[j],[T('Servicii','Услуги'),'',T('Lucrări','Работы'),m[8],m[10],'','','',T('Contact','Контакты')][j])).join('')}</nav>${btn('search',h.at(-1),'cal','dark')}<button class="burger" aria-label="${m[1]}" data-op="menu">${icon(page==='menu'?'x':'menu')}</button></div>`
if(page==='menu'){label=m[1];body=menu.map((v,j)=>row(v,m[2+j*2])).join('')}
else if(page==='search'){label=p[2][1];body=title(p[2][2])+search+'<div id="results"></div>';action('quiz',m[4])}
else if(page==='cat'&&cats[n]){
label=h[11+n*3];body=img(pics[n],label,'cover')+title(T('Alege serviciul','Выбери услугу'))+catalog.filter(x=>x.group===cats[n]).map(svc).join('')+btn('gallery/'+[0,3,4,10,5][n],m[6])+btn('faq',m[16]);action(n?'guide/'+n:'quiz',m[4])
}else if(page==='service'&&s){
let v=p[60+i],k=({balayage:'before',airtouch:'straight',pedicu:'pedi',pedi:'pedi',consult:'room',lebel:'products',corectare:'team',nuanta:'hero',test:'room',radacini:'hair',gel:'red'})[id]||pics[g]
label=v[1];body=link('gallery/'+[0,3,4,10,5][g],img(k,v[3],'cover'))+tag(v[2])+title(v[3])+`<strong>${v[4]}</strong>`+para(v[5])+row('gallery/'+[0,3,4,10,5][g],v[6],v[7],pics[g])+serviceExtras(s,g,p)+(v.length>15?row(consult,v[12],v[13],'room'):'')+btn(g===1?'care':'faq',v.at(-3));action(s.action==='consult'?consult:s.action==='call'?tel:'book/'+id,s.action?v.at(-1):T('Programează-te','Записаться'))
}else if(page==='quiz'){
let v=p[4];label=v[1];body=title(v[2])+tag(v[3])+Array.from({length:6},(_,j)=>row('idea/'+j,v[4+j*2])).join('')+tag(v[16])+[1,2,3,4].map(j=>row('guide/'+j,h[11+3*j],h[12+3*j],pics[j])).join('');action(consult,v.at(-1))
}else if(page==='idea'&&n>=0&&n<6&&Number.isInteger(n)){
let v=p[5+n];label=v[1];body=tag(v[2])+title(v[3])+img(['straight','hero','team','before','curls','room'][n],v[3],'cover')+title(v[4])+para(v[5])+btn('service/'+['airtouch','radacini','corectare','balayage','blond','consult'][n],v[6])+btn('gallery',v[7]);action(consult,v.at(-1))
}else if(page==='gallery'){
let v=p[24],filters=[works.map((_,j)=>j),[1,2,0],[3,9],[4,5,8],[9,3],[6],[0],[1],[],[3,9],[7]];n=filters[n]?n:0;label=v[1];body=title(v[2])+`<div class="filters">${filters.map((_,j)=>link('gallery/'+j,j===10?T('Gene și sprâncene','Ресницы и брови'):j===5?h[23]:v[3+j],j===n?'on':'')).join('')}</div>`+(n>=7&&n<=9?svc(catalog.find(x=>x.id===['airtouch','corectare','mediu'][n-7]))+(n===8?para(T('Pentru o corecție, trimite o fotografie în lumină naturală și istoricul vopsirilor.','Для коррекции пришли фото при дневном свете и историю окрашиваний.')||'')+chat():tag(T('Inspirație','Идеи'))):'')+`<div class="grid">${filters[n].map(j=>link('work/'+j,img(works[j],p[34+j][2])+v[13+j])).join('')}</div>`;action('cat/'+([0,0,0,1,2,4,0,0,0,2,3][n]),m[2])
}else if(page==='work'&&works[n]){
let v=p[34+n],d='service/'+['balayage','airtouch','tonare-blond','nuanta','french','semi','seara','gene','pedicu','aranjare'][n];label=v[1];body=img(works[n],v[2],'full')+title(v[2])+tag(v[3])+para(v[4])+btn(n<3?consult:n===4?'service/semi':d,v[5])+chat()+btn('gallery',v[6]);action(n===4?'service/semi':d,n===4?T('Manichiură','Маникюр'):v.at(-1))
}else if(page==='team'){
let v=p[44];label=v[1];body=img('team',label,'full')+title(v[2])+staff.map((k,j)=>row('person/'+j,v[j*3+3],v[j*3+4],k)).join('')+btn(reviews,v[21])
}else if(page==='person'&&staff[n]){
let v=p[45+n],d=['consult','consult','semi','gene','laminare','seara'][n];label=v[1];body=`<div class="profile">${n===5?'<em>V</em>':img(staff[n],v[2])}<div>${title(v[2])}${v[3]}</div></div>`+tag(v[4])+(catalog.some(x=>x.id===a)?svc(catalog.find(x=>x.id===a)):row('service/'+d,v[5],v[6]))+row('cat/'+[0,2,1,3,3,4][n],v[8],v[9])+(n<3?tag(v[11])+`<blockquote>${v[12]}</blockquote>`:'')+btn('gallery/'+[0,4,3,10,10,5][n],v.at(-5))+para(v.at(-4))+btn(st,v.at(-3),'cal');action('service/'+(catalog.some(x=>x.id===a)?a:d),T('Vezi serviciul','К услуге'))
}else if(page==='reviews'){
let v=p[51];label=v[1];body=title(v[2])+score+tag(v[5])+[6,10,14,18].map((j,k)=>`<article><b>${v[j]}</b><blockquote>${v[j+1]}</blockquote><small>${v[j+2]}</small>${link(['person/0','person/1','person/2','service/mireasa'][k],v[j+3],'accent')}</article>`).join('')+btn(map,v[22])+btn(reviews,v[23])
}else if(page==='contact'){
let v=p[52];label=v[1];body=img('mirror',label,'cover')+title(v[2])+para(v[3])+btn(map,v[4],'pin')+'<details class="map"><summary>'+T('Vezi harta aici','Показать карту')+'</summary></details>'+tag(v[5])+para(v[6])+para(v[7])+btn(tel,v[8],'tel')+btn(ig,v[9],'ig')+btn('tour',v[10])
}else if(page==='care'){
let v=p[53];label=v[1];body=img('nail',v[2],'cover')+title(v[2])+para(v[3])+img('products',v[4],'cover')+title(v[4])+para(v[5])+btn(tel,v[6],'tel')
}else if(page==='faq'){
let v=p[54];label=v[1];body=[consult,'service/test','service/french','care',tel,'contact'].map((d,j)=>`<details><summary>${v[2+3*j]}</summary>${para(v[3+3*j])}${link(d,v[4+3*j],'accent')}</details>`).join('')
}
if(page==='tour'){
let photos=['room','mirror','products','work','team'];if(!photos[n])n=0
let next=n===4?'contact':'tour/'+(n+1),caption=T(['Bun venit în Ciocana','La AMME, în fața oglinzii','Îngrijire pentru părul tău','În timpul machiajului','Echipa care te întâmpină'],['Добро пожаловать на Чеканы','У зеркала в AMME','Уход за волосами','Макияж в процессе','Тебя встречает команда'])[n]
label=m[12];body=`<div class="film">${img(photos[n],caption)}<progress value="${n+1}" max="5"></progress>${title(caption)}<button data-op="pause">${pause?T('Reia','Продолжить'):T('Pauză','Пауза')}</button>${link(next,T('Continuă →','Дальше →'))}</div>`
if(!pause)timer=setTimeout(()=>{history.replaceState({inside:true},'','#'+next);render();window.scrollTo(0,0)},4000)
}
if(page==='book'&&s&&!s.action){
let v=p[60+i],name=lang==='ru'?s.rus:s.exact
label=p[108][1]
let groupLabel=['Hairstyle','Manichiură/Pedichiură','Hairstyle',['gene','duo'].includes(id)?T('Gene','Ресницы'):T('Sprâncene','Брови'),T('Machiaj','Макияж')][g]
body=tag(T('Serviciul ales','Твоя услуга'))+title(v[3])+`<strong>${v[4]}</strong>`+tag(T('În catalogul Stilio','В каталоге Stilio'))+para(T('Copiază denumirea și lipește-o în căutarea Stilio. Deschide categoria „'+groupLabel+'”, selectează serviciul și continuă cu specialistul și ora. Confirmă în Stilio.','Скопируй название и вставь его в поиск Stilio. Открой раздел «'+groupLabel+'», выбери услугу, мастера и время. Подтверди запись в Stilio.'))+`<button class="btn copy" data-op="copy">${icon('copy')}<span>${name}</span></button><small role="status">${T('Apasă pentru a copia','Нажми, чтобы скопировать')}</small>`+para(T('Compară durata și tariful înainte de confirmare.','Сверь время и стоимость перед подтверждением.'))+row('service/'+s.id,T('Înapoi la detalii','К описанию услуги'))+row('search',p[108][16])
action(st,T('Continuă în Stilio','Перейти в Stilio'))
}
if(page==='privacy'){
label=T('Confidențialitate','Конфиденциальность')
body=title(T('Despre această versiune','Об этой версии'))+para(T('23 decembrie 2026 · Acest site de test este găzduit pe GitHub Pages. Limba aleasă se salvează în browser și poate fi eliminată prin ștergerea datelor site-ului. Căutările se procesează local.','23 декабря 2026 · Тестовый сайт размещён на GitHub Pages. Выбранный язык хранится в браузере. Его можно сбросить, очистив данные сайта. Поиск работает локально.'))+para(T('Pagina folosește Google Fonts. Furnizorii de găzduire și fonturi primesc date tehnice de conectare. Site-ul nu colectează fotografii sau formulare de programare. Stilio, Instagram și Google Maps (inclusiv când deschizi harta) procesează separat informațiile pe care le trimiți acolo.','Страница использует Google Fonts. Сервисы хостинга и шрифтов получают технические данные подключения. Этот сайт не собирает фотографии и заявки. Stilio, Instagram и Google Maps (включая открытие карты) отдельно обрабатывают отправленные им сведения.'))+btn(tel,'AMME · 078 022 111','tel')
}
if(page==='guide'&&guidance[n]){
label=m[4];body=title(h[11+n*3])+guidance[n].map(k=>svc(catalog.find(x=>x.id===k))).join('')+chat();action('cat/'+n,m[2])
}

if(page==='search')action(st,T('Direct în Stilio','Сразу в Stilio'))
if(!label){
body=`<section class="intro"><div class="hero">${img('hero','AMME')}<div>${link('contact',h[1],'tag')}<h1>${h[2]}<em>${h[3]}</em></h1>${para(h[4])}${link(consult,`<span>${h[5]}</span><span>${p[4].at(-1)} · 15 ${T('min','мин')}</span>`,'offer')}${score}</div></div><div class="catalog">${score}${search}<div class="sub">${title(h[9])}${link('quiz',h[10],'accent')}</div>${groups}${btn('quiz',m[4])}</div></section>`+highlights(p)+
`<section class="below"><div>${tag(h[26])}${title(h[27])}${link('work/0',img('before',h[28],'full'))}${row('work/0',h[28],h[29])}${btn('gallery',h[31])}</div><div>${link('team',img('team',h[32],'full'))}${row('team',h[32],h[33])}</div><article>${title(h[35])}<blockquote>${h[36]}</blockquote><small>${h[37]}</small>${btn('reviews',h[38],'star')}</article><div>${link('tour',img('room',h[39],'cover'))}${row('tour',h[39],h[40])}</div><div>${link('care',img('products',h[42],'full desk'))}${row('care',h[42],h[43],'products')}</div></section>${reason(p)}<section class="more">${row('faq',h[45],h[46])}${row('contact',h[48],h[49],'mirror')}${btn(tel,'078 022 111','tel')}</section>`
}
if(label&&['team','contact','tour','care','privacy','faq','reviews','menu'].includes(page))action(st,T('Programare Stilio','Запись в Stilio'))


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
if(page==='service'&&s){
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
let matches=results(query);clearTimeout(window.ammeWait);if(query.trim()&&!matches.length)window.ammeWait=setTimeout(()=>{if(input.isConnected)note('empty_search')},900);
$('#results').innerHTML=query.trim()?matches.map(svc).join('')||para(T('Niciun rezultat. Încearcă alt cuvânt sau alege o categorie.','Ничего не найдено. Попробуй другое слово или выбери категорию.'))+groups:tag(p[2][4])+[0,3,20].map(j=>svc(catalog[j])).join('')+tag(p[2][14])+groups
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
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()})
document.addEventListener('click',async e=>{
let op=e.target.closest('[data-op]')?.dataset.op,anchor=e.target.closest('a[href^="#"]')
if(anchor&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
e.preventDefault();if(anchor.hash.startsWith('#service/'))note('service_view',anchor.hash.split('/')[1])
let dest=anchor.getAttribute('href')
if(dest==='#search')query=''
if(dest==='#tour')pause=matchMedia('(prefers-reduced-motion: reduce)').matches
if(location.hash==='#menu')history.replaceState({inside:true},'',dest);else if(dest!==location.hash){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'',dest)}
render();window.scrollTo(0,0);return
}

let ext=e.target.closest('a')
if(ext&&/stilio.md|^tel:|instagram.com/.test(ext.href))note(ext.href.startsWith('tel:')?'call':ext.href.includes('instagram')?'message':ext.href.endsWith('/booking')?'booking_out':'profile',location.hash.split('/')[1])
if(op==='lang'){let opened=[...document.querySelectorAll('details')].map(x=>x.open);lang=lang==='ro'?'ru':'ro';let u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(history.state,'',u);try{localStorage.setItem('amme-lang',lang)}catch{};render();document.querySelectorAll('details').forEach((x,j)=>x.open=!!opened[j])}
if(op==='back'||op==='menu'&&location.hash==='#menu')back()
else if(op==='menu'){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'','#menu');render();window.scrollTo(0,0)}
if(op==='pause'){pause=!pause;render()}
if(op==='copy'){let el=$('.copy span'),message=$('[role=status]');try{await navigator.clipboard.writeText(el.textContent);message.textContent=T('Denumire copiată','Название скопировано')}catch{let r=document.createRange();r.selectNodeContents(el);let sel=getSelection();sel.removeAllRanges();sel.addRange(r);message.textContent=T('Copiază textul selectat','Скопируй выделенный текст')}}
})
history.scrollRestoration='manual'
window.addEventListener('popstate',()=>{render();window.scrollTo(0,history.state?.y||0)})
window.addEventListener('pagehide',()=>{if(window.pendingBooking)note('left_before_stilio',window.pendingBooking)})
render();scrollFx()
