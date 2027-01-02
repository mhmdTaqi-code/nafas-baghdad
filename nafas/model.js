import * as T from 'three'
import {OrbitControls} from '../tour/OrbitControls.js'
import {isPaused,savePause} from '../review/motion.js'
import {change,sound,walked,watch} from '../tour/sound.js?nf=2'
import {liftStop} from './atlas.js'
import {sheetAt,districtMap} from './floorplans.js'
import {markers} from './markers.js'
import {guided} from './guided.js'
import {courtLanding} from './court.js'
import {buildings,label,title,levelName} from './circulation.js'
import {build,walkGrid} from './site.js'
import {guide,projectLinks,btn,$,en,lang,t,svg,tour} from './guide.js'
const body=document.body,view=$('view'),panel=$('panel')
const audio=()=>btn('audio',sound().on?'volume':'quiet',sound().on?t('كتم الصوت','Mute'):t('تشغيل الصوت','Sound on'))
watch(audio);audio();$('audio').onclick=()=>change('on',!sound().on)
const mobile=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=T.MathUtils.clamp,V=(...a)=>new T.Vector3(...a),lerp=T.MathUtils.lerp
let furniture,gpu,orbit,scene,camera,world,rooms=[],stop=0,room=null,walk=false,paused=isPaused(),changed=true,glide=null,drift=0,base=0
let hintTimer,prevTime=0,last=0,scale=1,look=null,axis=null,cruise=false,hold=0,heading=0,pitch=0,position=V(),speed=V(),steps=0,grid,miniPlan=null,seq=0
const keys=new Set(),levels=new Map()
const pilot=guided(),mark=markers(aerial,enter)
let service,scope='walk',feet=0,siteGrid
const grids=new Map()
const atStop=id=>Math.max(0,tour.findIndex(s=>s.id===id))
function loadFloor(key){
 if(!levels.has(key)){
  levels.set(key,(key==='walk'?world.load():walkGrid(key)).then(g=>{grids.set(key,g);return g}).catch(e=>{levels.delete(key);throw e}))
 }
 return levels.get(key)
}
// Request the floor on approach, before reaching its landing. A lift always
// awaits its selected floor. Neighbour prefetch never holds up a street visit.
let lastProbeX=Infinity,lastProbeY=Infinity,lastProbeZ=Infinity,nextProbe=0
function nearbyPlans(x,y,z){
 const now=performance.now()
 if(now<nextProbe&&Math.abs(x-lastProbeX)+Math.abs(y-lastProbeY)+Math.abs(z-lastProbeZ)<2)return
 lastProbeX=x;lastProbeY=y;lastProbeZ=z;nextProbe=now+2800
 function warm(key){if(!levels.has(key))loadFloor(key).catch(()=>{})}
 if(x>108&&x<325&&y< -39&&y> -180)warm('terrace')
 if(x>313&&x<421&&y< -19&&y> -162&&z<1.2)warm('level-4')
 for(const c of buildings){
  if((x-c.x)**2+(y-c.y)**2>25*25)continue
  c.z.forEach((height,j)=>{if(Math.abs(z-height)<4.42)warm(levelName(c,j))})
 }
}
let gettingRooms
// Room construction, signs and sliding-door batches share the frame with
// camera movement. Yield between wings, never expose a partial door set.
async function assemble(work){
 let until=performance.now()+4
 for(;;){
  const step=work.next()
  if(step.done)return step.value
  if(mobile&&performance.now()>=until){
   await new Promise(resolve=>setTimeout(resolve,12))
   until=performance.now()+4
  }
 }
}
function fittings(){
 if(!gettingRooms)gettingRooms=Promise.all([import('./furnish.js'),import('./access.js')]).then(async([{fitRooms},{access}])=>{
  furniture=await assemble(fitRooms(scene,null,world.wood,()=>{changed=true}))
  service=await assemble(access(scene,callLift))
  changed=true;gpu.shadowMap.needsUpdate=true
 }).catch(e=>{gettingRooms=null;throw e})
 return gettingRooms
}
let miniSize=0
function setMap(key,area){
 miniSize=0
 scope=key;grid=area
}
function stairToe(x,y){
 return (x>136&&x<151&&y> -76&&y< -67)||(x>276&&x<292&&y> -93&&y< -82)
}
function walkHeight(x,y,z){
 if((scope==='walk'||scope==='terrace')&&z<.85&&stairToe(x,y)){
  const roof=grids.get('terrace')?.floor(x,y)
  if(roof>.2&&roof<1.2)return roof
  if(scope==='terrace'&&z<.4&&roof< -5)return siteGrid.floor(x,y)
 }
 return service.floor(x,y,z,grid)
}
function changeCourt(){
 const {x,y}=position
 if(stairToe(x,y)){
  const roof=grids.get('terrace')
  const up=scope==='walk'&&feet>.2&&feet<.85&&roof&&Math.abs(feet-roof.floor(x,y))<.01
  if(up||(scope==='terrace'&&feet<.2)){
   setMap(up?'terrace':'walk',up?roof:siteGrid)
   const id=up?(x<200?'roofgarden':'eastgarden'):(x<200?'riverstairs':'eaststairs')
   room=rooms.find(r=>r.id===id);stop=atStop('theatre');refresh()
   return
  }
 }
 const key=courtLanding(scope,position.x,position.y,feet)
 if(!key||!grids.has(key))return
 const lower=key==='level-4'
 setMap(key,grids.get(key))
 const id=lower?(position.y< -62?'rivergarden':'courtpool'):(position.y< -85?'quaywalk':'annex')
 room=rooms.find(r=>r.id===id)
 stop=atStop('rivercourt');refresh()
}
function landed(c,i){
 const key=levelName(c,i)
 if(scope===key)return
 const area=grids.get(key)
 if(!area)return
 setMap(key,area)
 const name=c.id==='D'?(i?'diwanbridge':'diwanentry'):c.id==='H'?(i?'hotelgallery':'hotel'):['restaurant','lobby','library','digital','garden','salon','panorama'][i]
 room=rooms.find(k=>k.id===name);stop=atStop(c.id==='D'?'diwan':c.id==='H'?'hotel':'heritage')
 $('ride').hidden=true;refresh()
 hint(label(c,i)+'  ·  '+t(...title(c,i)))
}
function callLift(g){
 if(!g||service.travelling||panel.open)return
 clearMotion()
 const {c,i}=g
 const ch=panel.querySelector('section')
 panel.querySelector('h2').textContent=t('المصعد','Lift')+'  '+c.id+'   ·   '+label(c,i)
 ch.innerHTML='<p class="liftIntro">'+t('اختر الطابق','Select a floor')+'</p><div class="liftSelect"></div>'
 const list=ch.lastElementChild
 c.z.forEach((z,k)=>{
  const b=document.createElement('button')
  b.innerHTML='<b dir="ltr">'+label(c,k)+'</b><span>'+t(...title(c,k))+'</span>'
  b.disabled=k===i
  if(k===i)b.innerHTML+='<i>'+t('هنا','Here')+'</i>'
  b.onclick=async()=>{
   if(list.inert)return
   list.inert=true
   try{
    await loadFloor(levelName(c,k))
    if(!panel.open||!b.isConnected)return
    panel.close();clearMotion();$('ride').hidden=false;$('ride').disabled=true
    $('ride').textContent=label(c,i)+'  '+(k>i?'↑':'↓')+'  '+label(c,k)+'   ·   '+t(...title(c,k))
    service.trip(g,k,position,heading)
    body.classList.add('riding');changed=true
   }catch{
    ch.firstElementChild.textContent=t('تعذّر تحميل الطابق. جرّب مرة ثانية.','Floor unavailable. Try again.')
   }finally{list.inert=false}
  }
  list.prepend(b)
 })
 panel.showModal();panel.scrollTop=0
}
$('ride').onclick=()=>callLift(service.inCar)
function tickService(dt){
 if(!walk)return
 if(service.travelling){
  heading=service.ride(dt,position,landed)
  feet=position.z;pitch=lerp(pitch,-.026,1-Math.exp(-dt*4))
  aim(0)
  if(!service.travelling){body.classList.remove('riding');$('ride').disabled=false}
 }else{
  move(last+dt*1000,dt)
  nearbyPlans(position.x,position.y,feet)
  changeCourt()
  if(service.update(position,dt,true,landed))changed=true
  if(!!service.inCar===$('ride').hidden){
   $('ride').hidden=!service.inCar
   $('ride').textContent=t('اختيار الطابق','Choose a floor')
  }
 }
}
function exitRide(){
 service?.reset();body.classList.remove('riding');$('ride').hidden=true;$('ride').disabled=false
}
function hint(msg){
 clearTimeout(hintTimer);$('hint').textContent=msg;$('hint').style.opacity=1
 hintTimer=setTimeout(()=>$('hint').style.opacity=0,4200)
}
function pause(value){
 paused=value
 btn('auto',paused?'play':'pause',paused?t('حرّك المشهد','Start orbit'):t('إيقاف الحركة','Pause orbit'))
}
function refresh(){
 body.classList.toggle('walking',walk)
 projectLinks(walk)
 for(const name of ['orbit','walk']){
  const selected=walk===(name==='walk');$(name).classList.toggle('selected',selected);$(name).setAttribute('aria-pressed',selected)
 }
 $('edition').textContent=room?t('نَفَس · الرصافة','NAFAS, RUSAFA'):'\u2066'+String(stop+1).padStart(2,'0')+' / '+tour.length+'\u2069   ·   '+t('نَفَس، بغداد','NAFAS, BAGHDAD')
 $('title').textContent=(room||tour[stop])[lang]
 btn('enter',walk?'door':'walk',walk?t('الأبنية','Buildings'):t('امشِ هنا','Walk here'),true)
 pause(paused);changed=true
 const h=walk?(room?'inside/'+room.id:'walk/'+tour[stop].id):tour[stop].id
 history.replaceState(null,'','#'+h);$('lang').href='?lang='+t('en','ar')+'#'+h
}
function clearMotion(){
 pilot.stop();keys.clear();speed.set(0,0,0);axis=null;hold=0;look=null;run(false)
}
function aerial(i=stop,animate=true){
 ++seq;exitRide();clearMotion();room=null;$('meter').hidden=true
 stop=(i+tour.length)%tour.length
 const s=tour[stop],portrait=camera.aspect<.88
 const d=s.d*(portrait?(stop===0?1.13:1.46):1),a=portrait&&stop===0?-1.08:s.a,e=portrait&&stop===0?.8:s.h
 const q=V(s.X,s.Y,s.Z),p=q.clone().add(V(Math.sin(a)*Math.cos(e),-Math.cos(a)*Math.cos(e),Math.sin(e)).multiplyScalar(d))
 orbit.enabled=true;camera.fov=portrait?58:44;camera.near=.42;camera.far=4700;camera.updateProjectionMatrix()
 if(!reduced&&animate&&!walk){
  glide={start:performance.now(),from:camera.position.clone(),at:orbit.target.clone(),p,q}
  world.fly(camera,p,q)
 }
 else{glide=null;world.fly();camera.position.copy(p);orbit.target.copy(q);orbit.update()}
 base=a;drift=0;walk=false;refresh()
}
async function enter(i=stop,r=null){
 const id=++seq
 clearMotion();$('meter').hidden=false
 const s=r||tour[i],local=r&&(r.level||r.zone)
 if(r)i=atStop(r.plan?.startsWith('diwan')?'diwan':r.sheet==='lowerquay'||r.id==='quaywalk'?'rivercourt':r.plan==='plate3'?'hotel':r.plan==='plate4'?'market':r.plan==='plate5'?'theatre':'heritage')
 let area,entry
 try{
  const warm=world.prepare(V(s.x,s.y,r?.level||0))
  const [outside]=await Promise.all([loadFloor('walk'),fittings(),warm])
  area=siteGrid=outside
  if(id!==seq)return
  if(local){
   const name=r.zone||'level'+r.level
   area=await loadFloor(name)
  }
  if(id!==seq)return
  entry=area.safe(s.x,s.y,furniture.blocked)
 }catch(e){
  if(id!==seq)return
  if(!body.classList.contains('ready'))throw e
  hint(t('تعذّر فتح الوجهة. اخترها مجدداً للمحاولة.','Could not open this destination. Select it again to retry.'))
  return
 }finally{
  if(id===seq)$('meter').hidden=true
 }
 const [x,y,z]=entry
 exitRide();feet=z;setMap(local?(r.zone||'level'+r.level):'walk',area);room=r;walk=true;stop=i;glide=null;orbit.enabled=false
 position.set(x,y,z);heading=s.angle;pitch=s.pitch??(s.id==='shade'?.27:s.id==='shuhada'?.19:s.id==='overview'?.1:-.025);steps=0
 camera.fov=camera.aspect<.88?76:67;camera.near=.062;camera.far=2450;camera.updateProjectionMatrix()
 nearbyPlans(x,y,z)
 service.update(position,0,true,landed);refresh();aim(0)
 if(!reduced)hint(mobile?t('اسحب للنظر وثبّت ↑ ثانيتين للركض','Drag to look · Hold ↑ 2s to run'):t('اسحب للنظر وامشِ بالأسهم أو WASD','Drag to look · Arrows or WASD to move'))
}
function run(v){
 cruise=v;body.classList.toggle('cruise',v)
 $('knob').innerHTML=svg(v?'stop':'walk');$('knob').style.transform='none'
 $('run').textContent=v?t('اضغط للتوقف','Tap to stop'):t('ثبّت ↑ ثانيتين','Hold ↑ for 2s')
}
function aim(bob){
 camera.position.set(position.x,position.y,position.z+1.62+bob)
 camera.lookAt(camera.position.x+Math.sin(heading)*Math.cos(pitch),camera.position.y+Math.cos(heading)*Math.cos(pitch),camera.position.z+Math.sin(pitch))
 const map=sheetAt(scope,position.x,position.y),mini=$('mini'),img=mini.firstElementChild
 if(miniPlan!==map){
  miniSize=0;miniPlan=map;img.src=map.src
  mini.classList.toggle('indoors',map!==districtMap)
  mini.setAttribute('aria-label',map===districtMap?t('خريطة المشي','Walking map'):t(map.ar,map.en))
 }
 const dim=miniSize||mini.clientWidth,units=dim/map.diameter,[mx,my,mw,mh]=map.bounds
 if(!miniSize){img.style.width=mw*units+'px';img.style.height=mh*units+'px';miniSize=dim}
 const tx=dim/2-(position.x-mx)*units,ty=dim/2-(mh+my-position.y)*units
 img.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px)'
 $('mini').lastElementChild.style.transform='rotate('+heading+'rad)'
 changed=true
}
function guideTo(x,y){
 if(!walk||service.travelling)return false
 const ok=pilot.start(grid,position,x,y,furniture.blocked,cruise)
 if(!ok)return false
 run(true)
 $('run').textContent=t('إيقاف المسار','Stop route')
 return true
}
function move(now,dt){
 if(pilot.active){
  const result=pilot.tick(dt,position,feet,heading,walkHeight,furniture.blocked,!look,true)
  heading=result.angle;feet=result.z;position.z=lerp(position.z,feet,1-Math.exp(-dt*19))
  steps+=result.dist
  walked(result.dist,dt,now,()=>room?'hall':'pave',.19)
  if(!pilot.active){
   run(false)
   if(result.stall)hint(t('الممر مسدود. اختر نقطة أقرب.','Path blocked. Choose a closer point.'))
  }
  aim(reduced||!pilot.active?0:Math.sin(steps*7.6)*.014)
  return
 }
 const forward=keys.has('KeyW')||keys.has('ArrowUp')
 let x=axis?.x||Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 let y=axis?.y||Number(forward)-Number(keys.has('KeyS')||keys.has('ArrowDown'))
 if(y>.79&&!cruise){
  if(!hold)hold=now
  if(now-hold>=2000)run(true)
 }else hold=0
 if(cruise)y=1
 const v=(cruise||keys.has('ShiftLeft')||keys.has('ShiftRight')?5.05:1.82)/Math.max(1,Math.hypot(x,y))
 const c=Math.cos(heading),s=Math.sin(heading),k=1-Math.exp(-dt*14)
 speed.x=lerp(speed.x,(x*c+y*s)*v,k);speed.y=lerp(speed.y,(y*c-x*s)*v,k)
 if(speed.lengthSq()<.0003&&!x&&!y){if(speed.lengthSq()){speed.set(0,0,0);aim(0)}return}
 const n=1+Math.floor(speed.length()*dt/.074)
 let moved=0,z=feet
 for(let a=0;a<n;a++){
  for(const dim of ['x','y']){
   const d=speed[dim]*dt/n
   if(Math.abs(d)<.000001)continue
   position[dim]+=d
   const next=walkHeight(position.x,position.y,z)
   if(Math.abs(next-z)>.34||furniture.blocked(position.x,position.y,next))position[dim]-=d
   else{z=next;moved+=Math.abs(d)}
  }
 }
 if(cruise&&moved<dt*.12){run(false);hold=0}
 feet=z;position.z=lerp(position.z,z,1-Math.exp(-dt*19));steps+=Math.min(moved,speed.length()*dt)
 walked(Math.min(moved,speed.length()*dt),dt,now,()=>room?'hall':'pave',.19)
 aim(reduced?0:Math.sin(steps*7.6)*Math.min(.017,speed.length()*.007))
}
function jump(id){
 const [a,b]=id.replace(/^#/,'').split('/')
 if(a==='inside'){
  const [,core,num]=/^lift-([A-Z])-(\d+)$/.exec(b)||[]
  const c=core&&buildings.find(k=>k.id===core)
  const r=c&&c.z[+num]!=null?liftStop(c,+num,t):rooms.find(k=>k.id===(b==='gateway'?'portal':b))||rooms[0]
  if(r)return enter(stop,r)
 }
 const i=tour.findIndex(k=>k.id===(a==='walk'?b:a))
 if(a==='walk')return enter(i<0?atStop('shade'):i)
 aerial(Math.max(i,0),false)
}
$('orbit').onclick=()=>aerial()
$('reset').onclick=()=>walk?enter(stop,room):aerial(stop,false)
$('prev').onclick=()=>aerial(stop-1);$('next').onclick=()=>aerial(stop+1)
$('auto').onclick=()=>{base=Math.atan2(camera.position.x-orbit.target.x,orbit.target.y-camera.position.y);drift=0;pause(!paused);savePause(paused)}
function zoom(k){
 world.fly();glide=null;camera.position.sub(orbit.target).multiplyScalar(k).add(orbit.target);orbit.update()
}
$('up').onclick=()=>zoom(.72);$('down').onclick=()=>zoom(1.39)
const pad=$('pad')
function stick(e){
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width*.5)/(r.width*.32),y=-(e.clientY-r.top-r.height*.5)/(r.height*.32),n=Math.max(1,Math.hypot(x,y))
 axis={id:e.pointerId,x:x/n,y:y/n}
 $('knob').style.transform='translate('+axis.x*32+'px,'+(-axis.y*32)+'px)'
}
pad.onpointerdown=e=>{
 if(axis)return
 pad.setPointerCapture(e.pointerId)
 if(cruise){clearMotion();return}
 stick(e)
}
pad.onpointermove=e=>{if(axis?.id===e.pointerId)stick(e)}
pad.onlostpointercapture=e=>{if(axis?.id===e.pointerId){axis=null;hold=0;$('knob').style.transform='none'}}
pad.onpointercancel=clearMotion
view.onpointerdown=e=>{
 if(!walk||look)return
 view.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}
}
view.onpointermove=e=>{
 if(!walk||look?.id!==e.pointerId)return
 heading-=(e.clientX-look.x)*.0043;pitch=clamp(pitch+(e.clientY-look.y)*.0043,-1.32,1.42)
 look.x=e.clientX;look.y=e.clientY;aim(0)
}
view.onlostpointercapture=e=>{if(e.pointerId===look?.id)look=null}
addEventListener('keydown',e=>{
 if(panel.open||service?.travelling||!walk||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Escape'||e.code==='Space'&&cruise){clearMotion();e.preventDefault();return}
 if(!/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code))return
 if(cruise&&!e.repeat)clearMotion()
 keys.add(e.code);e.preventDefault()
})
addEventListener('keyup',e=>{keys.delete(e.code);if(['ArrowUp','KeyW'].includes(e.code))hold=0})
addEventListener('blur',clearMotion)
document.addEventListener('visibilitychange',()=>{clearMotion();changed=true})
function resize(){
 miniSize=0
 const w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.updateProjectionMatrix()
 const pixel=Math.min(devicePixelRatio,mobile?1.6:1.65,Math.sqrt((mobile?1180000:2330000)/(w*h)))
 // Resize both dimensions and the pixel ratio in one buffer allocation.
 gpu.setDrawingBufferSize(w,h,pixel*scale);changed=true
}
let slow=0,good=0,lastDraw=0,lastMotion=0,travelScale=1
function adapt(delta){
 // A sustained 150–400 ms frame is exactly when the phone needs help.
 // Learn the moving resolution independently of the still-frame buffer.
 if(mobile){
  if(delta<=0||delta>1400)return
  if(delta>43){slow+=delta>100?3:1;good=0}
  else{slow=Math.max(0,slow-1);if(delta<30)good++}
  if(slow>=3){
   travelScale=Math.max(.49,travelScale*(delta>100?.73:.87));slow=0
  }else if(good>=48){travelScale=Math.min(1,travelScale+.08);good=0}
  if(scale!==travelScale){scale=travelScale;resize()}
  return
 }
 if(delta>350)return
 const high=walk?(mobile?36:45):59,low=walk?24:51
 if(delta>high){slow++;good=0}
 else{
  slow=Math.max(0,slow-1)
  if(delta<low)good++
 }
 const floor=mobile?.68:.72
 if(slow>=(mobile?7:17)&&scale>floor){scale=Math.max(floor,scale-(mobile?.12:.1));resize();slow=0}
 if(good>=(mobile?72:161)&&scale<1){scale=Math.min(1,scale+.08);resize();good=0}
}
function orbitFit(){
 const eye=glide?.p||camera.position,target=glide?.q||orbit.target
 if(!gettingRooms&&eye.z<126&&eye.distanceTo(target)<195)fittings().catch(console.warn)
 service?.update(camera.position,0,false,landed)
}
function draw(now){
 requestAnimationFrame(draw)
 if(document.hidden||panel.open)return
 const dt=Math.min(.08,(now-last)/1000)
 if((now-last)<(walk||mobile?15:32))return
 if(walk)tickService(dt)
 else if(glide){
  const {p,q,start,from,at}=glide,k=clamp((now-start)/1550,0,1),f=k*k*(3-2*k)
  camera.position.lerpVectors(from,p,f)
  camera.position.z+=Math.sin(f*Math.PI)*Math.min(145,p.distanceTo(from)*.22)
  orbit.target.lerpVectors(at,q,f)
  orbit.update();if(k===1){glide=null;world.fly()}
 }else if(!paused){
  drift+=dt*.18
  const a=base+Math.sin(drift)*.24,d=Math.hypot(camera.position.x-orbit.target.x,camera.position.y-orbit.target.y)
  camera.position.x=orbit.target.x+Math.sin(a)*d;camera.position.y=orbit.target.y-Math.cos(a)*d;orbit.update()
 }
 last=now
 const moving=walk?!!(axis||look||keys.size||cruise||pilot.active||service?.travelling):!!(orbiting||glide||!paused)
 if(!changed){
  if(!mobile||!moving||now-prevTime>300)prevTime=0
  // Avoid reallocating the canvas between intermittent touch events.
  if(scale<1&&!moving&&now-lastMotion>(mobile?330:0)){scale=1;resize();slow=good=0}
  else if(reduced||!world.visibleWater||now-lastDraw<(mobile?54:41))return
 }else{
  if(moving||!mobile)lastMotion=now
  // A buffer resize clears the canvas. Do it before drawing this frame.
  if(mobile&&moving&&!prevTime&&scale!==travelScale){scale=travelScale;resize()}
  if(prevTime&&(mobile?moving:walk))adapt(now-prevTime)
  if(mobile&&!moving&&scale<1&&now-lastMotion>330){scale=1;resize()}
 }
 lastDraw=now
 prevTime=changed&&(!mobile||moving)?now:0
 changed=false
 if(!walk)orbitFit()
 world.frame(camera,orbit.target,walk,now*.001);furniture?.frame(camera,world.furnitureVisible);gpu.render(scene,camera);mark(camera,stop,walk,!!glide)
}
let orbiting=false
async function init(){
 $('status').textContent=t('من شارع الرشيد إلى دجلة','Al Rashid Street to the Tigris')
 gpu=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:mobile?'high-performance':'low-power',alpha:false})
 gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=.92
 scene=new T.Scene();camera=new T.PerspectiveCamera(44,1,.1,4700);camera.up.set(0,0,1);camera.position.set(0,-500,400)
 orbit=new OrbitControls(camera,view);orbit.screenSpacePanning=false;orbit.minDistance=6;orbit.maxDistance=1650
 orbit.maxPolarAngle=Math.PI*.48;orbit.minPolarAngle=.03;orbit.rotateSpeed=.6
 orbit.addEventListener('change',()=>{changed=true})
 orbit.addEventListener('start',()=>{if(!walk){orbiting=true;glide=null;world?.fly();pause(true)}})
 orbit.addEventListener('end',()=>{orbiting=false})
 resize();addEventListener('resize',()=>{resize();if(walk)aim(0)})
 const roster=import('./rooms.js')
 const closeStart=/^#(?:walk|inside)\//.test(location.hash)
 world=await build(gpu,scene,p=>{
  $('track').firstElementChild.style.width=(p*100)+'%'
  if(body.classList.contains('ready')){
   $('meter').style.transform='scaleX('+p+')'
   $('meter').hidden=p>=1
  }
 },closeStart,(shadow=true)=>{changed=true;if(shadow)gpu.shadowMap.needsUpdate=true},mobile&&(!location.hash||location.hash==='#overview'))
 rooms=(await roster).rooms
 if(!mobile)await fittings()
 guide(()=>({walk,room,stop,position,heading,scope,grid}),aerial,enter,rooms,clearMotion,guideTo)
 await jump(location.hash)
 if(!walk&&stop)await world.prepare(orbit.target)
 addEventListener('hashchange',()=>jump(location.hash))
 if(!walk)orbitFit()
 world.frame(camera,orbit.target,walk,0);furniture?.frame(camera,world.furnitureVisible)
 await world.prime(camera)
 gpu.render(scene,camera);mark(camera,stop,walk,!!glide)
 $('track').firstElementChild.style.width='100%'
 body.classList.add('ready')
 window.modelIntro?.ready()
 if(!walk&&!reduced)hint(t('اسحب لتدوير المجسّم أو اختر موقعاً','Drag to orbit or choose a place'))
 requestAnimationFrame(draw)
}
init().catch(err=>{
 window.modelIntro?.failed()
 console.error(err)
 $('status').textContent=t('تعذّر فتح المجسّم. جرّب إعادة التحميل أو افتح الواجهة.','3D could not load. Retry or explore the elevation.')
 $('fallback').hidden=false;$('fallback').href='./?lang='+lang;$('fallback').textContent=t('الواجهة النهرية','Explore elevation')
})
