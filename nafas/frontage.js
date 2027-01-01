import {rashidY} from './alignment.js'
import {fronts} from './fronts.js'
import {registered,exchanged} from './registered.js'
// Local -Y is outside. The same store widths and column axes are consumed
// by the mesh builder and the raster collision check.
export const addresses=[...fronts.filter(a=>a[1]!==812077&&(a[0]||!exchanged.has(a[1]))),...registered].map(([road,id,x,y,a,width,z,roof,overhang],index)=>{
 const c=Math.cos(a),s=Math.sin(a),L=width
 const height=roof-z
 const floors=Math.max(1,Math.min(4,Math.round(height/(road?3.56:3.81))))
 const lintel=floors>1?Math.max(2.69,Math.min(4.15,height/floors+.22)):Math.min(height-.09,4.04)
 const count=Math.max(1,Math.round(L/(road?3.71:4.28)))
 const w=L/count
 // Keep the two building lines parallel to the surveyed kerbs. A full
 // column plinth stays behind the pedestrian clear strip at both ends.
 if(road===0&&overhang>0){
  const sign=y>rashidY(x)?1:-1
  const clearance=v=>Math.min(...[-L*.5,0,L*.5].map(u=>
   sign*(y+u*s-v*c-rashidY(x+u*c+v*s))))
  if(clearance(overhang)<6.375){
   let lo=0,hi=overhang
   for(let j=0;j<12;j++){const v=(lo+hi)*.5;if(clearance(v)>=6.375)lo=v;else hi=v}
   overhang=lo
  }
 }
 const arch=overhang>1.25&&w>2.25
 const columns=[]
 if(arch)for(let j=0;j<=count;j++)columns.push([w*(j-count*.5)+(j===0?.26:j===count?-.26:0),-overhang+.19])
 return {road,id,x,y,a,c,s,z,roof,height,index,L,floors,lintel,count,w,columns,arch,overhang,
  point:(u,v)=>[x+u*c-v*s,y+u*s+v*c]}
})
export function streetLimits(mark){
 for(const f of addresses){
  const {point,L,columns,arch}=f
  // Glass showcases are shallow, while arcade columns need full clearance.
  const v=arch?-.67:-.49
  mark([point(-L/2,v),point(L/2,v),point(L/2,0),point(-L/2,0)])
  for(const [u,v] of columns)mark([point(u-.47,v-.47),point(u+.47,v-.47),point(u+.47,v+.47),point(u-.47,v+.47)])
 }
}
