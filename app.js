'use strict'
const $=q=>document.querySelector(q), tel='tel:+37378022111',profileURL='https://stilio.md/ro/salons/Amme-Hair-and-nail-studio',map='https://www.google.com/maps/search/?api=1&query=AMME%20Studio%20Mircea%20cel%20B%C4%83tr%C3%A2n%2013%2F2%20Chi%C8%99in%C4%83u&query_place_id=ChIJHewx8wt9yUARSBFVMUF5vG4',ig='https://www.instagram.com/amme_hairstudio/'
const cats=['coloristica','manichiura','tunsori','sprancene','machiaj'],pics=['curls','nail','hair','eye','makeup'],staff=['mihaela','olga','elena','angela','brow','work'],works=['before','straight','curls','brunette','nail','navy','makeup','eye','pedi','waves'],menu=['search','quiz','gallery','team','reviews','tour','care','faq','contact']
const icon=i=>`<svg aria-hidden="true"><use href="#${i}"/></svg>`,img=(k,alt='',cls='')=>currentPicture(k,cls,alt)||`<img class="${cls} ${k==="hero"?"portrait":k}" alt="${alt}" src="${assetDir}${k}.${k==='logo'?'png':'jpg'}" ${['hero','logo',...pics].includes(k)?'':'loading="lazy"'}>`,link=(to,text,cls='')=>routeLink(to,text,cls),btn=(to,t,i='',c='')=>link(to,(i?icon(i):'')+t,'btn '+c),row=(to,t,d='',k='')=>link(to,`${k?img(k):''}<span>${t}${d?`<small>${d}</small>`:''}</span><b aria-hidden="true">›</b>`,'row'),tag=t=>`<div class="tag">${t}</div>`,title=t=>`<h2>${t}</h2>`,para=t=>`<p>${t}</p>`,wrap=t=>`<div class="pad">${t}</div>`,fold=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-zа-я0-9]/g,'')
const building=typeof document==='undefined'
let lang='ro',timer,query='',pause=false,current='home',assetDir='assets/',prefix=''
let bookingURL=bookingFor(lang)
const otherLang=()=>lang==='ro'?'ru':'ro'
function routeLink(to,text,cls=''){
 const external=/^(https:|tel:|mailto:)/.test(to)
 const dest=external?to:prefix+pathFor(stablePage(to),lang)
 const extra=external?(to.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''):' data-route="'+esc(to)+'"'
 return '<a class="'+cls+'"'+extra+' href="'+esc(dest)+'">'+text+'</a>'
}
const T=(ro,ru)=>lang==='ro'?ro:ru
const guidance=[['consult','balayage','airtouch','radacini','corectare'],['semi','clasic','gel','corectie','pedicu','pedi','ambele'],['scurt','mediu','lung','barbati','aranjare','coafura','lebel'],['pensat','vopsit','gene','laminare','micro'],['zi','seara','mireasa']]

