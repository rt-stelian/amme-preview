'use strict'
// Google Analytics 4 și Microsoft Clarity (statistici), Meta Pixel (reclame), încărcate doar după acordul vizitatorului, fiecare cu acordul lui.
// Google Ads primește date prin Google Analytics, doar când sunt acceptate și statisticile, și reclamele.
// Cât timp un ID e gol, pe amme.md opțiunea lui nu apare și nu se trimite nimic.
const gaID='G-9H74KWGNTN' // fluxul web amme.md, din proprietatea GA4 a salonului
const clarityID='zzlz72ovxz' // proiectul „amme.md” din Microsoft Clarity, contul contact@amme.md
const pixelID='1144286101905450' // setul de date „AMME site” din portofoliul Meta AMME Studio
const consentKey='amme-analytics',consentVersion=4,consentDays=365
const liveSite=/^(?:www\.)?amme\.md$/.test(location.hostname)
// Pe adresele de test se vede întrebarea, dar nu se încarcă nimic de la Google sau Meta.
const offers={stats:!liveSite||/^G-[A-Z0-9]+$/.test(gaID),ads:!liveSite||/^\d{10,20}$/.test(pixelID)}
const measuring=offers.stats||offers.ads
const lastView={stats:'',ads:''}
let consentMemory=null,clarityOn=false

// {stats,ads} sau null. O opțiune apărută după alegere se întreabă din nou.
function consentChoice(){
 let saved=consentMemory
 try{saved=JSON.parse(localStorage.getItem(consentKey))||saved}catch{}
 if(!saved||saved.v!==consentVersion||Date.now()-saved.at>=consentDays*864e5)return null
 return Object.keys(offers).some(k=>offers[k]&&typeof saved[k]!=='boolean')?null:saved
}
const allowed=k=>offers[k]&&consentChoice()?.[k]===true
function loadScript(src){
 const tag=document.createElement('script')
 tag.async=true;tag.src=src;document.head.append(tag)
}
function clearCookies(pattern){
 for(const name of document.cookie.split('; ').map(c=>c.split('=')[0]).filter(n=>pattern.test(n)))
  for(const domain of ['','; domain=amme.md','; domain=.amme.md'])document.cookie=name+'=; path=/; max-age=0'+domain
}

