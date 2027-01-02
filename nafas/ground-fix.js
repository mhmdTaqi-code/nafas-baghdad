// Survey coordinates in metres, north up. Keep the two courtyard finishes
// in the same mesh batches and material as the surrounding stone. The far
// and close meshes are decoded independently when the visitor approaches.
// Keep the heritage cafe glazing clear of the courtyard planting.
// Use this planting centre both in the walk and on the floor plans.
export function gardenRoot(raw){
 return Math.hypot(raw[0]-377.721,raw[1]+18.3)<.02?[378.48,-20.34,3.43,3.82,-3.27]:raw
}
const lawn=30,stone=63,saray=334,edge=335,gold=315
// Al Nahr checkerboard beds. Preserve the splayed corner along the west
// path. The small central bed is centred on the existing tree axis. Two
// overlapping offcuts previously protruded into the walk beside this tree.
const beds=[
 [[-111.43,-31.85],[-109.69,-32.925],[-105.675,-33.07],[-105.31,-27.38],[-111.15,-27.22]],
 [[-104.33,-31.30],[-102.44,-31.35],[-102.33,-29.28],[-104.22,-29.23]],
 [[-99.595,-33.405],[-93.635,-33.575],[-93.265,-27.68],[-99.225,-27.515]],
 [[-117.27,-27.05],[-111.27,-27.215],[-110.89,-21.16],[-116.89,-20.995]],
 [[-105.3,-27.245],[-99.32,-27.41],[-98.95,-21.48],[-104.93,-21.315]],
 [[-122.83,-20.79],[-116.93,-20.955],[-116.56,-15.065],[-122.46,-14.905]],
 [[-110.90,-20.67],[-104.99,-21.04],[-104.63,-15.26],[-110.55,-15.095]],
 [[-98.925,-21.42],[-94.4,-21.545],[-94.445,-15.545],[-98.55,-15.43]]
]
// Continuous landing, from the two Saray lanes to the Mamoun sidewalk.
// The western boundary and northern edge are shared with the long slabs.
const court=[
 [-530.20,-50.33],[-520.22,-50.33],[-520.83,-36.8369],
 [-520.8723,-36.8369],[-525.1277,-36.9574],[-530.98,-37.127],
 [-530.98,-40.68],[-530.38,-46.07],[-530.20,-48.20]
]
function contains(ring,x,y){
 let inside=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside
 }
 return inside
}
// Update only walkable cells with an old finish height, keeping the
// passage mask, shop thresholds and kerbs intact.
export function finishGrade({r,w,h,x0,y0},Z){
 function visit(x,y,X,Y,adjust){
  const l=Math.max(0,Math.ceil((x-x0)*r)),b=Math.max(0,Math.ceil((y-y0)*r))
  const endX=Math.min(w-1,Math.floor((X-x0)*r)),endY=Math.min(h-1,Math.floor((Y-y0)*r))
  for(let j=b;j<=endY;j++)for(let i=l;i<=endX;i++){
   const k=j*w+i
   if(Z[k]>-5)Z[k]=adjust(x0+i/r,y0+j/r,Z[k])
  }
 }
 visit(-122.85,-33.7,-92.99,-14.9,(_x,_y,z)=>z===9?-3:z)
 for(const bed of beds){
  const xs=bed.map(p=>p[0]),ys=bed.map(p=>p[1])
  visit(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),
   (x,y,z)=>z===-3&&contains(bed,x,y)?-1:z)
 }
 visit(-531,-50.34,-520.21,-36.83,(x,y,z)=>z<6&&contains(court,x,y)?6:z)
}
export function finishGround(ox,oy,tag,step,v,ix){
 if(tag!==0)return
 const nahr=(ox===-112&&(oy===-16||oy===-48))||(ox===-80&&oy===-16)||(ox===-64&&oy===-64)
 const landing=ox===-528&&oy===-48
 const main=ox===-571&&oy===0
 if(!nahr&&!landing&&!main)return
 const pts=[],faces=[]
 function add([x,y],m,z){
  pts.push(Math.round((x-ox)*step),Math.round((y-oy)*step),Math.round(z*500),m)
  return (v.length+pts.length)/4-1
 }
 function ring(points,m,z){return points.map(p=>add(p,m,z))}
 function band(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   faces.push(a[i],a[j],b[j],a[i],b[j],b[i])
  }
 }
 if(main){
  // Quantise the new perimeter in the same batch as its neighbours.
  // A common hub keeps the non-convex lane junction watertight.
  const rim=ring(court,saray,.062),hub=add([-526.68,-43.32],saray,.062)
  for(let i=0;i<rim.length;i++)faces.push(hub,rim[i],rim[(i+1)%rim.length])
  band(ring(court,edge,-.074),ring(court,edge,.062))
 }
 if(ox===-112&&oy===-16){
  // Paving here is -30 mm. Set the lawn 16 mm above it, bevel the
  // coping and take the outer faces down through the paving.
  for(const p of beds){
   const x=p.reduce((s,a)=>s+a[0],0)/p.length,y=p.reduce((s,a)=>s+a[1],0)/p.length
   const inset=p.map(([u,w])=>{
    const d=.106/Math.hypot(u-x,w-y)
    return [u+(x-u)*d,w+(y-w)*d]
   })
   const a=ring(inset,lawn,-.014),b=ring(p,stone,-.024)
   for(let j=2;j<a.length;j++)faces.push(a[0],a[j-1],a[j])
   band(b,ring(inset,stone,-.014))
   band(ring(p,stone,-.05),b)
  }
 }
 const indices=new ix.constructor(ix.length+faces.length)
 let count=0
 function inBed(i){
  const x=ox+v[i]/step,y=oy+v[i+1]/step
  return x>=-122.85&&x<=-92.99&&y>=-33.7&&y<=-14.90&&v[i+2]>=0&&v[i+2]<=47
 }
 function inLanding(i){
  const x=ox+v[i]/step,y=oy+v[i+1]/step
  return x>=-531&&x<=-520.8&&y>=-50.34&&y<=-36.8
 }
 for(let k=0;k<ix.length;k+=3){
  const a=4*ix[k],m=v[a+3]
  if(nahr&&m===lawn&&inBed(a)&&inBed(4*ix[k+1])&&inBed(4*ix[k+2]))continue
  if(landing&&(m===saray||m===edge||m===gold)&&inLanding(a)&&inLanding(4*ix[k+1])&&inLanding(4*ix[k+2])){
   const b=4*ix[k+1],c=4*ix[k+2]
   const lo=Math.min(v[a+2],v[b+2],v[c+2]),hi=Math.max(v[a+2],v[b+2],v[c+2])
   // Top faces, vertical returns and tapering ends of the inlay.
   if((m===saray&&hi===31&&lo===31)||(m===edge&&lo===-37&&hi===31)||
      ((m===edge||m===gold)&&hi===39&&lo===39))continue
  }
  indices[count++]=ix[k];indices[count++]=ix[k+1];indices[count++]=ix[k+2]
 }
 indices.set(faces,count)
 if(!pts.length)return [v,indices.subarray(0,count)]
 const positions=new Int16Array(v.length+pts.length)
 positions.set(v);positions.set(pts,v.length)
 return [positions,indices.subarray(0,count+faces.length)]
}
