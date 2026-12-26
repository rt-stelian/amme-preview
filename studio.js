'use strict'
// AMME • Materialele echipei din 24.12.2026. Textele se aleg la fiecare schimbare a limbii.
const bookingFor=l=>'https://stilio.md/'+l+'/salons/Amme-Hair-and-nail-studio/booking'
// Stilio bifează serviciul numai dacă denumirea este identică cu cea din catalogul lui, inclusiv spațiul de la final.
// Denumirile citite din Stilio sunt în _tools/stilio.json, iar _tools/routes.cjs le compară cu exact și rus din content.js.
const serviceBooking=(s,l)=>'https://booking.stilio.app/'+l+'/L1_ujT?serviceName='+encodeURIComponent(l==='ru'?s.rus:s.exact).replace(/%20/g,'+')
// AirTouch și balayage nu au rubrică proprie în Stilio. Programarea începe cu consultația de coloristică.
const bookable=s=>s.action==='consult'?catalog.find(x=>x.id==='consult'):s
// Stilio nu are link care să aleagă și specialista, și serviciul. Din pagina ei, un buton duce direct la calendar.
const personBooking=(n,l)=>'https://stilio.md/'+l+'/salons/Amme-Hair-and-nail-studio/specialist/'+experts()[n].stilio
const whatsappURL='https://wa.me/37378022111'
const whatsappButton=()=>btn(whatsappURL,T('Scrie pe WhatsApp','Написать в WhatsApp'))
const mailAddress='mariabeautycenter95@gmail.com'
const mailURL='mailto:'+mailAddress
const legalName='Maria Beauty SRL', legalID='1023600045029'
const staffOrder=[0,1,2,3,5]
const studioName='AMME Hair & Nails Studio'
const studioHours=()=>T('Zilnic, 10:00–19:00','Ежедневно, 10:00–19:00')
const info=(q,a,after='')=>'<details><summary>'+q+'</summary>'+para(a)+after+'</details>'
const visitTitle=()=>T('Programări și plată','Запись и оплата')
const storyTitle=()=>T('Povestea AMME','История AMME')
const afterTitle=()=>T('După vizită','После визита')
const estimate=()=>T('Trimite-ne o fotografie cu părul tău la lumină naturală, una cu nuanța dorită și spune-ne când și cum l-ai vopsit. Estimăm costul după lungime, densitate și nuanța dorită. Prețul final îl stabilim împreună la consultație.','Пришли фото волос при дневном свете и пример желаемого оттенка. Расскажи, когда и чем красила волосы. По длине, густоте и желаемому оттенку оценим стоимость, а окончательную цену согласуем на консультации.')
const dye=()=>T('Spălarea și aranjarea sunt incluse. Vopseaua se achită separat, 7 MDL pentru fiecare gram folosit.','Мытьё и укладка входят в стоимость. Краситель оплачивается отдельно, 7 MDL за каждый использованный грамм.')
const strand=()=>T('Testăm o șuviță doar la recomandarea coloristei. Consultația cu test costă 500 MDL. Dacă te programezi la vopsire, scădem cei 500 MDL din prețul procedurii.','Тест на пряди делаем по рекомендации колориста. Консультация с тестом стоит 500 MDL. При записи на окрашивание эти 500 MDL вычитаем из стоимости процедуры.')
const voucher=()=>T('Voucherul de 500 MDL pentru vopsiri complexe este valabil 30 de zile.','Сертификат на 500 MDL для сложного окрашивания действует 30 дней.')
const combos=()=>T('Poți combina pedichiura cu serviciile pentru gene sau sprâncene, vopsirea părului cu stilizarea sprâncenelor, iar coafura cu machiajul. Sună-ne ca să găsim un interval comun.','Педикюр можно совместить с уходом за ресницами или бровями, окрашивание волос — с оформлением бровей, а причёску — с макияжем. Позвони, чтобы подобрать общее время.')
const polish=()=>T('Îndepărtarea ojei vechi se achită separat doar dacă vii exclusiv pentru asta.','Снятие старого покрытия оплачивается отдельно, только если это единственная услуга.')
const additions=()=>T('Pentru French sau design, suplimentul este de 100–150 MDL. Repararea unei unghii rupte costă 50 MDL.','Доплата за френч или дизайн составляет 100–150 MDL. Ремонт одного сломанного ногтя стоит 50 MDL.')
const freeConsult=()=>T('Consultațiile pentru vopsire, coafură, machiaj și micropigmentare sunt gratuite.','Консультации по окрашиванию, причёскам, макияжу и микропигментации бесплатны.')
const payment=()=>T('Poți achita în numerar, cu cardul la terminal sau prin MIA.','Оплатить можно наличными, картой через терминал или через MIA.')
const cancellation=()=>T('Dacă poți, anunță-ne cu 24 de ore înainte. Pentru reprogramare alegem împreună o altă oră, în funcție de disponibilitatea ta și a specialistei.','По возможности предупреди нас за 24 часа. Для переноса подберём время, удобное тебе и мастеру.')
const delay=()=>T('Te primim și dacă întârzii. Dacă știi că vei ajunge mai târziu, ne poți suna.','Мы примем тебя и в случае опоздания. Если знаешь, что задержишься, можешь нам позвонить.')
const directions=()=>T('Suntem pe bd. Mircea cel Bătrân 13/2, în Ciocana, Chișinău, lângă Braus Mall. Accesul și parcarea sunt libere.','Мы находимся по адресу bd. Mircea cel Bătrân 13/2, Чеканы, Кишинёв, рядом с Braus Mall. Въезд свободный, парковка бесплатная.')
const experts=()=>({
  0:{name:'Mihaiela',job:T('Hairstylist și coloristă','Стилист-колорист'),years:'5+',
    lang:T('Română, rusă și engleză','Румынский, русский и английский'),
    bio:T('Mihaiela pornește de la culoarea pe care ți-o dorești, structura părului și trăsăturile feței. Îți arată ce schimbări sunt posibile și stabilește împreună cu tine costul final al vopsirii la consultație.','Михаела учитывает желаемый оттенок, структуру волос и черты лица. На консультации вы обсудите, какого результата можно добиться, и согласуете итоговую стоимость окрашивания.'),
    skills:T('AirTouch, balayage, șuvițe, blond total, tonare, corecții de culoare, vopsire într-o nuanță și tratamente pentru păr.','AirTouch, балаяж, мелирование, тотальный блонд, тонирование, коррекция цвета, окрашивание в один тон и уход за волосами.'),
    training:T('Își continuă formarea în coloristică la cursuri de certificare cu specialiști din țară și din străinătate.','Проходит сертификационные курсы по колористике у местных и зарубежных специалистов.'),
    services:'consult test balayage airtouch nuanta blond tonare tonare-blond corectare tehnici consult-nuanta lebel',stilio:'mihaela-stratan-fpp',gallery:1,cat:0},
  1:{name:'Olga',job:T('Hairstylist · Tunsori și coafuri','Стилист · Стрижки и причёски'),years:'5+',
    lang:T('Rusă și română, engleză la nivel de bază','Русский, румынский, базовый английский'),
    bio:T('Olga alege forma tunsorii după trăsăturile feței, textura părului și felul în care îl aranjezi zi de zi. Îți propune o tunsoare pe care să o poți întreține ușor acasă.','Ольга подбирает форму стрижки с учётом черт лица, текстуры волос и привычной укладки. Вместе вы выберете вариант, за которым легко ухаживать дома.'),
    skills:T('Tunsori pentru orice lungime, în straturi, bob și breton. Oferă și tunsori pentru bărbați și copii. Lucrează cu vopsiri într-un ton, rădăcini și acoperirea firelor albe, coafuri, aranjări și tratamente.','Стрижки на любую длину, слои, боб и чёлка, мужские и детские стрижки. Окрашивание в один тон, работа с корнями и сединой, причёски, укладки и уход.'),
    services:'mediu scurt lung breton coafura aranjare nuanta radacini consult-nuanta barbati lebel',stilio:'olga-hair-stilist-n-wn',gallery:9,cat:2},
  2:{name:'Elena',job:T('Manichiură și pedichiură','Маникюр и педикюр'),years:'5+',
    lang:T('Română și rusă, engleză la nivel de bază','Румынский, русский, базовый английский'),
    bio:T('Elena lucrează cu atenție la forma unghiilor naturale și la îngrijirea cuticulelor. Pune accent pe igienă și pe detaliile care fac diferența într-un French sau un design minimalist.','Елена уделяет особое внимание форме натуральных ногтей, уходу за кутикулой и гигиене. Любит точные линии френча и минималистичный дизайн.'),
    skills:T('Manichiură igienică și semipermanentă, întărirea unghiilor naturale, pedichiură igienică și estetică, îngrijirea călcâielor și a cuticulelor.','Гигиенический маникюр и гель-лак, укрепление натуральных ногтей, гигиенический и эстетический педикюр, обработка пяток и кутикулы.'),
    training:T('Urmează regulat cursuri de perfecționare în manichiură.','Регулярно повышает квалификацию по маникюру.'),
    services:'semi clasic pedicu ambele pedi comboclas french',stilio:'elena-scripcari-3-a',gallery:3,cat:1},
  3:{name:'Angela',job:T('Gene, sprâncene și micropigmentare','Ресницы, брови и перманентный макияж'),years:'9+',
    lang:T('Română, rusă și engleză','Румынский, русский и английский'),
    bio:T('Angela te ajută să alegi forma și nuanța sprâncenelor în funcție de trăsăturile tale. Lucrează cu atenție la simetrie, pentru un rezultat natural.','Анжела подбирает форму и оттенок бровей с учётом твоих черт лица. Уделяет внимание симметрии и естественному результату.'),
    skills:T('Laminare și vopsire pentru gene și sprâncene, pensat și stilizare, micropigmentarea sprâncenelor și corecții.','Ламинирование и окрашивание ресниц и бровей, коррекция формы, перманентный макияж бровей и его коррекция.'),
    training:T('Își continuă formarea în țară și în străinătate.','Продолжает обучение в стране и за рубежом.'),
    services:'gene laminare pensat vopsit toate duo duo2 micro microc',stilio:'angela-lash-z-k-2',gallery:10,cat:3},
  5:{name:'Make-up artist',job:T('Machiaj profesional','Профессиональный макияж'),years:'5+',
    lang:T('Română, rusă și engleză','Румынский, русский и английский'),
    bio:T('Pornim de la trăsăturile tale, tipul de ten și evenimentul pentru care te pregătești. Alegem împreună nuanțele și intensitatea machiajului, cu atenție la rezistența lui pe parcursul zilei.','Подбираем оттенки и интенсивность макияжа под твои черты лица, тип кожи и повод. Учитываем, как макияж будет держаться в течение дня.'),
    skills:T('Machiaj de zi, de seară, de ocazie și de mireasă, pentru ședințe foto, machiaj natural sau Soft Glam și aplicarea genelor false.','Дневной, вечерний, праздничный и свадебный макияж, образы для фотосессий, естественный макияж, Soft Glam и накладные ресницы.'),
    services:'seara zi mireasa',stilio:'valentina-make-up-artist-wze',gallery:5,cat:4}
})
function staffServices(index){return experts()[index].services.split(' ')}
function staffCard(index,service=''){
  const person=experts()[index]
  return row('person/'+index+(service?'/'+service:''),person.name,person.job+' · '+person.years+T(' ani',' лет'),staff[index])
}
function staffPage(n,chosen,svc,p) {
  const specialist=experts()[n],list=staffServices(n)
  const id=list.includes(chosen)?chosen:list[0]
  const services=[id,...list.filter(x=>x!==id)].map(k=>svc(catalog.find(x=>x.id===k))).join('')
  const galleryTitle=T('Lucrările studioului','Работы студии')
  const detail='<div class="profile">'+img(staff[n],n===5?specialist.job:specialist.name)+'<div>'+title(specialist.name)+specialist.job+'</div></div>'
  return detail+'<div class="experience"><b>'+specialist.years+T(' ani de experiență',' лет опыта')+'</b>'+para(specialist.lang)+'</div>'+
    para(specialist.bio)+tag(T('Specializare','Специализация'))+para(specialist.skills)+(specialist.training?para(specialist.training):'')+
    strip('staff'+n,T('Portofoliu','Портфолио'))+
    row('gallery/'+specialist.gallery,galleryTitle,p[0][11+specialist.cat*3],pics[specialist.cat])+
    title(T('Servicii și prețuri','Услуги и цены'))+services+row('cat/'+specialist.cat,T('Toată categoria','Вся категория'),p[0][11+specialist.cat*3])+
    tag(T('Programare online','Онлайн-запись'))+para(personNote(n,list.includes(chosen)?chosen:''))+btn(personBooking(n,lang),T('Vezi orele libere în Stilio','Свободное время в Stilio'),'cal')
}
function personNote(n,chosen){
  const s=chosen&&bookable(catalog.find(x=>x.id===chosen)),name=s&&(lang==='ru'?s.rus:s.exact).trim()
  return (s?T('În Stilio se deschide pagina specialistei. Apasă „Programează-te” la „'+name+'” și alegi direct ziua și ora.','В Stilio откроется страница мастера. Нажми «Записаться на прием» у услуги «'+name+'» и сразу выбери день и время.')
    :T('În Stilio se deschide pagina specialistei, cu serviciile ei. Apasă „Programează-te” la serviciul dorit și alegi direct ziua și ora.','В Stilio откроется страница мастера с её услугами. Нажми «Записаться на прием» у нужной услуги и сразу выбери день и время.'))+
    (n===3?T(' Lista întreagă apare după „Vezi toate serviciile”.',' Весь список откроется по кнопке «Посмотреть все услуги».'):'')
}
function bookingNote(s){
  if(s.action==='call')return ''
  const consult=bookable(s).id==='consult'
  return tag(T('Programare online','Онлайн-запись'))+para((consult
    ?T('În Stilio, consultația de coloristică este deja aleasă. Mai alegi specialista, ziua și ora.','В Stilio уже выбрана консультация колориста. Останется выбрать мастера, день и время.')
    :T('În Stilio, serviciul este deja ales. Mai alegi specialista, ziua și ora. ','В Stilio услуга уже выбрана. Останется выбрать мастера, день и время. ')+advance()))
}
function storyPage(){
  return img('room',studioName,'cover')+title(T('Din 2023, de la ERA la AMME','От ERA к AMME с 2023 года'))+
    para(T('Povestea noastră a început în 2023, la ERA Hair Studio. Pe 8 octombrie 2026 am deschis AMME Hair & Nails Studio în Ciocana, într-un spațiu propriu, amenajat de noi. Odată cu mutarea, am adus aici mai multe servicii de frumusețe.','В 2023 году мы начали работать как ERA Hair Studio. 8 октября 2026 года мы открыли AMME Hair & Nails Studio на Чеканах. Мы сами обустроили новое пространство и расширили список услуг.'))+
    para(T('Maria Cujba a fondat studioul din dorința de a crea un loc dedicat femeilor, unde fiecare vizită începe cu o discuție despre ce îți dorești.','Мария Чубэ создала студию для женщин, где каждый визит начинается с разговора о твоих пожеланиях.'))+
    img('team',T('Echipa AMME','Команда AMME'),'cover')+title(T('Cum lucrăm','Наш подход'))+
    para(T('La o schimbare de culoare discutăm întâi istoricul vopsirilor și evaluăm starea părului. Dacă e nevoie, testăm o șuviță. Îți spunem ce se poate obține acum și când ar fi mai bine să lucrăm în etape.','Перед сменой цвета обсуждаем историю окрашивания и оцениваем состояние волос. При необходимости проводим тест на пряди. Рассказываем, что можно сделать сейчас и когда лучше разделить работу на этапы.'))+
    para(T('Specialistele noastre au cel puțin cinci ani de experiență și continuă să învețe tehnici noi. Alegem produsele potrivite pentru tine și pregătim instrumentele pentru fiecare vizită.','У наших мастеров от пяти лет опыта. Они продолжают изучать новые техники. Мы подбираем средства индивидуально и готовим инструменты к каждому визиту.'))+
    strip('people')+strip('past')+viewAlbums()+viewVideos()+
    para(combos())+row('team',T('Cunoaște echipa','Познакомься с командой'),'','team')+
    row('care',T('Produse și igienă','Средства и гигиена'),'','products')+
    row('tour',T('Vezi studioul','Посмотреть студию'),'','mirror')+row('contact',T('Cum ajungi','Как добраться'),directions())
}
function treatmentInfo(){
  return info('Lebel IAU Cell Care',T('Tratament japonez în cinci etape pentru hidratarea, netezirea și îmbunătățirea elasticității părului deteriorat.','Японский уход в пять этапов для увлажнения, гладкости и эластичности повреждённых волос.'),row('service/lebel',T('Durată și preț','Время и цена')))+
    info('Dr. Sorbie',T('Reconstrucția Dr. Sorbie costă 1.300–1.900 MDL. Alegem îngrijirea după starea părului.','Восстановление волос Dr. Sorbie стоит 1 300–1 900 MDL. Подбираем уход по состоянию волос.'))+
    info('Nashi Argan',T('Îngrijire nutritivă pentru hidratare, suplețe și strălucire, care ajută și la reducerea electrizării.','Питательный уход для увлажнения, мягкости и блеска. Помогает уменьшить электризацию волос.'))
}
function carePage(){
  return img('products',T('Produse profesionale AMME','Профессиональные средства AMME'),'cover')+
    title(T('Culoare și îngrijire','Окрашивание и уход'))+
    para(T('Pentru colorare folosim Keune, Tempting și Viart. Pentru decolorare lucrăm cu Keune. Alegem produsele după tipul de păr și rezultatul dorit.','Для окрашивания используем Keune, Tempting и Viart, для осветления — Keune. Средства подбираем по типу волос и желаемому результату.'))+
    info(T('Cum protejăm părul la vopsire?','Как мы бережём волосы при окрашивании?'),T('Evaluăm porozitatea, elasticitatea și istoricul vopsirilor. Pentru lucrările complexe putem testa o șuviță. Alegem tehnica și concentrația oxidantului în funcție de starea părului și urmărim procesul de decolorare. Dacă nuanța dorită ar afecta părul, îți propunem alternative și discutăm îngrijirea de acasă.','Оцениваем пористость, эластичность и историю окрашивания. При сложной работе можем сделать тест на пряди. Подбираем технику и концентрацию окислителя, следим за осветлением волос. Если желаемый оттенок может повредить волосам, предложим другие варианты и обсудим домашний уход.'),row('service/test',T('Test pe șuviță','Тест на пряди'),'500 MDL'))+
    tag(T('Tratamente pentru păr','Уход за волосами'))+treatmentInfo()+strip('brands')+
    img('nail',T('Manichiură la AMME','Маникюр в AMME'),'cover')+title(T('Cum pregătim instrumentele','Как мы готовим инструменты'))+
    para(T('După fiecare vizită curățăm și dezinfectăm instrumentele reutilizabile, folosind concentrația și timpul de acțiune recomandate de producător. Igienizăm suprafețele și locurile de lucru după fiecare procedură.','После каждого визита мы очищаем и дезинфицируем многоразовые инструменты, соблюдая рекомендованную концентрацию раствора и время обработки. Обрабатываем поверхности и рабочие места.'))+
    info(T('Sterilizare și ambalare','Стерилизация и упаковка'),T('Instrumentele metalice care necesită sterilizare se curăță, se dezinfectează, se usucă și se ambalează înainte de sterilizare. Le păstrăm în pachete individuale sigilate pe care le deschidem în fața ta, înainte de procedură.','Металлические инструменты, которые требуют стерилизации, мы очищаем, дезинфицируем, сушим, упаковываем и стерилизуем. Храним их в запечатанных индивидуальных пакетах и открываем при тебе перед процедурой.'))+
    info(T('Ce folosim o singură dată?','Что используем только один раз?'),T('Pile și buffere, bețișoare din lemn, mănuși, măști, șervețele și prosoape de unică folosință, separatoare pentru pedichiură, microperii și aplicatoare. Pentru micropigmentare folosim ace și cartușe sterile de unică folosință.','Пилки и бафы, деревянные палочки, перчатки, маски, одноразовые салфетки и полотенца, разделители для педикюра, микробраши и аппликаторы. Для перманентного макияжа используем стерильные одноразовые иглы и картриджи.'))+
    info(T('Echipamente în studio','Оборудование студии'),T('Folosim echipamente de sterilizare și recipiente pentru dezinfecție. La manichiură și pedichiură lucrăm cu freze electrice și aspiratoare profesionale pentru praf.','В студии есть оборудование для стерилизации и ёмкости для дезинфекции. Для маникюра и педикюра используем электрические фрезеры и профессиональные вытяжки для сбора пыли.'))+
    strip('tools')+row('album/nails',T('Vezi cum lucrăm','Посмотреть, как мы работаем'),T('Manichiură și sterilizare · video','Маникюр и стерилизация · видео'))+
    row('after',afterTitle(),T('Evaluare și corecții','Оценка результата и коррекция'))+btn(tel,T('Întreabă echipa','Спросить у команды'),'tel')
}
function afterPage(){
  return title(T('Ai o întrebare despre rezultat?','Есть вопросы о результате?'))+
    para(T('Sună-ne sau scrie-ne, de preferat în primele 7 zile după vizită. Descrie situația și trimite fotografii relevante ca să stabilim o vizită de evaluare. Cele 7 zile sunt o recomandare și nu limitează drepturile tale legale de consumator.','Позвони или напиши нам, желательно в первые 7 дней после визита. Расскажи, что тебя беспокоит, и пришли фотографии. Мы договоримся о встрече для оценки результата. Срок в 7 дней носит рекомендательный характер и не ограничивает твои законные права потребителя.'))+
    whatsappButton()+btn(ig,T('Scrie pe Instagram','Написать в Instagram'),'ig')+
    title(T('Cum analizăm situația','Как проходит оценка'))+para(T('Specialista și administrația studioului compară rezultatul cu ce am stabilit la început și cu fotografiile de referință. Discutăm și cum ai îngrijit zona acasă, apoi îți propunem o soluție.','Мастер и администрация студии сравнивают результат с тем, о чём вы договорились, и фотографиями образца. Обсуждаем домашний уход и предлагаем решение.'))+
    title(T('Când este gratuită corecția?','Когда коррекция бесплатна?'))+
    para(T('Dacă identificăm o eroare tehnică a specialistei sau un rezultat care nu corespunde celui convenit, corecția este gratuită. O efectuăm doar în condiții care protejează părul, unghiile și pielea.','Если выявлена техническая ошибка мастера или результат отличается от согласованного, коррекция бесплатна. Проводим её только тогда, когда это безопасно для волос, ногтей и кожи.'))+
    title(T('Când se achită?','Когда коррекция платная?'))+
    para(T('Dacă vrei alt rezultat decât cel convenit sau o procedură suplimentară, serviciul se achită separat. Același lucru se aplică dacă evaluarea arată că problema a fost cauzată de o intervenție ulterioară sau de îngrijirea necorespunzătoare acasă.','Если ты хочешь изменить согласованный результат или добавить процедуру, услуга оплачивается отдельно. Это касается и случаев, когда установлено, что причиной стала последующая процедура или неправильный домашний уход.'))+
    para(T('Calculăm costul după complexitate, timp și materiale. Îți comunicăm prețul și începem doar după ce îl accepți.','Цена зависит от сложности, времени работы и материалов. Мы назовём сумму и начнём только после твоего согласия.'))+row('contact',T('Contactează studioul','Связаться со студией'),studioHours())
}
function visitPage(){
  return title(T('Înainte de vizită','Перед визитом'))+para(studioHours()+' · '+T('lângă Braus Mall','рядом с Braus Mall'))+
    btn(bookingFor(lang),T('Programează-te în Stilio','Записаться в Stilio'),'cal','dark')+whatsappButton()+btn(ig,T('Scrie pe Instagram','Написать в Instagram'),'ig')+
    tag(T('În aceeași vizită','За один визит'))+para(combos())+
    tag(T('Plata în studio','Оплата в студии'))+para(payment())+
    tag(T('Avans la programare','Предоплата при записи'))+para(advance())+tag(T('Vouchere','Сертификаты'))+para(voucher())+para(gift())+btn(ig,T('Întreabă despre vouchere','Узнать о сертификатах'),'ig')+row('cat/0',T('Vezi serviciile de coloristică','Услуги окрашивания'),'','curls')+
    tag(T('Anulare și reprogramare','Отмена и перенос'))+para(cancellation())+
    tag(T('Dacă întârzii','Если опаздываешь'))+para(delay())+
    row('contact',T('Adresă și parcare','Адрес и парковка'),studioHours(),'mirror')+row('after',afterTitle(),T('Cum poți cere o corecție','Как обратиться за коррекцией'))
}
function faqPage(){
 const go=(d,label)=>link(d,label,'accent')
 const price=(key)=>{const v=content[lang][60+catalog.findIndex(s=>s.id===key)];return go('service/'+key,v[3]+' · '+v[4].split('·')[0].trim())}
 const phone=go(tel,'078 022 111'),book=go(bookingFor(lang),T('Programare online','Онлайн-запись')),more=go('visit',visitTitle())
 const igLink=go(ig,'@amme_hairstudio')
 const hours=info(T('Care este programul?','Какой у вас график?'),T('Te așteptăm de luni până duminică, între 10:00 și 19:00.','Ждём тебя с понедельника по воскресенье с 10:00 до 19:00.'),book)
 return title(T('Ce vrei să afli?','Что хочешь узнать?'))+
  tag(T('Prima vizită','Первый визит'))+
  info(T('Unde sunteți și unde pot parca?','Как вас найти и где припарковаться?'),directions(),go('contact',T('Adresă și traseu','Адрес и маршрут')))+hours+
  info(T('Cum mă programez?','Как записаться?'),T('Poți suna, ne poți scrie pe WhatsApp sau Instagram ori poți alege un interval în Stilio.','Позвони, напиши в WhatsApp или Instagram или выбери время в Stilio.'),book+' · '+go(whatsappURL,'WhatsApp'))+
  info(T('Unde găsesc prețurile?','Где посмотреть цены?'),T('În lista de servicii de pe site și în secțiunea „Prețuri” din reperele Instagram.','В каталоге услуг на сайте и в актуальных историях «Prețuri» в Instagram.'),go('search',T('Toate prețurile','Все цены')))+
  info(T('Ce servicii pot combina?','Какие услуги можно совместить?'),combos(),phone)+
  info(T('Primiți și bărbați?','Принимаете ли вы мужчин?'),T('Da, cu programare prealabilă.','Да, по предварительной записи.'),price('barbati'))+
  tag(T('Tunsori, coloristică și îngrijire','Стрижки, окрашивание и уход'))+
  info(T('Cât costă o tunsoare pentru femei?','Сколько стоит женская стрижка?'),T('De la 550 MDL. Lungimea și densitatea părului influențează timpul de lucru și prețul. Le evaluăm înainte să începem.','От 550 MDL. Длина и густота волос влияют на время и цену. Мы оценим их до начала работы.'),go('cat/2',T('Vezi tunsorile','Посмотреть стрижки')))+
  info(T('Spălarea și aranjarea sunt incluse?','Входят ли мытьё и укладка в цену?'),T('Da, la fiecare tunsoare și vopsire.','Да, при любой стрижке и окрашивании.'))+
  info(T('Cât costă vopsirea într-o nuanță?','Сколько стоит окрашивание в один тон?'),T('Între 1.000 și 2.500 MDL, în funcție de lungimea și densitatea părului. ','От 1 000 до 2 500 MDL, в зависимости от длины и густоты волос. ')+dye(),price('nuanta'))+
  info(T('Cât costă vopseaua?','Сколько стоит краситель?'),T('7 MDL pe gram. Plătești doar cantitatea folosită, separat de prețul procedurii.','7 MDL за грамм. Ты платишь только за использованное количество, отдельно от стоимости процедуры.'),price('consult'))+
  info(T('Cu ce vopsele lucrați?','Какие красители вы используете?'),'Keune, Tempting '+T('și','и')+' Viart.',go('care',T('Produse și îngrijire','Средства и уход')))+
  info(T('Faceți AirTouch?','Вы делаете AirTouch?'),T('Da. Estimarea este de 4.000–7.000 MDL. Vopseaua se achită separat, 7 MDL pe gram, după consum.','Да. Ориентировочная стоимость от 4 000 до 7 000 MDL. Краситель оплачивается отдельно, 7 MDL за грамм, по расходу.'),price('airtouch'))+
  info(T('Cât costă balayage?','Сколько стоит балаяж?'),T('Estimativ 3.500–6.000 MDL. Vopseaua se achită separat, 7 MDL pe gram, după consum.','Ориентировочно от 3 500 до 6 000 MDL. Краситель оплачивается отдельно, 7 MDL за грамм, по расходу.'),price('balayage'))+
  info(T('Pot primi o estimare după fotografii?','Можно оценить стоимость по фото?'),estimate(),igLink)+
  info(T('Am nevoie de consultație?','Нужна ли консультация?'),T('La o vopsire complexă începem cu o consultație pentru a evalua părul, a stabili etapele și a estima costul. ','Перед сложным окрашиванием мы начинаем с консультации, чтобы оценить состояние волос, обсудить этапы и стоимость. ')+freeConsult(),price('consult'))+
  info(T('Pot trece de la brunet la blond într-o singură vizită?','Можно выйти из тёмного цвета в блонд за один визит?'),T('Depinde de starea părului și de istoricul vopsirilor. Uneori avem nevoie de mai multe ședințe.','Зависит от состояния волос и предыдущих окрашиваний. Иногда нужно несколько визитов.'),price('blond'))+
  info(T('Faceți corecții de culoare?','Вы исправляете цвет волос?'),T('Da. Înainte de procedură, colorista trebuie să evalueze părul.','Да. Перед процедурой колористу нужно оценить состояние волос.'),price('corectare'))+
  info(T('Cât costă testul pe șuviță?','Сколько стоит тест на пряди?'),strand(),price('test'))+
  info(T('Ce tratamente pentru păr aveți?','Какие есть процедуры для волос?'),T('Lebel IAU Cell Care, Dr. Sorbie și Nashi Argan. Îți recomandăm un tratament după evaluarea părului.','Lebel IAU Cell Care, Dr. Sorbie и Nashi Argan. Подберём уход после оценки состояния волос.'),go('care',T('Cum le alegem','Как мы выбираем уход')))+
  info(T('Cât costă „Fericire pentru păr” de la Lebel?','Сколько стоит «Счастье для волос» от Lebel?'),T('Între 1.300 și 1.900 MDL, în funcție de lungimea părului.','От 1 300 до 1 900 MDL в зависимости от длины волос.'),price('lebel'))+
  info(T('Pot face tratamentul și vopsirea în aceeași zi?','Можно совместить уход и окрашивание в один день?'),sameDay(),price('consult'))+
  info(T('Faceți nanoplastie?','Вы делаете нанопластику?'),T('În prezent nu oferim nanoplastie.','Сейчас мы не делаем нанопластику.'),go('care',T('Tratamente disponibile','Доступные процедуры')))+
  tag(T('Manichiură și pedichiură','Маникюр и педикюр'))+
  info(T('Cât costă manichiura?','Сколько стоит маникюр?'),T('Manichiura igienică este 300 MDL, cu ojă semipermanentă costă 450–550 MDL, iar varianta cu acoperire costă 550–650 MDL.','Гигиенический маникюр стоит 300 MDL, с гель-лаком — 450–550 MDL, вариант с покрытием — 550–650 MDL.'),go('cat/1',T('Vezi variantele','Посмотреть варианты')))+
  info(T('Pedichiura include și călcâiele?','Входит ли обработка пяток в педикюр?'),heel(),price('pedi'))+
  info(T('Pot face manichiura și pedichiura în aceeași vizită?','Можно сделать маникюр и педикюр за один визит?'),nailsTogether(),price('ambele'))+
  info(T('Îndepărtarea ojei se achită separat?','Снятие оплачивается отдельно?'),polish(),price('semi'))+
  info(T('Cât costă designul sau repararea unei unghii?','Сколько стоит дизайн или ремонт ногтя?'),additions(),price('french'))+
  info(T('Cum sunt pregătite instrumentele?','Как вы обрабатываете инструменты?'),T('Instrumentele metalice care necesită sterilizare sunt păstrate după sterilizare în pachete individuale sigilate, pe care le deschidem în fața ta.','Инструменты, требующие стерилизации, после неё храним в запечатанных индивидуальных пакетах. Открываем их при тебе.'),go('care',T('Cum lucrăm','Подробнее об обработке')))+
  tag(T('Gene, sprâncene și evenimente','Ресницы, брови и подготовка к событиям'))+
  info(T('Laminați și genele, și sprâncenele?','Делаете ламинирование и ресниц, и бровей?'),T('Da, le poți programa separat sau împreună. Facem și stilizarea și vopsirea sprâncenelor.','Да, можно записаться отдельно или вместе. Также делаем оформление и окрашивание бровей.'),price('duo'))+
  info(T('Cât costă micropigmentarea sprâncenelor?','Сколько стоит перманентный макияж бровей?'),T('Procedura costă 2.500 MDL, iar corecția costă 1.200 MDL.','Процедура стоит 2 500 MDL, коррекция — 1 200 MDL.'),price('micro'))+
  info(T('Faceți machiaj și coafuri pentru evenimente?','Можно сделать макияж и причёску к празднику?'),T('Da. Poți programa o coafură sau o aranjare împreună cu machiajul. Spune-ne la ce oră trebuie să fii gata.','Да, причёску или укладку можно совместить с макияжем. Скажи нам, к какому времени нужно быть готовой.'),go('cat/4',T('Vezi machiajele','Варианты макияжа')))+
  tag(visitTitle())+
  info(T('Cum pot plăti?','Как можно оплатить?'),payment(),more)+
  info(T('Este necesar un avans?','Нужна ли предоплата?'),advance(),phone)+
  info(T('Aveți vouchere cadou?','Есть ли подарочные сертификаты?'),gift()+' '+voucher(),igLink)+
  info(T('Cum anulez sau schimb programarea?','Как отменить или перенести запись?'),cancellation(),phone)+
  info(T('Ce se întâmplă dacă întârzii?','Что делать, если я опаздываю?'),delay(),phone)+
  info(T('Cum cer o corecție după vizită?','Как обратиться за коррекцией после визита?'),T('Sună sau trimite un mesaj cu fotografii, de preferat în primele 7 zile. Stabilim împreună o vizită de evaluare. Acest interval nu limitează drepturile tale legale.','Позвони или отправь сообщение с фотографиями, желательно в первые 7 дней. Мы договоримся об оценке результата. Этот срок не ограничивает твои законные права.'),go('after',T('Condiții pentru corecții','Условия коррекции')))
}
function factsFor(s){
 const id=s.id
 if(id==='consult')return info(T('Când am nevoie de un test pe șuviță?','Когда нужен тест на пряди?'),strand(),row('service/test',T('Consultație cu test','Консультация с тестом'),'500 MDL'))
 if(id==='test')return row('service/consult',T('Consultația fără test','Консультация без теста'),T('Gratuită · 15 min','Бесплатно · 15 мин'))
 if(id==='consult-nuanta')return ''
 if(s.group==='coloristica'){
   const complex=['airtouch','balayage','tehnici','corectare','blond'].includes(id)
   return '<aside class="price-note">'+para(dye())+'</aside>'+
     info(T('Cum estimăm prețul?','Как оценить стоимость?'),T('Prețul depinde de serviciu, lungime și densitate. Părul des cere mai mult timp. ','Стоимость зависит от услуги, длины и густоты волос. Для густых волос потребуется больше времени. ')+estimate(),chat())+
     info(T('Consultația și testul pe șuviță','Консультация и тест на пряди'),T('Consultația de coloristică este gratuită. ','Консультация колориста бесплатна. ')+strand(),row('service/test',T('Detalii despre test','О тесте')))+
     (complex?info(T('Voucher pentru vopsiri complexe','Сертификат на сложное окрашивание'),voucher(),link(tel,T('Sună la studio','Позвонить в студию'),'accent')):'')
 }
 if(s.group==='manichiura'&&id!=='spa')return '<aside class="price-note">'+para(polish())+'</aside>'+(!['pedicu','pedi'].includes(id)?para(additions()):'')
 if(['coafura','aranjare'].includes(id)||s.group==='machiaj')return para(T('Consultația este gratuită. Coafura și machiajul se pot face în același timp, dacă există un interval comun.','Консультация бесплатна. Причёску и макияж можно сделать одновременно, если у мастеров есть общее свободное время.'))
 if(['mediu','lung','scurt'].includes(id))return para(T('Evaluăm lungimea și densitatea la consultație. Părul mai des necesită mai mult timp.','Длину и густоту оцениваем на консультации. Густые волосы требуют больше времени.'))
 if(['breton','barbati'].includes(id))return para(T('Spălarea și aranjarea sunt incluse.','Мытьё и укладка входят в стоимость.'))
 if(id==='lebel')return row('care',T('Alte opțiuni de îngrijire','Другие варианты ухода'),'Dr. Sorbie · Nashi Argan','products')
 if(s.group==='sprancene'&&!['micro','microc'].includes(id))return info(T('Ce pot combina într-o vizită?','Что можно совместить за один визит?'),combos(),link(tel,T('Sună la studio','Позвонить в студию'),'accent'))
 return ''
}
function moreService(s,g,p){
 const members=staffOrder.filter(n=>staffServices(n).includes(s.id))
 let out=''
 if(s.id==='french')out+=row('service/semi',p[80][3],p[80][4],'nail')
 if(s.id==='semi')out+=row('service/french',p[88][3],p[88][4],'nail')
 if(s.id==='micro')out+=row('service/microc',p[98][3],p[98][4])
 if(members.length)out+=tag(T('Cine se ocupă de tine?','Кто твой мастер?'))+members.map(n=>staffCard(n,s.id)).join('')
 else out+=row('team',p[44][1],T('Întreabă la studio cine este disponibil','Уточни в студии, кто свободен'))
 if(['airtouch','balayage','consult','tehnici','blond','corectare'].includes(s.id))out+=info(T('AirTouch sau balayage?','AirTouch или балаяж?'),T('La AirTouch separăm șuvițele cu aer. La balayage aplicăm culoarea pe lungimi, pentru o trecere naturală de la rădăcină.','В технике AirTouch отделяем пряди потоком воздуха. При балаяже наносим цвет по длине для естественного перехода от корней.'),row('service/'+(s.id==='airtouch'?'balayage':'airtouch'),s.id==='airtouch'?'Balayage':'AirTouch'))
 const j=[6,14,10,null,18][g]
 if(j)out+='<article>'+tag(p[51][j])+'<blockquote>'+p[51][j+1]+'</blockquote><small>'+p[51][j+2]+'</small>'+link('reviews',p[1][10],'accent')+'</article>'
 return out+chat()+row('visit',visitTitle(),T('Plată, anulare și servicii simultane','Оплата, отмена и совмещение услуг'))
}
function contactPage(v){
 return title(v[2])+'<strong>'+v[3]+'</strong><div class="opening">'+icon('cal')+studioHours()+'</div>'+para(v[7])+btn(map,v[4],'pin')+
   '<details class="map"><summary>'+T('Vezi harta aici','Показать карту')+'</summary></details>'+
   btn(tel,v[8],'tel')+whatsappButton()+btn(ig,v[9],'ig')+btn(mailURL,mailAddress)+row('visit',visitTitle(),T('Anulări, întârzieri și vouchere','Отмена, опоздания и сертификаты'))+
   strip('street')+row('tour',v[10],'','room')+row('story',storyTitle(),'','team')+tag(T('Datele studioului','Реквизиты студии'))+
   para(legalName+' · IDNO '+legalID+'\n'+v[3]+', '+T('Chișinău','Кишинёв'))
}
function extraMenu(){
  return row('photos',photoTitle())+row('videos',videoTitle())+row('story',storyTitle())+row('visit',visitTitle())+row('after',afterTitle())
}
function homeInfo(){
  return '<section class="more-info">'+row('story',storyTitle(),T('Din 2023, de la ERA la AMME','От ERA к AMME с 2023 года'),'room')+
    row('visit',visitTitle(),T('Vouchere, servicii simultane și reprogramări','Сертификаты, совмещение услуг и перенос записи'))+
    row('after',afterTitle(),T('Evaluarea rezultatului și corecții','Оценка результата и коррекция'))+'</section>'
}

