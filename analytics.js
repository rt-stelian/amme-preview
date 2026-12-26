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
function consentButtons(){
 return `<div class="choice"><button data-consent="no">${T('Nu accept','Не принимаю')}</button><button data-consent="yes">${T('Accept','Принимаю')}</button></div>`
}
// Pe pagina de confidențialitate alegerea poate fi schimbată oricând.
function consentPanel(){
 if(!measuring)return ''
 const now=consentChoice()
 return `<p class="consent-now" role="status">${now===null?T('Nu ai ales încă.','Выбор ещё не сделан.'):now?T('Acum: ai acceptat statisticile.','Сейчас: статистика разрешена.'):T('Acum: nu ai acceptat statisticile.','Сейчас: статистика отключена.')}</p>`+consentButtons()
}
function consentBar(){
 document.querySelector('.cookies')?.remove()
 if(!measuring||consentChoice()!==null||current==='privacy')return
 document.querySelector('header').insertAdjacentHTML('afterend',`<section class="cookies" aria-label="${T('Acord pentru cookie-uri','Согласие на cookie')}"><p>${T('Ne lași să folosim cookie-uri Google Analytics? Vedem ce pagini sunt utile, fără reclame.','Можно использовать cookie Google Analytics? Так мы видим, какие страницы полезны. Без рекламы.')} ${routeLink('privacy',T('Detalii','Подробнее'))}</p>${consentButtons()}</section>`)
}
document.addEventListener('click',e=>{
 const choice=e.target.closest('[data-consent]')?.dataset.consent
 if(!choice)return
 setConsent(choice==='yes')
 consentBar()
 if(current==='privacy'){document.querySelector('.consent').innerHTML=consentPanel();document.querySelector(`[data-consent="${choice}"]`).focus()}
 else document.querySelector('main').focus({preventScroll:true})
})
if(measuring&&consentChoice()===true)startAnalytics()
