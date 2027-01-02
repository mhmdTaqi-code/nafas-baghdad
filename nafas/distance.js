import * as T from 'three'

// Small projected crowns use the same photographed leaf clusters, instance
// transforms and materials as the nearby trees. Keep each trunk rooted at Z=0.
const shapes=new Map()
function stand(palm,leaf){
 const key=2*Number(palm)+Number(leaf)
 if(shapes.has(key))return shapes.get(key)
 const g=new T.BufferGeometry(),xyz=[],uv=[],colour=[],idx=[]
 function point(x,y,z,u,v,b){
  xyz.push(x,y,z);uv.push(u,v)
  if(leaf)colour.push(b,b,b*.9)
  else colour.push(.18,.109,.057)
 }
 if(leaf){
  const count=palm?16:22
  for(let i=0;i<count;i++){
   const a=i*2.4,c=Math.cos(a),s=Math.sin(a),t=i/count
   const w=palm?.55:1.31,R=palm?2.85-t:2.83-1.63*t
   const z=palm?4.52:2.48+1.58*t,h=palm?-.62+2.24*t:1.18+1.08*t
   const start=xyz.length/3,n=palm?2:1
   for(let k=0;k<=n;k++)for(let j=-1;j<=1;j+=2){
    const f=k/n,r=R*f
    point(c*r-s*w*j,s*r+c*w*j,z+h*f+(palm?f*(1-f)*2.4:0),palm?f:(j+1)/2,palm?(j+1)/2:f,.29+.19*f+.11*t)
   }
   for(let k=0;k<n;k++){
    const m=start+2*k;idx.push(m,m+2,m+1,m+2,m+3,m+1)
   }
  }
 }else{
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),m=i*2,k=(m+2)%8
   point(.146*c,.146*s,-.08,0,0);point(.10*c,.10*s,palm?4.56:4.23,0,1)
   idx.push(m,k,m+1,k,k+1,m+1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 shapes.set(key,g)
 return g
}

export function grove(group,mobile){
 if(mobile)for(const mesh of group.children){
  mesh.userData.near=mesh.geometry
  mesh.userData.far=stand(mesh.name.startsWith('Phoenix'),mesh.material.name==='leaflet')
 }
 return (eye,d,visible,range)=>{
  for(const mesh of group.children){
   const distance=mesh.boundingBox.distanceToPoint(eye)
   mesh.visible=(d>120||distance<range)&&visible(mesh.boundingBox)
   if(mobile&&mesh.visible){
    const {near,far}=mesh.userData
    mesh.geometry=distance<(mesh.geometry===near?154:128)?near:far
   }
  }
 }
}

// The panorama contains hundreds of small, survey-aligned pieces. Submit
// neighbours with identical materials together at skyline scale. Individual
// pieces stay addressable for seamless replacement near the camera.
export async function batchVista(scene,meshes){
 const bins=new Map(),batches=[]
 for(const mesh of meshes){
  const {ox,oy,tag}=mesh.userData.cell
  if(![0,2,6,7].includes(tag)||mesh.geometry.index.count>6000)continue
  const key=[tag,Math.round(ox/192),Math.round(oy/192)].join(':')
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(mesh)
 }
 let last=performance.now()
 for(const pieces of bins.values()){
  if(pieces.length<2)continue
  const source=pieces[0],g=new T.BufferGeometry()
  const vertices=pieces.reduce((n,m)=>n+m.geometry.attributes.position.count,0)
  for(const [key,a] of Object.entries(source.geometry.attributes)){
   const array=new a.array.constructor(vertices*a.itemSize)
   let i=0
   for(const m of pieces){
    const src=m.geometry.attributes[key].array
    array.set(src,i);i+=src.length
   }
   g.setAttribute(key,new T.BufferAttribute(array,a.itemSize,a.normalized))
  }
  const Index=vertices>65535?Uint32Array:Uint16Array
  const indices=new Index(pieces.reduce((n,m)=>n+m.geometry.index.count,0))
  let at=0,base=0
  for(const m of pieces){
   const a=m.geometry.index.array
   for(let j=0;j<a.length;j++)indices[at++]=base+a[j]
   base+=m.geometry.attributes.position.count
   m.userData.grouped=true
  }
  g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingBox();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,source.material)
  mesh.matrixAutoUpdate=false
  mesh.name='Overview '+source.name
  mesh.visible=false;mesh.castShadow=source.castShadow;mesh.receiveShadow=source.receiveShadow
  mesh.customDepthMaterial=source.customDepthMaterial
  mesh.userData.cell={occluders:[]}
  scene.add(mesh);batches.push(mesh)
  if(performance.now()-last>6){await new Promise(r=>setTimeout(r,0));last=performance.now()}
 }
 return batches
}

// Let the browser paint and handle touch input between heavy panorama images.
// A failed image leaves the regular buildings in view and cannot stall the queue.
const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches
let next=Promise.resolve()
export function sequence(list,load){
 if(!mobile)return Promise.all(list.map(load))
 return Promise.all(list.map((item,i)=>{
  const job=next.then(()=>load(item,i))
  next=job.catch(()=>{}).then(()=>new Promise(resolve=>setTimeout(resolve,35)))
  return job
 }))
}

// Decode and upload a panorama a strip at a time, not all four on the
// first frame of the reflection. Retain bitmap pixels for context restore.
const contexts=new WeakMap()
export function projection(scene,gpu,camera,ready){
 if(gpu)contexts.set(scene,{gpu,camera,ready})
 return contexts.get(scene)
}
export function photographs(scene,list,source,anisotropy){
 const normal=new T.TextureLoader()
 return sequence(list,async (item,i)=>{
  const url=source(item,i),context=projection(scene)
  let texture
  if(mobile&&context&&typeof createImageBitmap==='function'){
   try{
    const bitmap=await new T.ImageBitmapLoader()
     .setOptions({imageOrientation:'flipY',premultiplyAlpha:'none'}).loadAsync(url)
    texture=new T.Texture(bitmap);texture.needsUpdate=true
   }catch{ /* Unsupported bitmap options use the standard loader below. */ }
  }
  texture??=await normal.loadAsync(url)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=anisotropy
  if(mobile&&context){
   if(texture.image?.decode)await texture.image.decode().catch(()=>{})
   // Avoid forcing a synchronous shader link while the scene is starting.
   await context.ready
   context.gpu.initTexture(texture)
  }
  return texture
 })
}