const advance=()=>T('La unele programări solicităm un avans de 500 MDL. Îți comunicăm condițiile când faci rezervarea.','Для некоторых услуг нужна предоплата 500 MDL. Условия сообщим при записи.')
const sameDay=()=>T('În unele cazuri, da. Specialista verifică dacă tratamentul se potrivește cu vopsirea aleasă.','Иногда это возможно. Мастер проверит, совместим ли уход с выбранным окрашиванием.')
const heel=()=>T('Îngrijirea călcâielor este inclusă în prețul pedichiurii.','Обработка пяток входит в стоимость педикюра.')
const nailsTogether=()=>T('Da, dacă specialistele au timp disponibil. Plătești exact cât costă cele două servicii luate separat. Sună-ne ca să alegem o oră potrivită.','Да, если у мастеров есть свободное время. Стоимость такая же, как у двух услуг по отдельности. Позвони, чтобы подобрать время.')
const gift=()=>T('Scrie-ne pe Instagram pentru a afla ce vouchere cadou sunt disponibile și cum le poți folosi.','Напиши нам в Instagram, чтобы узнать о доступных подарочных сертификатах и условиях их использования.')
const extraItems=()=>[
 [1,T('Manichiură cu acoperire','Маникюр с покрытием'),'550–650','acoperire manichiura cu acoperire manichiura gel маникюр с покрытием','hands'],
 [2,T('Coafură de eveniment','Праздничная причёска'),'1.200–2.000','coafuri de eveniment ocazie petrecere прическа на праздник вечерняя укладка','hair'],
 [2,T('Coafură de mireasă','Свадебная причёска'),'1.500–2.500','coafura de mireasa nunta свадебная прическа невеста','hair'],
 [2,T('Reconstrucție Dr. Sorbie','Восстановление волос Dr. Sorbie'),'1.300–1.900','reconstructie tratament dr sorbie восстановление уход','brands'],
 [2,T('Tunsori pentru copii','Детские стрижки'),'','tuns tunsoare frizura copii copil детская стрижка ребенка ребенку','cut'],
 [3,T('Epilare deasupra buzei','Эпиляция над верхней губой'),'100','epilare epilat mustata buza superioara эпиляция усиков верхняя губа',''],
 [1,T('Repararea unei unghii','Ремонт одного ногтя'),'50','reparatie reparare reparat unghie rupta unghii rupte repararea unei unghii ремонт ногтя сломанный ноготь сломался','hands']
]
function extras(group,query=''){
 let items=extraItems()
 if(query){
  const words=query.trim().split(/\s+/).map(fold).filter(Boolean)
  items=items.filter(([,name,,terms])=>words.length&&words.every(w=>fold(name+' '+terms).includes(w)))
 }else items=items.filter(x=>x[0]===group)
 if(!items.length)return ''
 return tag(T('Cu programare la telefon','По записи по телефону'))+items.map(([,label,amount])=>row(tel,label,(amount?amount+' MDL':T('Preț la telefon','Цена по телефону'))+' · '+T('Sună la studio','Позвонить в студию'))).join('')
}
// Răspuns direct la căutările care nu sunt un serviciu din listă.
function searchAnswer(query){
 const q=fold(query),care=row('care',T('Tratamente pentru păr','Уход за волосами'),'Lebel · Dr. Sorbie · Nashi Argan','products')
 if(/nanoplast|нанопласт/.test(q))return para(T('În prezent nu oferim nanoplastie. Iată ce tratamente pentru păr facem.','Сейчас мы не делаем нанопластику. Вот какой уход за волосами у нас есть.'))+care
 return /nashi|argan|наши|арган/.test(q)?care:''
}
function pricesExtra(id){
 if(id==='aranjare')return para(T('Aranjarea costă 600–900 MDL, iar pentru păr foarte lung sau des, 900–1.200 MDL.','Укладка стоит 600–900 MDL, для очень длинных или густых волос — 900–1 200 MDL.'))
 if(id==='coafura')return para(T('Pentru evenimente, prețul este de 1.200–2.000 MDL. Coafura de mireasă costă 1.500–2.500 MDL. Confirmă cu noi tariful pentru modelul ales.','Праздничная причёска стоит 1 200–2 000 MDL, свадебная — 1 500–2 500 MDL. Уточни цену выбранного варианта у нас.'))
 if(['pedicu','pedi','ambele','comboclas'].includes(id))return para(heel())
 if(id==='lebel')return info(T('Pot face și vopsirea în aceeași zi?','Можно в тот же день окрасить волосы?'),sameDay())
 if(id==='barbati')return para(T('Te așteptăm cu programare prealabilă.','Принимаем по предварительной записи.'))
 if(id==='french')return para(T('Designul costă 150 MDL. Îți confirmăm suplimentul pentru modelul ales când te programezi.','Дизайн стоит 150 MDL. Доплату за выбранный рисунок подтвердим при записи.'))
 if(id==='semi')return info(T('Ce alte variante am?','Какие есть ещё варианты?'),T('Manichiura igienică este 300 MDL. Manichiura cu acoperire este 550–650 MDL. Te ajutăm să alegi varianta potrivită la programare.','Гигиенический маникюр стоит 300 MDL, маникюр с покрытием — 550–650 MDL. При записи поможем выбрать вариант.'),link(tel,T('Întreabă echipa','Уточнить у мастера'),'accent'))
 return ''
}
function submittedOpinions(){
 const sections=[
  [T('Manichiură','Маникюр'),T('Clienta a remarcat câtă atenție a primit fiecare detaliu al manichiurii și cât de primitoare a fost echipa.','Клиентка отметила внимание к деталям маникюра и радушный приём.')],
  [T('Alegerea blondului','Выбор оттенка блонда'),T('O clientă a venit cu o fotografie de inspirație. I-a plăcut cum a adaptat colorista nuanța de blond la trăsăturile ei.','Клиентка принесла фотографию для примера. Ей понравилось, как колорист подобрал оттенок блонда с учётом её внешности.')],
  [T('Tunsoare și vopsire','Стрижка и окрашивание'),T('Clienta spune că nuanța a ieșit exact cum și-a dorit și că cele două ore la studio au trecut repede.','По словам клиентки, оттенок получился именно таким, как она хотела, а два часа в студии пролетели быстро.')],
  [T('Cum ajungi','Как добраться'),T('O clientă a apreciat apropierea de stația de transport public și posibilitatea de a parca.','Клиентка оценила близость остановки общественного транспорта и возможность припарковаться.')],
  [T('Confort la manichiură','Удобство во время маникюра'),T('Printre detaliile apreciate s-au numărat suportul pentru telefon și cele două lămpi de la masa de manichiură.','Клиентке понравились подставка для телефона и две лампы на столе мастера.')],
  [T('Formă și culoare','Форма и цвет'),T('Clienta a apreciat în egală măsură tunsoarea, culoarea și felul în care a lucrat specialista.','Клиентке понравились и стрижка, и цвет волос, и работа мастера.')],
  [T('Rezistența manichiurii','Стойкость маникюра'),T('O clientă spune că manichiura ei a fost făcută cu grijă și a rezistat bine.','Клиентка рассказала, что маникюр сделали аккуратно и покрытие хорошо держалось.')],
  [T('Atmosfera din studio','Атмосфера студии'),T('Clienta a mulțumit echipei pentru profesionalism, atenție și grijă în timpul vizitei.','Клиентка поблагодарила команду за профессионализм, внимание и заботу во время визита.')]
 ]
 return title(T('Din mesajele clientelor','Из отзывов клиенток'))+para(T('Ce ne-au scris clientele, pe scurt și fără nume.','Что нам писали клиентки: кратко и без имён.'))+sections.map(([q,a])=>info(q,a)).join('')
}
