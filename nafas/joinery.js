import * as T from 'three'
import boxes from './ribs-data.js'
import {trim} from './stream.js'

// The complete lattice in the source has 3.25M extra triangles on the
// underside and edges. Keep its continuous top silhouette for every view.
// Stream original cross sections around eye level, at exact site coordinates.
export function joinery(fetchPanel,redraw){
 const tiles=boxes.map(([x,y,l,b,z,r,t,h])=>({name:'joins/'+x+'_'+y,
  box:new T.Box3(new T.Vector3(l,b,z),new T.Vector3(r,t,h)),mesh:null,d:Infinity,wait:0}))
 const last=new T.Vector3(9999,0,0)
 let pending=0,active=false,timer,hold,view,lead,nextAhead=0
 function inView(tile){return !view||view.intersectsBox(tile.box)}
 function request(tile,warm=false){
  ++pending;tile.wait=Infinity
  if(warm)lead.panel=tile
  fetchPanel(tile.name).then(mesh=>{
   const current=active&&tile.d<44&&inView(tile)
   if(tile.d>72||warm&&!current&&(!lead?.enabled||tile.box.distanceToPoint(lead.eye)>42)){
    mesh.removeFromParent();mesh.geometry.dispose();return
   }
   mesh.visible=current;mesh.castShadow=false
   tile.mesh=mesh;tile.wait=0
   if(current){clearTimeout(timer);timer=setTimeout(redraw,90)}
  }).catch(()=>{tile.wait=performance.now()+8000}).finally(()=>{
   if(tile.wait===Infinity)tile.wait=0
   if(lead?.panel===tile)lead.panel=null
   --pending
   if(view)hold=setTimeout(()=>{hold=null;pump()},64)
   else pump()
  })
 }
 function pump(){
  if(hold||document.hidden||lead?.flight)return
  const now=performance.now()
  if(active)for(const tile of tiles){
   if(pending>=(view?1:2)||tile.d>30)break
   if(tile.mesh||tile.wait>now||!inView(tile))continue
   request(tile)
  }
  // Let building shells go first. Spare time may warm one underside
  // before crossing its 30 m threshold or turning under a canopy.
  if(pending||now<nextAhead||!lead?.enabled||lead.range>=49||now>=lead.until||!lead.available())return
  nextAhead=now+125
  let candidate,nearest=30
  for(const tile of tiles){
   if(tile.mesh||tile.wait>now||tile.d>62)continue
   const d=tile.box.distanceToPoint(lead.eye)
   if(d<nearest&&lead.frustum.intersectsBox(tile.box)){candidate=tile;nearest=d}
  }
  if(candidate){nextAhead=now+450;request(candidate,true)}
 }
 return function visit(position,near,frustum,mobile,prediction){
  lead=prediction
  view=mobile?frustum:null
  // A phone may turn in place under the arcade. Test the camera every
  // frame but rebuild the distance ordering only after a real move.
  const moved=active!==near||last.distanceToSquared(position)>=2.25
  const approaching=lead?.enabled&&lead.range<49&&!lead.flight
  if(!near&&!active&&!approaching)return
  if(!moved&&!view)return
  active=near
  if(moved)last.copy(position)
  for(const tile of tiles){
   if(moved)tile.d=tile.box.distanceToPoint(position)
   if(!tile.mesh)continue
   if(tile.d>72){
    tile.mesh.removeFromParent();tile.mesh.geometry.dispose()
    tile.mesh=null
   }else{
    tile.mesh.visible=near&&tile.d<44&&inView(tile)
    if(view&&tile.mesh.visible)trim(tile.mesh,view)
   }
  }
  if(near||approaching){
   if(moved)tiles.sort((a,b)=>a.d-b.d)
   pump()
  }
 }
}
