import * as T from 'three'
import {batch,group,light,stone,metal} from './kit.js'
import {softEdge} from './daylight.js'
import {bridges} from './alignment.js'

const iron=0x1d483a,cap=0x254e40,foot=0x385448,ink=0x273638,black=0x373533
const lampPost=new T.LatheGeometry([[.0,0],[.17,0],[.17,.13],[.14,.18],[.118,.2],[.104,.65],[.116,.68],[.115,.74],[.079,.82],[.064,1],[.049,3.4],[.084,3.48],[.084,3.54],[.045,3.57],[.041,4.34],[.112,4.38],[.10,4.48],[0,4.48]].map(([x,y])=>new T.Vector2(x,y)),10).rotateX(Math.PI/2)
const shade=new T.LatheGeometry([[0,-.26],[.08,-.25],[.146,-.11],[.196,.14],[.173,.19],[0,.19]].map(([x,y])=>new T.Vector2(x,y)),6).rotateX(Math.PI/2)
const lid=new T.LatheGeometry([[.01,.17],[.246,.17],[.264,.21],[.064,.335],[.047,.36],[.01,.417],[0,.418]].map(([x,y])=>new T.Vector2(x,y)),6).rotateX(Math.PI/2)

function mesh(parent,xyz,indices,colors,name,material,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.Mesh(g,material)
 m.castShadow=m.receiveShadow=true;m.name=name;parent.add(m)
 return m
}
// A repeating, pierced iron panel rather than thousands of subpixel diagonals.
// The alpha mask also cuts the lattice pattern into the real shadow.
function lattice(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const g=canvas.getContext('2d')
 g.lineCap='round'
 for(let j=-512;j<=1024;j+=256)for(let i=-256;i<=768;i+=256){
  const line=(color,w,a)=>{
   g.strokeStyle=color;g.lineWidth=w;g.beginPath()
   g.moveTo(i,j+a);g.lineTo(i+128,j+a+128);g.lineTo(i+256,j+a);g.lineTo(i+128,j+a-128);g.closePath();g.stroke()
  }
  line('#142f25',46,4);line('#286047',41,0);line('#427252',6,-14)
  g.fillStyle='#567b57';g.beginPath();g.arc(i,j-3,8,0,Math.PI*2);g.fill()
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,metalness:.21,roughness:.49,alphaTest:.44,alphaToCoverage:true})
}
function castLamp(k,x,y,z,dir){
 const {box,rod}=k
 box(x,y,z,1,1,1,ink,0,metal,lampPost)
 rod(x,y,z+3.51,x+dir*.72,y,z+3.51,.066,ink)
 rod(x,y,z+3.32,x+dir*.42,y,z+3.51,.044,ink)
 for(const [u,h]of [[x,z+4.72],[x+dir*.72,z+3.76]]){
  box(u,y,h,1,1,1,0xffedcb,0,light,shade)
  box(u,y,h,1,1,1,ink,0,metal,lid)
  for(let i=0;i<6;i++){
   const X=Math.sin(i*Math.PI/3),Y=Math.cos(i*Math.PI/3)
   rod(u+.074*X,y+.074*Y,h-.25,u+.213*X,y+.213*Y,h+.18,.026,ink)
  }
 }
}
// Rounded masonry cutwaters under the flared steel haunches. Surfaces
// share expansion stations along the entire span, including both footpaths.
function crossing(scene,b,fence,distant=false){
 const {id,x,y,a,run,l,n,w,r,height:Z,lamps,span0}=b,ahrar=id==='ahrar'
 const parent=group(scene,x,y,0,a)
 parent.name=b.name
 const k=batch(parent),{box,rod}=k
 const asphalt=ahrar?0x5c5b57:0x5c5b57,paving=ahrar?0xc4bba6:0xb59c85
 const xyz=[],indices=[],colors=[],tmp=new T.Color(),fp=[],ix=[],uv=[]
 const P=(u,s,z)=>[u>r? r+(u-r)*(b.edge(s,u)-r)/(w-r):u,-s,Z(s)+(z>.10&&z<.18?z*(.015+.985*b.ramp(s)):z)]
 function facet(tint,A,B,C,D){
  tmp.set(tint)
  const v=xyz.length/3;xyz.push(...A,...B,...C,...D);indices.push(v,v+1,v+2,v+2,v+3,v)
  for(let j=0;j<4;j++)colors.push(tmp.r,tmp.g,tmp.b)
 }
 function strip(col,u,z,v,h,s,t){facet(col,P(u,s,z),P(v,s,h),P(v,t,h),P(u,t,z))}
 function slab(col,u,v,z,h,s,t){
  strip(col,v,h,u,h,s,t);strip(col,u,z,v,z,s,t)
  strip(col,u,h,u,z,s,t);strip(col,v,z,v,h,s,t)
  for(const d of [s,t])facet(col,P(u,d,z),P(v,d,z),P(v,d,h),P(u,d,h))
 }
 const V=(i,m)=>span0+(i+m)*l
 function pier(s){
  const shade=ahrar?0xdad2bf:0xb8a383
  const h=Z(s)-2.73
  const rings=[[-6,1.89,0x82745b],[-4.3,1.89,0x746755],[-4.16,1.82,shade],[-3.86,1.80,shade],[-3.78,1.67,shade],[h-.71,1.48,shade],[h-.58,1.66,shade],[h-.43,1.71,shade],[h-.12,1.71,shade],[h,1.47,0xb8ad95]]
  const outline=(i,z,rad)=>{
   const end=i<11?1:-1,theta=(i%11)*Math.PI/10
   return [end*(4.5+Math.sin(theta)*rad),-s+end*Math.cos(theta)*rad,z]
  }
  for(let i=0;i<22;i++){
   for(let j=1;j<rings.length;j++){
    const [z,r]=rings[j-1],[H,R,c]=rings[j],u=(i+1)%22
    facet(c,outline(i,z,r),outline(u,z,r),outline(u,H,R),outline(i,H,R))
   }
   facet(0xb0a187,outline(i,h,1.47),outline((i+1)%22,h,1.47),[0,-s,h],[0,-s,h])
  }
  for(const j of [-1,1]){
   box(4.52*j,-s,h+.111,1.17,.97,.234,ink)
   box(4.52*j,-s,h+.27,.88,.71,.16,foot)
   for(const m of [-1,1])box(j*4.83,-s+m*1.695,h-.31,.29,.08,.088,0xf6dda7,0,light)
  }
 }
 for(let i=1;i<n;i++)pier(V(i,0))

 for(let j=0;j<=n;j++){
  const s=Math.min(run,Math.max(0,V(j,0)))
  slab(black,-r,r,.005,.009,s-.088,s+.088)
  for(const offset of [-.052,.052])slab(0x95938a,-r,r,.009,.019,s+offset-.015,s+offset+.015)
  if(j===0||j===n)box(0,-s,(Z(s)-5.6)/2,w*2.01,2.1,Z(s)+4.8,0xae9d80)
 }
 const stations=n*(distant?8:28)
 const ground=(s,t)=>{
  slab(0x9c9583,-w,w,-.53,-.036,s,t)
  slab(asphalt,-r,r,-.046,0,s,t)
  const curb=ahrar?0xf4bc3d:0xe6dfc8
  for(const dir of [-1,1]){
   const u=dir*(w-.18)
   slab(paving,dir*r,dir*w,-.035,.153,s,t)
   slab(Math.floor((s+.003)/1.55)%2===0?curb:0x363634,dir*r,dir*(r+.24),.002,.166,s,t)
   if(ahrar)strip(0xd7d6bd,dir*(r-.29),.007,dir*(r-.18),.007,s,t)
   if(t<=0||s>=run)continue
   if(!ahrar&&dir>0&&t<=10)continue
   slab(iron,u-.079,u+.079,.153,.301,s,t)
   slab(iron,u-.06,u+.06,1.316,1.386,s,t)
   slab(cap,u-.1,u+.1,1.372,1.428,s,t)
   const off=fp.length/3,step=.592
   fp.push(...P(u,s,.29),...P(u,t,.29),...P(u,t,1.329),...P(u,s,1.329))
   uv.push(s/step,0,t/step,0,t/step,1.55,s/step,1.55)
   ix.push(off,off+1,off+2,off+2,off+3,off)
   strip(iron,dir*w,-.62,dir*w,.128,s,t)
   slab(cap,dir*(w-.15),dir*(w+.05),-.664,-.581,s,t)
  }
 }
 for(let j=0;j<stations;j++){
  const s=j*run/stations,t=(j+1)*run/stations
  ground(s,t)
  if(j%4<2&&ahrar)strip(0xe9e6d4,-.067,.006,.067,.006,s,t)
  if(!distant)for(const sign of [-1,1]){
   if(!ahrar&&sign>0&&t<=10)continue
   if(j%2===0){
    box(sign*(b.edge(s,sign)-.18),-s,Z(s)+.829,.148,.16,1.29,cap)
    box(sign*(b.edge(s,sign)-.18),-s,Z(s)+1.426,.209,.206,.057,cap)
   }
   box(sign*b.edge(s,sign),-s,Z(s)-.27,.072,.134,.72,foot)
  }
 }
 for(const [left,right] of [[-b.apron,0],[run,run+b.fall]]){
  const n=Math.ceil((right-left)/1.55)
  for(let j=0;j<n;j++){
   const s=left+(right-left)*j/n,t=left+(right-left)*(j+1)/n
   ground(s,t)
   if(j%4<2)strip(0xe6dfce,-.058,.009,.058,.009,s,t)
   for(const d of [-1,1])strip(0xaa9b84,d*w,.148,d*w,-2.8,s,t)
  }
 }
 // Plate girders deepen over each pier. End stiffeners and brackets follow
 // the same section as the pavement and the diamond rail above.
 const sections=distant?6:26
 for(let j=0;j<n;j++)for(let i=0;i<sections;i++){
  const s=V(j,i/sections),t=V(j,(i+1)/sections)
  const depth=k=>-1.24-1.25*(1-Math.min(k,sections-k)*2/sections)**2
  for(const dir of [-1,1]){
   const x=dir*4.52,d=depth(i),e=depth(i+1)
   facet(0x354f48,P(x,s,-.44),P(x,s,d),P(x,t,e),P(x,t,-.44))
   facet(foot,P(x-.28,s,d),P(x+.28,s,d),P(x+.28,t,e),P(x-.28,t,e))
   facet(iron,P(x,s,-.49),P(x+dir*.83,s,-.49),P(x+dir*.83,s,-.79),P(x,s,d))
   if(distant)continue
   box(x+.12*dir,-s,Z(s)+(d-.45)/2,.22,.083,-d-.44,0x40564c)
   rod(...P(x,s,d+.02),...P(dir*(w-.32),s,-.54),.119,0x4a685c,metal,true)
  }
  if(i%3===0)box(0,-s,Z(s)-.81,9.24,.24,.62,0x40534b)
 }
 for(const s of lamps)for(const dir of [-1,1]){
  if(!ahrar&&dir>0&&s<14)continue
  const x=dir*(b.edge(s,dir)-.54)
  if(distant){
   box(x,-s,Z(s)+2.43,.133,.133,4.57,ink)
   box(x,-s,Z(s)+4.85,.359,.359,.512,0xf3dbad)
   box(x-dir*.35,-s,Z(s)+3.68,.8,.082,.084,ink)
   box(x-dir*.72,-s,Z(s)+3.91,.359,.359,.512,0xf3dbad)
  }else castLamp(k,x,-s,Z(s)+.15,-dir)
 }
 k.finish()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.09,side:T.DoubleSide,flatShading:true})
 m.customProgramCacheKey=()=>id+'-deck-3'
 m.onBeforeCompile=sh=>{
  softEdge(sh)
  sh.vertexShader='varying vec3 deck;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeck=position;')
  sh.fragmentShader='varying vec3 deck;\n'+sh.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>',
   'float dx=abs(deck.x)-'+r.toFixed(2)+';',
   'vec2 q=deck.xy*vec2(4.4,8.8);q.x+=.5*mod(floor(q.y),2.);',
   'vec2 grad=fwidth(q);vec2 k=(.5-abs(fract(q)-.5))/max(grad,vec2(.002));',
   'float dust=fract(43758.51*sin(dot(mod(floor(deck.xy*80.),vec2(193.)),vec2(.478,1.422))));',
   'if(dx>.22&&dx<3.16){diffuseColor.rgb*=1.-.38*(1.-smoothstep(.06,.72,min(k.x,k.y)))*(1.-smoothstep(.13,.96,grad.y));}',
   'if(dx<0.)diffuseColor.rgb*=.95+.07*cos(3.4*deck.x+.18*sin(.32*deck.y));',
   'diffuseColor.rgb*=(1.+(dust-.5)*.15*(1.-smoothstep(.13,.8,grad.x)))*(1.-.32*exp(-abs(dx)*4.));'
  ].join('\n'))
 }
 mesh(parent,xyz,indices,colors,id+' · continuous deck',m)
 mesh(parent,fp,ix,null,id+' · cast iron',fence,uv)
 return parent
}
export function crossings(scene){
 const fence=lattice()
 const spans=bridges.map(b=>({b,low:crossing(scene,b,fence,true),high:null}))
 return p=>{
  for(const part of spans){
   const {b,low}=part
   const [x,s]=b.local(p.x,p.y)
   const dist=Math.hypot(x,p.z,Math.max(0,-s-b.apron,s-b.run-b.fall))
   const near=dist<(low.visible?132:159)
   if(near&&!part.high)part.high=crossing(scene,b,fence)
   low.visible=!near
   if(part.high)part.high.visible=near
  }
 }
}
