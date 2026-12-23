'use strict'
const $=q=>document.querySelector(q), tel='tel:+37378022111',st='https://booking.stilio.app/ro/L1_ujT',reviews='https://stilio.md/ro/salons/Amme-Hair-and-nail-studio',map='https://www.google.com/maps/search/?api=1&query=AMME%20Studio%20Mircea%20cel%20B%C4%83tr%C3%A2n%2013%2F2%20Chi%C8%99in%C4%83u&query_place_id=ChIJHewx8wt9yUARSBFVMUF5vG4',ig='https://www.instagram.com/amme_hairstudio/'
const cats=['coloristica','manichiura','tunsori','sprancene','machiaj'],pics=['curls','nail','hair','eye','makeup'],staff=['mihaela','olga','elena','angela','brow','work'],works=['before','straight','curls','hair','nail','red','makeup','eye','pedi','hero'],menu=['search','quiz','gallery','team','reviews','tour','care','faq','contact']
const icon=i=>`<svg aria-hidden="true"><use href="#${i}"/></svg>`,img=(k,alt='',cls='')=>`<img class="${cls} ${k}" alt="${alt}" src="assets/${k}.${k==='logo'?'png':'jpg'}" ${['hero','logo',...pics].includes(k)?'':'loading="lazy"'}>`,link=(to,text,cls='')=>`<a class="${cls}" ${to.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''} href="${/^(https:|tel:)/.test(to)?to:'#'+to}">${text}</a>`,btn=(to,t,i='',c='')=>link(to,(i?icon(i):'')+t,'btn '+c),row=(to,t,d='',k='')=>link(to,`${k?img(k):''}<span>${t}${d?`<small>${d}</small>`:''}</span><b>›</b>`,'row'),tag=t=>`<div class="tag">${t}</div>`,title=t=>`<h2>${t}</h2>`,para=t=>`<p>${t}</p>`,wrap=t=>`<div class="pad">${t}</div>`,fold=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-zа-я0-9]/g,'')
let lang='ro',timer,query='',pause=false
try{if(localStorage.getItem('amme-lang')==='ru')lang='ru'}catch{}
const T=(ro,ru)=>lang==='ro'?ro:ru
function render(){
clearTimeout(timer)
let [page,id,a,b]=location.hash.slice(1).split('/'),p=content[lang],h=p[0],m=p[1],n=Number(id)||0,body='',label='',to='search',cta=h.at(-1),s=catalog.find(x=>x.id===id),i=catalog.indexOf(s),g=cats.indexOf(s?.group)
const cat=j=>row('cat/'+j,h[11+j*3],h[12+j*3],pics[j]),groups=pics.map((_,j)=>cat(j)).join(''),svc=x=>{let v=p[60+catalog.indexOf(x)];return row('service/'+x.id,v[3],v[4])},score=link('reviews',`<span>${icon('star')}${h[6]}</span><span>${icon('star')}${h[7]}</span>`,'score'),search=`<label class="search">${icon('search')}<input type="search" autocomplete="off" aria-label="${h[8]}" placeholder="${innerWidth<365?T('Caută un serviciu','Поиск услуг'):h[8]}"></label>`,consult='service/consult'
function action(target,t){to=target;cta=t}
document.documentElement.lang=lang
$('header').innerHTML=`<div class="bar"><button class="lang" data-op="lang">${h[0]}</button>${link('home',img('logo','AMME Hair & Nails Studio'),'brand')}<nav>${[0,2,3,4,8].map(j=>link(menu[j],[T('Servicii','Услуги'),'',T('Lucrări','Работы'),m[8],m[10],'','','',T('Contact','Контакты')][j])).join('')}</nav>${btn('search',h.at(-1),'cal','dark')}<button class="burger" aria-label="${m[1]}" data-op="menu">${icon(page==='menu'?'x':'menu')}</button></div>`
if(page==='menu'){label=m[1];body=menu.map((v,j)=>row(v,m[2+j*2])).join('')}
else if(page==='search'){label=p[2][1];body=title(p[2][2])+search+'<div id="results"></div>';action('quiz',m[4])}
else if(page==='cat'&&cats[n]){
label=h[11+n*3];body=img(pics[n],label,'cover')+title(T('Alege serviciul','Выбери услугу'))+catalog.filter(x=>x.group===cats[n]).map(svc).join('')+btn('faq',m[16]);action(n?'gallery':'quiz',n?m[6]:m[4])
}else if(page==='service'&&s){
let v=p[60+i],k=({balayage:'before',airtouch:'straight',pedicu:'pedi',pedi:'pedi',consult:'room',lebel:'products',corectare:'team',nuanta:'hero',test:'room',radacini:'hair',gel:'red'})[id]||pics[g]
label=v[1];body=link('gallery/'+[1,3,4,5,5][g],img(k,v[3],'cover'))+tag(v[2])+title(v[3])+`<strong>${v[4]}</strong>`+para(v[5])+row('gallery/'+[0,3,4,5,5][g],v[6],v[7],pics[g])+row(id==='semi'?'person/2':'team',v[9],v[10],'team')+(v.length>15?row(consult,v[12],v[13],'room'):'')+btn(g===1?'care':'faq',v.at(-3));action(s.action==='consult'?consult:s.action==='call'?tel:'book/'+id,v.at(-1))
}else if(page==='quiz'){
let v=p[4];label=v[1];body=title(v[2])+tag(v[3])+Array.from({length:6},(_,j)=>row('idea/'+j,v[4+j*2])).join('')+tag(v[16])+[1,2,3,4].map(cat).join('');action(consult,v.at(-1))
}else if(page==='idea'&&n>=0&&n<6&&Number.isInteger(n)){
let v=p[5+n];label=v[1];body=tag(v[2])+title(v[3])+img(['straight','hero','team','before','curls','room'][n],v[3],'cover')+title(v[4])+para(v[5])+btn('service/'+['airtouch','radacini','corectare','balayage','blond','consult'][n],v[6])+btn('gallery',v[7]);action(consult,v.at(-1))
}else if(page==='gallery'){
let v=p[24],filters=[works.map((_,j)=>j),[1,2,0],[3,9],[4,5,8],[9,3],[6,7],[0],[1],[2,3],[3,9]];n=filters[n]?n:0;label=v[1];body=title(v[2])+`<div class="filters">${filters.map((_,j)=>link('gallery/'+j,v[3+j],j===n?'on':'')).join('')}</div>`+(n>=7?svc(catalog.find(x=>x.id===['airtouch','corectare','mediu'][n-7]))+tag(T('Inspirație','Идеи')):'')+`<div class="grid">${filters[n].map(j=>link('work/'+j,img(works[j],p[34+j][2])+v[13+j])).join('')}</div>`;action('quiz',m[4])
}else if(page==='work'&&works[n]){
let v=p[34+n],d='service/'+['balayage','airtouch','tonare-blond','mediu','french','semi','seara','gene','pedicu','aranjare'][n];label=v[1];body=img(works[n],v[2],'full')+title(v[2])+tag(v[3])+para(v[4])+btn(n<3?consult:d,v[5])+btn('gallery',v[6]);action(d,v.at(-1))
}else if(page==='team'){
let v=p[44];label=v[1];body=img('team',label,'full')+title(v[2])+staff.map((k,j)=>row('person/'+j,v[j*3+3],v[j*3+4],k)).join('')+btn(reviews,v[21])
}else if(page==='person'&&staff[n]){
let v=p[45+n],d=['consult','consult','semi','gene','laminare','seara'][n];label=v[1];body=`<div class="profile">${n===5?'<em>V</em>':img(staff[n],v[2])}<div>${title(v[2])}${v[3]}</div></div>`+tag(v[4])+row('service/'+d,v[5],v[6])+row('cat/'+[0,2,1,3,3,4][n],v[8],v[9])+(n<3?tag(v[11])+`<blockquote>${v[12]}</blockquote>`:'')+btn('gallery',v.at(-5))+para(v.at(-4))+btn(st,v.at(-3),'cal');action(n<3?'slot/'+d+'/'+[2,1,1][n]:st,v.at(-1))
}else if(page==='reviews'){
let v=p[51];label=v[1];body=title(v[2])+score+tag(v[5])+[6,10,14,18].map((j,k)=>`<article><b>${v[j]}</b><blockquote>${v[j+1]}</blockquote><small>${v[j+2]}</small>${link(['person/0','person/1','person/2','service/mireasa'][k],v[j+3],'accent')}</article>`).join('')+btn(map,v[22])+btn(reviews,v[23])
}else if(page==='contact'){
let v=p[52];label=v[1];body=img('mirror',label,'cover')+title(v[2])+para(v[3])+btn(map,v[4],'pin')+tag(v[5])+para(v[6])+para(v[7])+btn(tel,v[8],'tel')+btn(ig,v[9],'ig')+btn('tour',v[10])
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
}else if(['book','slot','check'].includes(page)&&s&&!s.action){
let v=p[108],w=p[60+i],names=[v[10],...(id==='semi'?['Elena']:id==='consult'?['Olga','Mihaela']:[])],who=names[Number(a)]||names[0],slot=p[150],check=p[151]
if(page==='book'){
label=v[1];body=tag(v[2])+title(w[3])+`<strong>${w[4]}</strong>`+tag(v[5])+`<button class="btn copy" data-op="copy">${icon('copy')}<span>${s.query}</span></button><small role="status"></small>`+para(v[7])+tag(v[8])+(names.length>1?tag(v[9])+names.map((name,j)=>row('slot/'+id+'/'+j,name)).join(''):row(st,v[10],'Stilio')+row(st,T('Aleg un specialist','Выбрать мастера'),'Stilio'))+btn('search',v[16]);action(st,v.at(-1))
}else if(page==='slot'){
label=slot[1];body=tag(slot[2])+title(w[3])+para(who+'\n'+w[4])+title(slot[5])+[0,1].map(j=>btn('check/'+id+'/'+names.indexOf(who)+'/'+j,slot[6+j],'cal')).join('')+para(slot[8]);action(st,slot.at(-1))
}else{
label=check[1];body=tag(check[2])+title(slot[b==='1'?7:6])+row('service/'+id,w[3],w[4],pics[g])+row('book/'+id,who,check[8])+row(map,check[10],check[11],'mirror')+para(check[13].replace(v[6],s.query))+btn('slot/'+id+'/'+names.indexOf(who),check[14]);action(st,check.at(-1))
}
}
if(!label){
body=`<section class="intro"><div class="hero">${img('hero','AMME')}<div>${link('contact',h[1],'tag')}<h1>${h[2]}<em>${h[3]}</em></h1>${para(h[4])}${link(consult,`<span>${h[5]}</span><span>${p[4].at(-1)} · 15 ${T('min','мин')}</span>`,'offer')}${score}</div></div><div class="catalog">${score}${search}<div class="sub">${title(h[9])}${link('quiz',h[10],'accent')}</div>${groups}${btn('quiz',m[4])}</div></section>`+
`<section class="below"><div>${tag(h[26])}${title(h[27])}${link('work/0',img('before',h[28],'full'))}${row('work/0',h[28],h[29])}${btn('gallery',h[31])}</div><div>${link('team',img('team',h[32],'full'))}${row('team',h[32],h[33])}</div><article>${title(h[35])}<blockquote>${h[36]}</blockquote><small>${h[37]}</small>${btn('reviews',h[38],'star')}</article><div>${link('tour',img('room',h[39],'cover'))}${row('tour',h[39],h[40])}</div><div>${link('care',img('products',h[42],'full desk'))}${row('care',h[42],h[43],'products')}</div></section><section class="more">${row('faq',h[45],h[46])}${row('contact',h[48],h[49],'mirror')}${btn(tel,'078 022 111','tel')}</section>`
}
let buttons=`${btn(tel,h.at(-2),'tel')}${btn(to,cta,'cal','dark')}`
$('main').innerHTML=label?`<section class="panel"><div class="title"><button data-op="back" aria-label="${T('Înapoi','Назад')}">‹</button>${label}${link('home',icon('x'),'close')}</div>${body}<div class="desk actions">${buttons}</div></section>`:body
$('footer').innerHTML=buttons
$('.close')?.setAttribute('aria-label',T('Închide','Закрыть'))
if($('input')){
if(page==='search'){
let input=$('input')
input.value=query
function update(){
query=input.value;let terms=query.trim().split(/\s+/).map(fold)
let matches=catalog.filter((x,j)=>{let val=fold([x.title,x.exact,x.keys,x.group,content.ru[60+j][3]].join(' '));return terms.every(term=>val.includes(term))})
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
e.preventDefault()
let dest=anchor.getAttribute('href')
if(dest==='#search')query=''
if(dest==='#tour')pause=matchMedia('(prefers-reduced-motion: reduce)').matches
if(location.hash==='#menu')history.replaceState({inside:true},'',dest);else if(dest!==location.hash){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'',dest)}
render();window.scrollTo(0,0);return
}
if(op==='lang'){lang=lang==='ro'?'ru':'ro';try{localStorage.setItem('amme-lang',lang)}catch{};render()}
if(op==='back'||op==='menu'&&location.hash==='#menu')back()
else if(op==='menu'){history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'','#menu');render();window.scrollTo(0,0)}
if(op==='pause'){pause=!pause;render()}
if(op==='copy'){let el=$('.copy span'),message=$('[role=status]');try{await navigator.clipboard.writeText(el.textContent);message.textContent=T('Denumire copiată','Название скопировано')}catch{let r=document.createRange();r.selectNodeContents(el);let sel=getSelection();sel.removeAllRanges();sel.addRange(r);message.textContent=T('Copiază textul selectat','Скопируй выделенный текст')}}
})
history.scrollRestoration='manual'
window.addEventListener('popstate',()=>{render();window.scrollTo(0,history.state?.y||0)})
render();scrollFx()
