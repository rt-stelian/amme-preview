'use strict'
const pictureIDs={"p0f-01":"photo001","p0f-02":"photo002","p0f-03":"photo003","p0w-01":"photo004","p0w-02":"photo005","p0w-03":"photo006","p0w-04":"photo007","p0p-01":"photo008","p0p-02":"photo009","p0p-03":"photo010","p0p-04":"photo011","p0p-05":"photo012","p0p-06":"photo013","p0p-07":"photo014","p0p-08":"photo015","p0p-09":"photo016","p0p-10":"photo017","p0p-11":"photo018","p0p-12":"photo019","p1f-01":"photo020","p1f-02":"photo021","p1f-03":"photo022","p1w-01":"photo023","p1w-02":"photo024","p1w-03":"photo025","p1w-04":"photo026","p1w-05":"photo027","p1p-01":"photo028","p1p-02":"photo029","p1p-03":"photo030","p1p-04":"photo031","p1p-05":"photo032","p1p-06":"photo033","p1p-07":"photo034","p0p-13":"photo035","p0p-14":"photo036","p0p-15":"photo037","p0p-16":"photo038","p0p-17":"photo039","p0p-18":"photo040","p0p-19":"photo041","p1p-08":"photo042","p1p-10":"photo043","p1p-11":"photo044","p1p-12":"photo045","p2f-01":"photo046","p2f-02":"photo047","p2f-03":"photo048","p2w-01":"photo049","p2w-02":"photo050","p2p-01":"photo051","p2p-02":"photo052","p2p-03":"photo053","p2p-04":"photo054","p2p-05":"photo055","p2p-07":"photo056","p3f-01":"photo057","p3f-02":"photo058","p3w-01":"photo059","p3w-02":"photo060","p3w-03":"photo061","p3w-04":"photo062","p3p-01":"photo063","p3p-02":"photo064","p3p-03":"photo065","p3p-04":"photo066","p3p-05":"photo062","p4p-01":"photo067","p4p-02":"photo068","p4p-03":"photo069","p4p-04":"photo070","p4p-05":"photo031","p4p-06":"photo034","p4p-07":"photo071","p4p-08":"photo072","p4p-09":"photo073","g0-01":"photo074","g0-02":"photo075","g0-03":"photo076","g0-04":"photo037","g0-05":"photo077","g0-06":"photo078","g0-07":"photo079","g0-08":"photo080","g0-09":"photo081","g1-01":"photo082","g2-01":"photo083","g2-02":"photo084","g2-03":"photo085","g2-04":"photo086","g3-01":"photo087","g3-02":"photo088","g3-03":"photo089","g3-04":"photo090","g3-05":"photo091","g4-01":"photo033","g4-02":"photo043","g4-03":"photo092","g4-04":"photo093","g4-05":"photo094","g4-06":"photo095","g5-01":"photo015","g5-02":"photo014","g5-03":"photo096","g5-04":"photo097","g5-05":"photo098","g5-06":"photo099","g5-07":"photo100","g5-08":"photo101","g5-09":"photo102","g6-01":"photo103","g6-02":"photo104","g6-03":"photo105","g7-01":"photo106","g7-02":"photo107","g7-03":"photo108","g8-01":"photo109","g8-02":"photo110","g8-03":"photo111","g8-04":"photo056","g8-05":"photo112","g8-06":"photo113","g8-07":"photo114","g8-08":"photo115","g9-02":"photo116","g9-03":"photo117","g9-04":"photo118","g9-05":"photo119","g9-06":"photo120","g10-01":"photo031","g10-02":"photo121","g10-03":"photo034","g10-04":"photo122","g10-05":"photo123","g10-06":"photo124","g10-07":"photo125","g10-08":"photo126","g10-09":"photo127","g7-04":"photo128","g7-05":"photo129","g7-06":"photo130","g7-07":"photo131","g7-08":"photo132","g7-09":"photo133","s0-01":"photo134","s0-02":"photo135","s1-01":"photo136","s3-01":"photo137","s3-02":"photo138","s3-03":"photo139","s3-04":"photo140","s3-05":"photo141","s3-06":"photo142","s4-01":"photo143","s4-02":"photo144","s5-01":"photo145","s5-02":"photo142","s7-01":"photo139","s6-01":"photo145","s6-02":"photo146","s9-01":"photo147","s9-02":"photo148","s9-03":"photo149","s9-04":"photo150","s9-05":"photo151","s9-06":"photo152","s9-07":"photo153","s9-08":"photo154","s9-09":"photo155","s9-10":"photo156","s9-11":"photo157","s9-12":"photo158","s9-13":"photo159","s9-14":"photo160","s9-15":"photo161","s9-16":"photo162","s9-17":"photo163","s9-18":"photo164","s9-19":"photo141","s9-20":"photo138","s9-21":"photo165","s10-01":"photo166","s10-02":"photo167","s10-03":"photo168","s13-01":"photo169","s13-02":"photo170","l-01":"mark1","l-02":"mark2","clip0-01":"v0-01","clip0-02":"v0-02","clip1-01":"v1-01","clip2-01":"v2-01","clip2-02":"v2-02","clip2-03":"v2-03","clip3-01":"v3-01","clip4-01":"v4-01","clip5-01":"v5-01","clip6-01":"v6-01","clip6-02":"v6-02","clip6-03":"v6-03","clip6-04":"v6-04","clip6-05":"v6-05","clip7-01":"v7-01","clip7-02":"v7-02","clip8-01":"v8-01"}
const keysFor=(prefix,ids)=>ids.split(' ').map(n=>prefix+'-'+n.padStart(2,'0'))
const series=prefix=>Object.keys(pictureIDs).filter(k=>k.startsWith(prefix+'-'))
const uniqueMedia=items=>[...new Map(items.map(x=>[pictureIDs[x],x])).values()]
const joinMedia=(...prefixes)=>uniqueMedia(prefixes.flatMap(series))
const movie=k=>k.startsWith('clip')
const mediaFile=(slot,thumb=false,extension='webp')=>{
 const id=pictureIDs[slot]
 if(!id)throw Error('Material indisponibil '+slot)
 if(typeof embeddedAMME!=='undefined')return embeddedAMME[id+'.'+extension]
 return assetDir+'studio/'+id+(thumb&&id.startsWith('photo')?'-sm':'')+'.'+extension
}
const studioImg=(key,alt,cls='',small=true,y='')=>'<img class="'+cls+'"'+(y===''?'':' style="object-position:50% '+y+'%"')+' loading="'+(cls.includes('logo')?'eager':'lazy')+'" decoding="async" alt="'+alt+'" src="'+mediaFile(key,small)+'">'
// Fotografiile folosite în pagini, cu înălțimea la care se decupează (0 = sus, 100 = jos).
const pictures={logo:['l-02'],footerlogo:['l-01'],mihaela:['p0f-02'],olga:['p1f-02'],elena:['p2f-01'],angela:['p3f-02'],
 team:['s9-03'],room:['s9-17'],mirror:['s3-02'],before:['g1-01'],straight:['g0-07'],makeup:['g10-08'],hero:['g5-06',30],
 curls:['p0w-04',72],nail:['p2p-03',62],hair:['g6-01',50],eye:['p3p-02',68],products:['s9-02',70],
 brunette:['g4-05',35],navy:['g8-05',55],pedi:['g9-04',30],waves:['g10-04',30],styling:['p1w-04',30]}
