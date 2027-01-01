import * as T from 'three'
import {traffic} from './alignment.js'
export async function cars(scene,load,redraw){
 const {buf,meta,at}=await load('cars')
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.29,side:T.DoubleSide,envMapIntensity:1.46})
 const list=[],matrix=new T.Object3D(),seen=[]
 let offset=at
 for(const [key,lod,n,count] of meta){
  const v=new Int16Array(buf.slice(offset,offset+n*10))
  offset+=n*10
  const ix=new Uint16Array(buf.slice(offset,offset+count*2))
  offset+=count*2
  const p=new Float32Array(n*3),tint=new Uint8Array(n*3)
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++)p[3*i+j]=v[5*i+j]*.001
   const kind=v[5*i+4]>>>8
   tint[3*i]=(v[5*i+3]&255);tint[3*i+1]=(v[5*i+3]>>>8);tint[3*i+2]=v[5*i+4]&255
   if(kind===2)tint.set([19,32,40],i*3)
  }
  const g=new T.BufferGeometry()
  const pos=new T.BufferAttribute(p,3)
  g.setAttribute('position',pos);g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();g.computeBoundingSphere()
  const swatches=new Set(traffic.filter(t=>t.type===key).map(t=>t.paint))
  for(const c of swatches){
   const bodies=traffic.filter(t=>t.type===key&&t.paint===c),m=new T.BufferGeometry()
   m.setIndex(g.index);m.setAttribute('position',pos);m.setAttribute('normal',g.attributes.normal)
   const paint=new T.Color(c),colors=tint.slice()
   for(let i=0;i<n;i++)if(v[5*i+4]>>>8===0){
    colors[3*i]*=paint.r;colors[3*i+1]*=paint.g;colors[3*i+2]*=paint.b
   }
   m.setAttribute('color',new T.BufferAttribute(colors,3,true))
   const mesh=new T.InstancedMesh(m,mat,bodies.length)
   mesh.name='Baghdad · '+key;mesh.receiveShadow=mesh.castShadow=true
   mesh.frustumCulled=false;mesh.visible=false
   const transforms=bodies.map(t=>{
    matrix.position.set(t.x,t.y,t.z+.006)
    matrix.rotation.set(0,-t.slope,t.angle,'ZYX');matrix.updateMatrix()
    return matrix.matrix.clone()
   })
   scene.add(mesh);list.push({mesh,bodies,lod,transforms})
  }
 }
 const last=new T.Vector3(),bound=new T.Sphere(new T.Vector3(),4.3)
 redraw()
 return (camera,f,shadow)=>{
  // Test each parked vehicle. The same model may be used on both bridges.
  last.copy(camera.position)
  for(const {mesh,bodies,lod,transforms} of list){
   mesh.count=0
   for(let i=0;i<bodies.length;i++){
    const t=bodies[i],near=(t.x-last.x)**2+(t.y-last.y)**2+last.z**2<42*42
    bound.center.set(t.x,t.y,t.z+1.2)
    if(near===!lod&&(f.intersectsSphere(bound)||shadow?.intersectsSphere(bound)))mesh.setMatrixAt(mesh.count++,transforms[i])
   }
   mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true
  }
 }
}