function gtag(){window.dataLayer.push(arguments)}
// ad_personalization rămâne refuzat: măsurăm reclamele, nu urmărim vizitatorii cu ele.
function startAnalytics(){
 const ads=allowed('ads')?'granted':'denied',update={analytics_storage:'granted',ad_storage:ads,ad_user_data:ads}
 window['ga-disable-'+gaID]=false
 if(!allowed('ads'))clearCookies(/^_gcl_/)
 if(window.dataLayer){gtag('consent','update',update);return}
 window.dataLayer=[]
 gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'})
 gtag('consent','update',update)
 gtag('js',new Date())
 // Paginile se schimbă fără reîncărcare, deci vizualizările se trimit din pageSeen().
 gtag('config',gaID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:consentDays*86400})
 loadScript('https://www.googletagmanager.com/gtag/js?id='+gaID)
}
function stopAnalytics(){
 lastView.stats=''
 if(window.dataLayer)gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied'})
 window['ga-disable-'+gaID]=true
 clearCookies(/^_(?:ga(?:_|$)|gcl_)/)
}
function startClarity(){
 if(!/^[a-z0-9]{6,20}$/.test(clarityID))return
 if(!window.clarity){
  const c=window.clarity=function(){(c.q=c.q||[]).push(arguments)}
  loadScript('https://www.clarity.ms/tag/'+clarityID)
 }else if(!clarityOn)clarity('start')
 clarityOn=true
 // Fără cookie-uri de reclame Microsoft, repetat la fiecare alegere fiindcă acordul Google pentru reclame se poate schimba. Paginile deschise fără reîncărcare le urmărește singur.
 clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'})
}
// Oprim înregistrarea de tot: „consent false” ar continua-o fără cookie-uri.
function stopClarity(){
 if(clarityOn)clarity('stop')
 clarityOn=false
 clearCookies(/^_cl(?:ck|sk)$/)
}
function startPixel(){
 if(window.fbq){fbq('consent','grant');return}
 const n=window.fbq=window._fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)}
 n.push=n;n.loaded=true;n.version='2.0';n.queue=[]
 // Fără urmărirea automată a butoanelor și a adreselor: trimitem doar evenimentele de mai jos.
 n.disablePushState=true
 fbq('set','autoConfig',false,pixelID)
 fbq('init',pixelID)
 loadScript('https://connect.facebook.net/en_US/fbevents.js')
}
function stopPixel(){
 lastView.ads=''
 if(window.fbq)fbq('consent','revoke')
 clearCookies(/^_fb[pc]$/)
 try{for(const k of ['multiFbc','lastExternalReferrer','lastExternalReferrerTime'])localStorage.removeItem(k)}catch{}
}
function applyConsent(){
 if(!liveSite)return
 // Clarity ascultă și acordul Google, deci se oprește înaintea lui și pornește după el.
 if(allowed('stats')){startAnalytics();startClarity()}else{stopClarity();stopAnalytics()}
 if(allowed('ads'))startPixel();else stopPixel()
}
const sending=k=>liveSite&&allowed(k)
function pageSeen(){
 for(const k of ['stats','ads']){
  if(!sending(k)||lastView[k]===location.pathname)continue
  lastView[k]=location.pathname
  if(k==='stats')gtag('event','page_view',{page_title:document.title,page_location:location.href,site_language:lang})
  // track('PageView') pleacă o singură dată pe încărcare; trackSingle merge la fiecare pagină deschisă.
  else fbq('trackSingle',pixelID,'PageView')
 }
}
// BookingClick e eveniment propriu: apăsarea duce în Stilio, dar nu confirmă o programare.
const pixelEvents={booking_out:['trackCustom','BookingClick'],call:['track','Contact'],message:['track','Contact'],directions:['track','FindLocation'],service_view:['track','ViewContent']}
window.addEventListener('amme:metric',({detail})=>{
 if(sending('stats')){
  gtag('event','amme_'+detail.event,{...(detail.service&&{service_id:detail.service}),site_language:detail.language})
  if(clarityOn)clarity('event','amme_'+detail.event)
 }
 const known=pixelEvents[detail.event]
 if(known&&sending('ads'))fbq(...known,detail.service?{content_ids:[detail.service],content_type:'product'}:{})
})
function setConsent(stats,ads){
 // Se ține minte doar răspunsul la opțiunile arătate.
 consentMemory={v:consentVersion,at:Date.now(),...(offers.stats&&{stats}),...(offers.ads&&{ads})}
 try{localStorage.setItem(consentKey,JSON.stringify(consentMemory))}catch{}
 applyConsent();pageSeen()
}
// Bara este copiată de pe liaclinic.md, la cererea lui Stelian: text, aspect, Setări, Refuză, Acceptă toate. Diferă doar ce nu se potrivește la AMME (sursa vizitei, telefonul din cerere).
const consentText=()=>{
 const optional=[offers.stats&&T('statistici','статистики'),offers.ads&&T('publicitate','рекламы')].filter(Boolean).join(T(' și ',' и '))
 return T(`Folosim cookie-uri pentru buna funcționare a site-ului. Cele pentru ${optional} sunt opționale.`,`Мы используем cookie для корректной работы сайта. Cookie для ${optional} необязательны.`)
}
const consentBox=(k,text)=>offers[k]?`<label><input type="checkbox" name="${k}" ${allowed(k)?'checked':''}> ${text}</label>`:''
function consentBar(settings=false){
 document.querySelector('.cookies')?.remove()
 const now=consentChoice()
 if(!measuring||now!==null&&!settings)return
 document.querySelector('footer').insertAdjacentHTML('afterend',`<section class="cookies" aria-label="${T('Acord pentru cookie-uri','Согласие на cookie')}" data-nosnippet>
<p>${consentText()} ${routeLink('privacy',T('Detalii','Подробнее'))}</p>
${settings?`<fieldset><legend>${T('Setări cookie','Настройки cookie')}</legend>
<label><input type="checkbox" checked disabled> ${T('Fără acord: alegerea ta','Без согласия: твой выбор')}</label>
${consentBox('stats',T('Statistici: ce pagini se citesc și ce butoane se folosesc (Google Analytics); Microsoft Clarity înregistrează mișcările și click-urile pe pagină','Статистика: какие страницы читают и какие кнопки нажимают (Google Analytics); Microsoft Clarity записывает движения и клики на странице'))}
${consentBox('ads',T('Reclame: Meta află ce pagini ai văzut și ce butoane ai apăsat, pentru reclamele AMME pe Facebook și Instagram; Google află dacă ai venit dintr-o reclamă AMME și ce ai apăsat apoi','Реклама: Meta узнаёт, какие страницы и кнопки ты открываешь, для рекламы AMME в Facebook и Instagram; Google узнаёт, был ли переход с рекламы AMME и какие кнопки нажали потом'))}
<button class="save" data-consent="save">${T('Salvează alegerea','Сохранить выбор')}</button></fieldset>`:''}
<div class="choice">${settings?'':`<button class="settings" data-consent="settings">${T('Setări','Настроить')}</button>`}<button class="accept" data-consent="yes"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${T('Acceptă toate','Принять все')}</button><button class="reject" data-consent="no">${T('Refuză','Отклонить')}</button></div></section>`)
}
function consentStatus(){
 if(consentChoice()===null)return T('Nu ai ales încă.','Выбор ещё не сделан.')
 const part=(k,ro,ru)=>offers[k]?[T(ro,ru)+': '+(allowed(k)?T('acceptate','разрешено'):T('refuzate','отключено'))]:[]
 return [...part('stats','Statistici','Статистика'),...part('ads','Reclame','Реклама')].join(' · ')
}
const consentSettingsButton=cls=>measuring?`<button class="${cls}" data-consent="settings">${T('Setări cookie','Настройки cookie')}</button>`:''
// Pe pagina de confidențialitate se vede alegerea și poate fi schimbată oricând.
const consentPanel=()=>measuring?`<div class="consent"><p role="status">${consentStatus()}</p>${consentSettingsButton('btn')}</div>`:''
let consentOpener=null
function closeConsent(){
 consentBar()
 const target=consentOpener?.isConnected?consentOpener:document.querySelector('main')
 target.focus({preventScroll:true});consentOpener=null
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-consent]')
 if(!button)return
 const choice=button.dataset.consent
 if(choice==='settings'){
  if(!button.closest('.cookies'))consentOpener=button
  consentBar(true);document.querySelector('.cookies input:enabled').focus();return
 }
 const picked=k=>choice==='save'?!!document.querySelector('.cookies [name='+k+']')?.checked:choice==='yes'
 setConsent(picked('stats'),picked('ads'))
 const status=document.querySelector('.consent [role=status]')
 if(status)status.textContent=consentStatus()
 closeConsent()
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!e.target.closest?.('.cookies'))return
 e.preventDefault();closeConsent()
})
if(measuring&&consentChoice())applyConsent()
