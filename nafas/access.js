import * as T from 'three'
import {carvedSides,carvedLeaf} from './carving.js'
import {batch,group,sign,stone,metal,glass,light} from './kit.js'
import {buildings,bays,label,title,levelName,toLocal,worldXY,nearest,navFloor,gateWidth} from './circulation.js'

const brass=0xb58b57,oak=0x945f3b,walnut=0x55392c,bronze=0x423932,cream=0xe2d5bf,basalt=0x877364
const deep=0x153838,glow=0xffe4ab,steel=0xa49884
const smooth=t=>t*t*(3-2*t)
const gateKey=(c,j,i)=>c.id+'/'+j+'/'+i
const abs=Math.abs,clamp=T.MathUtils.clamp
function makeLeaves(base,w,h,lift,carved=false){
 const pieces=[]
 for(const side of [-1,1]){
  const half=w*.5,leaf=group(base,side*half*.5,0,0),kit=batch(leaf),{box,finish}=kit
  if(carved)carvedLeaf(kit,side,half,h)
  else if(lift){
   box(0,0,h/2,half-.006,.062,h,steel,0,metal)
   box(0,-.033,h/2,half-.076,.013,h-.13,0xc8bca7,0,metal)
   box(-side*(half/2-.018),0,h/2,.025,.078,h,bronze,0,metal)
  }else{
   box(0,0,h/2,half-.045,.018,h-.07,0x6d9da0,0,glass)
   for(const k of [-1,1]){
    box(k*(half*.5-.02),0,h/2,.043,.069,h,bronze,0,metal)
    box(0,0,k<0?.061:h-.04,half,.075,k<0?.12:.08,bronze,0,metal)
    box(-side*(half*.5-.087),k*.055,1.053,.024,.045,.363,brass,0,metal)
   }
   for(const z of [1.31,1.356])box(0,0,z,half-.03,.023,.015,0xede3cf,0,light)
  }
  finish();pieces.push(leaf)
 }
 return {open:0,draw(value){
  value=clamp(value,0,1)
  if(value===this.open)return false
  this.open=value
  for(let j=0;j<2;j++)pieces[j].position.x=(j===0?-1:1)*w*(.25+.51*smooth(value))
  return true
 }}
}
// Collapse all sliding entrance assemblies into spatial batches. Only
// the leaves moving this frame need their instance translation changed.
function batchDoors(root,doors){
 const tables=new Map(),dummy=new T.Matrix4(),color=new T.Color()
 for(const [b,door] of doors){
  door.g.updateMatrixWorld(true)
  const refs=[]
  door.g.traverse(m=>{
   if(!m.isInstancedMesh)return
   const key=[m.geometry.id,m.material.id,Math.floor(b.x/80),Math.floor(b.y/80)].join('/')
   if(!tables.has(key))tables.set(key,{g:m.geometry,mat:m.material,items:[]})
   const set=tables.get(key)
   const leaf=m.parent!==door.g?m.parent:null
   for(let k=0;k<m.count;k++){
    m.getMatrixAt(k,dummy);dummy.premultiply(m.matrixWorld)
    m.getColorAt(k,color)
    const p={set,m:dummy.clone(),color:color.clone(),leaf,idx:set.items.length,x0:leaf?.position.x}
    if(leaf)refs.push(p)
    set.items.push(p)
   }
   m.dispose()
  })
  door.g.removeFromParent()
  door.sync=()=>{
   for(const item of refs){
    const {set,leaf,x0,m,idx}=item,x=leaf.position.x-x0
    dummy.copy(m);dummy.elements[12]+=x*b.ca;dummy.elements[13]+=x*b.sa
    set.el.setMatrixAt(idx,dummy);set.el.instanceMatrix.needsUpdate=true
   }
  }
 }
 for(const set of tables.values()){
  const mesh=set.el=new T.InstancedMesh(set.g,set.mat,set.items.length)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  for(const p of set.items){mesh.setMatrixAt(p.idx,p.m);mesh.setColorAt(p.idx,p.color)}
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=1.7
  mesh.receiveShadow=set.mat!==light
  root.add(mesh)
 }
 return p=>{
  for(const set of tables.values())set.el.visible=set.el.boundingSphere.distanceToPoint(p)<45
 }
}
function swingDoor(root,b){
 const g=group(root,b.x,b.y,b.z,b.a),kit=batch(g),{box,finish}=kit
 const courtyard=abs(b.x-368.493)<.03,carved=courtyard||abs(b.x-376.608)<.03||abs(b.x+432.408)<.03
 if(courtyard)carvedSides(kit)
 const w=b.w-.083,h=b.h-.055
 box(0,0,.008,w,b.d,.014,basalt,0,metal)
 for(const side of [-1,1]){
  box(0,side*b.d*.425,.016,w,.015,.014,brass,0,metal)
  box(0,side*b.d*.5,h-.013,w,.031,.056,bronze,0,metal)
  box(0,side*(b.d*.5+.022),h-.01,.084,.016,.013,0x9ed9a5,0,light)
 }
 finish()
 return {g,...makeLeaves(g,w,h,false,carved)}
}