function note(event,key=''){
 if(building)return
 const detail={event,service:catalog.some(x=>x.id===key)?key:'',language:lang,source:trafficSource}
 window.dispatchEvent(new CustomEvent('amme:metric',{detail}))
}
const chat=()=>btn(ig,T('Trimite o fotografie pe Instagram','Отправить фото в Instagram'),'ig')
function foot(h,m){
return `<div class="foot"><div>${link('home',img('footerlogo','AMME Hair & Nails Studio'))}${para(T('Studio de coafură, coloristică și îngrijire în Ciocana, Chișinău.','Студия причёсок, окрашивания и ухода на Чеканах, Кишинёв.'))}${link('privacy',T('Confidențialitate','Конфиденциальность'))}${building?'':consentSettingsButton('foot-cookies')}<small>© AMME 2026<br>${legalName} · IDNO ${legalID}</small></div><div><b>${h[9]}</b>${cats.map((x,j)=>link('cat/'+j,h[11+j*3])).join('')}</div><div><b>AMME Studio</b>${link('story',storyTitle())}${[2,3,4,6,7].map(j=>link(menu[j],m[2+j*2])).join('')}${link('visit',visitTitle())}${link('after',afterTitle())}${link('photos',photoTitle())}${link('videos',videoTitle())}</div><div><b>${m[18]}</b>${link(map,icon('pin')+h[49])}${link('contact',studioHours())}${link(tel,icon('tel')+'078 022 111')}${link(ig,icon('ig')+'@amme_hairstudio')}${link(whatsappURL,'WhatsApp')}${link(mailURL,mailAddress)}${link(map,'Google Maps')}${link(bookingURL,'Stilio')}</div></div>`
}
function highlights(p){
return `<section class="feature">${tag(T('Acces rapid','Быстрый выбор'))}${title(T('Servicii și tarife','Услуги и цены'))}<div class="quick">${[63,65,80].map((j,i)=>row('service/'+catalog[j-60].id,p[j][3],displayRate(catalog[j-60].id,p[j][4]),['straight','curls','nail'][i])).join('')}</div></section>`
}
function reason(p){
return `<section class="feature why">${tag(T('Prima vizită','Первый визит'))}${title(T('De ce AMME?','Почему AMME?'))}<div class="quick">${[[T('Consultația de coloristică','Консультация колориста'),T('Arată ce îți place. Ai 15 minute gratuite pentru a discuta culoarea și istoricul părului.','Покажи пример. За 15 бесплатных минут обсуди цвет и историю волос.')],[T('Testul pe șuviță','Тест на пряди'),T('Dacă este nevoie de test, cei 500 MDL se scad din prețul vopsirii atunci când te programezi.','Если нужен тест, при записи на окрашивание вычтем его стоимость в 500 MDL из цены процедуры.')],[T('Vezi cum lucrăm','Видишь, как мы работаем'),T('La manichiură și pedichiură folosim instrumente dezinfectate și sterilizate.','Для маникюра и педикюра инструменты дезинфицируются и стерилизуются.')]].map(([t,d],i)=>link(['service/consult','service/test','care'][i],`<b>${t}</b>${para(d)}`)).join('')}</div>${chat()}</section>`
}

