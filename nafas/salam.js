// Hafidh al-Qadhi gardens. The black plinth in qadi.py ends at 3.365.
// The alloy ring and embossed motifs are an interpretation of the local
// street photograph, with separate meshes for both sides of the wheel.
import * as T from 'three'
import {batch,group,metal,stone,sign} from './kit.js'
const rim=0xd2cec3,bronze=0x976846,patina=0x583e31,high=0xbe9161,steel=0x595e5b
const puck=new T.CylinderGeometry(.5,.5,1,64)
const frond=new T.SphereGeometry(.5,6,4)
const face=new T.Shape()
face.moveTo(.08,-.12)
face.bezierCurveTo(-.06,-.15,-.048,-.025,-.19,.11)
face.bezierCurveTo(-.035,.077,.12,.263,.202,.104)
face.lineTo(.206,.015);face.lineTo(.257,-.049);face.lineTo(.214,-.061)
face.lineTo(.188,-.136);face.lineTo(.11,-.128)
face.lineTo(.097,-.196);face.lineTo(.405,-.427)
face.bezierCurveTo(.128,-.328,-.218,-.313,-.306,-.411)
face.lineTo(-.045,-.173);face.lineTo(-.106,-.013)
const cameo=new T.ExtrudeGeometry(face,{depth:.017,bevelThickness:.012,bevelSize:.011,bevelSegments:2,curveSegments:8}).rotateX(Math.PI/2)
const bird=new T.Shape()
bird.moveTo(-.083,-.031)
bird.bezierCurveTo(.06,-.189,.283,-.073,.365,.046)
bird.lineTo(.477,.083)
bird.bezierCurveTo(.308,.221,.293,.148,.178,.119)
bird.bezierCurveTo(.021,.312,-.212,.423,-.485,.488)
bird.quadraticCurveTo(-.416,.367,-.237,.298)
bird.lineTo(-.477,.368);bird.quadraticCurveTo(-.378,.243,-.246,.218)
bird.lineTo(-.398,.24);bird.lineTo(-.131,.078);bird.lineTo(-.506,.051)
bird.lineTo(-.46,-.084);bird.lineTo(-.49,-.144)
bird.closePath()
const dove=new T.ExtrudeGeometry(bird,{depth:.062,bevelThickness:.012,bevelSize:.018,bevelSegments:2,curveSegments:10}).rotateX(Math.PI/2)
const zup=new T.Vector3(0,0,1)
function aim(u,v,w){return new T.Quaternion().setFromUnitVectors(zup,new T.Vector3(u,v,w).normalize())}
export function createPeace(scene){
 const g=group(scene,459.524,20.496,4.69,.152)
 const {box,ball,rod,finish}=batch(g)
 function wheel(r,t,y,c,m=metal){box(0,y,0,2*r,t,2*r,c,0,m,puck)}
 wheel(1.346,.425,0,steel,stone)
 wheel(1.328,.443,0,rim)
 wheel(1.254,.464,0,patina)
 wheel(1.16,.499,0,bronze)
 wheel(1.114,.52,0,patina)
 box(0,0,-1.207,1.31,.53,.236,0x312e27,0,metal)
 box(0,0,-1.293,1.522,.768,.091,0x494842)
 box(-.1,.032,1.475,1.48,1,1.12,rim,0,metal,dove)
 for(const k of [-1,1]){
  const side=k<0?0:Math.PI
  // Paired tapering brackets and a raised boss around the central relief.
  rod(.761*k,0,-1.284,.974*k,0,-.798,.152,steel,metal,true)
  box(0,k*.258,0,1.017,.047,1.017,bronze,0,metal,puck)
  for(let j=0;j<4;j++){
   const a=(j*.5+.124)*Math.PI
   box(Math.cos(a)*.694,k*.268,Math.sin(a)*.699,.997,1,.93,j%2?bronze:high,side,metal,cameo)
  }
  for(let j=0;j<60;j++){
   const a=j*Math.PI/30,x=Math.cos(a),z=Math.sin(a)
   ball(1.18*x,k*.248,1.18*z,.038,.031,.038,high,metal)
   if(j%2===0)rod(.945*x,k*.262,.945*z,1.074*x,k*.265,1.074*z,.027,j%6?bronze:high)
   if(j%5!==0)continue
   const s=(j%10)?.247:.44
   for(const f of [-1,1])rod(s*x,k*.294,s*z,.198*Math.cos(a+f*Math.PI/6),k*.293,.198*Math.sin(a+f*Math.PI/6),.031,high)
  }
  ball(0,k*.294,0,.292,.144,.292,patina,metal)
 }
 for(let j=-3;j<=3;j++){
  const s=j*.108,z=1.752-Math.abs(s)*.797
  rod(0,.082,1.208,s,.082,z,.019,high)
  for(let t=0;t<4;t++){
   const k=t%2?1:-1
   box(s*(1-.063*t)+.027*k,.081,z-.041*t,.044,.042,.105,high,aim(k*.566+j*.155,0,1),metal,frond)
  }
 }
 // The low planting stays on the grass, below the bronze plaque.
 const leaf=[0x657438,0x87893f,0x535e30,0x6e773b]
 for(const [x,y,s] of [[-2.81,-.67,1.135],[-3.03,.4,.836],[-3,1.18,.714],[2.799,1.8,1.064],[3.32,2.182,.75],[3.81,2.609,.837],[4.281,3.029,.945],[4.73,3.565,.8]]){
  for(let j=0;j<21;j++){
   const a=j*2.3999,r=.21+.393*(j%7)/6,h=(.779-.073*(j%7))*s
   const u=Math.sin(a)*r*s,v=Math.cos(a)*r*s
   box(x+u*.61,y+v*.61,-4.511+h*.48,s*.195,s*.187,1.23*Math.hypot(r*s,h),leaf[j%4],aim(u,v,h),stone,frond)
  }
 }
 finish()
 sign(g,0,-1.074,-2.36,.584,.37,'السلام','',0,'#996d38','#2e201a')
 return p=>{g.visible=(p.x-459.52)**2+(p.y-20.5)**2+p.z**2<360**2}
}
