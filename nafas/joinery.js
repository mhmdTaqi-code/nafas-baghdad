import * as T from 'three'
import boxes from './ribs-data.js'

// The complete lattice in the source has 3.25M extra triangles on the
// underside and edges. Keep its continuous top silhouette for every view.
// Stream original cross sections around eye level, at exact site coordinates.
export function joinery(fetchPanel,redraw){
 const tiles=boxes.map(([x,y,l,b,z,r,t,h])=>({name:'joins/'+x+'_'+y,
  box:new T.Box3(new T.Vector3(l,b,z),new T.Vector3(r,t,h)),mesh:null,d:Infinity,wait:0}))
 const last=new T.Vector3(9999,0,0)
 let pending=0,active=false,timer
 function pump(){
  if(!active)return
  const now=performance.now()
  for(const tile of tiles){
   if(pending>=2||tile.d>30)break
   if(tile.mesh||tile.wait>now)continue
   ++pending;tile.wait=Infinity
   fetchPanel(tile.name).then(mesh=>{
    if(tile.d>72){mesh.removeFromParent();mesh.geometry.dispose();return}
    mesh.visible=active&&tile.d<44;mesh.castShadow=false
    tile.mesh=mesh;tile.wait=0
    clearTimeout(timer);timer=setTimeout(redraw,90)
   }).catch(()=>{tile.wait=performance.now()+8000}).finally(()=>{
    if(tile.wait===Infinity)tile.wait=0
    --pending;pump()
   })
  }
 }
 return function visit(position,near){
  if(active===near&&(!near||last.distanceToSquared(position)<2.25))return
  last.copy(position);active=near
  for(const tile of tiles){
   const d=tile.d=tile.box.distanceToPoint(position)
   if(tile.mesh){
    tile.mesh.visible=near&&d<44
    if(d>72){
     tile.mesh.removeFromParent();tile.mesh.geometry.dispose()
     tile.mesh=null
    }
   }
  }
  if(near){tiles.sort((a,b)=>a.d-b.d);pump()}
 }
}