function buildStair(c,g,at,idx){
 const {box,rod}=at,x=c.stair,w=c.sw,depth=c.d,run=c.run,z=c.z[idx],top=c.z[idx+1]
 const left=x-w*.5,right=x+w*.5
 if(top===undefined||!idx){
  const end=top===undefined?-1:1
  box(x+end*w*.25,.113,z+1.52,w*.5,.18,3.04,cream)
  box(x+end*w*.25,-.005,z+1.44,w*.5-.04,.08,2.88,walnut)
  for(let i=-7;i<=7;i++)box(x+end*w*.25+i*.087,-.065,z+1.43,.043,.04,2.82,oak)
  box(x+end*w*.25,.018,z+3.16,w*.5,.155,.66,cream)
 }
 if(top===undefined)return
 const half=(top-z)*.5,n=Math.ceil(half/.178),r=half/n,t=run/n
 const under=0xb4a18b
 box(x,(run+depth)/2,z+half-.101,w,depth-run,.198,under)
 box(x,(run+depth)/2,z+half-.017,w,depth-run,.04,cream)
 for(const side of [-1,1]){
  const cx=x+side*w*.25
  // Side by side flights with contrasting nosings and a continuous soffit.
  for(let i=0;i<n;i++){
   const y=(side<0?i+.5:n-i-.5)*t,at=z+(side<0?0:half)+r*(i+1)
   box(cx,y,at-r*.5-.078,w/2-.033,t+.002,r+.062,under)
   box(cx,y,at-.024,w/2-.023,t+.012,.049,cream)
   box(cx,y+side*(t/2-.027),at+.001,w/2-.05,.027,.005,basalt)
   box(cx,y+side*(t/2+.003),at-.039,w/2-.057,.01,.009,brass,0,metal)
  }
  const angle=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-side*Math.atan2(half,run))
  box(cx,run*.5,z+half*(side<0?.5:1.5)-.19,w*.5-.04,Math.hypot(half,run),.14,under,angle)
  for(const u of [x+side*.069,side<0?left+.119:right-.119]){
   const f=z+(side<0?0:2*half)
   rod(u,0,f+.99,u,run,z+half+.99,.05,walnut)
   rod(u,0,f+.58,u,run,z+half+.58,.018,brass)
   for(let j=0;j<=n;j+=2){
    const q=f+(half+z-f)*j/n
    rod(u,j*t,q-.041,u,j*t,q+.99,.032,bronze)
   }
  }
  const u=side<0?left+.119:right-.119
  rod(u,run,z+half+.99,u,depth-.18,z+half+.99,.05,walnut)
 }
 rod(left+.119,depth-.18,z+half+.99,right-.119,depth-.18,z+half+.99,.05,walnut)
 box(x,depth-.155,z+half+1.86,w-.23,.033,.089,brass,0,metal)
 box(x,depth-.181,z+half+1.842,w-.25,.034,.039,glow,0,light)
 box(x,depth-.161,z+half+1.4,1.07,.045,.54,deep)
 sign(g,x,depth-.19,z+half+1.4,1,.46,label(c,idx)+'  /  '+label(c,idx+1),'NAFAS    •    '+c.id)
}
function carInside(parent,u,z){
 const cabin=group(parent,u,0,z),{box,rod,finish}=batch(cabin)
 box(0,1.32,-.06,2.27,2.51,.118,basalt)
 box(0,1.31,2.58,2.25,2.53,.14,cream)
 box(0,1.32,2.508,1.36,1.55,.03,bronze,0,metal)
 box(0,1.32,2.489,1.25,1.43,.016,0xfff1d6,0,light)
 for(const s of [-1,1]){
  box(1.133*s,1.35,1.3,.069,2.45,2.62,0xb6aa99,0,metal)
  box(.97*s,.14,1.3,.368,.12,2.65,bronze,0,metal)
  box(s*1.091,1.36,1.21,.02,2.25,2.33,0xb0a493,0,metal)
  box(s*1.068,1.36,.12,.02,2.26,.215,bronze,0,metal)
  box(s*1.053,.66,1.47,.025,.25,.71,deep,0,metal)
  for(let t=0;t<7;t++)box(s*1.035,.65+(t%2)*.08,1.27+Math.floor(t/2)*.116,.016,.047,.047,glow,0,light)
  rod(s*1.012,.41,.934,s*1.012,2.42,.934,.046,brass)
  box(s*.978,1.36,.004,.019,2.23,.009,brass,0,metal)
  box(s*.983,2.483,1.27,.035,.041,2.49,glow,0,light)
 }
 box(0,2.573,1.3,2.27,.104,2.63,walnut)
 for(let i=-11;i<=11;i++)box(i*.081,2.49,1.27,.047,.067,2.52,oak)
 box(0,2.444,1.616,1.491,.037,.49,brass,0,metal)
 sign(cabin,0,2.414,1.616,1.458,.461,'نَفَس','N A F A S   /   R U S A F A')
 rod(-1.012,2.42,.934,1.012,2.42,.934,.053,brass)
 box(0,.121,2.466,2.2,.15,.31,bronze,0,metal)
 finish()
 return cabin
}
function coreModel(root,c,gates,cabins){
 const g=group(root,c.x,c.y,0,c.a),at=batch(g),{box,finish}=at,w=c.w,d=c.d,s=c.stair,sw=c.sw
 const low=c.z[0],ceiling=c.z.at(-1)+(c.id==='H'?3.41:3.71),h=ceiling-low
 const axes=sw?[-w/2+.06,s-sw/2,s+sw/2,w/2-.06]:[-w/2+.06,w/2-.06]
 for(const x of axes)box(x,d*.5,low+h*.5,.135,d,h+.02,cream)
 box(0,d-.061,low+h*.5,w,.13,h+.02,cream)
 box(0,d/2,ceiling-.032,w,d,.125,cream)
 box(0,d/2,low-.047,w,d,.093,basalt)
 for(const u of c.lifts)cabins.set(gateKey(c,u,0),carInside(g,u,c.z[c.id==='H'||c.id==='D'?0:1]))
 for(let i=0;i<c.z.length;i++){
  const z=c.z[i],next=c.z[i+1]??ceiling,span=next-z
  const id=label(c,i)
  box(0,-.113,z+.002,w,.544,.017,basalt)
  box(0,-.361,z+.013,w,.038,.009,brass,0,metal)
  if(sw){
  for(const x of [s-sw/2,s+sw/2]){
   box(x,-.03,z+span/2,.144,.154,span,bronze,0,metal)
   box(x,-.114,z+span/2,.022,.014,span,brass,0,metal)
  }
  box(s,.117,next-.456,sw,.28,.912,cream)
  box(s,.016,next-.822,sw,.255,.17,bronze,0,metal)
  box(s,-.098,next-.91,sw-.18,.05,.024,glow,0,light)
  for(const dir of [-1,1]){
   const idx=i-dir
   if(idx<0||idx===c.z.length)continue
   sign(g,s+dir*sw*.25,-.05,next-.492,1.28,.316,dir<0?'صعود':'نزول',(dir<0?'UP   ':'DOWN   ')+label(c,idx))
  }
  buildStair(c,g,at,i)
  }
  const sections=sw?[[-w*.5,s-sw*.5],[s+sw*.5,w*.5]]:[[-w*.5,w*.5]]
  for(const [left,right] of sections){
   const u=c.lifts.find(v=>v>left&&v<right)
   const wall=(a,b)=>{
    if(b-a<=.01)return
    box((a+b)/2,.108,z+span*.5,b-a,.206,span,cream)
    box((a+b)/2,-.008,z+.083,b-a,.03,.163,bronze)
   }
   if(u===undefined){wall(left,right);continue}
   const h=2.36,l=gateWidth*.5,j=c.lifts.indexOf(u)
   wall(left,u-l);wall(u+l,right)
   box(u,.11,z+(span+h)/2,l*2,.205,span-h,cream)
   for(const k of [-1,1]){
    box(u+k*(l+.063),-.01,z+1.245,.126,.227,2.49,walnut)
    box(u+k*(l+.019),-.13,z+1.207,.041,.024,2.416,brass,0,metal)
    box(u+k*(l+.094),.104,z+1.18,.03,.225,h,bronze,0,metal)
   }
   box(u,-.015,z+2.42,gateWidth+.24,.221,.124,walnut)
   box(u,-.131,z+2.38,gateWidth+.055,.021,.03,brass,0,metal)
   box(u,-.027,z+2.723,1.16,.094,.356,brass,0,metal)
   sign(g,u,-.083,z+2.723,1.132,.324,'مصعد  ·  '+id,'LIFT    /    '+c.id+' '+(j+1))
   box(u+l+.262,-.048,z+1.29,.161,.105,.486,bronze,0,metal)
   box(u+l+.262,-.108,z+1.28,.065,.022,.065,glow,0,light)
   box(u+l+.262,-.108,z+1.38,.065,.022,.065,brass,0,metal)
   box(u,-.111,z+.021,gateWidth,.382,.023,steel,0,metal)
   for(const v of [-.24,-.172,-.11])box(u,v,z+.036,gateWidth,.016,.008,bronze)
   const leaves=makeLeaves(group(g,u,.038,z+.02),gateWidth,h-.019,true)
   gates.set(gateKey(c,j,i),{...leaves,c,i,j,u})
  }
 }
 finish()
 return g
}

