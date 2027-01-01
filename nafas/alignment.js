// Tigris, in site metres. Continuous bridge centre lines from Al Rashid to
// Karkh. Tie points are OSM approaches registered to the Revit street heads.
// Span counts and total lengths: Mustansiriyah, Transportation Engineering,
// lecture 1 (2020–21), p.6. Individual lengths and grades are approximations.
const make=(id,name,x,y,bx,by,n,length,width,road,apron,fall,rise)=>{
 const run=Math.hypot(bx-x,by-y),ca=(y-by)/run,sa=(bx-x)/run,a=Math.atan2(sa,ca)
 const l=length/n
 function height(s){
  const t=Math.min(1,Math.max(0,s/run))
  const z=.233+Math.sin(t*Math.PI)*rise-.036*t
  return s<0?.233+Math.max(-1,s/apron)*.185:s>run?.197-.224*Math.min(1,(s-run)/fall):z
 }
 // Lower the footpath onto each bank rather than ending in a vertical curb.
 function ramp(s){return Math.min(1,Math.max(0,(s+apron)/4.25),Math.max(0,(run+fall-s)/4.25))}
 function edge(s,u){return id==='shuhada'&&u>0?5.34+(width/2-5.34)*Math.min(1,Math.max(0,(s-10)/9)):width/2}
 function p(u,s,z=0){return [x+ca*u+sa*s,y+sa*u-ca*s,height(s)+z]}
 function local(X,Y){return [(X-x)*ca+(Y-y)*sa,(X-x)*sa-(Y-y)*ca]}
 const span0=(run-length)/2
 const lamps=Array.from({length:n*2+1},(_,i)=>Math.min(run-2,Math.max(2,span0+i*l/2)))
 return {id,name,x,y,bx,by,n,length,w:width/2,r:road/2,apron,fall,run,ca,sa,a,l,height,ramp,edge,p,local,span0,lamps}
}
export const bridges=[
 make('shuhada','جسر الشهداء',-514.90,-83.26,-526.64,-301.94,5,219,14.64,8.38,9,14,3.38),
 make('ahrar','جسر الأحرار',463.99,-115.62,406.25,-414.0,7,303,13.92,8.0,10,68.2,3.94)
]
// Wheel centres, body direction (+1 towards Karkh) and road grade are shared
// with collision checks, so a pedestrian can never walk through a parked car.
export const traffic=[]
for(const b of bridges){
 const a=b.id==='ahrar'
 let i=0
 for(const s of (a?[17,58,79,115,153,168,203,213,248,284,330]:[35,57,83,121,159,176,206])){
  const dir=[-1,1,-1,1,1,-1,1][i%7],u=-dir*b.r*.51
  const [x,y,z]=b.p(u,s,.006)
  const type=['saba','corolla','bus','prado','corolla','saba','sportage'][i%7]
  traffic.push({x,y,z,angle:b.a-dir*Math.PI/2,slope:dir*Math.atan(b.height(s+.5)-b.height(s-.5)),type,paint:[0xf2aa16,0xd4d5ce,0xe8ebe7,0x3b4144,0x9c9c98,0xf7b624,0xfffefa][i%7],bridge:b.id,s,u})
  i++
 }
}
export const atlasBounds=[-904,-520,1540,868]

// Al Rashid centre line sampled every 25 m from Revit road element 361058.
const profile=[206.3,199.5,193,188.3,185.3,181.5,177.4,173.5,169.4,164.2,158.9,154.9,151.3,147.4,143.2,138.7,133.9,128.9,124.2,120,115.5,110.6,105.4,98.4,90.4,82.3,74.2,66.7,59.7,52.8,46.5,39.8,32.3,25.1,18.6,11.1,3.9]
const approach=[[-509,214.2],[-500,212.2],[-475,profile[0]],[425,profile.at(-1)],[436,2.65],[445,3.2],[462,6.1],[473.1,8.45]]
export function rashidY(x){
 if(x< -475||x>425){
  let j=1
  while(j<approach.length-1&&x>approach[j][0])j++
  const [a,b]=approach[j-1],[u,v]=approach[j]
  return b+(v-b)*(x-a)/(u-a)
 }
 const i=(x+475)*.04,k=Math.max(0,Math.min(profile.length-2,Math.floor(i)))
 return profile[k]+(i-k)*(profile[k+1]-profile[k])
}
let ix=0
for(const x of [-454,-407,-371,-310,-288,-238,-211,-187,-173,-154,-147,-135,-107,-99,-86,-67,-51,-27,-10,33,70,97,148,162,215,266,302,337,363,390,414]){
 const dir=[1,-1,1,-1,-1,1,1][ix%7],type=['bus','saba','corolla','sportage','saba','prado','bus','corolla'][ix%8]
 const angle=Math.atan2(rashidY(x+5)-rashidY(x-5),10)+(dir>0?0:Math.PI)
 traffic.push({x,y:rashidY(x)-dir*1.93,z:.042,angle,slope:0,type,paint:type==='saba'?0xffb11e:[0xe5e6df,0x797977,0xe4e5e4,0x5c6972,0xc4c1ba,0x493f3d,0xdadbd1][ix%7],bridge:null})
 ix++
}
