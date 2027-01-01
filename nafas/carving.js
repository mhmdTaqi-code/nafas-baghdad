// Two recessed walnut leaves and their matching fixed side panels.
// Relief is modelled in plane with the courtyard opening. The same square
// bars are batched with the sliding parts, down to the brass escutcheons.
import {stone,metal} from './kit.js'
const heart=0x58331f,walnut=0x79472d,oil=0x965d34,chine=0xb47642,brass=0xc79858
function rosette({box,rod},x,y,z,r,k=-1,full=true){
 const paint=full?chine:oil
 const edge=(x0,z0,x1,z1,w,c,d=.0)=>rod(x+x0,y+d*k,z+z0,x+x1,y+d*k,z+z1,w,c,stone,true)
 const xy=(i,u)=>[u*r*Math.sin(i*Math.PI/8),u*r*Math.cos(i*Math.PI/8)]
 for(let j=0;j<16;j++){
  const q=xy(j,j%2?.587:1),p=xy(j+1,j%2?1:.587)
  edge(...p,...q,r*.059,paint)
  if(full){
   edge(...xy(j,.377+(j%2?0:.129)),...xy(j+1,.377+(j%2?.129:0)),r*.033,brass,.007)
   if(j%2===0){
    edge(...q,...xy(j,1.145),r*.044,paint)
    edge(...xy(j+1,.592),...xy(j+1,.384),r*.039,paint)
   }
  }
 }
 box(x,y+.015*k,z,.089,.052,.089,brass,0,metal)
}
export function carvedLeaf(kit,side,w,h){
 const {box}=kit
 box(0,0,h/2,w-.004,.074,h-.026,heart)
 for(let j=0;j<10;j++)box((j-4.5)*.099*w,0,h/2,w*.097,.084,h-.042,j%3===1?walnut:oil)
 for(const k of [-1,1]){
  for(const t of [-1,1])box((w-.137)/2*t,.058*k,h/2,.132,.052,h,walnut)
  for(const z of [.078,h/2,h-.078])box(0,.061*k,z,w-.06,.052,.155,walnut)
  for(const z of [h*.25,h*.75]){
   const a=w-.343,b=h/2-.248
   box(0,.046*k,z,a,.032,b,heart)
   for(const j of [-1,1]){
    box(j*a/2,.069*k,z,.055,.049,b+.055,chine)
    box(0,.069*k,z+j*b/2,a-.055,.049,.055,chine)
    box(j*(a-.147)/2,.068*k,z,.019,.014,b-.125,brass,0,metal)
    box(0,.068*k,z+j*(b-.147)/2,a-.127,.014,.019,brass,0,metal)
   }
   rosette(kit,0,.081*k,z,a*.374,k,k<0)
  }
  const x=-side*(w*.5-.084)
  box(x,.095*k,1.224,.095,.031,.637,heart)
  for(const t of [-1,1])box(x,.118*k,1.224+t*.203,.057,.056,.048,brass,0,metal)
  box(x,.149*k,1.224,.041,.041,.479,brass,0,metal)
 }
}
export function carvedSides(kit){
 for(const k of [-1,1])for(const z of [.982,2.765]){
  rosette(kit,k*2.929,-.283,z,.565)
  for(const i of [-1,1])for(const j of [-1,1])rosette(kit,k*2.929+i*.774,-.28,z+j*.446,.188,-1,false)
 }
}
