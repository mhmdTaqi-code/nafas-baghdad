// All map positions share the surveyed metre grid. Points keep the same hit
// area when zooming. On a small screen, crowded markers move off their leaders.
import {sheetAt,onSheet,districtMap} from './floorplans.js'
import {buildings,levelName,label,worldXY} from './circulation.js'
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const abs=Math.abs
function button(el,caption,html,fn,cls=''){
 const b=document.createElement('button')
 b.type='button';b.className=cls;b.innerHTML=html;b.title=caption;b.setAttribute('aria-label',caption)
 b.onclick=fn;el.append(b);return b
}
export function liftStop(c,i,t){
 const [x,y]=worldXY(c,c.lifts.at(-1),-2.05)
 const text=(c.sw?t('مصعد ودرج','Lift & stairs'):t('مصعد','Lift'))+' '+c.id+' · '+label(c,i),key=levelName(c,i)
 return {id:'lift-'+c.id+'-'+i,x,y,ar:text,en:text,angle:-c.a,pitch:0,zone:key==='walk'?undefined:key,plan:c.id==='D'?'diwan'+i:c.id==='H'?'plate3':'ground',level:c.id==='H'||c.id==='D'?i:(i-1)*4,access:c.id}
}
export function atlas({t,lang,svg,panel,section,state,rooms,tour,modal,aerial,enter,interiors,route}){
 const {position,heading,scope,grid,walk,stop}=state
 const upper=walk&&scope!=='walk'
 const current=walk?sheetAt(scope,position.x,position.y):districtMap
 const inside=current!==districtMap
 const near=walk&&buildings.some(c=>Math.hypot(c.x-position.x,c.y-position.y)<70)
 modal(t('خريطة نَفَس','Nafas map'),'<div class="atlasTabs"></div><div class="atlasFrame" dir="ltr"><div class="atlasPaper"><img draggable="false" alt=""><div class="atlasMarks"></div></div><div class="atlasScale"></div><div class="atlasKeys"></div></div><p id="mapHelp" role="status"></p><div class="atlasList"></div>')
 const sel=name=>section.querySelector('.atlas'+name)
 const frame=sel('Frame'),paper=sel('Paper'),image=paper.firstElementChild,marks=sel('Marks'),list=sel('List'),tabs=sel('Tabs'),tools=sel('Keys')
 const headingText=panel.querySelector('h2'),worldName=headingText.textContent
 const help=section.querySelector('#mapHelp')
 const hold=new Map()
 let choice,world,extentX,extentY,minX,minY,scale,dx,dy,mapW,mapH,base,zMin,max,points,arrows,start,dragged=false
 const toX=x=>dx+(x-minX)*scale,toY=y=>dy+(minY+extentY-y)*scale
 function measure(){
  if(!frame.clientWidth)return
  const w=frame.clientWidth,h=frame.clientHeight
  const u=mapW?(mapW*.5-dx)/scale:null,v=mapH?(mapH*.5-dy)/scale:null
  mapW=w;mapH=h
  zMin=Math.min((w-4)/extentX,(h-4)/extentY)
  max=Math.max(inside?34:14,zMin*6)
  if(u===null||base){
   base=choice==='site'
   scale=choice==='site'?zMin:inside?Math.max(zMin,Math.min(w/(1.43*current.diameter),h/current.diameter)):Math.max(zMin,mapW/(near?114:155))
   locate()
  }else{dx=w*.5-u*scale;dy=h*.5-v*scale;render()}
 }
 function locate(){
  if(choice==='site'||!walk){dx=.5*(mapW-extentX*scale);dy=.5*(mapH-extentY*scale)}
  else{dx=mapW*.5-(position.x-minX)*scale;dy=mapH*.5-(minY+extentY-position.y)*scale}
  render()
 }
 function zoom(k,x=mapW*.5,y=mapH*.5){
  const s=clamp(scale*k,zMin,max)
  base=false;dx=x+(dx-x)*s/scale;dy=y+(dy-y)*s/scale;scale=s;render()
 }
 function render(){
  const w=scale*extentX,h=scale*extentY
  dx=w<mapW?(mapW-w)/2:clamp(dx,mapW-w-22,22)
  dy=h<mapH?(mapH-h)/2:clamp(dy,mapH-h-22,22)
  Object.assign(paper.style,{width:w+'px',height:h+'px',transform:'translate('+dx+'px,'+dy+'px)'})
  const active=[]
  if(walk){
   const x=toX(position.x),y=toY(position.y)
   active.push([x,y]);Object.assign(arrows.style,{left:x-dx+'px',top:y-dy+'px',transform:'translate(-50%,-50%) rotate('+heading+'rad)'})
  }
  for(const p of points){
   const x=toX(p.x),y=toY(p.y)
   const visible=x>-14&&x<mapW+14&&y>-14&&y<mapH+14
   p.pin.hidden=p.line.hidden=!visible
   if(!visible)continue
   let u=x,v=y,score=1e6
   // Test concentric offsets in order. Never put a number underneath
   // another marker, the player, the zoom buttons or the scale bar.
   for(let i=0;i<600;i++){
    const d=i?Math.sqrt(i)*7.6+12:0,a=i*2.39996
    if(d>score+2)break
    const xx=clamp(x+Math.cos(a)*d,19,mapW-19),yy=clamp(y+Math.sin(a)*d,19,mapH-19)
    if(xx>mapW-73&&yy<154||xx<109&&yy>mapH-52)continue
    let closest=37**2
    for(const [px,py] of active)closest=Math.min(closest,(px-xx)**2+(py-yy)**2)
    const cost=Math.hypot(xx-x,yy-y)+(37-Math.sqrt(closest))*40
    if(cost<score){score=cost;u=xx;v=yy}
    if(cost===0)break
   }
   active.push([u,v])
   Object.assign(p.pin.style,{left:u-dx+'px',top:v-dy+'px'})
   Object.assign(p.line.style,{left:x-dx+'px',top:y-dy+'px',width:Math.hypot(u-x,v-y)+'px',transform:'rotate('+Math.atan2(v-y,u-x)+'rad)'})
  }
  const units=[1,2,5,10,20,50,100,200,500].filter(n=>n*scale<70).pop()||1
  sel('Scale').style.width=units*scale+'px';sel('Scale').textContent=units+t(' م',' m')
 }
 const tip=()=>inside&&choice==='here'?t('السهم الأزرق يبيّن مكانك واتجاهك. اضغط على أرضية المخطط حتى تمشي إليها.','The blue arrow shows your position and direction. Tap the plan to walk there.'):walk&&(!upper||choice!=='site')?t('اضغط على ممر حتى تمشي إليه، أو اختر رقماً للانتقال مباشرة.','Tap a path to walk there or a number to jump to a view.'):t('اختر رقماً لعرض الموقع. اسحب أو كبّر للتفاصيل.','Choose a stop. Drag or zoom for detail.')
 function choose(name){
  choice=name;mapW=null;base=false;points=[];list.replaceChildren();marks.replaceChildren()
  const local=name!=='site'
  for(const b of tabs.children)if(b.dataset.name)b.setAttribute('aria-pressed',b.dataset.name===name)
  world=local?current:districtMap
  headingText.textContent=world===districtMap?worldName:world[lang]
  frame.classList.toggle('indoors',world!==districtMap)
  image.src=world.src;image.alt=headingText.textContent
  ;[minX,minY,extentX,extentY]=world.bounds
  if(walk){arrows=document.createElement('div');arrows.className='you';arrows.setAttribute('role','img');arrows.setAttribute('aria-label',t('أنت هنا','You are here'));marks.append(arrows)}
  help.textContent=tip()
  const spots=tour.map((s,i)=>({...s,number:i+1,pick:()=>walk?enter(i):aerial(i),active:i===stop&&!state.room}))
  let rows=spots

  if(local){
   const nearby=rooms.filter(r=>scope===(r.zone||(r.level?'level'+r.level:'walk'))).map(r=>({...r,active:r===state.room,pick:()=>enter(undefined,r)}))
   for(const c of buildings){
    const i=c.z.findIndex((_,k)=>levelName(c,k)===scope)
    if(i<0)continue
    const [x,y]=worldXY(c,c.lifts.at(-1),-2.05)
    const text=(c.sw?t('مصعد ودرج','Lift & stairs'):t('مصعد','Lift'))+' '+c.id
    nearby.push({x,y,ar:text,en:text,pick:()=>enter(undefined,liftStop(c,i,t))})
   }
   rows=(inside?nearby.filter(r=>onSheet(current,r.x,r.y)):nearby.concat(spots)).map(r=>({...r,dist:Math.hypot(r.x-position.x,r.y-position.y)})).sort((a,b)=>a.dist-b.dist)
   if(!inside)rows=rows.filter((r,i)=>i<5||r.dist<110)
   rows.forEach((r,i)=>r.number=i+1)
  }
  for(const r of rows){
   const title=r[lang],pick=()=>{panel.close();r.pick()}
   const cls=r.active?'active':''
   const line=document.createElement('i');marks.append(line)
   const pin=button(marks,title,r.number,pick,cls)
   points.push({...r,line,pin})
   const item=document.createElement('div');list.append(item)
   button(item,title,'<span>'+r.number+'</span>'+title,pick,cls)
   if(local&&r.dist<164){
    const text=t('امشِ إلى ','Walk to ')+title
    button(item,text,svg('walk'),()=>go(r.x,r.y),'pathTo')
   }
  }
  measure()
 }
 function go(x,y){
  const result=route(x,y)
  if(result){panel.close();return}
  help.textContent=t('ماكو ممر متصل لهنا. اختَر أرضية قريبة أو اضغط رقماً.','No connected path here. Try a nearer path or select a number.')
 }
 const action=(title,name)=>{
  const b=button(tabs,title,title,()=>choose(name))
  b.dataset.name=name
 }
 action(t('الموقع','District'),'site')
 if(walk)action(inside?t('مكاني','My floor'):t('قريب منّي','Nearby'),'here')
 const sheets=t('المخططات','Plans')
 button(tabs,sheets,svg('door')+sheets,interiors)
 button(tools,t('تكبير','Zoom in'),svg('up'),()=>zoom(1.68))
 button(tools,t('تصغير','Zoom out'),svg('down'),()=>zoom(1/1.68))
 button(tools,t('إعادة التوسيط','Recenter'),svg('reset'),()=>choose(choice))
 const pt=e=>{const r=frame.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 frame.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.004),...pt(e))}
 const pair=()=>{const [[a,b],[x,y]]=hold.values();return [(a+x)/2,(b+y)/2,Math.max(1,Math.hypot(a-x,b-y))]}
 frame.onpointerdown=e=>{
  if(e.target.closest('button'))return
  frame.setPointerCapture(e.pointerId)
  start=pt(e);hold.set(e.pointerId,start);dragged=hold.size>1
 }
 frame.onpointermove=e=>{
  if(!hold.has(e.pointerId))return
  const [x,y]=pt(e),[u,v]=hold.get(e.pointerId),old=hold.size===2?pair():null
  if(Math.hypot(x-start[0],y-start[1])>5)dragged=true
  if(!dragged)return
  base=false
  hold.set(e.pointerId,[x,y])
  if(old){
   const [a,b,d]=pair()
   dx+=a-old[0];dy+=b-old[1];zoom(d/old[2],a,b)
  }else{dx+=x-u;dy+=y-v;render()}
 }
 frame.onlostpointercapture=frame.onpointercancel=e=>hold.delete(e.pointerId)
 frame.onpointerup=e=>{
  if(!hold.delete(e.pointerId)||dragged||hold.size)return
  const [x,y]=pt(e)
  if(!walk||upper&&choice==='site'||scale<.7)zoom(2.35,x,y)
  else go(minX+(x-dx)/scale,minY+extentY-(y-dy)/scale)
 }
 choose(walk?'here':'site')
 const observer=new ResizeObserver(measure)
 observer.observe(frame)
 panel.addEventListener('close',()=>observer.disconnect(),{once:true})
}
