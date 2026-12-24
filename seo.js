 'use strict'
// The same route table and metadata run at build time and on browser navigation.
const pages = {
 home:'index',search:'servicii',faq:'intrebari',contact:'contact',team:'echipa',
 'cat/0':'coloristica','cat/1':'manichiura-pedichiura','cat/2':'tunsori-femei',
 'cat/3':'sprancene-gene','cat/4':'machiaj',visit:'programari',care:'ingrijire',
 gallery:'lucrari',story:'despre',photos:'studio',videos:'video',reviews:'recenzii',
 after:'dupa-vizita',privacy:'confidentialitate',
 ...Object.fromEntries(catalog.map(x=>['service/'+x.id,x.id])),
 ...Object.fromEntries(staffOrder.map((n,j)=>['person/'+n,['mihaiela','olga','elena','angela','make-up'][j]])),
 ...Object.fromEntries([...albumIDs,...placeIDs,...filmIDs].map(x=>['album/'+x,'galerie-'+x]))
}
const pathFor = (route,l) => route==='home' && l==='ro' ? 'index.html' : l+'/'+pages[route]+'.html'
const studioPath=(route,l)=>pathFor(route,l).replace(/index\.html$/,'')
const listed=r=>Object.hasOwn(pages,r)
function parentFor(r){
 const [type,k]=r.split('/')
 if(type==='service')return 'cat/'+cats.indexOf(catalog.find(x=>x.id===k)?.group)
 if(type==='person')return 'team'
 if(type==='book')return 'service/'+k
 if(type==='album')return placeIDs.includes(k)?'photos':filmIDs.includes(k)?'videos':'gallery'
 if(type==='cat')return 'search'
 return 'home'
}
function stablePage(r){
 if(listed(r))return r
 const [kind,k]=r.split('/')
 if(kind==='person'&&listed('person/'+k))return 'person/'+k
 if(kind==='album'&&k?.startsWith('staff'))return 'person/'+k.slice(5)
 if(kind==='gallery'||kind==='work')return 'gallery'
 if(kind==='book'&&listed('service/'+k))return 'service/'+k
 if(kind==='guide'&&listed('cat/'+k))return 'cat/'+k
 if(kind==='quiz'||kind==='idea')return 'search'
 if(kind==='tour')return 'photos'
 return 'home'
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const plain=s=>String(s).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const shortening=(s,n=157)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'').replace(/[.,;·: –-]+$/,'')+'…'
const publicOrigin=typeof document==='undefined'?buildOrigin:document.documentElement.dataset.origin
const previewMode=typeof document==='undefined'?isPreview:document.documentElement.dataset.mode==='preview'
const assetName=q=>String(q).replace(/^(?:\.\.\/|\.\/)/,'')
function dimensions(s){
 return s.replace(/<img\b([^>]*?)src="([^"]+)"([^>]*)>/g,(all,a,src,b)=>{
  const wh=mediaSizes[assetName(src)]
  if(!wh||/\bwidth=/.test(a+b))return all
  const hero=/class="[^"]*(?:portrait|cover)/.test(a)
  return '<img width="'+wh[0]+'" height="'+wh[1]+'" '+(hero?'fetchpriority="high" ':'')+(hero?a.replace(/loading="lazy"/,'loading="eager"'):a)+'src="'+src+'"'+b+'>'
 })
}
const localName=()=>T('Ciocana, Chișinău','Чеканы, Кишинёв')
function seoInfo(r,heading,body){
 const [type,k]=r.split('/'), v=content[lang][60+catalog.findIndex(s=>s.id===k)]
 const svc=type==='service'&&listed(r)
 const here=localName()
 const names={
 home:T('Salon de frumusețe în Ciocana, Chișinău','Салон красоты на Чеканах, Кишинёв'),
 search:T('Servicii și prețuri','Услуги и цены'),
 'cat/0':T('Coloristică, AirTouch și balayage','Окрашивание волос, AirTouch и балаяж'),
 'cat/1':T('Manichiură și pedichiură','Маникюр и педикюр'),
 'cat/2':T('Tunsori pentru femei și coafuri','Женские стрижки и укладки'),
 'cat/3':T('Sprâncene și gene','Брови и ресницы'),
 'cat/4':T('Machiaj profesional','Профессиональный макияж'),
 'service/airtouch':T('AirTouch, preț și durată','AirTouch, цена и время'),
 'service/balayage':T('Balayage, preț și durată','Балаяж, цена и время'),
 contact:T('Adresă, program și telefon','Адрес, часы работы и телефон'),
 team:T('Echipa de specialiste','Мастера салона'),faq:T('Întrebări despre servicii și prețuri','Вопросы об услугах и ценах'),
 gallery:T('Lucrări de coafură și manichiură','Работы мастеров'), reviews:T('Recenziile clientelor','Отзывы клиентов')
 }
 const headingText=(r.startsWith('album/')?T('Galerie · ','Галерея · '):'')+plain(names[r]||heading||studioName)
 const ttl=headingText+(r==='home'||headingText.length>33?'':' · '+here)+' | AMME'
 const short={
 home:T('AirTouch, balayage, tunsori, manichiură și pedichiură la AMME, bd. Mircea cel Bătrân 13/2. Vezi prețurile și rezervă consultația gratuită de 15 minute.','AirTouch, балаяж, стрижки, маникюр и педикюр в AMME на Чеканах, Мирча чел Бэтрын 13/2. Цены и запись на бесплатную консультацию колориста на 15 минут.'),
 contact:T('AMME, bd. Mircea cel Bătrân 13/2, lângă Braus Mall. Zilnic 10:00–19:00. Sună la 078 022 111, scrie pe WhatsApp sau deschide traseul în Google Maps.','AMME на Чеканах, бульвар Мирча чел Бэтрын 13/2, рядом с Braus Mall. Ежедневно 10:00–19:00. Телефон 078 022 111, WhatsApp и маршрут на карте.'),
 'cat/1':T('Manichiură clasică 300 MDL, cu ojă semipermanentă 450–550 MDL. Pedichiură de la 550 MDL. Vezi duratele, exemplele de lucrări și rezervă în Ciocana.','Классический маникюр 300 MDL, гель-лак 450–550 MDL. Педикюр от 550 MDL. Время, примеры работ и запись на Чеканах.'),
 'cat/0':T('Consultație gratuită de 15 minute la AMME în Ciocana. Compară AirTouch, balayage, vopsirea rădăcinilor și corecția culorii. Vezi duratele și tarifele.','Бесплатная консультация колориста 15 минут на Чеканах. Сравните AirTouch, балаяж, окрашивание корней и коррекцию цвета. Цены, время и запись.'),
 'cat/2':T('Tunsori pentru femei de la 550 MDL la AMME în Ciocana. Spălarea și aranjarea sunt incluse. Alege lungimea părului și vezi tariful și durata.','Женские стрижки от 550 MDL в AMME на Чеканах. Мытьё и укладка входят в стоимость. Выберите длину волос и узнайте цену и время.'),
 'service/consult':T('Consultație de coloristică gratuită, 15 minute la AMME în Ciocana. Discutăm nuanța, etapele și costul. Testul pe șuviță este un serviciu separat.','Бесплатная консультация колориста в AMME на Чеканах, 15 минут. Обсудим оттенок, этапы и стоимость. Тест на пряди оплачивается отдельно.')
 }
 Object.assign(short,{
 search:T('Compară prețurile și durata pentru coloristică, tunsori, manichiură, pedichiură, machiaj și sprâncene la AMME în Ciocana. Alege serviciul și ora.','Цены и время услуг AMME на Чеканах. Выбери окрашивание, стрижку, маникюр, педикюр, макияж или оформление бровей и запишись онлайн.'),
 faq:T('Cum alegi serviciul, cât durează, ce este inclus în preț și cum te programezi la AMME în Ciocana. Răspunsuri de la echipa studioului.','Как выбрать услугу в AMME, что входит в цену и как записаться на Чеканах. Ответы мастеров на вопросы об окрашивании, стрижках и маникюре.'),
 team:T('Cunoaște specialistele AMME din Ciocana. Compară experiența, limbile vorbite, serviciile și portofoliile înainte să alegi la cine te programezi.','Познакомься с мастерами AMME на Чеканах. Посмотри опыт, специализацию, языки и портфолио каждой, чтобы выбрать, к кому записаться.'),
 'cat/3':T('Stilizare și laminare pentru sprâncene și gene în Ciocana. Vezi tarifele, durata și lucrările echipei AMME înainte de programare.','Оформление и ламинирование бровей и ресниц в AMME на Чеканах. Посмотри цены, длительность и работы мастеров перед записью.'),
 'cat/4':T('Machiaj de zi, de seară și de mireasă la AMME în Ciocana. Vezi exemple, tarife, durată și opțiunile pentru o coafură în aceeași vizită.','Дневной, вечерний и свадебный макияж в AMME на Чеканах. Примеры работ, цены и время. Узнай, как совместить макияж с укладкой.'),
 visit:T('Programare la AMME în Ciocana. Cum alegi ora în Stilio, cum achiți și când se solicită avansul. Informații pentru reprogramare.','Запись в AMME на Чеканах. Как выбрать время в Stilio, оплатить услуги, уточнить условия предоплаты и перенести запись.'),
 care:T('Cum pregătim instrumentele de manichiură și ce produse folosim la AMME pentru îngrijirea părului. Informații înainte de prima vizită în Ciocana.','Как мы обрабатываем инструменты для маникюра и какие средства для волос используем в AMME на Чеканах. Подготовка к первому визиту.'),
 gallery:T('Lucrări ale echipei AMME din Chișinău. Explorează AirTouch, balayage, tunsori, manichiură și machiaj, apoi alege serviciul potrivit.','Портфолио AMME в Кишинёве. Примеры AirTouch, балаяжа, стрижек, маникюра и макияжа с переходом к нужной услуге и стоимости.'),
 photos:T('Vezi intrarea și interiorul AMME, lângă Braus Mall în Ciocana. Fotografii din studio, echipa, produsele și traseul până la salon.','Вход и интерьер AMME рядом с Braus Mall на Чеканах. Фотографии студии, команды и средств ухода. Маршрут до салона.'),
 videos:T('Clipuri din AMME Hair & Nails Studio în Ciocana. Vezi cum decurg consultația, colorarea și manichiura, precum și pregătirea instrumentelor.','Видео из AMME на Чеканах. Посмотри, как проходит консультация, окрашивание и маникюр и как мастера подготавливают инструменты.'),
 story:T('Povestea AMME Hair & Nails Studio, de la ERA Hair Studio la salonul din Ciocana, deschis la 8 octombrie 2026 pe bd. Mircea cel Bătrân 13/2.','История AMME Hair & Nails Studio от ERA Hair Studio до открытия салона на Чеканах 8 октября 2026 года на бульваре Мирча чел Бэтрын 13/2.'),
 reviews:T('Experiențele clientelor AMME din Chișinău, rezumate pe servicii. Citește recenziile pe Google Maps și Stilio și vezi portofoliile echipei.','Отзывы клиентов AMME в Кишинёве по услугам. Перейди к отзывам в Google Maps и Stilio, посмотри работы мастеров и выбери услугу.'),
 after:T('Întrebări după o vizită la AMME în Ciocana. Află cum poți discuta cu echipa despre rezultatul obținut și opțiunile de corecție.','Вопросы после визита в AMME на Чеканах. Узнай, как связаться с мастером, обсудить результат и уточнить возможность коррекции.'),
 privacy:T('Informații despre căutarea locală pe site-ul AMME, legăturile spre servicii externe, programările în Stilio și contactul studioului.','Как работает поиск на сайте AMME и куда ведут внешние ссылки. Информация о записи через Stilio и контакты студии.')
 })
 if(type==='album'&&listed(r)){
  const count=collection()[k][1].length
  short[r]=T(plain(heading)+' la AMME în Ciocana. Vezi seria de '+count+' materiale din studio și descoperă echipa, serviciile și opțiunile de programare.',plain(heading)+' в AMME на Чеканах. Материалов в галерее — '+count+'. Посмотри работы команды, выбери услугу и узнай, как записаться.')
 }
 if(type==='person'&&listed(r)){
   const x=experts()[k]
   short[r]=T(x.name+' la AMME în Ciocana. '+x.job+', '+x.years+' ani de experiență. Vezi portofoliul, tarifele și programările disponibile în Stilio.',x.name+' в AMME на Чеканах. '+x.job+', опыт '+x.years+' лет. Посмотри работы мастера, цены и доступное время в Stilio.')
 }
 let summary=short[r]
 if(!summary&&svc){
  const special=['airtouch','balayage'].includes(k)
  summary=plain(v[3]+' · '+here+'. '+(special?T('Estimativ ','Ориентировочно '):'')+v[4]+'. '+(special?T('Vopseaua se achită separat. Consultație gratuită, 15 min.','Краситель отдельно. Бесплатная консультация 15 мин.'):v[5]))
 }
 if(!summary)summary=headingText+' · AMME, '+here+'. '+plain(body.replace(/^[\s\S]*?<\/h1>/,'')).replace(/^[›‹ ]+/,'')
 return {ttl,description:shortening(plain(summary)),svc,v}
}
function metaHTML(r,heading,body){
 const {ttl,description,svc,v}=seoInfo(r,heading,body)
 const canonicalRoute=stablePage(r)
 const urlFor=l=>publicOrigin+studioPath(canonicalRoute,l)
 const url=urlFor(lang),other=lang==='ro'?'ru':'ro'
 const imagePath=body.match(/<img[^>]+src="([^"]+)"/)?.[1]||'assets/room.jpg'
 const photo=publicOrigin+assetName(imagePath).replace('-sm.webp','.webp')
 const salon={'@type':['BeautySalon','HairSalon'],'@id':publicOrigin+'#studio',name:studioName,legalName,telephone:'+37378022111',url:publicOrigin,
  address:{'@type':'PostalAddress',streetAddress:'bd. Mircea cel Bătrân 13/2',addressLocality:'Chișinău',addressCountry:'MD'},
  openingHoursSpecification:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'10:00',closes:'19:00'},
  image:publicOrigin+'assets/room.jpg',logo:publicOrigin+'assets/studio/mark2.webp',hasMap:map,sameAs:[ig,profileURL],
  currenciesAccepted:'MDL',paymentAccepted:['Cash','Card','MIA'],potentialAction:{'@type':'ReserveAction',target:bookingFor(lang)}}
 const graph=[salon],entity={'@id':salon['@id']}
 const page={'@type':r==='contact'?'ContactPage':r==='story'?'AboutPage':'WebPage','@id':url+'#page',url,name:ttl,description,inLanguage:lang,about:entity,image:photo}
 graph.push(page)
 if(svc){
  const service={'@type':'Service','@id':url+'#service',name:v[3],serviceType:v[3],description,provider:entity,url,image:photo,areaServed:'Chișinău'}
  const value=v[4].split('·')[0].trim()
  if(/^([\d.]+) MDL$/.test(value)||r==='service/consult'){
   service.offers={'@type':'Offer',priceCurrency:'MDL',price:r==='service/consult'?'0':value.replace(/\D/g,''),url}
  }
  graph.push(service)
  page.mainEntity={'@id':service['@id']}
 }
 if(listed(r)&&r!=='home'){
  const trail=[{name:'AMME',item:publicOrigin+studioPath('home',lang)}]
  if(svc){let g=cats.indexOf(catalog.find(x=>x.id===r.split('/')[1]).group)
    trail.push({name:content[lang][0][11+3*g],item:publicOrigin+studioPath('cat/'+g,lang)})}
  trail.push({name:plain(heading),item:url})
  graph.push({'@type':'BreadcrumbList',itemListElement:trail.map((x,i)=>({'@type':'ListItem',position:i+1,...x}))})
 }
 const data=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')
 const robots=previewMode?'noindex,nofollow,noarchive':listed(r)?'index,follow,max-image-preview:large':'noindex,follow'
 return '<title data-seo>'+esc(ttl)+'</title><meta data-seo name="description" content="'+esc(description)+'"><meta data-seo name="robots" content="'+robots+'">'+
 '<link data-seo rel="canonical" href="'+esc(url)+'">'+['ro','ru','x-default'].map(x=>'<link data-seo rel="alternate" hreflang="'+x+'" href="'+esc(urlFor(x==='ru'?'ru':'ro'))+'">').join('')+
 Object.entries({type:'website',url,title:ttl,description,image:photo,site_name:studioName,locale:lang+'_MD','locale:alternate':other+'_MD'}).map(([k,v])=>'<meta data-seo property="og:'+k+'" content="'+esc(v)+'">').join('')+
 '<meta data-seo name="twitter:card" content="summary_large_image"><script data-seo type="application/ld+json">'+data+'</script>'
}