function view(route,language,rootPrefix){
 lang=language;current=route;prefix=rootPrefix;assetDir=prefix+'assets/';bookingURL=bookingFor(lang)
 let [page,id,a,b]=route.split('/'),p=content[lang],h=p[0],m=p[1],n=Number(id)||0,body='',label='',to='search',cta=h.at(-1),s=catalog.find(x=>x.id===id),i=catalog.indexOf(s),g=cats.indexOf(s?.group)
const reviews=profileURL.replace('/ro/','/'+lang+'/'),st=bookingURL
const cat=j=>row('cat/'+j,h[11+j*3],h[12+j*3],pics[j]),groups=pics.map((_,j)=>cat(j)).join(''),svc=x=>{let v=p[60+catalog.indexOf(x)];return row('service/'+x.id,v[3],displayRate(x.id,v[4]))},score=link('reviews',`<span>${icon('star')}${h[6]}</span><span>${icon('star')}${h[7]}</span>`,'score'),search=`<label class="search">${icon('search')}<input type="search" autocomplete="off" aria-label="${h[8]}" placeholder="${!building&&innerWidth<365?T('Caută un serviciu','Поиск услуг'):h[8]}"></label>`,consult='service/consult'
function action(target,t){to=target;cta=t}
// Linkul Stilio al paginii, folosit la fel în antet și în bara de jos. Lipsește la serviciile cu programare telefonică.
const direct=page==='service'&&s&&s.action!=='call'?serviceBooking(bookable(s),lang):page==='person'&&staff[n]?personBooking(n===4?3:n,lang):''
let header=`<div class="bar"><a class="lang" data-op="lang" hreflang="${otherLang()}" lang="${otherLang()}" href="${prefix+pathFor(stablePage(route),otherLang())}">${h[0]}</a>${link('home',img('logo','AMME Hair & Nails Studio'),'brand')}<nav>${[0,2,3,4,8].map(j=>link(menu[j],[T('Servicii','Услуги'),'',T('Lucrări','Работы'),m[8],m[10],'','','',T('Contact','Контакты')][j])).join('')}</nav>${btn(direct||'search',h.at(-1),'cal','dark')}<button class="burger" aria-label="${m[1]}" data-op="menu">${icon(page==='menu'?'x':'menu')}</button></div>`
if(page==='menu'){label=m[1];body=menu.map((v,j)=>row(v,m[2+j*2])).join('')+extraMenu()}
else if(page==='search'){label=p[2][1];body=title(p[2][2])+search+'<div id="results" aria-live="polite" data-clarity-mask="true">'+tag(p[2][14])+groups+'</div>';action('quiz',m[4])}
else if(page==='cat'&&cats[n]){
label=h[11+n*3];body=img(pics[n],label,'cover')+title(label)+para(categoryIntro(n))+catalog.filter(x=>x.group===cats[n]).map(svc).join('')+extras(n)+btn('gallery/'+[0,3,4,10,5][n],m[6])+btn('faq',m[16]);action(n?'guide/'+n:'quiz',m[4])
}else if(page==='service'&&s){
let v=p[60+i]
label=v[1];body=link('gallery/'+[0,3,4,10,5][g],coverPicture(id,v[3])) +link('cat/'+g,label,'tag')+title(v[3])+`<strong>${displayRate(id,v[4])}</strong>`+para(v[5])+pricesExtra(id)+factsFor(s)+bookingNote(s)+workSamples(id)+row('gallery/'+[0,3,4,10,5][g],v[6],v[7],pics[g])+moreService(s,g,p)+(v.length>15&&id!=='test'?row(consult,v[12],v[13],'room'):'')+btn(g===1?'care':'faq',v.at(-3));action(direct||tel,s.action?v.at(-1):T('Programează-te','Записаться'))
}else if(page==='quiz'){
let v=p[4];label=v[1];body=title(v[2])+tag(v[3])+Array.from({length:6},(_,j)=>row('idea/'+j,v[4+j*2])).join('')+tag(v[16])+[1,2,3,4].map(j=>row('guide/'+j,h[11+3*j],h[12+3*j],pics[j])).join('');action(consult,v.at(-1))
}else if(page==='idea'&&n>=0&&n<6&&Number.isInteger(n)){
let v=p[5+n],id=['airtouch','radacini','corectare','balayage','blond','consult'][n];label=v[1];body=tag(v[2])+title(v[3])+coverPicture(id,v[3])+title(v[4])+para(v[5])+btn('service/'+id,v[6])+btn('gallery',v[7]);action(consult,v.at(-1))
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
action(direct,T('Programează-te','Записаться'))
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
let photos=['room','mirror','products','styling','team'];if(!photos[n])n=0
let next=n===4?'contact':'tour/'+(n+1),caption=T(['Bun venit în Ciocana','La AMME, în fața oglinzii','Îngrijire pentru părul tău','În timpul coafării','Echipa care te întâmpină'],['Добро пожаловать на Чеканы','У зеркала в AMME','Уход за волосами','Причёска в процессе','Тебя встречает команда'])[n]
label=m[12];body=`<div class="film">${img(photos[n],caption,'film-photo')}<progress value="${n+1}" max="5"></progress>${title(caption)}<button data-op="pause" ${matchMedia('(prefers-reduced-motion: reduce)').matches?'hidden':''}>${pause?T('Reia','Продолжить'):T('Pauză','Пауза')}</button>${link(next,T('Continuă →','Дальше →'))}</div>`
if(!building&&!pause&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setTimeout(()=>{navigate(next,true)},4000)
}
if(page==='privacy'){
label=T('Confidențialitate','Конфиденциальность')
body=title(T('Datele tale pe acest site','Твои данные на этом сайте'))+para(T('Ce scrii în căutare rămâne pe telefonul sau calculatorul tău și nu se trimite nicăieri. Limba aleasă apare în adresa paginii.','То, что ты вводишь в поиск, остаётся на твоём телефоне или компьютере и никуда не отправляется. Выбранный язык указан в адресе страницы.'))+para(T('Pagina folosește Google Fonts. Furnizorii de găzduire și fonturi primesc date tehnice de conectare. Site-ul nu colectează fotografii sau formulare de programare. Stilio, Instagram, WhatsApp și Google Maps (inclusiv când deschizi harta) procesează separat informațiile pe care le trimiți acolo.','Страница использует Google Fonts. Сервисы хостинга и шрифтов получают технические данные подключения. Этот сайт не собирает фотографии и заявки. Stilio, Instagram, WhatsApp и Google Maps (включая открытие карты) отдельно обрабатывают отправленные им сведения.'))+para(T('Dacă accepți, Google Analytics ne arată ce pagini sunt vizitate și de câte ori se apasă pe programare, telefon, hartă sau mesaj. Google primește și date tehnice, cum ar fi tipul telefonului și localitatea aproximativă. Tot cu acest acord, Microsoft Clarity înregistrează cum este folosit site-ul: derularea, atingerile și paginile deschise. Ce scrii în căutare și rezultatele ei sunt ascunse în înregistrare. Dacă accepți și reclamele, Meta Pixel îi spune companiei Meta ce pagini ai văzut și ce butoane ai apăsat, ca să măsurăm și să arătăm reclamele AMME pe Facebook și Instagram. Dacă accepți și statisticile, și reclamele, Google Ads află dacă ai venit dintr-o reclamă AMME de pe Google și dacă ai apăsat apoi pe programare sau telefon, ca să știm ce reclame sunt utile. Nu folosim aceste date ca să-ți arătăm reclame Google personalizate. Fără acordul tău, niciunul dintre aceste servicii nu pornește. Alegerea se păstrează un an în browserul tău și o poți schimba aici.','С твоего согласия Google Analytics показывает нам, какие страницы посещают и сколько раз нажимают на запись, телефон, карту или сообщение. Google также получает технические данные, например тип телефона и примерный город. С этим же согласием Microsoft Clarity записывает, как используют сайт: прокрутку, нажатия и открытые страницы. Текст поиска и его результаты в записи скрыты. Если ты разрешаешь и рекламу, Meta Pixel сообщает компании Meta, какие страницы и кнопки ты открываешь, чтобы мы могли показывать рекламу AMME в Facebook и Instagram и оценивать её. Если ты разрешаешь и статистику, и рекламу, Google Ads узнаёт, был ли переход с рекламы AMME в Google и нажали ли потом на запись или телефон, чтобы мы понимали, какая реклама полезна. Мы не используем эти данные для персонализированной рекламы Google. Без твоего согласия ничего из этого не включается. Выбор хранится в браузере один год, изменить его можно здесь.'))+(building?'':consentPanel())+para(legalName+' · IDNO '+legalID)+btn(mailURL,mailAddress)+btn(tel,'AMME · 078 022 111','tel')
}
if(page==='guide'&&guidance[n]){
label=m[4];body=title(h[11+n*3])+guidance[n].map(k=>svc(catalog.find(x=>x.id===k))).join('')+chat();action('cat/'+n,m[2])
}

if(page==='search')action(st,T('Direct în Stilio','Сразу в Stilio'))
if(!label){
body=`<section class="intro"><div class="hero">${img('hero',T('Coloristică la AMME, Ciocana','Окрашивание в AMME на Чеканах'))}<div>${link('contact',h[1],'tag')}<h1>${T('Salon de frumusețe','Салон красоты')} <em>${T('în Ciocana','на Чеканах')}</em></h1>${para(T('AirTouch, balayage, tunsori și manichiură.','AirTouch, балаяж, стрижки и маникюр.'))}${link(consult,`<span>${h[5]}</span><span>${p[4].at(-1)} · 15 ${T('min','мин')}</span>`,'offer')}${score}</div></div><div class="catalog">${score}${search}<div class="sub">${title(h[9])}${link('quiz',h[10],'accent')}</div>${groups}${btn('quiz',m[4])}</div></section>`+highlights(p)+
`<section class="below"><div>${tag(h[26])}${title(h[27])}${link('work/0',img('before',h[28],'full'))}${row('work/0',h[28],h[29])}${btn('gallery',h[31])}</div><div>${link('team',img('team',h[32],'full'))}${row('team',h[32],h[33])}</div><article>${title(h[35])}<blockquote>${h[36]}</blockquote><small>${h[37]}</small>${btn('reviews',h[38],'star')}</article><div>${link('tour',img('room',h[39],'cover'))}${row('tour',h[39],h[40])}${row('videos',videoTitle())}</div><div>${row('care',h[42],h[43],'products')}</div></section>${reason(p)}${homeInfo()}<section class="more">${row('faq',h[45],h[46])}${row('contact',h[48],h[49]+' · '+studioHours(),'mirror')}${btn(tel,'078 022 111','tel')}</section>`
}
if(label&&['photos','videos','team','contact','tour','care','privacy','faq','reviews','menu','story','visit'].includes(page))action(st,T('Programare Stilio','Запись в Stilio'))


if(page==='after')action(ig,T('Scrie pe Instagram','Написать в Instagram'))
let buttons=`${btn(tel,h.at(-2),'tel')}${btn(to,cta,'cal','dark')}`
if(label)header=header.replace(btn('search',h.at(-1),'cal','dark'),btn(to,cta,'cal','dark'))
let heading=label||T('Salon de frumusețe în Ciocana','Салон красоты на Чеканах')
if(label){
 const first=body.match(/<h2>(.*?)<\/h2>/)
 if(first){
   heading=plain(first[1])
   body=body.replace(first[0],'<h1 class="heading">'+first[1]+'</h1>')
 }else body='<h1 class="heading">'+label+'</h1>'+body
}
const backDest=parentFor(route)
const backLink='<a class="return" data-op="back" href="'+prefix+pathFor(listed(backDest)?backDest:'home',lang)+'" aria-label="'+T('Înapoi','Назад')+'">‹</a>'
const navClose=link('home',icon('x'),'close').replace('<a ','<a aria-label="'+T('Închide','Закрыть')+'" ')
const shareBtn=page==='service'&&s?'<button data-op="share" class="btn interact">'+T('Distribuie serviciul','Поделиться услугой')+'</button>':''
const main=label?'<section class="panel"><div class="title">'+backLink+label+navClose+'</div>'+body+shareBtn+'<div class="desk actions">'+buttons+'</div></section>':body
const html=dimensions(main)
return {header:dimensions(header),main:html,footer:dimensions(foot(h,m)),dock:buttons,meta:metaHTML(route,heading,html),page,id,s,svc,groups,p}
}

function displayRate(id,rate){
 return ['airtouch','balayage'].includes(id)?T('Estimativ ','Ориентировочно ')+rate:rate
}
function categoryIntro(n){
 return [
  T('Pentru AirTouch și balayage, începe cu o consultație gratuită de 15 minute. Stabilim pașii și estimăm prețul. Vopseaua se achită separat, 7 MDL pe gram, după consum.','Для AirTouch и балаяжа начни с бесплатной консультации на 15 минут. Обсудим этапы и стоимость. Краситель оплачивается отдельно, 7 MDL за грамм, по расходу.'),
  T('Manichiura clasică durează o oră și costă 300 MDL. Pentru ojă semipermanentă rezervă 90 de minute, la 450–550 MDL. Alege mai jos tipul de acoperire sau pedichiura.','Классический маникюр занимает час и стоит 300 MDL. Маникюр с гель-лаком занимает 90 минут и стоит 450–550 MDL. Выбери вид покрытия или педикюра.'),
  T('Tunsorile pentru femei pornesc de la 550 MDL. Alege lungimea părului pentru a vedea tariful și durata. Spălarea și aranjarea sunt incluse.','Женские стрижки от 550 MDL. Выбери длину волос, чтобы узнать стоимость и время. Мытьё и укладка входят в цену.'),
  T('Alege între modelare, vopsire, laminare și micropigmentare. Vezi durata, tariful și lucrările din studio înainte să te programezi.','Выбери коррекцию, окрашивание, ламинирование или перманентный макияж. До записи посмотри время, цены и примеры работ.'),
  T('Alege machiajul de zi, de seară sau de mireasă. Pentru machiaj și coafură la aceeași vizită, sună să verificăm un interval comun.','Выбери дневной, вечерний или свадебный макияж. Чтобы совместить макияж с укладкой, позвони и уточни свободное время.')
 ][n]
}
