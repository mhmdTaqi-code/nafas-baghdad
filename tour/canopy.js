// Individual twig sprays on a branching crown, in project coordinates.
// Neither leaves nor palms turn to face the camera. Reuse the BIM instance transforms.
import * as T from 'three'
const tau=2*Math.PI,{sin,cos}=Math
const images=new Map(),library=new Map()
const V=(...a)=>new T.Vector3(...a)
const wood=new T.MeshStandardMaterial({name:'bark',vertexColors:true,roughness:.975,side:T.DoubleSide})
function seed(i){
 let n=i+773
 return (a=0,b=1)=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return a+(b-a)*n/4294967296}
}
function leaves(key){
 if(!images.has(key))images.set(key,new T.TextureLoader().loadAsync(new URL('./light/'+key+'.webp',import.meta.url).href).then(map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
  const mat=new T.MeshStandardMaterial({name:'leaflet',map,side:T.DoubleSide,vertexColors:true,alphaTest:key==='sidr'?.389:.32,roughness:.784,envMapIntensity:.502})
  mat.onBeforeCompile=prog=>{
   prog.fragmentShader=prog.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.239,.25,.186);\n#include <opaque_fragment>')
  }
  return mat
 }))
 return images.get(key)
}
function object(){
 const xyz=[],norm=[],uv=[],tint=[],tri=[]
 return {
  add(p,n,u,v,r,g,b){xyz.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);uv.push(u,v);tint.push(r,g,b);return xyz.length/3-1},
  quad(a,b,c,d){tri.push(a,b,c);if(c!==d)tri.push(c,d,a)},
  finish(){
   const g=new T.BufferGeometry()
   g.setIndex(tri)
   for(const [key,data,width] of [['position',xyz,3],['uv',uv,2],['normal',norm,3],['color',tint,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,width))
   g.computeBoundingBox();g.computeBoundingSphere()
   return g
  }
 }
}
function rod(G,a,b,A,B,n,c,r){
 const z=b.clone().sub(a).normalize(),x=V(.023,1,0).cross(z).normalize(),y=z.clone().cross(x)
 let start
 for(let i=0;i<n;i++){
  const t=tau*i/n,N=x.clone().multiplyScalar(cos(t)).addScaledVector(y,sin(t)),C=r(.74,1.09)*c
  const k=G.add(a.clone().addScaledVector(N,A),N,.5,.5,C*.214,C*.125,C*.07)
  G.add(b.clone().addScaledVector(N,B),N,.5,.5,C*.242,C*.148,C*.084)
  if(!i)start=k
  if(i)G.quad(k-2,k,k+1,k-1)
  if(i+1===n)G.quad(k,start,start+1,k+1)
 }
}
function sidr(key,h,s,fine){
 const tree=object(),leaf=object(),r=seed(s*97+81)
 const shrub=/hazel|rose/.test(key),R=shrub?.593:s===5?.352:.316,color=r(.709,.978),sage=r(.745,1.092)
 const pivot=V(.009*h,-.015*h,h*(shrub?.174:.304)),head=V(.017*h,.002*h,h*(shrub?.291:.645))
 const t=h*(shrub?.013:.019)
 rod(tree,V(0,0,-.085),pivot,t*1.41,t, fine?11:6,1,r)
 rod(tree,pivot,head,t*1.07,t*.265,fine?8:4,.84,r)
 const n=shrub?(fine?9:7):(fine?16:10)
 for(let i=0;i<n;i++){
  const a=i*2.39996+r(-.262,.262),p=(i+.06)/n,reach=h*R*(1-.766*p*p)
  const k=pivot.clone().lerp(head,p*.889)
  const point=V(cos(a)*reach*.628,sin(a)*reach*.628,(shrub?.216+.389*p:.383+.383*p)*h)
  const tap=V(cos(a)*reach*.831,sin(a)*reach*.831,h*(shrub?.4+.364*p:.489+.329*p))
  rod(tree,k,point,t*.591,t*.271,fine?6:3,.722,r)
  if(fine)rod(tree,point,tap,t*.303,t*.129,4,.696,r)
  const nTwigs=fine?6:4
  for(let j=0;j<nTwigs;j++){
   const u=a+j*2.4+r(-.65,.65),v=r(-.508,1.02)+(p>.8?.491:0)
   const len=h*(shrub?r(.401,.63):fine?r(.197,.313):r(.294,.365)),spread=len*r(.854,1.262)*.5
   const base=(fine?point.clone().lerp(tap,r(.137,1.04)):point).clone()
   const axis=V(cos(u)*cos(v),sin(u)*cos(v),sin(v)).normalize()
   const b=V(-sin(u),cos(u),0).applyAxisAngle(axis,r(-1.17,1.17))
   const N=V(cos(a)*.67,sin(a)*.67,r(.251,.899)).normalize()
   const C=color*r(.526,1.114)*(.685+.425*p)
   const bias=r(.79,1.05)
   const corner=(x,y)=>{
    const q=base.clone().addScaledVector(b,x*spread).addScaledVector(axis,len*y)
    q.z+=len*(x*.062+y*.117)
    const k=C*(y?.99:.522)
    return leaf.add(q,N,(x+1)*.5,y,k*bias,k,k*sage)
   }
   const m=corner(-1,0);corner(1,0);corner(1,1);corner(-1,1)
   if(fine){
    const P=base.clone().addScaledVector(axis,len*.49);P.z+=len*.184
    const e=leaf.add(P,N,.5,.5,.788*C*bias,.767*C,.809*C*sage)
    leaf.quad(m,m+1,e,e);leaf.quad(m+1,m+2,e,e);leaf.quad(m+2,m+3,e,e);leaf.quad(m+3,m,e,e)
   }else leaf.quad(m,m+1,m+2,m+3)
  }
 }
 return [tree.finish(),leaf.finish()]
}
function palm(key,h,s,fine){
 const trunk=object(),blade=object(),r=seed(590+s*273),stem=h*.754,R=.165+r(.012,.095)
 const heart=V(r(-.41,.35),r(-.41,.41),stem)
 const base=V(0,0,-.105)
 rod(trunk,base,heart,R*1.34,R,fine?11:7,.845,r)
 if(fine){
  for(let i=0;i<stem-.32;i+=.177){
   const x=heart.clone().multiplyScalar(i/stem),y=heart.clone().multiplyScalar((i+.121)/stem)
   const z=R*(1.323-i/stem*.283)
   rod(trunk,x,y,z,z*1.198,7,r(.695,1.06),r)
  }
 }
 rod(trunk,heart.clone().add(V(0,0,-.698)),heart.clone().add(V(0,0,.206)),R,R*1.867,9,.85,r)
 const count=fine?35:21,L=Math.min(4.54,h*.371)
 for(let i=0;i<count;i++){
  const f=(i+.32)/count,t=i*2.4+r(-.076,.091)
  const tip=f*1.674-.416, len=L*(1.-f*.196)*r(.801,1.151)
  const sag=r(.44,.58)*len*(1.05-.775*f),c=cos(t),d=sin(t)
  const a=fine?7:4,C=r(.685,1.08)*(.696+.284*f),tw=r(-.387,.54)
  for(let j=0;j<=a;j++){
   const u=j/a,rad=.107+len*u*cos(tip)
   const z=heart.z+len*u*sin(tip)+sag*u*(1.069-1.48*u)+(.613*f-.38)
   const brightness=C*(.535+.517*u),N=V(c*(.577-f),d*(.577-f),.897).normalize()
   for(let k=-1;k<=1;k++){
    const x=k*len*.151,bend=Math.abs(k)*len*.044
    const p=blade.add(V(heart.x+c*rad-d*x,heart.y+d*rad+c*x,z-bend+tw*x),N,u,(k+1)/2,brightness*(f<.19?1.26:1.0),brightness*(f<.19?.782:.962),brightness*.97)
    if(k>-1&&j)blade.quad(p-4,p-1,p,p-3)
   }
  }
 }
 return [trunk.finish(),blade.finish()]
}
export async function plant(group,light){
 const originals=group.children.filter(o=>/^(Canopy [0-7]|Phoenix [0-3]|olive-tree|hazel-shrub|red-rose-bush)(\s|$)/.test(o.name))
 if(!originals.length)return
 const [broad,frond]=await Promise.all([leaves('sidr'),leaves('pinna')]).catch(()=>[])
 if(!broad||!frond)return
 for(const item of originals){
  const key=item.name.split(' /')[0]
  const count=item.isInstancedMesh?item.count:1
  const date=key.startsWith('Phoenix')
  const size=item.geometry.boundingBox.max.z
  const s=parseInt(key.split(' ').at(-1))||(key==='olive-tree'?5:0)
  const fine=group.name!=='district'&&count<180&&(!light||count<115)
  const code=key+'/'+fine+'/'+size.toFixed(1)
  if(!library.has(code))library.set(code,(date?palm:sidr)(key,size,s,fine))
  const [limbs,sprays]=library.get(code)
  const plant=item.clone(false)
  plant.userData={...item.userData}
  plant.name=item.name+' · leaflets'
  item.geometry=limbs;item.material=wood
  plant.geometry=sprays;plant.material=date?frond:broad
  if(item.isInstancedMesh){
   plant.computeBoundingBox();plant.computeBoundingSphere();item.computeBoundingBox();item.computeBoundingSphere()
  }
  group.add(plant)
  group.userData.roles?.[item.userData.role]?.push(plant)
 }
}
