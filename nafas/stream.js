import * as T from 'three'
import {visibility} from './silhouettes.js'

// An indexed cell can straddle the entire phone view. Its meshopt index
// order has good spatial locality. Trim only complete, offscreen runs at
// its ends so there is no index upload, reordering or extra draw call.
const stride=192*3
// Cache only runs reached while clipping the two ends. On first sight a
// large block often needs just two bounds rather than a scan of every face.
function bounds(g,run){
 const p=g.attributes.position.array,index=g.index.array
 const start=run*stride,end=Math.min(start+stride,index.length)
 let l=Infinity,b=l,z=l,r=-l,t=-l,h=-l
 for(let i=start;i<end;i++){
  const j=index[i]*3,x=p[j],y=p[j+1],a=p[j+2]
  l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)
  z=Math.min(z,a);h=Math.max(h,a)
 }
 return new T.Box3(new T.Vector3(l,b,z),new T.Vector3(r,t,h))
}
export function trim(mesh,frustum,shadow){
 const g=mesh.geometry,c=mesh.userData.cell
 const spans=c.spans??=new Array(Math.ceil(g.index.count/stride))
 let a=0,b=spans.length-1
 const outside=i=>{
  const box=spans[i]??=bounds(g,i)
  return !frustum.intersectsBox(box)&&!(c.caster&&shadow?.intersectsBox(box))
 }
 while(a<=b&&outside(a))a++
 if(a>b){mesh.visible=false;return}
 while(b>a&&outside(b))b--
 g.setDrawRange(a*stride,Math.min(g.index.count,(b+1)*stride)-a*stride)
}

// Predict a short section of the path, never a second camera to render.
// Reuse scratch storage and ignore stationary views, teleports and long
// gaps between frames. The range and translation caps also bound pinch zoom.
function lookAhead(mobile){
 const lead={eye:new T.Vector3(),frustum:new T.Frustum(),enabled:false,flight:false,until:0,range:0}
 const transform=new T.Matrix4(),projection=new T.Matrix4(),rotation=new T.Quaternion()
 const previous=new T.Vector3(),lastRotation=new T.Quaternion()
 let lastTime=-Infinity,lastRange=0
 function project(camera){
  transform.setPosition(lead.eye).invert()
  lead.frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,transform))
 }
 lead.fly=(camera,p,q)=>{
  lastTime=-Infinity
  lead.flight=!!camera
  lead.range=camera?p.distanceTo(q):0
  lead.enabled=!!camera&&lead.range<(mobile?285:365)
  lead.until=performance.now()+2450
  if(!lead.enabled)return
  lead.eye.copy(p)
  transform.identity().lookAt(p,q,camera.up)
  project(camera)
 }
 lead.track=(camera,range,now)=>{
  if(lead.flight&&now<lead.until)return
  lead.flight=lead.enabled=false
  const dt=(now-lastTime)*.001,eye=camera.position,q=camera.quaternion
  const walk=range===0
  if(dt>.004&&dt<.36&&walk===(lastRange===0)&&range<(mobile?330:410)){
   const turn=q.angleTo(lastRotation)
   const distance=lead.eye.subVectors(eye,previous).length()
   if(distance<(walk?6:65)&&turn<1.1&&(distance>.006||turn>.002)){
    const ahead=(walk?1.25:.54)/dt,cap=walk?13:39
    lead.range=range+T.MathUtils.clamp((range-lastRange)*ahead,-cap,cap)
    lead.range=walk?0:Math.max(6,lead.range)
    if(lead.range<(mobile?285:365)){
     lead.eye.multiplyScalar(ahead).clampLength(0,cap).add(eye)
     rotation.copy(q).slerp(lastRotation,-Math.min(ahead,.28/Math.max(.0001,turn)))
     transform.makeRotationFromQuaternion(rotation)
     project(camera)
     lead.enabled=true;lead.until=now+165
    }
   }
  }
  previous.copy(eye);lastRotation.copy(q);lastTime=now;lastRange=range
 }
 return lead
}

