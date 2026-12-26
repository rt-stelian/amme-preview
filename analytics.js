'use strict'
// Google Analytics 4, încărcat doar după acordul vizitatorului. ID-ul (G-…) vine din proprietatea GA4 a salonului.
// Cât timp e gol, pe amme.md nu apare nicio întrebare și nu se trimite nimic.
const gaID=''
const consentKey='amme-analytics',consentDays=365
const liveSite=/^(?:www\.)?amme\.md$/.test(location.hostname)
// Pe adresele de test se vede întrebarea, dar nu se încarcă nimic de la Google.
const measuring=!liveSite||/^G-[A-Z0-9]+$/.test(gaID)
let consentMemory=null,lastView=''

function consentChoice(){
 try{
  const saved=JSON.parse(localStorage.getItem(consentKey))
  if(saved&&Date.now()-saved.at<consentDays*864e5)return saved.ok===true
 }catch{}
 return consentMemory
}
function gtag(){window.dataLayer.push(arguments)}
function startAnalytics(){
 if(!liveSite||!measuring)return
 window['ga-disable-'+gaID]=false
 if(window.dataLayer){gtag('consent','update',{analytics_storage:'granted'});return}
 window.dataLayer=[]
 gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'})
 gtag('consent','update',{analytics_storage:'granted'})
 gtag('js',new Date())
 // Paginile se schimbă fără reîncărcare, deci vizualizările se trimit din pageSeen().
 gtag('config',gaID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:consentDays*86400})
 const tag=document.createElement('script')
 tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+gaID
 document.head.append(tag)
}
function stopAnalytics(){
 if(window.dataLayer)gtag('consent','update',{analytics_storage:'denied'})
 window['ga-disable-'+gaID]=true
 for(const name of document.cookie.split('; ').map(c=>c.split('=')[0]).filter(n=>/^_ga(?:_|$)/.test(n)))
  for(const domain of ['','; domain=amme.md','; domain=.amme.md'])document.cookie=name+'=; path=/; max-age=0'+domain
}
const sending=()=>!!window.dataLayer&&consentChoice()===true
function pageSeen(){
 if(!sending()||lastView===location.pathname)return
 lastView=location.pathname
 gtag('event','page_view',{page_title:document.title,page_location:location.href,site_language:lang})
}
window.addEventListener('amme:metric',({detail})=>{
 if(!sending())return
 gtag('event','amme_'+detail.event,{...(detail.service&&{service_id:detail.service}),site_language:detail.language})
})
function setConsent(ok){
 consentMemory=ok
 try{localStorage.setItem(consentKey,JSON.stringify({ok,at:Date.now()}))}catch{}
 if(ok){startAnalytics();pageSeen()}else{stopAnalytics();lastView=''}
}
// Bara urmează modelul de pe liaclinic.md: Setări, Refuză, Acceptă toate.
function consentBar(settings=false){
 document.querySelector('.cookies')?.remove()
 const now=consentChoice()
 if(!measuring||now!==null&&!settings)return
 document.querySelector('footer').insertAdjacentHTML('afterend',`<section class="cookies" aria-label="${T('Acord pentru cookie-uri','Согласие на cookie')}" data-nosnippet>
<p>${T('Folosim cookie-uri pentru statistici doar dacă ești de acord. Site-ul funcționează la fel și fără ele.','Мы используем cookie для статистики только с твоего согласия. Без них сайт работает так же.')} ${routeLink('privacy',T('Detalii','Подробнее'))}</p>
${settings?`<fieldset><legend>${T('Setări cookie','Настройки cookie')}</legend>
<label><input type="checkbox" checked disabled> ${T('Fără acord: păstrăm doar alegerea ta, în browser','Без согласия: только твой выбор, в браузере')}</label>
<label><input type="checkbox" name="analytics" ${now?'checked':''}> ${T('Statistici: ce pagini se citesc și ce butoane se folosesc (Google Analytics)','Статистика: какие страницы читают и какие кнопки нажимают (Google Analytics)')}</label>
<button class="save" data-consent="save">${T('Salvează alegerea','Сохранить выбор')}</button></fieldset>`:''}
<div class="choice">${settings?'':`<button class="settings" data-consent="settings">${T('Setări','Настройки')}</button>`}<button class="accept" data-consent="yes"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${T('Acceptă toate','Принять все')}</button><button class="reject" data-consent="no">${T('Refuză','Отклонить')}</button></div></section>`)
}
const consentStatus=()=>{const now=consentChoice();return now===null?T('Nu ai ales încă.','Выбор ещё не сделан.'):now?T('Acum: ai acceptat statisticile.','Сейчас: статистика разрешена.'):T('Acum: nu ai acceptat statisticile.','Сейчас: статистика отключена.')}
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
  consentBar(true);document.querySelector('.cookies [name=analytics]').focus();return
 }
 setConsent(choice==='save'?document.querySelector('.cookies [name=analytics]').checked:choice==='yes')
 const status=document.querySelector('.consent [role=status]')
 if(status)status.textContent=consentStatus()
 closeConsent()
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!e.target.closest?.('.cookies'))return
 e.preventDefault();closeConsent()
})
if(measuring&&consentChoice()===true)startAnalytics()
