import * as T from 'three'

// Metres, Z up. Reuse geometry across the façades, doors, flights and fountains.
const boxShape=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2)
const sphere=new T.SphereGeometry(.5,12,8)
export const stone=new T.MeshStandardMaterial({roughness:.72})
export const metal=new T.MeshStandardMaterial({metalness:.48,roughness:.31})
export const glass=new T.MeshStandardMaterial({roughness:.17,metalness:.22,transparent:true,opacity:.33,depthWrite:false})
export const light=new T.MeshBasicMaterial({toneMapped:false})
const up=new T.Vector3(0,0,1)
export function batch(parent){
 const groups=new Map(),o=new T.Object3D(),col=new T.Color()
 function box(x,y,z,w,d,h,color,a=0,m=stone,g=boxShape){
  if(w<=0||d<=0||h<=0)return
  const k=m.id*100000+g.id
  let set=groups.get(k)
  if(!set){set={g,m,items:[]};groups.set(k,set)}
  o.position.set(x,y,z);o.scale.set(w,d,h)
  if(typeof a==='number')o.rotation.set(0,0,a);else o.quaternion.copy(a)
  o.updateMatrix()
  set.items.push({matrix:o.matrix.clone(),color})
 }
 function rod(x,y,z,u,v,r,width,color,m=metal,square=false){
  const line=new T.Vector3(u-x,v-y,r-z),length=line.length()
  const q=new T.Quaternion().setFromUnitVectors(up,line.normalize())
  box((u+x)/2,(v+y)/2,(r+z)/2,width,width,length,color,q,m,square?boxShape:post)
 }
 function ball(x,y,z,w,d,h,c,m=stone){box(x,y,z,w,d,h,c,0,m,sphere)}
 function disk(x,y,z,d,h,c,m=stone){box(x,y,z,d,d,h,c,0,m,post)}
 function finish(){
  for(const {g,m,items} of groups.values()){
   const mesh=new T.InstancedMesh(g,m,items.length)
   for(let i=0;i<items.length;i++){
    mesh.setMatrixAt(i,items[i].matrix);mesh.setColorAt(i,col.set(items[i].color))
   }
   mesh.receiveShadow=m!==light;mesh.castShadow=m===stone
   mesh.computeBoundingSphere();parent.add(mesh)
  }
  groups.clear()
 }
 return {box,rod,ball,disk,finish}
}
export function group(parent,x=0,y=0,z=0,a=0){
 const el=new T.Group()
 el.position.set(x,y,z);el.rotation.z=a;parent.add(el)
 return el
}
// Signs face -Y locally. Cache repeated legends and keep fine Arabic marks at oblique angles.
const panels=new Map()
export function sign(parent,x,y,z,w,h,ar,en,a=0,bg='#113333',fg='#fff0c9'){
 const key=[ar,en,bg,fg,(w/h).toFixed(1)].join('|')
 if(!panels.has(key)){
  const cv=document.createElement('canvas')
  cv.width=Math.min(1024,Math.max(192,Math.round(w/h*172)));cv.height=172
  const p=cv.getContext('2d')
  if(!p?.fillText)return
  p.fillStyle=bg;p.fillRect(0,0,cv.width,cv.height)
  p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle'
  const main=en?78:99
  p.direction='rtl';p.font='600 '+main+'px Plex, Arial';p.fillText(ar,cv.width/2,en?55:84,cv.width*.9)
  if(en){
   p.font='500 40px Arial';p.direction='ltr';p.fillText(en,cv.width/2,132,cv.width*.88)
  }
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  panels.set(key,new T.MeshBasicMaterial({map,toneMapped:false}))
 }
 const obj=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(Math.PI/2),panels.get(key))
 obj.position.set(x,y,z);obj.rotation.z=a;parent.add(obj)
 return obj
}
