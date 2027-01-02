// Only fully solid vertical rectangles belonging to this exact LOD can
// occlude anything. Match both triangles of the same diagonal. Glazing,
// pierced lattice and water are deliberately skipped.
export function walls(tag,ox,oy,step,v,idx){
 if(tag===1||tag===2||tag===4)return []
 const diagonals=new Map(),out=[]
 const threshold=1.25*step,lim=threshold*threshold
 for(let i=0;i<idx.length;i+=3){
  const a=4*idx[i],b=4*idx[i+1],c=4*idx[i+2]
  const top=Math.max(v[a+2],v[b+2],v[c+2]),low=Math.min(v[a+2],v[b+2],v[c+2])
  if(top<1100||top-low<920)continue
  for(let j=0;j<3;j++){
   const A=j===0?a:j===1?b:c,B=j===0?b:j===1?c:a,C=j===0?c:j===1?a:b
   if(v[A]!==v[B]||v[A+1]!==v[B+1]||v[A+2]===v[B+2])continue
   const dx=v[A]-v[C],dy=v[A+1]-v[C+1]
   if(dx*dx+dy*dy<lim)break
   const D=v[A+2]===v[C+2]?B:v[B+2]===v[C+2]?A:-1
   if(D<0)break
   const U=v[D+2]===top?D:C,L=U===D?C:D,key=U*1e7+L
   const side=U===D?1:-1
   if(!diagonals.has(key))diagonals.set(key,side)
   else if(diagonals.get(key)===-side){
    out.push([ox+v[U]/step,oy+v[U+1]/step,ox+v[L]/step,oy+v[L+1]/step,low/500,top/500])
    diagonals.set(key,0)
   }
   break
  }
 }
 return out
}

// An upright, opaque rectangle covers a continuous interval of azimuths.
// Combine touching intervals only if their tops, toes and BOTH endpoints
// hide the full bounding box. This cannot seal a door, clip a roof or hide
// distant vehicles seen through a narrow side street.
const tau=2*Math.PI
export function visibility(){
 let x=0,y=0,z=0,n=0,az=[]
 const spans=[],entries=[]
 function reset(eye){
  x=eye.x;y=eye.y;z=eye.z;n=0;az.length=0
 }
 function push(a,b,d,up,down){
  const p=entries[n]??(entries[n]={})
  p.a=a;p.b=b;p.d=d;p.up=up;p.down=down
  n++;az.push(p)
 }
 function insert(rects){
  for(const q of rects){
   if(q[4]>=z||q[5]<=z)continue
   const ax=q[0]-x,ay=q[1]-y
   if(ax*ax+ay*ay>118*118)continue
   const bx=q[2]-x,by=q[3]-y
   const top=q[5]-z-.027,base=z-q[4]-.027
   if(top<0||base<0)continue
   const det=ax*by-ay*bx
   if(det*det<.1024*((ax-bx)**2+(ay-by)**2))continue
   const d=Math.sqrt(Math.max(ax*ax+ay*ay,bx*bx+by*by))+.017
   const a=Math.atan2(ay,ax),b=Math.atan2(by,bx)
   let lo=det>0?a:b,hi=det>0?b:a
   if(lo<0)lo+=tau
   if(hi<lo)hi+=tau
   if(hi<lo)hi+=tau
   if(hi-lo<.015)continue
   push(lo,hi,d,top/d,base/d)
   if(hi>tau)push(lo-tau,hi-tau,d,top/d,base/d)
  }
 }
 function sort(){az.sort((a,b)=>a.a-b.a)}
 // A single wrap, at +X. Tangent directions are the extremal angles of
 // the four corners, measured relative to the direction of the centre.
 function covered(lo,hi,d,up,down){
  for(let j=0;j<n;j++){
   const p=az[j]
   if(p.a>lo)return false
   if(p.b<=lo||p.d>=d||p.up<=up||p.down<=down)continue
   lo=p.b
   if(lo>=hi)return true
  }
  return false
 }
 function hidden(box){
  if(!n)return false
  const a=box.min.x-x,b=box.min.y-y,c=box.max.x-x,e=box.max.y-y
  const dx=Math.max(0,a,-c),dy=Math.max(0,b,-e)
  const ds=dx*dx+dy*dy
  if(ds<4)return false
  const d=Math.sqrt(ds)-.076
  const up=Math.max(0,(box.max.z-z+.04)/d),down=Math.max(0,(z-box.min.z+.04)/d)
  // The lower tangent uses the smallest Y when the box lies to the right.
  const lower=Math.atan2(a>0?b:c<0?e:b>0?b:e,b>0?c:e<0?a:c<0?c:a)
  const upper=Math.atan2(a>0?e:c<0?b:b>0?b:e,b>0?a:e<0?c:c<0?c:a)
  const lo=lower<0?lower+tau:lower,hi=upper<0?upper+tau:upper
  return hi>=lo?covered(lo,hi,d,up,down):covered(lo,tau,d,up,down)&&covered(0,hi,d,up,down)
 }
 return {reset,insert,sort,hidden}
}
