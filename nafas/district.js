// Both banks of the Tigris. OSM Baghdad via Geofabrik Iraq © OpenStreetMap
// contributors, ODbL. Supplementary Microsoft Global ML Building Footprints,
// CDLA Permissive 2.0. Building heights without tags and finishes are illustrative.
import * as T from 'three'
import {softEdge} from './daylight.js'
import {streetFinish} from './paving.js'
import {waterfront} from './riveredge.js'
import {shore} from './quay.js'

function reader(raw){
 const v=new DataView(raw)
 if(v.getUint32(0)!==0x4e464431)throw Error('Invalid Nafas district')
 let i=4
 function chunk(){const n=v.getUint32(i,true);i+=4;return n+i}
 function value(){const n=v.getInt16(i,true);i+=2;return n*.05}
 function point(){return [value(),value()]}
 function each(fn){const end=chunk();while(i<end)fn();if(i!==end)throw Error('District record length')}
 return {point,value,each,byte:()=>v.getUint8(i++)}
}

// Each tile is a separate, rectified upper elevation. UV.x/y are whole
// architectural bays and storeys. Inset by 3 px, exclude incomplete sills
// and carry unwrapped derivatives across every fourth bay for mip selection.
function facadeFinish(shader){
 softEdge(shader)
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   float tile=floor(vMapUv.y/256.);
   float row=floor(tile/3.);
   float top=mix(5.,517.,row);
   float bottom=mix(429.,915.,row);
   vec2 q=vec2(vMapUv.x*.25,(vMapUv.y-256.*tile)/3.);
   vec2 area=vec2(504./1536.,(bottom-top)/1024.);
   vec2 coord=vec2((mod(tile,3.)*512.+4.)/1536.,1.-bottom/1024.)+area*fract(q);
   vec4 front=textureGrad(map,coord,dFdx(q)*area,dFdy(q)*area);
   diffuseColor.rgb*=front.rgb;
 `)
}
async function facades(){
 const t=await new T.TextureLoader().loadAsync('data/neighbourhood.webp')
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}

// Group contiguous buildings by street block. Only the visible
// spatial batches submit geometry. All cells share a material.
function streets(parent,name,map,tiles,materialGroup){
 let current
 const groups=new Map()
 return {
  at(x,y){
   const cell=Math.floor(x/172)*10000+Math.floor(y/172)
   if(!groups.has(cell))groups.set(cell,batch(parent,name,map,null,3072))
   current=groups.get(cell)
   return current
  },
  finish(){
   let material
   for(const a of groups.values()){
    const mesh=a.finish(material)
    if(!mesh)continue
    material??=mesh.material
    tiles.push(mesh)
    mesh.renderOrder=materialGroup
    mesh.castShadow=true
   }
  }
 }
}

function batch(parent,name,map=null,stone=null,size){
 // Use typed arrays and byte colours to keep transient mobile memory small.
 let capacity=size||49152
 let positions=new Float32Array(capacity*3),rgb=new Uint8Array(capacity*3),uv=map?new Float32Array(capacity*2):null
 let cursor=0
 const colors=new Map()
 function grow(a){
  const b=new a.constructor(a.length*2);b.set(a)
  return b
 }
 function vertex(a,color,s=1,u=0,v=0){
  let c=colors.get(color)
  if(!c){c=new T.Color(color);colors.set(color,c)}
  if(cursor===capacity){capacity*=2;positions=grow(positions);rgb=grow(rgb);if(map)uv=grow(uv)}
  const i=cursor*3
  positions[i]=a[0];positions[i+1]=a[1];positions[i+2]=a[2]
  rgb[i]=Math.min(255,c.r*s*255+.5);rgb[i+1]=Math.min(255,c.g*s*255+.5);rgb[i+2]=Math.min(255,c.b*s*255+.5)
  if(map){uv[cursor*2]=u;uv[cursor*2+1]=v}
  cursor++
 }
 function tri(a,b,c,t,d=1){vertex(a,t,d);vertex(b,t,d);vertex(c,t,d)}
 function quad(a,b,c,d,t,s=1){tri(a,b,c,t,s);tri(c,d,a,t,s)}
 function finish(shared){
  if(!cursor)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(positions.subarray(0,3*cursor),3))
  g.setAttribute('color',new T.BufferAttribute(rgb.subarray(0,3*cursor),3,true))
  if(map)g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,2*cursor),2))
  g.computeVertexNormals()
  g.computeBoundingBox();g.computeBoundingSphere()
  const m=shared||new T.MeshStandardMaterial({vertexColors:true,map,side:T.DoubleSide,roughness:.87})
  if(stone)streetFinish(m,stone)
  else m.onBeforeCompile=map?facadeFinish:softEdge
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.castShadow=false
  parent.add(o)
  return o
 }
 return {vertex,tri,quad,finish}
}

export async function district(scene,stoneReady){
 const loading=facades().catch(()=>null)
 const r=await fetch(new URL('./district.bin?v=streets6',import.meta.url))
 if(!r.ok)throw Error('Could not load Nafas surroundings')
 let bytes=await r.arrayBuffer()
 if(new Uint8Array(bytes)[0]===31)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const {point,value,each,byte}=reader(bytes)
 let seed=2101
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(rnd()*list.length)]
 const group=new T.Group()
 group.name='Al Rusafa and Al Karkh'
 const west=new T.Group()
 west.name='Karkh · street blocks';group.add(west);group.userData.west=west
 const tex=await loading,tiles=[],base=batch(group,'Quays and local streets',null,await stoneReady)
 const roofs=streets(group,'Flat roofs and services',null,tiles,0),walls=streets(group,'Baghdad facades',tex,tiles,0)
 const westRoofs=streets(west,'Shawaka roofs',null,tiles,-20),westWalls=streets(west,'Shawaka frontage',tex,tiles,-20)
 const east=new T.Group();east.name='Rusafa · outside waterfront';group.add(east);group.userData.east=east
 const edgeRoofs=streets(east,'Abutment blocks',null,tiles,-20),edgeWalls=streets(east,'Riverfront elevations',tex,tiles,-20)
 const detail=batch(group,'Street planting and parked vehicles')
 const level=(x,y,z)=>y<-180||y<shore(x)+2?z:z===-.062?.022:z===-.038?.041:z===-.018?.05:-.055
 function surface(z,color){
  function v(){const [x,y]=point();return [x,y,level(x,y,z)]}
  each(()=>base.tri(v(),v(),v(),color))
 }
 surface(-.085,0xcbbfa9)
 each(()=>{
  const a=point(),b=point()
  base.quad([...a,-5.25],[...b,-5.25],[...b,-.55],[...a,-.55],0x877157)
  base.quad([...a,-.55],[...b,-.55],[...b,-.07],[...a,-.07],0xc2ad89)
 })
 surface(-.062,0xd4c8b4)
 surface(-.038,0x5c5b57)
 each(()=>{
  const [a,b]=point(),[x,y]=point(),w=.087/Math.max(.01,Math.hypot(a-x,b-y)),i=(b-y)*w,j=(x-a)*w
  const z=level(a,b,-.018)
  base.quad([a+i,b+j,z],[x+i,y+j,z],[x-i,y-j,z],[a-i,b-j,z],0xe6dfcd)
 })
 base.finish()
 const paint=[0xf7f3eb,0xece9e1,0xdfa331,0xf4ae2a,0x4d6672,0xc0bfba,0x545256,0x963f32]
 each(()=>{
  const [x,y]=point(),a=value()/50,c=Math.cos(a),s=Math.sin(a)
  const color=pick(paint),pane=0x344047
  const P=(u,v,z)=>[x+u*c-v*s,y+v*c+u*s,z+(y>-180?.079:0)]
  const side=(v,k)=>[[P(-2.09,v,.17),P(-2.09,v,.87),P(2.09,v,.87),P(2.09,v,.17)],
   [P(-1.71,v,.87),P(-1.06,k,1.44),P(.73,k,1.44),P(1.53,v,.87)]]
  const [b,g]=side(.845,.735),[d,f]=side(-.845,-.735)
  detail.quad(...b,color);detail.quad(...d,color)
  detail.quad(...g,pane);detail.quad(...f,pane)
  for(const [i,j,m] of [[0,1,color],[2,3,color]])detail.quad(b[i],b[j],d[j],d[i],m)
  for(const [i,j,m] of [[0,1,pane],[1,2,color],[2,3,pane]])detail.quad(g[i],g[j],f[j],f[i],m)
  detail.quad(b[1],d[1],f[0],g[0],color)
  detail.quad(b[2],d[2],f[3],g[3],color)
  detail.quad(P(-2.1,-.95,-.026),P(2.1,-.95,-.026),P(2.1,.95,-.026),P(-2.1,.95,-.026),0x45413d)
 })
 const plaster=[0xd7c19f,0xc5af93,0xd7b68c,0xc8a77e,0xdbceb8,0xbbac98,0xd9c8ac,0xcfb694,0xc6b6a3]
 const roof=[0xb5a690,0xc9b89e,0xcfc2ac,0xc0ab93,0xb4a08b,0xb9ad9d]
 each(()=>{
  const n=byte(),h=value()*2,w=pick(plaster),t=pick(roof),tile=Math.floor(rnd()*6)
  const start=tile*256+Math.floor(rnd()*3)+.009
  const V=Math.max(1,Math.round(h/3.55))-.018
  const tint=[0xf9f6ef,0xf5f3ed,0xeae1d4,0xefeae8,0xfdf5ef,0xfefbf7][Math.floor(rnd()*6)]
  const p=Array.from({length:n},point)
  const farBank=p[0][1]<shore(p[0][0])+1
  const eastSide=!farBank&&waterfront(...p[0])
  const blocks=(farBank?westRoofs:eastSide?edgeRoofs:roofs).at(...p[0])
  const wall=(farBank?westWalls:eastSide?edgeWalls:walls).at(...p[0])
  const near=Math.abs(p[0][0])<930&&Math.abs(p[0][1])<640
  const kit=near&&h>4&&rnd()<.56
  let largest=null,radius=0
  for(let i=0;i<n;i++){
   const [x,y]=p[i],[X,Y]=p[(i+1)%n],dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
   const a=[x,y,-.1],b=[X,Y,-.1],c=[X,Y,h],d=[x,y,h]
   const k=.9+.085*dy/(L||1),s=k*.58
   if(near&&L>1.4&&h>=3.41&&Math.abs(x)<756&&y>-226&&y<382){
    const T=.26+(tile%3)*.099
    blocks.quad(d,c,[X,Y,h+T],[x,y,h+T],w,.83*k)
    blocks.quad([x,y,h+T],[X,Y,h+T],[X,Y,h+T+.098],[x,y,h+T+.098],0xefe6ce,k)
   }
   if(L<2.51||i===0&&rnd()<.092)blocks.quad(a,b,c,d,w,k)
   else {
    const u=Math.floor(rnd()*4)+.01,U=u+Math.max(1,Math.round(L/3.34))-.02
    wall.vertex(a,tint,s,u,start);wall.vertex(b,tint,s,U,start);wall.vertex(c,tint,k,U,start+V)
    wall.vertex(c,tint,k,U,start+V);wall.vertex(d,tint,k,u,start+V);wall.vertex(a,tint,s,u,start)
   }
  }
  for(let j=0;j<n-2;j++){
   const a=p[byte()],b=p[byte()],c=p[byte()]
   blocks.tri([...a,h],[...b,h],[...c,h],t)
   if(kit){
    // The in-circle of an interior roof triangle is a guaranteed clear area.
    const da=Math.hypot(b[0]-c[0],b[1]-c[1]),db=Math.hypot(a[0]-c[0],a[1]-c[1]),dc=Math.hypot(a[0]-b[0],a[1]-b[1]),q=da+db+dc
    const r=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/q
    if(r>radius){radius=r;largest=[(a[0]*da+b[0]*db+c[0]*dc)/q,(a[1]*da+b[1]*db+c[1]*dc)/q,Math.atan2(a[1]-b[1],a[0]-b[0])]}
   }
  }
  if(largest&&radius>.87){
   const [x,y,a]=largest
   const tank=radius<1.5||rnd()<.27
   const m=tank?7:4,R=tank?.68:Math.min(2.85,radius*.85),H=tank?1.34:Math.min(2.87,R*1.32)
   const tint=tank?pick([0xdde0d1,0xb9bda9,0x557572,0xd0c4ad]):w
   const corner=(i,k,z)=>[x+Math.cos(a+Math.PI*.25+i*6.2831853/m)*R*k,y+Math.sin(a+Math.PI*.25+i*6.2831853/m)*R*k,z]
   for(let i=0;i<m;i++){
    const u=corner(i,1,h+H),v=corner(i+1,1,h+H)
    blocks.quad(corner(i,1,h),corner(i+1,1,h),v,u,tint,.8)
    blocks.tri(u,v,[x,y,h+H+(tank?.12:0)],tank?0xd8dbcb:0xd4c8ae)
   }
  }
 })
 roofs.finish();walls.finish();westRoofs.finish();westWalls.finish()
 edgeRoofs.finish();edgeWalls.finish()
 group.userData.range=(eye,walk,visible)=>{
  for(const part of tiles){
   const box=part.geometry.boundingBox
   part.visible=(!walk||box.distanceToPoint(eye)<542)&&visible(box)
  }
 }
 const edgeTrees=[]
 group.userData.edgeTrees=edgeTrees
 // Low-cost palms, side-street trees and shaded strips at the water's edge.
 each(()=>{
  const [x,y]=point(),R=value(),palm=rnd()<.38,h=palm?7+rnd()*4:3.5+R*.55
  // Eliminate the coloured proxy trees on the opposite bank. Tree
  // cover there is part of the photographic foreshore, with real parallax.
  if(y<shore(x)+2)return
  if(waterfront(x,y)||y< -41&&x< -532){
   edgeTrees.push([x,y,h,palm?R*1.835:R*1.97,-.212,palm?1:0]);return
  }
  for(let j=0;j<2;j++){
   const a=j*1.571+.4,i=.162*Math.cos(a),v=.162*Math.sin(a)
   detail.quad([x-i,y-v,-.1],[x+i,y+v,-.1],[x+i*.64,y+v*.64,h],[x-i*.64,y-v*.64,h],0x84664b)
  }
  const leaf=pick([0x637042,0x646f38,0x525f35,0x546447,0x72743c])
  const pointAt=(j,r,z)=>[x+Math.cos(j)*r,y+Math.sin(j)*r,h+z]
  if(palm){
   for(let j=0;j<11;j++){
    const a=j*2.4,r=R*(.95+rnd()*.48),z=(j-6)*.21
    const u=pointAt(a-.29,r*.53,z+.78),v=pointAt(a+.29,r*.53,z+.78)
    detail.tri([x,y,h],u,v,leaf,.75)
    detail.tri(u,v,pointAt(a,r,z-.81),leaf,1.21)
   }
  }else{
   const n=7
   const mid=Array.from({length:n},(_,j)=>pointAt(j*6.283/n,R*(.86+rnd()*.27),R*(rnd()-.42)))
   const high=Array.from({length:n},(_,j)=>pointAt((j+.5)*6.283/n,R*.71,R*(.57+rnd()*.26)))
   for(let j=0;j<n;j++){
    const k=(j+1)%n
    detail.tri(mid[j],mid[k],[x,y,h-R*.8],leaf,.58)
    detail.quad(mid[j],mid[k],high[k],high[j],leaf,.93)
    detail.tri(high[j],high[k],[x,y,h+R*1.14],leaf,1.16)
   }
  }
 })
 detail.finish()

 scene.add(group)
 return group
}
