import {MeshoptDecoder as decoder} from './decoder.js'
import {finishGround} from './ground-fix.js'
import {walls} from './silhouettes.js'

// Shared by the initial preview, the worker and the local fallback. Derive
// bounds from the rounded Float32 positions, exactly as BufferGeometry does.
export function* tileParts({buf,at,batches,screen,colors}){
 let cursor=at
 for(const [ox,oy,tag,step,n,count,vl,il] of batches){
  let v=new Int16Array(4*n),ix=n<65536?new Uint16Array(count):new Uint32Array(count)
  decoder.decodeVertexBuffer(new Uint8Array(v.buffer),n,8,new Uint8Array(buf,cursor,vl));cursor+=vl
  decoder.decodeIndexBuffer(new Uint8Array(ix.buffer),count,ix.BYTES_PER_ELEMENT,new Uint8Array(buf,cursor,il));cursor+=il
  const finish=finishGround(ox,oy,tag,step,v,ix)
  if(finish)[v,ix]=finish
  // Daftardar rooflights. The survey put all four 150 mm glass units
  // exactly inside the 8 m slab. Keep the adjoining stair glazing at 7.95.
  if(tag===1)for(let i=0;i<v.length;i+=4){
   if(v[i+3]!==45||(v[i+2]!==4000&&v[i+2]!==3925))continue
   const x=ox+v[i]/step,y=oy+v[i+1]/step
   if(x>-143&&x<-124&&y>-159&&y<-111)v[i+2]+=90
  }
  const size=v.length/4
  const occluders=walls(tag,ox,oy,step,v,ix)
  const pts=new Float32Array(size*3),rgb=new Uint8Array(size*3),normals=new Int8Array(size*3)
  let l=Infinity,b=l,z=l,r=-l,t=-l,h=-l
  for(let i=0;i<size;i++){
   const j=i*3,u=i*4,c=3*v[u+3]
   pts[j]=ox+v[u]/step;pts[j+1]=oy+v[u+1]/step;pts[j+2]=v[u+2]/500
   rgb[j]=colors[c];rgb[j+1]=colors[c+1];rgb[j+2]=colors[c+2]
   normals[j+2]=127
   l=Math.min(l,pts[j]);r=Math.max(r,pts[j])
   b=Math.min(b,pts[j+1]);t=Math.max(t,pts[j+1])
   z=Math.min(z,pts[j+2]);h=Math.max(h,pts[j+2])
  }
  const cx=size?(l+r)*.5:0,cy=size?(b+t)*.5:0,cz=size?(z+h)*.5:0
  let radiusSq=0
  for(let j=0;j<pts.length;j+=3){
   const x=pts[j]-cx,y=pts[j+1]-cy,a=pts[j+2]-cz
   radiusSq=Math.max(radiusSq,x*x+y*y+a*a)
  }
  let uv
  if(tag===2&&screen){
   const {width,height,rate,rects}=screen,[dx,dy]=rects[ox*65536+oy]
   uv=new Float32Array(size*2)
   for(let j=0;j<size;j++){
    uv[2*j]=(pts[3*j]*rate+dx)/width
    uv[2*j+1]=(pts[3*j+1]*rate+dy)/height
   }
  }
  yield {ox,oy,tag,pts,rgb,normals,ix,uv,occluders,min:[l,b,z],max:[r,t,h],center:[cx,cy,cz],radius:Math.sqrt(radiusSq)}
 }
}
