import * as T from 'three'
import {tour,$,btn,lang,t,svg} from './guide.js'

// Only project markers when the camera moves. Each label gets a clear touch
// target, even on a narrow phone. Tap once to frame the stop, then to walk.
export function markers(aerial,enter){
 const layer=$('places'),switcher=$('points')
 const spot=new T.Vector3(),clip=new T.Matrix4()
 const order=['heritage','watergarden','madrasa','bank','rusafi','shuhada','ahrar','mutanabbi','qishla','rashid','sarai','hotel','steps','market','lantern','theatre','pension']
 const ranks=new Map(order.map((name,i)=>[name,i]))
 const rows=tour.slice(1).map((s,i)=>{
  const el=document.createElement('button')
  el.type='button';el.dataset.key=s.id
  el.innerHTML='<i></i><span>'+s[lang]+'</span>'
  el.setAttribute('aria-label',s[lang]);el.hidden=true;layer.append(el)
  el.onclick=()=>{if(el.dataset.active==='true')enter(i+1);else aerial(i+1)}
  return {s,el,i:i+1,rank:ranks.get(s.id)??order.length+i,x:0,y:0,width:142}
 })
 let show=true,first=true,w=0,h=0,prev=-1
 const measure=()=>{
  const c=document.createElement('canvas').getContext('2d')
  c.font='500 13px Plex, Arial'
  for(const item of rows)item.width=Math.ceil(c.measureText(item.s[lang]).width)+55
 }
 measure()
 const title=()=>btn('points',show?'markers':'unmark',show?t('إخفاء النقاط','Hide stops'):t('إظهار النقاط','Show stops'))
 function toggle(){
  title();switcher.setAttribute('aria-pressed',show)
  layer.hidden=!show
  first=true
 }
 switcher.onclick=()=>{show=!show;toggle();if(show)lastUpdate?.()}
 toggle()
 let lastUpdate
 return function draw(camera,selected,walk,moving){
  lastUpdate=()=>draw(camera,selected,walk,moving)
  if(!show)return
  if(walk||moving){if(!layer.hidden)layer.hidden=true;first=true;return}
  if(layer.hidden)layer.hidden=false
  if(!first&&prev===selected&&w===innerWidth&&h===innerHeight&&clip.equals(spotMatrix(camera)))return
  clip.copy(spotMatrix(camera));first=false;prev=selected;w=innerWidth;h=innerHeight
  const compact=w<650,low=h<=530,limit=low?3:compact?4:6,ranked=[]
  for(const item of rows){
   const {s,i,el,rank,width}=item
   const on=i===selected
   if(el.dataset.active!==String(on)){
    el.dataset.active=String(on)
    el.firstChild.innerHTML=on?svg('walk'):svg('up')
    el.setAttribute('aria-label',(on?t('امشِ هنا، ','Walk here, '):'')+s[lang])
   }
   spot.set(s.X,s.Y,s.Z)
   item.visible=false
   const dist=camera.position.distanceTo(spot)
   if((on&&s.id==='poet'&&dist<28)||dist<16||(!on&&dist>295&&camera.position.z<60))continue
   spot.applyMatrix4(clip)
   if(spot.z>=1||spot.z<=-1)continue
   item.x=(spot.x+1)*w/2;item.y=(1-spot.y)*h/2-27
   const {x,y}=item
   if(y<(low?82:compact?123:125)||y>h-(low?85:compact?160:113)||x<width/2+11||x>w-width/2-11)continue
   const toolsSide=lang==='en'?w-x:x
   if(toolsSide<width/2+(compact?64:90)&&Math.abs(y-h*(compact?.42:.48))<159)continue
   item.score=on?-1e4:rank*6+Math.min(480,dist)*.16+(el.hidden?14:0)
   ranked.push(item)
  }
  const active=[]
  for(const item of ranked.sort((a,b)=>a.score-b.score)){
   if(active.length>=limit)break
   const {x,y,width}=item
   if(active.some(p=>Math.abs(p.x-x)<(p.width+width)*.5+5&&Math.abs(p.y-y)<72))continue
   item.visible=true;active.push(item)
  }
  for(const {el,x,y,visible} of rows){
   if(el.hidden===visible)el.hidden=!visible
   if(visible)el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)'
  }
 }
}
const pv=new T.Matrix4()
const spotMatrix=camera=>pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
