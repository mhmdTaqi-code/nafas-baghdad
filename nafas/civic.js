import {qasim} from './qasim.js'
import {createPeace} from './salam.js'
import * as T from 'three'
import {batch,group,metal,sign,stone,light} from './kit.js'
const basalt=0x393734,brass=0xac8447,cream=0xe5dcc7,brick=0xbe976f,ash=0xaaa28d
const blue=0x0f5278,windowTone=0x263837,navy='#0a4d77'
const opening=new T.Shape()
opening.moveTo(-.61,0);opening.lineTo(.61,0);opening.lineTo(.61,1.94)
opening.absarc(0,1.94,.61,0,Math.PI,false);opening.closePath()
const arch=new T.ExtrudeGeometry(opening,{depth:.084,bevelEnabled:false,curveSegments:10}).rotateX(Math.PI/2)
const leaf=new T.SphereGeometry(.5,8,6)
const fin=new T.CylinderGeometry(.23,.23,1,12).rotateX(Math.PI/2)
export function civic(scene){
 const updatePeace=createPeace(scene),updateQasim=qasim(scene)
 const offices=group(scene,-431,-334,-.081,-1.665)
 offices.name='الشوّاكة · هيأة التقاعد الوطنية'
 const k=batch(offices),{box,rod,disk}=k
 // The low admissions wall and the brick office building have independent
 // rooflines. Keep a walkway around the surveyed on-street side.
 box(0,9,5.85,32.8,18,11.81,brick)
 box(0,9,11.921,33,18.25,.39,0xd3b692)
 box(0,9,12.04,32.33,17.5,.33,ash)
 box(-1,12.9,13.1,9.16,5.93,1.98,0xc1b394)
 box(-1,12.9,14.12,9.59,6.13,.18,cream)
 for(const f of [-1,1]){
  box(f*16.2,9,12.31,.25,18.29,.74,brick)
  box(0,9+f*8.96,12.31,32.62,.29,.74,brick)
  for(let i=0;i<6;i++){
   const y=i*2.68+2.43
   for(const h of [2.2,5.65,9.15]){
    box(16.41*f,y,h,.22,1.77,2.29,ash)
    box(16.51*f,y,h,.078,1.48,2.06,windowTone)
    box(16.57*f,y,h,.13,.066,2.14,cream)
    box(16.59*f,y,h+.42,.12,1.56,.069,cream)
    box(16.64*f,y,h-1.07,.38,1.79,.103,0xd3cbb3)
   }
  }
  for(let j=0;j<9;j++)for(const z of [1.93,5.58,9.14]){
   box((j-4)*3.51,18.08,z,2.29,.17,2.06,windowTone)
   box((j-4)*3.51,18.18,z,.084,.22,2.14,cream)
   box((j-4)*3.51,18.23,z+.47,2.36,.21,.081,cream)
  }
 }
 for(let j=0;j<6;j++)for(const f of [-1,1]){
  const x=(j-2.5)*5.73+f*.7
  box(x,-.32,5.95,1.23,.76,10.61,0xd7c2a0)
  for(let d=-1;d<=1;d++)box(x+d*.399,-.65,5.97,.95,.94,10.66,cream,0,stone,fin)
  box(x,-.35,11.32,1.42,.881,.24,0xcdbb96)
  box(x,-.36,.69,1.39,.89,.82,ash)
 }
 for(let j=0;j<5;j++)for(const f of [-1,1]){
  const x=(j-2)*5.73+f*.80
  for(const z of [1.06,4.61,8.38]){
   box(x,-.051,z,1,1,1,0x514539,0,stone,arch)
   box(x,-.128,z+.054,.908,.97,.934,windowTone,0,metal,arch)
   box(x,-.246,z+1.98,1.24,.068,.081,0xb6ac9a)
   box(x,-.227,z+.97,.069,.13,1.95,0x968572)
   box(x,-.261,z,.039+1.33,.59,.096,cream)
   for(let i=0;i<14;i++){
    const P=i=>[x+.633*Math.cos(i*Math.PI/14),-.174,z+1.93+.634*Math.sin(i*Math.PI/14)]
    rod(...P(i),...P(i+1),.089,0xdfcbae,stone,true)
   }
  }
 }
 for(const dir of [-1,1]){
  const x=dir*8.08
  box(x,-.34,14.82,15.72,.18,3.65,blue)
  for(let j=0;j<5;j++)box(x+3.44*(j-2),-.1,14.29,.088,.14,4.47,basalt)
  sign(offices,x,-.438,15.08,15.57,2.89,'هيأة التقاعد الوطنية','صندوق تقاعد موظفي الدولة',0,navy)
  sign(offices,x,-.442,13.36,15.59,.52,'National Board of Pensions  ·  State Pension Fund','',0,'#e3dfcc',navy)
 }
 // Forecourt, polished portal and shallow arched entrance canopies.
 box(.82,-7.18,.014,40,14.8,.124,0xc4b99f)
 for(const [x,width]of [[-10.58,11.6],[3.54,9.1],[17.7,5.64]]){
  box(x,-8.88,1.92,width,5.74,3.9,0xece0c9)
  box(x,-8.87,3.94,width+.36,6.04,.27,cream)
  for(let z=.2;z<3.68;z+=.338)box(x,-11.766,z,width,.023,.016,0xbaad95)
  for(let u=1.81;u<width;u+=3.7){
   const X=x-width*.5+u
   box(X,-11.805,2.04,1.97,.18,1.63,ash)
   box(X,-11.89,2.04,1.72,.05,1.42,windowTone)
   for(let i=-4;i<=4;i++)box(X+i*.18,-11.94,2.03,.026,.038,1.54,basalt)
   for(const h of [1.65,2.34])box(X,-11.94,h,1.82,.052,.044,basalt)
  }
 }

 for(const side of [-1,1]){
  box(-2.92+1.83*side,-9.13,1.95,.394,6.5,3.91,0x41424a)
  box(11.52+side*3.19,-9.2,1.94,.49,7.52,3.92,cream)
 }
 box(-2.94,-9.15,3.66,4.1,6.53,.74,0x30383d)
 box(-2.94,-6.82,1.54,3.67,.62,3.12,0x285260)
 sign(offices,-2.94,-12.43,3.69,3.98,.59,'هيأة التقاعد الوطنية','',0,'#313239','#ead9a9')
 for(let j=0;j<=24;j++){
  const x=(j-12)*.262
  box(x+11.52,-8.64,1.54,.058,.073,2.94,0x3a3a3b)
  const a=Math.asin(x/4.36)
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
  box(x+11.52,-9.46,1.03+Math.sqrt(4.36**2-x*x),.286/Math.cos(a),8.23,.171,0xc1bfb3,q)
  box(x+11.52,-13.53,1.036+Math.sqrt(4.36**2-x*x),.286/Math.cos(a),.146,.214,0xb6afa3,q)
 }
 sign(offices,11.52,-13.63,4.22,4.58,.68,'هيأة التقاعد الوطنية','',0,'#e4d8c5','#473829')
 for(const [x,w] of [[-11.62,9.7],[3.4,7.69],[17.55,4.36]]){
  box(x,-13.52,.099,w,2.37,.24,0xbeb397)
  box(x,-13.52,.226,w-.19,2.18,.075,0x748338)
  for(let u=.21;u<w;u+=.38)box(x-w/2+u,-14.32,.58,.53,.574,.755+.15*Math.sin(u*11),0x5b6725,0,stone,leaf)
  disk(x,-13.67,1.021,.191,1.76,0x75513e)
  for(let i=0;i<18;i++){
   const a=i*2.4,v=.28+.048*i
   box(x+Math.cos(a)*v*.41,-13.67+Math.sin(a)*v*.41,1.76+1.1-v,v*1.44,.58,.334,i%2?0x687b34:0x556627,a,stone,leaf)
  }
 }
 // Bind the gate to the larger site boundary.
 for(const dir of [-1,1]){
  box(dir*18.76,-6.48,1.13,.23,12.44,2.28,0xaf997d)
 }
 k.finish()
 const square=group(scene,-570.88,-348.65,-.041)
 const q=batch(square)
 for(const [d,z,h,c] of [[32.1,.08,.26,ash],[31.5,.18,.17,0xc5b292],[29.6,.34,.19,cream],[21.3,.48,.22,0xaa8453],[19.33,.65,.165,cream],[13,.76,.32,0x806954],[11.37,1.05,.45,cream],[8.6,1.38,.43,0xaf8351],[7.68,1.63,.28,0xd3c1a5]])q.disk(0,0,z,d,h,c)
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16
  q.box(Math.cos(a)*12.41,Math.sin(a)*12.41,.53,3.39,1.18,.24,i%2?0x997547:0xc79457,a)
  q.box(Math.cos(a)*15.64,Math.sin(a)*15.64,.37,.713,2.88,.287,i%2?0x8a715d:0xc9b6a3,a)
 }
 q.finish()
 const gate=group(scene,376.608,9.134,0,Math.atan2(-.2715,.9624))
 sign(gate,0,1.706,3.77,3.716,.387,'مركز التراث الثقافي','CULTURAL HERITAGE CENTRE',Math.PI,'#403a32','#f6d497')
 const bank=group(scene,-63.134,116.266,0,.0939),raf=group(scene,-110.16,98.37,0,.101)
 sign(bank,8.59,.535,4.685,12.08,1.31,'البنك المركزي العراقي','CENTRAL BANK OF IRAQ',Math.PI,'#513b26','#efd690')
 sign(raf,-4,23.57,3.691,8.08,1.181,'مصرف الرافدين','RAFIDAIN BANK',Math.PI,'#293c36','#f4d395')
 return camera=>{
  const p=camera.position
  updatePeace(p)
  updateQasim(p)
  gate.visible=(p.x-377)**2+(p.y-12)**2+p.z*p.z<144**2
  offices.visible=(p.x+430)**2+(p.y+332)**2+p.z*p.z<1300**2
  bank.visible=raf.visible=(p.x+85)**2+(p.y-110)**2+p.z*p.z<206**2
 }
}
