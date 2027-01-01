import {currentDrawing} from './floorplans.js'
import {locatedPlan} from './here.js'
import {atlas} from './atlas.js'
import {tour} from './stops.js'
export {tour}
export const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',lang=en?'en':'ar',t=(a,b)=>en?b:a
document.documentElement.lang=lang;document.documentElement.dir=t('rtl','ltr')
document.title=t('نَفَس · جولة في الرصافة','Nafas · A walk in Rusafa')
const icon={
 markers:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0 M14.4 10a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0',
 unmark:'M18 13a7 7 0 0 0-10-9 M5.4 7.5C3 13 12 21 12 21l3-3 M3 3l18 18',
 cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
 walk:'M14 3a1.5 1.5 0 1 0 .1 0 M5 12l2-4 5-1 4 5 4 .5 M12 7l-2 7 5 3v5 M10 14l-2 5-4 2',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',play:'M6 4l13 8-13 8z',pause:'M9 5v14M15 5v14',
 up:'M4 12h16M12 4v16',down:'M4 12h16',reset:'M4 10a8 8 0 1 1 1.8 7 M4 4v6h6',more:'M4 7h16 M4 12h16 M4 17h16',
 close:'M5 5l14 14 M5 19 19 5',volume:'M3 9v6h4l5 4V5L7 9z M16 9a5 5 0 0 1 0 6 M19 6a9 9 0 0 1 0 12',quiet:'M3 9v6h4l5 4V5L7 9z M16 9l6 6m0-6-6 6',
 door:'M4 21h16M6 21V4l12-2v19 M14 12h.4',stop:'M5 5h14v14H5z'
}
export const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icon[k]+'"/></svg>'
export function btn(key,k,title,show=false){
 const el=$(key);el.innerHTML=(k?svg(k):'')+(show?'<span>'+title+'</span>':'')
 el.title=title;el.setAttribute('aria-label',title)
}
const album='https://mhmdtaqi.me/review/?lang='+lang+'#nafas/site',plans='https://mhmdtaqi.me/plans/?lang='+lang+'#nafas/',elevation='./?lang='+lang
$('brand').textContent=t('نَفَس','Nafas')
$('projects').setAttribute('aria-label',t('المشاريع','Projects'))
$('modes').setAttribute('aria-label',t('استكشاف نَفَس','Explore Nafas'))
$('toH').textContent=t('المستشفى','Hospital')
$('toT').textContent=t('البرج','Tower')
export function projectLinks(walking){
 const flags='?v=109&lite'+(en?'&en=1':'')
 $('toH').href=walking?'https://mhmdtaqi.me/tour/walk.html'+flags+'&hospital#gate':'https://mhmdtaqi.me/hospital/'+flags+'&home=1#site'
 $('toT').href=walking?'https://mhmdtaqi.me/tour/walk.html'+flags+'#gatefront':'https://mhmdtaqi.me/tour/model.html'+flags+'&home=1#tower'
 $('brand').href=walking?'#walk/shade':'#overview'
 $('brand').title=walking?t('بداية المسار','Start of walk'):t('المشهد العام','Overview')
}
projectLinks(false)
$('home').href='https://mhmdtaqi.me/?lang='+lang+'#nafas';btn('home',t('right','left'),t('المشاريع','Projects'))
$('photos').href=album;$('photos').textContent=t('الصور','Gallery')
$('plans').href=plans+'master';$('plans').textContent=t('المخططات','Plans')
$('elevation').href=elevation;$('elevation').textContent=t('الواجهة','Elevation')
$('lang').textContent=t('EN','عربي')
btn('orbit','cube',t('المجسّم','3D'),true);btn('walk','walk',t('المشي','Walk'),true)
btn('details','more',t('المشروع والفريق','Project & team'))
btn('prev',t('right','left'),t('السابق','Previous'));btn('next',t('left','right'),t('التالي','Next'))
btn('close','close',t('إغلاق','Close'));btn('up','up',t('تكبير','Zoom in'));btn('down','down',t('تصغير','Zoom out'));btn('reset','reset',t('إعادة المشهد','Reset view'))
btn('map','map',t('الخريطة','Map'),true)
$('mini').setAttribute('aria-label',t('خريطة المشي','Walking map'))
const panel=$('panel'),section=panel.querySelector('section')
$('close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close()}
function modal(title,content){
 panel.querySelector('h2').textContent=title;section.innerHTML=content;panel.showModal();panel.scrollTop=0
}
export function guide(state,aerial,enter,rooms,clear,route){
 function places(){
  clear()
  atlas({t,lang,svg,panel,section,state:state(),rooms,tour,modal,aerial,enter,interiors,route})
 }
 function interiors(){
  clear()
  const here=state(),{room}=here,current=currentDrawing(here,tour)
  // Affine registration at the NE return of each printed plan, in full-size sheet pixels.
  const sheets=[
   ['ground',0,1650,876,3084,t('الأرضي','Ground')],['basement',-4,1714,1018,3084,t('السرداب','Basement')],
   ['library',4,1457,744,1542,t('المكتبة','Library')],['media',8,1477,645,1542,t('الاستوديوات','Studios')],
   ['garden',12,1477,744,1542,t('الحديقة','Garden')],['salon',16,1085,744,1542,t('الصالون','Salon')],
   ['panorama',20,1085,744,1542,t('البانوراما','Panorama')],
   ['annex',0,1650,876,3084,t('الجناح النهري','River wing')],
   ['lowerquay',-4,1714,1018,3084,t('الفناء النهري','River courtyard')],
   ['diwan0',0,0,0,440,t('الدفتردار · الأرضي','Daftardar · Ground')],
   ['diwan1',0,0,0,440,t('الدفتردار · الجسر','Daftardar · Bridge')],
   ['plate3',0,305,448,4160,t('الفندق','Hotel')],
   ['arcade',0,0,0,4160,t('رواق الفندق','Hotel arcade')],
   ['plate4',0,0,0,4160,t('شارع السوق','Market street')],
   ['plate5',0,323,480,4160,t('متاجر الضفّة','Waterfront shops')],
   ['terrace',0,0,0,0,t('الساحة النهرية · السطح','River square · Roof')]
  ]
  const open=()=>{panel.close();places()}
  modal(t('داخل الأبنية','Building interiors'),'<div id="sheets"></div><div class="grid" id="others"></div>')
  function row(r,index,menu){
   const b=document.createElement('button')
   if(r===room)b.className='active'
   b.title=r[lang];b.setAttribute('aria-label',r[lang])
   b.innerHTML=(index?'<span>'+index+'</span>':'')+(menu?r[lang]:'')
   b.onclick=()=>{panel.close();enter(undefined,r)}
   return b
  }
  const root=$('sheets')
  root.innerHTML='<div id="floorpick"><strong>'+t('المبنى والطابق','Building & floor')+'</strong><select aria-label="'+t('الطابق','Floor')+'"></select></div><div id="paper"></div><div class="grid" id="roomlist"></div><div id="original"></div><h3>'+t('الفندق والسوق والواجهة النهرية','Hotel, market & waterfront')+'</h3>'
  const select=root.querySelector('select')
  if(current.key==='district')sheets.push(['district',0,0,0,0,current.sheet[lang]])
  for(const [id,level,,,,title] of sheets)select.add(new Option(current.sheet&&current.key===id?current.sheet[lang]:title+(level>0?' · \u2066'+(level>0?'+':'')+level+t(' م',' m')+'\u2069':''),id,false,current.key===id))
  let unmount
  panel.addEventListener('close',()=>unmount?.(),{once:true})
  function sheet(original=false){
   unmount?.();unmount=null
   const [key,l,x,y,h]=sheets.find(s=>s[0]===select.value),pic=$('paper')
   const plate=key.startsWith('plate')||key==='arcade',diwan=key.startsWith('diwan'),src=key==='arcade'?'plate3':key==='annex'?'ground':key==='lowerquay'?'basement':key
   const actions=$('original')
   actions.replaceChildren()
   function action(name,fn){
    const b=document.createElement('button')
    b.textContent=name;b.onclick=fn;actions.append(b)
   }
   if(current.key===key&&current.sheet&&!original){
    unmount=locatedPlan({sheet:current.sheet,state:here,pic,rooms,pick:row,list:$('roomlist'),lang,t,zoom:open})
    action(t('تكبير مخططي','Zoom to my position'),open)
    if(key!=='district'&&key!=='terrace')action(t('اللوحة الأصلية','Project sheet'),()=>sheet(true))
    return
   }
   const [w,height,x0,y0]=({
    terrace:[168,146,0,0],lowerquay:[970,1075,800,1465],diwan0:[486,440,0,0],diwan1:[486,440,0,0],annex:[904,978,817,1310],arcade:[354,386,693,610],plate3:[510,320,208,386],plate4:[545,481,34,428],plate5:[540,420,234,435]
   })[key]||(l>=16?[421,278,x-351,y-109]:[950,651,x-855,y-251])
   pic.style.aspectRatio=w+'/'+height
   const drawing=key==='terrace'?'floor-terrace':key
   pic.innerHTML=diwan||key==='terrace'?'<img alt="" src="data/'+drawing+'.webp" style="width:100%;height:100%;left:0;top:0">':'<img alt="" src="../img/projects/nafas/sheet-'+src+'.webp" style="width:'+(plate?156000:218000)/w+'%;height:'+100*h/height+'%;left:'+(-x0*100/w)+'%;top:'+(-y0*100/height)+'%">'
   $('roomlist').replaceChildren()
   rooms.filter(r=>(r.sheet||r.plan)===key).forEach((r,i)=>{
    const b=row(r,i+1,false)
    const point=({guildpool:[511,474],riverstairs:[256,533],eaststairs:[755,579],archcafe:[798,820],archstore:[798,750],archfoyer:[919,863],hotel:[352,548],hotelgallery:[430,548],courtyardshop:[100,631],looms:[151,686],souqbooks:[331,567],shops:[363,642],foyer:[493,659],foyergate:[487,570],crafts:[588,754],coffee:[671,529],store:[348,499],books:[661,606]})[r.id]
    const [u,v]=key==='terrace'?[r.x-128,-46-r.y]:diwan?[(r.x+201)*6,440-(r.y+118)*6]:point||[x+(r.x-414.2)*10.38,y-(r.y-1)*10.38]
    b.style.left=clampPercent((u-x0)/w)
    b.style.top=clampPercent((v-y0)/height)
    if(r.id==='gallery')b.style.marginLeft='-6px';if(r.id==='weaving')b.style.marginTop='6px'
    pic.append(b);$('roomlist').append(row(r,i+1,true))
   })
   $('original').innerHTML=diwan||key==='terrace'?'<a href="data/'+drawing+'.webp" target="_blank" rel="noopener">'+t('افتح مخطط الجولة','View the walk plan')+'</a>':'<a href="'+plans+src+'">'+t('افتح المخطط الكامل','Open the full drawing')+'</a>'
   if(current.sheet)action(t('مكاني على المخطط','My floor plan'),()=>{select.value=current.key;sheet();panel.scrollTop=0})
  }
  function clampPercent(v){return Math.min(95,Math.max(5,v*100))+'%'}
  select.onchange=()=>sheet();sheet()
  for(const [id,,,,,title] of sheets.slice(7)){
   if(id==='district')continue
   const b=document.createElement('button');b.textContent=title
   b.onclick=()=>{select.value=id;sheet();panel.scrollTop=0}
   $('others').append(b)
  }
  
 }
 function details(){
  clear()
  modal(t('نَفَس  ·  الرصافة','Nafas  ·  Rusafa'),
  '<p>'+t('ممرّات وأفنية مظلّلة تصل شارع الرشيد بضفّة دجلة، بين جسري الشهداء والأحرار.','Shaded passages and courtyards connect Al Rashid Street to the Tigris between Shuhada and Ahrar bridges.')+'</p>'+
  '<div class="grid"><button id="inside">'+svg('door')+t('داخل الأبنية','Interiors')+'</button><a href="'+plans+'master">'+t('المخططات','Plans')+'</a><a href="'+album+'">'+t('معرض الصور','Gallery')+'</a><a href="'+elevation+'">'+t('الواجهة النهرية','Riverfront elevation')+'</a></div>'+
  '<div class="grid"><button id="cityHall">'+t('إطلالة قاعة البانوراما','Panorama hall view')+'</button><a href="https://mhmdtaqi.me/tour/walk.html?v=109&lite'+(en?'&en=1':'')+'#high39">'+t('سطح برج الزمن','Time Tower rooftop')+'</a></div>'+
  '<h3>'+t('فريق التصميم الحضري','Urban design team')+'</h3><p class="names">'+t('أحمد هاشم · تبارك محمد · حوراء حيدر · روان جبار · محمد تقي · ياسين عبد الجبار','Ahmed Hashim · Tabarak Mohammed · Hawraa Haider · Rawan Jabbar · Mohammad Taqi · Yaseen Abduljabbar')+'</p><p>'+t('بإشراف د. ندى عزّام<br>جامعة النهرين · كلية الهندسة · قسم هندسة العمارة','Supervised by Dr. Nada Azzam<br>Al-Nahrain University · College of Engineering · Department of Architecture')+'</p>'+
  '<div class="grid"><a href="https://mhmdtaqi.me/hospital/?lite=1&home=1'+(en?'&en=1':'')+'#site">'+t('مستشفى العمود الفقري','Spine hospital')+'</a><a href="https://mhmdtaqi.me/tour/model.html?lite=1&home=1'+(en?'&en=1':'')+'#tower">'+t('برج الزمن','Time Tower')+'</a></div>'+
  '<p class="note">'+t('المجاورات مبنيّة على خرائط مفتوحة. بعض الارتفاعات والواجهات والأثاث تقديرية. مشاهد بغداد البعيدة تصوّرات مولّدة.','Surroundings use mapped footprints. Some heights, façades and furnishings are illustrative. The distant skyline uses generated imagery.')+'</p><p class="note" dir="ltr"><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors · ODbL</a><br><a href="https://github.com/microsoft/GlobalMLBuildingFootprints">Microsoft Global ML Building Footprints</a> · <a href="https://cdla.dev/permissive-2-0/">CDLA Permissive 2.0</a></p>')
  $('inside').onclick=interiors
  $('cityHall').onclick=()=>{panel.close();enter(undefined,rooms.find(r=>r.id==='panorama'))}
  if(state().walk)$('inside').nextElementSibling.onclick=showPlans
 }
 function showPlans(e){
  if(!state().walk||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault();interiors()
 }
 $('plans').onclick=showPlans
 $('details').onclick=details;$('map').onclick=places;$('mini').onclick=places
 $('walk').onclick=()=>state().walk?interiors():enter()
 $('enter').onclick=()=>state().walk?interiors():enter()
}