// Fiecare serviciu are poza lui. La tunsul bărbaților nu avem încă o lucrare, așa că se vede salonul.
const covers={consult:['s9-17'],test:['p0w-02',25],balayage:['g0-08',45],airtouch:['g0-07',35],nuanta:['g4-05',35],radacini:['g5-08',5],blond:['g2-02',35],
 tonare:['p0p-17',30],'tonare-blond':['p0p-18',30],corectare:['g3-04',35],tehnici:['p0w-03',50],'consult-nuanta':['p1w-05',45],
 mediu:['p1p-08',40],scurt:['g5-07',40],lung:['g6-02',50],coafura:['g7-01',35],aranjare:['g7-04',35],breton:['p1p-12',25],barbati:['s3-06',65],lebel:['s5-01',60],
 semi:['g8-08',45],clasic:['p2w-01',60],pedicu:['g9-04',30],ambele:['g8-05',55],pedi:['p2p-02',50],gel:['g8-06',50],corectie:['g8-07',45],comboclas:['p2w-02',85],french:['p2p-03',62],spa:['p2p-04',70],
 pensat:['p3p-04',15],vopsit:['p3w-04',28],gene:['p3p-02',62],laminare:['p3p-03',18],toate:['p3w-02',60],duo:['p3w-03',55],duo2:['g10-07',35],micro:['p3w-01',80],microc:['p3w-01',80],
 zi:['p4p-05',30],seara:['g10-08',25],mireasa:['p4p-03',30]}