// A closed lift is a real barrier. Walking into the car calls the floor
// selector once. Travel then happens in this same scene, between the slabs.
export function* access(scene,activate){
 const base=new T.Group(),doors=new Map(),gates=new Map(),cabins=new Map(),model=new Map()
 for(const b of bays){
  doors.set(b,swingDoor(base,b))
  if(doors.size%8===0)yield
 }
 yield
 const cullDoors=batchDoors(base,doors)
 for(const c of buildings){
  yield
  model.set(c,coreModel(base,c,gates,cabins))
 }
 scene.add(base)
 const carFor=g=>cabins.get(gateKey(g.c,g.u,0))
 const doorOpen=b=>smooth(doors.get(b).open)
 const liftOpen=(c,j,i)=>smooth(gates.get(gateKey(c,j,i)).open)
 let cargo=null,latch=null
 function floor(x,y,z,grid){return navFloor(x,y,z,grid,doorOpen,liftOpen)}
 function unboard(){cargo=null;latch=null}
 function reset(){
  unboard()
  for(const g of gates.values())g.draw(0)
  for(const g of doors.values())if(g.draw(0))g.sync()
 }
 function trip(g,k,position,angle){
  if(cargo||k===g.i)return
  const c=g.c,from=c.z[g.i],to=c.z[k]
  const [x,y]=worldXY(c,g.u,1.32)
  const a=Math.PI-c.a-angle
  cargo={g,k,from,to,t:0,duration:1.25+abs(to-from)/3.6,origin:position.clone(),x,y,angle,turn:Math.atan2(Math.sin(a),Math.cos(a))}
 }
 function ride(dt,position,arrive){
  const r=cargo,{g,k,from,to,duration,x,y,origin,angle,turn}=r
  const t=r.t+=dt
  const ease=smooth(Math.min(t/.84,1)),f=smooth(clamp((t-1.05)/duration,0,1))
  g.draw(1-(t-.15)/.8)
  position.set(T.MathUtils.lerp(origin.x,x,ease),T.MathUtils.lerp(origin.y,y,ease),T.MathUtils.lerp(from,to,f))
  carFor(g).position.z=position.z
  if(f===1){
   const dst=gates.get(gateKey(g.c,g.j,k))
   if(!r.arrived){r.arrived=true;arrive(g.c,k);latch=dst}
   dst.draw((t-duration-1.05)/.73)
   if(dst.open===1)cargo=null
  }
  return angle+turn*smooth(clamp(t/1.36,0,1))
 }
 function update(p,dt,walking,land){
  let changed=false
  cullDoors(p)
  for(const [b,door] of doors){
   const near=abs(p.x-b.x)<65&&abs(p.y-b.y)<65&&abs(p.z-b.z)<20
   let open=false
   if(near&&walking&&abs(p.z-b.z)<.60){
    const [u,v]=toLocal(b,p.x,p.y)
    open=abs(v)<(b.w>3?3.65:2.95)&&abs(u)<b.w*.5+.59
   }
   if(door.draw(door.open+dt*(open?1.87:-1.19))){door.sync();changed=true}
  }
  let inside=null
  for(const c of buildings){
   const dx=p.x-c.x,dy=p.y-c.y
   model.get(c).visible=dx*dx+dy*dy<92*92&&abs(p.z)<42
   if(!walking||abs(dx)>10||abs(dy)>10||cargo)continue
   const [u,v]=toLocal(c,p.x,p.y),idx=nearest(c,p.z),at=abs(p.z-c.z[idx])<.31
   if(c.sw&&at&&abs(u-c.stair)<c.sw*.5&&v>=-.71&&v<.35)land(c,idx)
   for(let j=0;j<c.lifts.length;j++){
    const x=abs(u-c.lifts[j]),live=x<1.32&&v> -2.85&&v<2.64&&at
    for(let i=0;i<c.z.length;i++){
     const gate=gates.get(gateKey(c,j,i)),want=live&&i===idx
     if(want)carFor(gate).position.z=c.z[i]
     if(gate.draw(gate.open+dt*(want?1.61:-1.18)))changed=true
     if(want&&v>.8&&x<.84&&gate.open>.86){
      inside=gate
      if(latch!==gate){latch=gate;activate(gate)}
     }else if(gate===latch&&x<1.1&&v>.18)inside=gate
    }
   }
  }
  if(!inside&&!cargo)latch=null
  return changed
 }
 return {floor,reset,update,ride,trip,get inCar(){return latch},get travelling(){return cargo},gates}
}
