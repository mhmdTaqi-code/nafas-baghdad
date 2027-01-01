import {onSheet} from './floorplans.js'

// This is the same north-up drawing used by the walking map. Keep the
// position and heading on their measured point; only the numbered labels
// may move. Draw short leaders if they would hide the visitor.
export function locatedPlan({sheet,state,pic,rooms,pick,list,lang,t,zoom}){
 const [a,b,w,h]=sheet.bounds
 const {heading,position:p,scope}=state
 const loc=r=>[(r.x-a)/w,1-(r.y-b)/h]
 const rows=rooms.filter(r=>(r.zone||(r.level?'level'+r.level:'walk'))===scope&&onSheet(sheet,r.x,r.y))
 const img=new Image()
 if(sheet.overview){
  const [u,v,m,n]=sheet.overview
  Object.assign(img.style,{inset:'auto',width:m/w*100+'%',height:n/h*100+'%',left:(u-a)/w*100+'%',top:(b+h-v-n)/h*100+'%'})
 }
 img.alt=sheet[lang];img.src=sheet.src;img.draggable=false
 pic.className='located'
 pic.setAttribute('aria-label',sheet[lang])
 pic.style.aspectRatio=w+'/'+h
 pic.style.maxWidth='min(100%,'+(w/h*55)+'svh)'
 pic.replaceChildren(img)
 const arrow=document.createElement('div')
 arrow.className='you'
 arrow.setAttribute('role','img')
 arrow.setAttribute('aria-label',t('أنت هنا','You are here'))
 const [x,y]=loc(p)
 Object.assign(arrow.style,{left:x*100+'%',top:y*100+'%',transform:'translate(-50%,-50%) rotate('+heading+'rad)'})
 pic.append(arrow)
 list.replaceChildren()
 const labels=rows.map((r,i)=>{
  const pin=pick(r,i+1,false),line=document.createElement('i')
  line.setAttribute('aria-hidden','true')
  pin.addEventListener('click',e=>e.stopPropagation())
  pic.append(line,pin)
  list.append(pick(r,i+1,true))
  return {pin,line,anchor:loc(r)}
 })
 function arrange(){
  const W=pic.clientWidth,H=pic.clientHeight
  if(!W||!H)return
  const placed=[[W*x,H*y]]
  for(const {pin,line,anchor:[ax,ay]} of labels){
   const r=pin.offsetWidth/2+1
   const a=ax*W,b=ay*H
   let u=a,v=b,best=Infinity
   for(let k=0;k<180;k++){
    const d=k?Math.sqrt(k)*6+13:0
    const j=k*2.39996
    const xx=Math.max(r,Math.min(W-r,a+Math.cos(j)*d))
    const yy=Math.max(r,Math.min(H-r,b+Math.sin(j)*d))
    const cost=Math.hypot(xx-a,yy-b)+placed.reduce((s,[x,y])=>s+Math.max(0,r*2+4-Math.hypot(xx-x,yy-y))*10,0)
    if(cost<best){u=xx;v=yy;best=cost}
    if(best===0)break
   }
   placed.push([u,v])
   Object.assign(pin.style,{left:u+'px',top:v+'px'})
   Object.assign(line.style,{left:a+'px',top:b+'px',width:Math.hypot(u-a,v-b)+'px',transform:'rotate('+Math.atan2(v-b,u-a)+'rad)'})
  }
 }
 pic.onclick=zoom
 const watch=new ResizeObserver(arrange)
 watch.observe(pic);arrange()
 return ()=>{watch.disconnect();pic.onclick=null;pic.className='';pic.removeAttribute('aria-label');pic.style.maxWidth=''}
}
