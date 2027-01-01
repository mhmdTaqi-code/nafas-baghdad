import {courtFlight} from './court.js'
import {cores,doorways} from './access-data.js'
const abs=Math.abs,cos=Math.cos,sin=Math.sin
export const blockedZ=-328
export const levelName=(c,i)=>c.id==='D'?(i?'diwan1':'walk'):c.id==='H'?(i?'hotel1':'walk'):i===1?'walk':'level'+(i-1)*4
export const label=(c,i)=>c.id==='H'||c.id==='D'?(i?'01':'G'):['B1','G','01','02','03','04','05'][i]
export const title=(c,i)=>c.id==='D'?[['رواق الدفتردار','Daftardar arcade'],['الجسر ومطلّ النافورة','Bridge & courtyard gallery']][i]:c.id==='H'?[['ردهة الفندق','Hotel foyer'],['الصالة العلوية','Hotel lounge']][i]:[
 ['المطعم والمطالعة','Restaurant & reading room'],['البهو والمعارض','Lobby & galleries'],['المكتبة والمحاضرات','Library & lecture hall'],
 ['الورش والاستوديوات','Workshops & studios'],['حديقة السطح والسينما','Roof garden & cinema'],
 ['الصالون الأدبي','Literary salon'],['البانوراما','Panorama hall']][i]
export function toLocal(c,x,y){
 x-=c.x;y-=c.y
 return [x*c.ca+y*c.sa,y*c.ca-x*c.sa]
}
export const worldXY=(c,u,v)=>[c.x+u*c.ca-v*c.sa,c.y+v*c.ca+u*c.sa]
export const gateWidth=1.54
export const buildings=cores.map(c=>({...c,ca:cos(c.a),sa:sin(c.a),run:c.d-1.36}))
export const bays=doorways.map(([x,y,ca,sa,z,w,h,d])=>({x,y,ca,sa,z,w,h,d,a:Math.atan2(sa,ca)}))
export function nearest(c,z){
 let i=0
 while(i<c.z.length-1 && z>(c.z[i]+c.z[i+1])*.5)i++
 return i
}
// On switchbacks the two half-flights are independent. There is no
// crossover until the end of the centre handrail at the half landing.
export function coreFloor(c,u,v,z,opened){
 const i=nearest(c,z),floor=c.z[i]
 if(Math.abs(u)>c.w*.5+.17 || v<-.52 || v>c.d+.18 || z<c.z[0]-.32||z>c.z.at(-1)+.31)return null
 if(v<=-.22)return Math.abs(u)<c.w*.5?floor:null
 const x=u-c.stair,half=c.sw/2
 if(Math.abs(x)<half-.27){
  if(v<0)return floor
  if(v<c.run+.19&&abs(x)<.208)return blockedZ
  if(v>c.d-.286)return blockedZ
  let value=blockedZ,diff=Infinity
  const fraction=Math.min(1,v/c.run)
  for(let j=1;j<c.z.length;j++){
   const f=x<0?fraction*.5:1-fraction*.5
   const target=c.z[j-1]+(c.z[j]-c.z[j-1])*f
   if(abs(z-target)<diff){value=target;diff=abs(z-target)}
  }
  return value
 }
 for(let j=0;j<c.lifts.length;j++){
  const dx=abs(u-c.lifts[j])
  if(v<.41){
   if(dx<gateWidth*.5*opened(j,i)-.16)return floor
  }else if(v<2.29 && dx<.82)return floor
 }
 return blockedZ
}
export function navFloor(x,y,z,grid,openDoor,openLift){
 const grade=courtFlight(x,y,z)
 if(grade!==null)return grade
 for(const c of buildings){
  if(abs(c.x-x)>7||abs(c.y-y)>7)continue
  const [u,v]=toLocal(c,x,y)
  const f=coreFloor(c,u,v,z,(j,i)=>openLift(c,j,i))
  if(f!==null)return f
 }
 const h=grid.floor(x,y)
 if(h===blockedZ)return h
 for(const b of bays){
  if(abs(b.x-x)>2||abs(b.y-y)>2||abs(b.z-z)>.48)continue
  const [u,v]=toLocal(b,x,y)
  if(abs(v)>.198||abs(u)>b.w*.5+.13)continue
  if(abs(u)>(b.w*.5-.04)*openDoor(b)-.155)return blockedZ
 }
 return h
}
