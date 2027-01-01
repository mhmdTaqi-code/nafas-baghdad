import * as T from 'three'
import {visibility} from './silhouettes.js'

// An indexed cell can straddle the entire phone view. Its meshopt index
// order has good spatial locality. Trim only complete, offscreen runs at
// its ends so there is no index upload, reordering or extra draw call.
const stride=192*3
function runs(g){
 const list=[],p=g.attributes.position,idx=g.index.array,v=new T.Vector3()
 for(let i=0;i<idx.length;i+=stride){
  const box=new T.Box3(),end=Math.min(idx.length,i+stride)
  for(let j=i;j<end;j++)box.expandByPoint(v.fromBufferAttribute(p,idx[j]))
  list.push(box)
 }
 return list
}
function trim(mesh,frustum,shadow){
 const g=mesh.geometry,c=mesh.userData.cell
 const spans=c.spans??=runs(g)
 let a=0,b=spans.length-1
 const outside=box=>!frustum.intersectsBox(box)&&!(c.caster&&shadow.intersectsBox(box))
 while(a<=b&&outside(spans[a]))a++
 if(a>b){mesh.visible=false;return}
 while(b>a&&outside(spans[b]))b--
 g.setDrawRange(a*stride,Math.min(g.index.count,(b+1)*stride)-a*stride)
}

// A photographed view across the river and a street corner use very
// different parts of the same district. Keep the whole silhouette resident.
// Swap in each original Revit cell atomically, with hysteresis at its edge.
export function stream(index,preview,read,dirty,mobile=false){
 const view=visibility(),candidates=[]
 const tile=(x,y,b)=>({
  file:'blocks/'+x+'_'+y,box:new T.Box3(new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3))),
  parts:null,d:1e6,ready:null,retry:0,priority:0
 })
 const blocks=index.map(([x,y,...b])=>tile(x,y,b))
 const byKey=new Map(preview.map(m=>[m.userData.cell.key,m]))
 const vp=new T.Matrix4(),frustum=new T.Frustum(),previous=new T.Vector3(2e4,0,0)
 let concurrent=0,queue=[],lastRadius=0,timer
 let needsShadow=false
 function flush(shadow){
  needsShadow||=shadow
  clearTimeout(timer)
  timer=setTimeout(()=>{dirty(needsShadow);needsShadow=false},35)
 }
 function evict(parts){
  for(const part of parts){part.removeFromParent();part.geometry.dispose()}
 }
 function start(b){
  if(b.ready)return b.ready
  concurrent++
  b.ready=read(b.file).then(parts=>{
   if(b.d>lastRadius+60&&!(b.pin>performance.now())){evict(parts);return}
   b.parts=parts
   for(const p of parts)p.userData.preview=byKey.get(p.userData.cell.key)
   // Refresh a cached walking shadow only for changes inside its footprint.
   flush(!mobile||!shadowBox||shadowBox.intersectsBox(b.box))
  }).catch(()=>{
   // Never uncover a hole when a request is interrupted.
   b.retry=performance.now()+5500
  }).finally(()=>{b.ready=null;concurrent--;pump()})
  return b.ready
 }
 function pump(){
  if(document.hidden)return
  while(concurrent<2&&queue.length){
   const b=queue.shift()
   if(b.parts||b.ready||b.d>lastRadius||b.retry>performance.now())continue
   start(b)
  }
 }
 let shadowBox=null
 const frame=(camera,range,shadow)=>{
  const eye=camera.position
  if(shadow)shadowBox=shadow
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const active=range<(mobile?285:365)
  const radius=!active?0:mobile?86+range*.55:110+range*.665
  if(radius!==lastRadius||previous.distanceToSquared(eye)>.91){
   previous.copy(eye);lastRadius=radius
   queue=[]
   for(const b of blocks){
    b.d=active?b.box.distanceToPoint(eye):1e5
    if(b.parts&&b.d>radius+(mobile?52:77)&&!(b.pin>performance.now())){evict(b.parts);b.parts=null}
    if(b.d<radius&&!b.parts&&!b.ready){
     b.priority=b.d+(frustum.intersectsBox(b.box)?0:21)
     queue.push(b)
    }
   }
   queue.sort((a,b)=>a.priority-b.priority)
  }
  pump()
  for(const p of preview)p.visible=true
  candidates.length=0
  for(const b of blocks){
   if(!b.parts)continue
   for(const m of b.parts){
    const {preview:fallback,cell}=m.userData
    // Keep complete close-range geometry. Beyond the middle distance the
    // phone uses the corresponding survey mesh and filtered lattice atlas.
    const limit=mobile?
     (cell.tag===2?52:cell.tag===4?38:cell.tag===7?30:48)+range*.48:
     (cell.tag===2?88:cell.tag===4?38:cell.tag===7?33:67)+range*.616
    const d=m.geometry.boundingBox.distanceToPoint(eye)
    cell.close=active&&(cell.tag===8?d<57+(cell.close?9:0):!fallback||d<limit+(cell.close?7:0))
    if(cell.close&&fallback)fallback.visible=false
    m.visible=cell.close
    if(m.visible)candidates.push(m)
   }
  }
  for(const p of preview)if(p.visible)candidates.push(p)
  const onFoot=range===0
  if(onFoot)view.reset(eye)
  for(const m of candidates){
   const box=m.geometry.boundingBox,c=m.userData.cell
   c.caster=!!(shadow&&m.castShadow&&shadow.intersectsBox(box))
   c.onScreen=frustum.intersectsBox(box)
   if(onFoot&&c.onScreen&&c.occluders.length)view.insert(c.occluders)
  }
  if(onFoot)view.sort()
  for(const m of candidates){
   const c=m.userData.cell
   m.visible=c.caster||(c.onScreen&&(!onFoot||!view.hidden(m.geometry.boundingBox)))
   if(mobile&&m.visible&&m.geometry.index.count>=stride*10){
    if(range<100)trim(m,frustum,shadow)
    else if(c.spans)m.geometry.setDrawRange(0,Infinity)
   }
  }
  return frustum
 }
 // Warm up the arrival area before leaving the current view. A slow
 // network can still enter using the continuous preview mesh.
 frame.prepare=async p=>{
  const list=blocks.filter(b=>b.box.distanceToPoint(p)<22&&!b.parts)
  if(!list.length)return
  const jobs=list.map(b=>{b.pin=performance.now()+2700;return start(b)})
  await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,1100))])
 }
 frame.pending=()=>concurrent+queue.length
 frame.hidden=view.hidden
 return frame
}
