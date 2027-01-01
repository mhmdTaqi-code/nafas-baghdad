import {isPaused,savePause} from '../review/motion.js?v=91'
const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',lang=en?'en':'ar'
const t=(a,b)=>en?b:a,word=(id,a,b)=>$(id).textContent=t(a,b)
const link=(id,href,a,b)=>{word(id,a,b);$(id).href=href}
const label=(id,a,b)=>{$(id).title=t(a,b);$(id).setAttribute('aria-label',t(a,b))}
const plans='https://mhmdtaqi.me/plans/?lang='+lang+'#nafas/',album='https://mhmdtaqi.me/review/?lang='+lang+'#nafas/'
document.documentElement.lang=lang;document.documentElement.dir=en?'ltr':'rtl'
document.title=t('نَفَس · واجهة الرصافة النهرية','Nafas · Rusafa riverfront')
link('back','https://mhmdtaqi.me/?lang='+lang+'#nafas','محمد تقي','Mohammed Taqi')
link('model','model.html?lang='+lang,'المجسّم','3D')
word('names','أحمد هاشم · تبارك محمد · حوراء حيدر · روان جبار · محمد تقي · ياسين عبد الجبار','Ahmed Hashim · Tabarak Mohammed · Hawraa Haider · Rawan Jabbar · Mohammad Taqi · Yaseen Abduljabbar')
link('album',album+'site','الصور','Gallery')
link('plans',plans+'master','المخططات','Plans')
link('language','?lang='+(en?'ar':'en'),'EN','عربي')
link('sheets',plans+'board','اللوحات الست','All six boards')
link('book','https://mhmdtaqi.me/portfolio/?lang='+lang+'#3','ملف الأعمال','Portfolio')
word('place','الرصافة، بغداد   /   تصميم حضري','Al Rusafa, Baghdad   /   Urban design')
word('title','نَفَس','Nafas')
word('story','من شارع الرشيد، تنفتح أزقّة السوق على أفنية مظلّلة تقود إلى دجلة. وعلى امتداد نحو ٩٥٠ متراً بين جسرين، يتحوّل سطح الجناح النهري إلى حديقة تطلّ على الماء.','From Al Rashid Street, market lanes open into shaded courtyards leading to the Tigris. Along a 950-metre stretch between two bridges, the roof of the river pavilion becomes a public garden overlooking the water.')
word('name','الواجهة النهرية','Riverfront')
word('tip','اسحب الواجهة أو اختر جزءاً من الشريط','Drag the elevation or select a detail below')
word('route','من الرشيد إلى دجلة','Al Rashid to the Tigris')
word('team','فريق التصميم الحضري · جامعة النهرين','Urban design team · Al-Nahrain University')
word('tutor','بإشراف د. ندى عزّام','Supervised by Dr. Nada Azzam')
label('scrub','موضعك على الواجهة','Position on the elevation')
label('window','الواجهة كاملة، استخدم السهمين للتنقّل','Full elevation, use the arrow keys to move')
label('plus','تكبير','Zoom in');label('minus','تصغير','Zoom out');label('reset','القياس الأساسي','Reset zoom')
label('expand','توسيع العرض','Expand viewer')
const frame=$('window'),line=$('line'),base='../img/projects/nafas/',scrub=$('scrub'),lens=$('lens')
const images=[],buttons=[],levels=[1,1.5,2,3,4]
let pos=0,y=0,scale=0,span=0,w=0,h=0,tile=0,height=0,direction=1,drag,last=0,raf=0,visible=false,paused=isPaused()
for(let i=0;i<6;i++){
 const file=base+'river-'+(i+1),small=new Image(),img=new Image(),btn=document.createElement('button')
 img.alt=small.alt='';img.draggable=false;img.decoding='async'
 img.dataset.file=file;small.src=file+'-mini.webp'
 img.src=small.src;images.push(img)
 img.onerror=()=>{if(img.dataset.suffix!=='.webp'){img.dataset.suffix='.webp';img.src=file+'.webp'}}
 $('mini').append(small);line.append(img)
 btn.textContent='0'+(i+1)
 btn.setAttribute('aria-label',t('الجزء ','Part ')+(i+1))
 btn.onclick=()=>{pause(true);pos=span?((i+.5)*tile-w/2)/span:0;y=height-h;draw()}
 $('numbers').append(btn);buttons.push(btn)
}
const clamp=(v,max)=>Math.min(max,Math.max(0,v))
let section=-1,range=''
function draw(){
 pos=clamp(pos,1);y=clamp(y,height-h)
 const x=span*pos
 line.style.transform='translate3d('+(-x)+'px,'+(-y)+'px,0)'
 const a=clamp(Math.floor((x+w/2)/tile),5)
 if(section!==a){
  section=a
  buttons.forEach((btn,i)=>btn.setAttribute('aria-current',String(i===a)))
 }
 scrub.value=Math.round(10000*pos)
 lens.style.left=(100*x/(6*tile))+'%'
}
let refresh
function loadVisible(){
 clearTimeout(refresh)
 refresh=setTimeout(quality,130)
}
function quality(){
 // Load the detailed tiles only near the visible slice.
 const first=Math.floor(pos*span/tile),last=Math.floor((pos*span+w-1)/tile)
 images.forEach((img,i)=>{
  const suffix=i>=first-1&&i<=last+1?'.webp':'-mini.webp'
  if(img.dataset.suffix===suffix)return
  img.dataset.suffix=suffix
  img.src=img.dataset.file+suffix
 })
}
function resize(level=scale){
 const center=tile?(pos*span+w/2)/(6*tile):0
 const v=height?(y+h/2)/height:.8
 const zoomIn=level>scale
 w=frame.clientWidth;h=frame.clientHeight
 scale=level
 tile=Math.max(Math.ceil(w/6),Math.round(h*6100/2268*levels[scale]))
 height=Math.max(h,tile*2268/6100)
 span=tile*6-w
 line.style.width=(6*tile)+'px';line.style.height=height+'px'
 pos=span?(center*6*tile-w/2)/span:0
 y=zoomIn ? height-h : height*v-h/2
 frame.classList.toggle('zoomed',scale>0)
 lens.style.width=(100*w/(tile*6))+'%'
 $('reset').textContent=levels[scale]+'×'
 $('minus').disabled=scale===0;$('plus').disabled=scale===levels.length-1
 draw();quality()
}
function tick(now){
 const dt=last?Math.min(60,now-last):0
 last=now
 pos+=direction*dt/(1000*Math.max(30,span/Math.min(w*.075,86)))
 if(pos>=1||pos<=0)direction=pos>=1?-1:1
 draw()
 const next=Math.floor(pos*span/tile)+'-'+Math.floor((pos*span+w)/tile)
 if(next!==range){range=next;quality()}
 raf=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(raf);last=0
 if(!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick)
 label('play',paused?'تشغيل الحركة':'إيقاف الحركة',paused?'Play motion':'Pause motion')
 $('play').querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8Z':'M8 5v14M16 5v14')
}
function pause(on){paused=on;sync();quality()}
$('play').onclick=()=>{pause(!paused);savePause(paused)}
for(const [id,step] of [['plus',1],['minus',-1],['reset',0]]){
 $(id).onclick=()=>{pause(true);resize(step?clamp(scale+step,levels.length-1):0)}
}
$('expand').onclick=()=>{
 const on=document.body.classList.toggle('enlarged')
 $('expand').setAttribute('aria-pressed',String(on))
 label('expand',on?'رجوع':'توسيع العرض',on?'Exit expanded view':'Expand viewer')
 for(const el of document.querySelectorAll('header,.intro,.chapters,footer'))el.inert=on
 resize()
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('enlarged'))$('expand').click()
})
frame.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault();pause(true)
 if(e.key==='ArrowUp'||e.key==='ArrowDown')y+=(e.key==='ArrowUp'?-1:1)*h*.32
 else pos+=(e.key==='ArrowLeft'?-1:1)*w*.35/span
 draw();quality()
}
frame.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 pause(true);drag=[e.clientX,e.clientY,pos,y];frame.setPointerCapture(e.pointerId)
}
frame.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 pos=drag[2]+(drag[0]-e.clientX)/span
 y=drag[3]+drag[1]-e.clientY;draw();loadVisible()
}
frame.onlostpointercapture=()=>{drag=null;quality()}
scrub.oninput=()=>{paused=true;pos=Number(scrub.value)/10000;sync();draw();loadVisible()}
scrub.onchange=quality
frame.ondblclick=()=>{pause(true);resize(scale?0:2)}
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>pause(e.matches))
document.addEventListener('visibilitychange',sync)
resize();sync()
new ResizeObserver(()=>resize()).observe(frame)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(frame)
const sections=[
 ['arcade','دراسة النسيج','Reading Rusafa','تبدأ الدراسة من استعمالات الأرض، ونسب البناء والفراغ، وأثر التظليل في حياة الشارع.','Land use, built density and the shade cast by arcades shape the reading of the neighbourhood.'],
 ['waterfront','المخطط العام','Masterplan','تربط المحاور العرضية شارع الرشيد بالضفّة، ويصل الممشى الطولي الساحات ببعضها.','Cross routes connect Al Rashid Street to the bank. The long promenade links a sequence of squares.'],
 ['fountain','الأروقة والأفنية','Courtyards','يستريح المارّة حول حوض الماء، وتدخل أشعّة الشمس بين فتحات المظلّة.','The canopy filters sunlight onto shaded seats at the edge of a courtyard pool.'],
 ['brick','شارع السوق','Market street','يحيط الطابوق المفرّغ بالشرفات، وتبقى واجهات المحال مفتوحة على الممرّ.','Perforated brick encloses the balconies above shopfronts open to the lane.'],
 ['landscape','حافّة النهر','The river edge','مسار علوي فوق الجناح يصل إلى الحديقة، ومسار ثانٍ ينزل بالمصاطب نحو الماء.','One route crosses the pavilion roof to the garden. Another steps down towards the water.'],
 ['court','مركز التراث الثقافي','Heritage centre','يقود الفناء إلى القاعات والمكتبة، وتتدرّج شرفات المركز باتجاه دجلة.','The courtyard leads into the halls and library. Terraces step down towards the Tigris.']
]
const data=await fetch('../studies.json?v=95').then(r=>r.json())
for(const [i,[id,ar,eng,aa,bb]] of sections.entries()){
 const shot=data.nafas.renders.find(s=>s.id===id)
 const article=document.createElement('article')
 article.innerHTML='<a href="'+album+id+'"><img loading="lazy" decoding="async" alt="'+t(shot.labelAr,shot.label)+'" src="..'+shot.small+'" srcset="..'+shot.small+' 960w, ..'+shot.url+' '+(id==='landscape'?3840:id==='waterfront'?1408:1280)+'w" sizes="(max-width:720px) 93vw, (max-width:960px) 46vw, 31vw"></a><div class="bar"><h3><b>0'+(i+1)+'</b>'+t(ar,eng)+'</h3><a href="'+plans+'plate'+(i+1)+'">'+t('اللوحة','Board')+' ↗</a></div><p>'+t(aa,bb)+'</p>'
 $('chapters').append(article)
}