// A photographed view across the river and a street corner use very
// different parts of the same district. Keep the whole silhouette resident.
// Swap in each original Revit cell atomically, with hysteresis at its edge.
export function stream(index,preview,read,dirty,mobile=false,skyline=[]){
 const view=visibility(),candidates=[]
 const lead=lookAhead(mobile)
 const tile=(x,y,b)=>({
  file:'blocks/'+x+'_'+y,box:new T.Box3(new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3))),
  parts:null,d:1e6,ready:null,retry:0,priority:0
 })
 const blocks=index.map(([x,y,...b])=>tile(x,y,b))
 const byKey=new Map(preview.map(m=>[m.userData.cell.key,m]))
 const vp=new T.Matrix4(),frustum=new T.Frustum(),previous=new T.Vector3(2e4,0,0)
 const orientation=new T.Quaternion()
 let concurrent=0,queue=[],lastRadius=0,timer,hold,projection=0
 let nextAhead=0,arrivals=[],speculative=null
 let needsShadow=false
 function flush(shadow){
  needsShadow||=shadow
  clearTimeout(timer)
  // A shadow pass can cost several phone frames. Coalesce it across the
  // whole burst while allowing each newly arrived block to appear in turn.
  if(mobile)dirty(false)
  timer=setTimeout(()=>{if(needsShadow||!mobile)dirty(needsShadow);needsShadow=false},mobile?185:35)
 }
 function evict(parts){
  for(const part of parts){part.removeFromParent();part.geometry.dispose()}
 }
 function start(b,warm=false){
  if(b.ready)return b.ready
  concurrent++
  b.ready=read(b.file).then(parts=>{
   if(b.d>lastRadius+60&&!(b.pin>performance.now())){evict(parts);return}
   b.parts=parts
   for(const p of parts)p.userData.preview=byKey.get(p.userData.cell.key)
   // Refresh a cached walking shadow only for changes inside its footprint.
   if(!warm||b.d<=lastRadius)flush(!mobile||!shadowBox||shadowBox.intersectsBox(b.box))
  }).catch(()=>{
   // Never uncover a hole when a request is interrupted.
   b.retry=performance.now()+5500
  }).finally(()=>{
   b.ready=null;concurrent--
   // Yield between cached responses too: decoding, creating buffers and
   // uploading a whole run of adjacent cells can otherwise take one frame.
   if(mobile)hold=setTimeout(()=>{hold=null;pump()},42)
   else pump()
  })
  return b.ready
 }
 function pump(){
  if(document.hidden||hold)return
  const now=performance.now()
  // A jump replaces the speculative queue completely. Keep only two
  // visible destination cells while flying past unrelated neighbourhoods.
  if(lead.flight&&now<lead.until){
   if(concurrent)return
   const b=arrivals.find(b=>!b.ready&&!b.parts&&b.retry<=now)
   if(b)start(b,true)
   return
  }
  while(concurrent<(mobile?1:2)&&queue.length){
   const b=queue.shift()
   if(b.parts||b.ready||b.d>lastRadius||b.retry>performance.now())continue
   if(mobile&&b.d>12&&!frustum.intersectsBox(b.box))continue
   start(b)
  }
  if(concurrent||!lead.enabled||lead.flight||now>=lead.until||now<nextAhead||speculative||lead.panel)return
  // The current view always wins. With a free slot request just one cell
  // along the predicted path; no speculative backlog survives a reversal.
  nextAhead=now+95
  let nearest=mobile?62+lead.range*.48:110+lead.range*.665,next
  for(const b of blocks){
   if(b.parts||b.ready||b.retry>now)continue
   const d=b.box.distanceToPoint(lead.eye)
   if(d<nearest&&lead.frustum.intersectsBox(b.box)){nearest=d;next=b}
  }
  if(next){
   nextAhead=now+360
   next.pin=now+1500
   speculative=next
   start(next,true).finally(()=>{speculative=null})
  }
 }
 lead.available=()=>!concurrent&&!queue.length&&!hold&&!lead.flight&&!speculative&&!lead.panel
 let shadowBox=null
 const frame=(camera,range,shadow)=>{
  const eye=camera.position
  if(shadow)shadowBox=shadow
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const now=performance.now()
  if(lead.flight&&now>=lead.until)frame.fly()
  lead.track(camera,range,now)
  const active=range<(mobile?285:365)
  // Full-detail shells switch in at 52 + .48*range, fine glazing at 57.
  // Keep a lead for running and a ring around the eye for quick turns.
  const radius=!active?0:mobile?62+range*.48:110+range*.665
  const width=camera.projectionMatrix.elements[0]
  if((radius===0)!==(lastRadius===0)||Math.abs(radius-lastRadius)>.45||previous.distanceToSquared(eye)>.91||
     mobile&&(projection!==width||Math.abs(orientation.dot(camera.quaternion))<.99985)){
   orientation.copy(camera.quaternion);projection=width
   previous.copy(eye);lastRadius=radius
   queue=[]
   for(const b of blocks){
    b.d=active?b.box.distanceToPoint(eye):1e5
    if(b.parts&&b.d>radius+(mobile?52:77)&&!(b.pin>now)){evict(b.parts);b.parts=null}
    if(!lead.flight&&b.d<radius&&!b.parts&&!b.ready){
     const visible=frustum.intersectsBox(b.box)
     if(mobile&&b.d>12&&!visible)continue
     b.priority=b.d+(visible?0:21)
     queue.push(b)
    }
   }
   queue.sort((a,b)=>a.priority-b.priority)
  }
  pump()
  const distant=skyline.length>0&&range>420&&eye.z>120
  for(const p of preview)p.visible=!(distant&&p.userData.grouped)
  candidates.length=0
  for(const p of skyline){p.visible=distant;if(distant)candidates.push(p)}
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
    trim(m,frustum,shadow)
   }
  }
  return frustum
 }
 frame.lead=lead
 frame.fly=(camera,p,q)=>{
  if(!camera&&!lead.flight)return
  // Physical fetches already in flight can finish, but discard obsolete
  // arrivals rather than queuing another neighbourhood behind them.
  for(const b of arrivals)b.pin=0
  if(speculative)speculative.pin=0
  arrivals=[];queue.length=0;previous.set(2e4,0,0);nextAhead=0
  lead.fly(camera,p,q)
  if(!lead.enabled)return
  const reach=mobile?57+lead.range*.48:88+lead.range*.616
  const score=b=>b.box.distanceToPoint(q)+b.box.distanceToPoint(p)*.35
  arrivals=blocks.filter(b=>b.box.distanceToPoint(p)<reach&&lead.frustum.intersectsBox(b.box))
   .sort((a,b)=>score(a)-score(b)).slice(0,2)
  for(const b of arrivals)b.pin=lead.until
  pump()
 }
 // Warm up the arrival area before leaving the current view. A slow
 // network can still enter using the continuous preview mesh.
 frame.prepare=async p=>{
  frame.fly()
  const list=blocks.filter(b=>b.box.distanceToPoint(p)<22&&!b.parts)
  if(!list.length)return
  if(mobile){
   // Warm only the closest cell. The rest need the arrival camera's
   // frustum, not the previous street or the aerial camera's view.
   list.sort((a,b)=>a.box.distanceToPoint(p)-b.box.distanceToPoint(p))
   const b=list[0]
   if(concurrent&&!b.ready)return
   b.pin=performance.now()+2700
   await Promise.race([start(b),new Promise(r=>setTimeout(r,320))])
   return
  }
  const jobs=list.map(b=>{b.pin=performance.now()+2700;return start(b)})
  await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,1100))])
 }
 frame.pending=()=>concurrent+queue.length+Number(!!lead.panel)
 frame.hidden=view.hidden
 return frame
}