function currentPicture(key,cls,alt){
 const [photo,y]=pictures[key]||[]
 if(!photo)return ''
 const small=!/cover|full|film|portrait/.test(cls)&&!['before','team','room','mirror','hero'].includes(key)
 return studioImg(photo,alt,cls+' '+key,small,small?'':y)
}
const coverPicture=(id,alt)=>studioImg(covers[id][0],alt,'cover',false,covers[id][1])
const videoTitle=()=>T('AMME în video','Видео AMME')
const photoTitle=()=>T('În studio','В студии')
const collection=()=>{
 const g=(i)=>series('g'+i)
 const albums={
  // Afișul salonului prezintă lucrarea g0-08 ca balayage, iar p0p-11 este aceeași lucrare, înainte și după.
  airtouch:['AirTouch',g(0).filter(x=>x!=='g0-08'),'airtouch'], balayage:['Balayage',['g0-08','p0p-11',...g(1)],'balayage'],
  blond:[T('Blond total','Тотальный блонд'),g(2),'blond'],
  correction:[T('Corecții de culoare','Коррекция цвета'),g(3),'corectare'],
  color:[T('O singură nuanță','Один тон'),g(4).filter(x=>!['g4-01','g4-06'].includes(x)),'nuanta'],
  roots:[T('Acoperirea firelor albe','Окрашивание седины'),g(5),'radacini'],
  cut:[T('Tunsori','Стрижки'),g(6),'mediu'],
  hair:[T('Coafuri','Причёски'),g(7),'coafura'],
  hands:[T('Manichiură','Маникюр'),g(8),'semi'],
  feet:[T('Pedichiură','Педикюр'),g(9),'pedicu'],
  eyes:[T('Sprâncene și gene','Брови и ресницы'),uniqueMedia([...series('p3p'),...g(10)]),'gene'],
  makeup:[T('Machiaj','Макияж'),series('p4p'),'seara'],
  street:[T('Intrarea în studio','Вход в студию'),joinMedia('s0','s1','clip1')],
  interior:[photoTitle(),uniqueMedia([...keysFor('s9','17 21'),...joinMedia('s3','s4','s5','s6','s7'),...keysFor('s9','13 14 15 16 18'),...series('s13')])],
  brands:[T('Produse de îngrijire','Средства для ухода'),keysFor('s9','2 6 7 8 9 10 11')],
  tools:[T('Pregătirea instrumentelor','Обработка инструментов'),joinMedia('s10','clip8')],
  people:[T('Echipa AMME','Команда AMME'),keysFor('s9','3 4 1 5 12')],
  past:[T('Din arhiva ERA Hair Studio','Из архива ERA Hair Studio'),['p1p-06']],
  welcome:[T('Turul studioului','Знакомство со студией'),joinMedia('clip0','clip1')],
  life:[T('O zi la AMME','День в AMME'),joinMedia('clip2','clip3')],
  process:[T('Consultația și vopsirea','Консультация и окрашивание'),joinMedia('clip4','clip5'),'consult'],
  results:[T('Schimbări de culoare','Преображения'),series('clip6'),'consult'],
  nails:[T('Manichiura și igiena','Маникюр и гигиена'),joinMedia('clip7','clip8'),'semi']
 }
 for(const i of staffOrder){
   const prefix='p'+(i===5?4:i)
   const list=joinMedia(prefix+'p',prefix+'w',prefix+'f').filter(x=>x!=='p1p-06')
   albums['staff'+i]=[experts()[i].name+' · '+T('Portofoliu','Портфолио'),list]
 }
 return albums
}
const featured={hands:4,feet:4,eyes:2,hair:0,color:1,roots:6,street:1,staff0:1,staff1:2,staff2:2,staff3:1,staff5:1}
const albumIDs=['airtouch','balayage','blond','correction','color','roots','cut','hair','hands','feet','eyes','makeup']
const filmIDs=['welcome','life','process','results','nails']
const placeIDs=['street','interior','brands','tools','people']
function albumLink(id){
 const [label,items]=collection()[id],cover=items[featured[id]||0]
 return link('album/'+id,studioImg(cover,label)+'<span>'+label+'<small>'+items.length+'</small></span>','album-link')
}
const albumGrid=ids=>'<div class="album-grid">'+ids.map(albumLink).join('')+'</div>'
const viewAlbums=()=>row('photos',photoTitle(),T('Intrare, interior, echipă și produse','Вход, интерьер, команда и средства'),'room')
const viewVideos=()=>row('videos',videoTitle(),T('Tur, coloristică și manichiură','Тур, окрашивание и маникюр'),'mirror')
function strip(id,caption='',first=0){
 const [name,items]=collection()[id],heading=caption||name
 const picks=items.slice(first,first+3)
 return '<section class="glimpse">'+link('album/'+id,'<span>'+heading+'</span><small>'+items.length+' ›</small>','glimpse-link')+tiles(id,picks,first)+'</section>'
}
function tiles(id,items,offset=0){
 const [name]=collection()[id]
 return '<div class="media-tiles">'+items.map((slot,j)=>{
  const caption=name+' · '+(offset+j+1)
  return '<button type="button" data-album="'+id+'" data-index="'+(offset+j)+'" aria-label="'+(movie(slot)?T('Redă','Смотреть'):T('Mărește','Открыть'))+' '+caption+'">'+studioImg(slot,caption)+(movie(slot)?'<span aria-hidden="true">▶</span>':'')+'</button>'
 }).join('')+'</div>'
}
function showsAlbum(id){
 const [name,items,service]=collection()[id]
 const parent=filmIDs.includes(id)?'videos':placeIDs.includes(id)?'photos':id==='past'?'story':id.startsWith('staff')?'person/'+id.slice(5):'gallery'
 const parentLabel=({videos:videoTitle(),photos:photoTitle(),story:storyTitle(),gallery:T('Toate lucrările','Все работы')})[parent]||T('Fișa specialistei','О мастере')
 const v=service?content[lang][60+catalog.findIndex(s=>s.id===service)]:null
 return title(name)+tiles(id,items)+(v?row('service/'+service,v[3],v[4]):'')+btn(parent,parentLabel)
}
function workSamples(id){
 const target={airtouch:'airtouch',balayage:'balayage',nuanta:'color',radacini:'roots',blond:'blond',corectare:'correction',mediu:'cut',scurt:'cut',lung:'cut',coafura:'hair',aranjare:'hair',semi:'hands',clasic:'hands',pedicu:'feet',pedi:'feet',pensat:'eyes',vopsit:'eyes',gene:'eyes',toate:'eyes',laminare:'eyes',zi:'makeup',seara:'makeup',mireasa:'makeup',consult:'process',tehnici:'results',lebel:'brands'}[id]
 return target?strip(target,T('Din studio','Из студии')+' · '+collection()[target][0],target==='hands'?3:id==='scurt'?2:0):''
}
function newGallery(n,p){
 const choices=[albumIDs,['airtouch','blond','balayage'],['color','roots'],['hands','feet'],['hair'],['makeup'],['balayage'],['airtouch'],['correction'],['cut'],['eyes']]
 const captions=[T('Toate','Все'),T('Blond','Блонд'),T('Vopsire','Окрашивание'),T('Unghii','Ногти'),T('Coafuri','Причёски'),T('Machiaj','Макияж'),'Balayage','AirTouch',T('Corecții','Коррекция'),T('Tunsori','Стрижки'),T('Gene și sprâncene','Ресницы и брови')]
 const options=choices[n]||choices[0]
 const filters='<div class="filters">'+captions.map((v,j)=>link('gallery/'+j,v,j===n?'on':'')).join('')+'</div>'
 const one=options.length===1
 const old=[works.map((_,j)=>j),[1,2,0],[3],[4,5,8],[9],[6],[0],[1],[],[],[7]][n]||[]
 const examples=old.length?tag(T('Idei și servicii','Идеи и услуги'))+'<div class="grid">'+old.map(j=>link('work/'+j,img(works[j],p[34+j][2])+p[24][13+j])).join('')+'</div>':''
 return title(p[24][2])+filters+(one?showsAlbum(options[0]):albumGrid(options))+(n===8?para(estimate())+chat():'')+viewVideos()+examples
}
function mediaDialog(id,position){
 const [name,items]=collection()[id]
 const box=document.createElement('dialog')
 box.className='media-view'
 box.setAttribute('aria-label',name)
 box.innerHTML='<div class="viewer-bar"><b>'+name+'</b><button class="exit-view" aria-label="'+T('Închide','Закрыть')+'" autofocus>×</button></div><div class="stage"></div><div class="viewer-bar"><button class="prev-view" aria-label="'+T('Înapoi','Назад')+'">‹</button><span aria-live="polite"></span><button class="next-view" aria-label="'+T('Înainte','Вперёд')+'">›</button></div>'
 const stage=box.querySelector('.stage')
 let start=null
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1&&e.target.tagName==='IMG'?e.touches[0]:null},{passive:true})
 stage.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>50&&Math.abs(dx)>1.6*Math.abs(dy))move(dx<0?1:-1)
 },{passive:true})
 stage.addEventListener('error',e=>{
  if(e.target.parentNode===stage)stage.textContent=T('Materialul nu s-a încărcat. Poți trece la următorul.','Не удалось загрузить файл. Можно перейти к следующему.')
 },true)
 const move=step=>{
  position=(position+step+items.length)%items.length
  const current=items[position]
  const message=(position+1)+' / '+items.length
  const old=stage.querySelector('video')
  if(old)old.pause()
  stage.innerHTML=movie(current)?'<video muted playsinline controls preload="metadata" aria-label="'+name+' · '+message+'" poster="'+mediaFile(current)+'" src="'+mediaFile(current,false,'mp4')+'"></video>':studioImg(current,name+' · '+message,'zoomed',false)
  box.querySelector('[aria-live]').textContent=message
 }
 box.querySelector('.exit-view').onclick=()=>box.close()
 box.querySelector('.prev-view').onclick=()=>move(-1)
 box.querySelector('.next-view').onclick=()=>move(1)
 if(items.length===1)box.querySelectorAll('.prev-view,.next-view').forEach(b=>b.style.visibility='hidden')
 box.addEventListener('keydown',e=>{
   e.stopPropagation()
   if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)
 })
 box.onclose=()=>{stage.querySelector('video')?.pause();box.remove()}
 box.onclick=e=>{if(e.target===box)box.close()}
 document.body.append(box)
 move(0)
 box.showModal()
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const item=e.target.closest('[data-album]')
 if(item)mediaDialog(item.dataset.album,Number(item.dataset.index))
})
