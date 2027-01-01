// The two Revit pool centres, lawns and walking masks share waterline.js.
// All moving water uses world-time uniforms, without a reflection pass.
import * as T from 'three'
import {batch,group,metal} from './kit.js'
import {ponds} from './garden-pools.js'
import {pools,turf,poolRadius,lawnWidth,quayLevel} from './waterline.js'
const tau=2*Math.PI,{sin,cos}=Math
const vec=(...a)=>new T.Vector3(...a)
const clock={value:0}
const waveGLSL=`
uniform float poolTime;
uniform sampler2D waveMap;
vec2 eddies(vec2 p){
 vec2 t=poolTime*vec2(.051,-.038);
 vec2 n=texture2D(waveMap,p*.178+t).rg;
 return .11*(n-.5)+.067*(texture2D(waveMap,p.yx*.43-1.4*t+n*.07).rg-.5);
}
`
// Where each of twelve jets lands on the water, emit rings with a phase
// tied to the point spray. Fold polar coordinates to keep one wave lookup.
const rings=`
 vec2 p=basinXY;
 float r=length(p);
 float a=mod(atan(p.y,p.x)+.2617994,.5235988)-.2617994;
 vec2 impact=p-vec2(3.78*cos(atan(p.y,p.x)-a),3.78*sin(atan(p.y,p.x)-a));
 float d=length(impact);
 vec2 drift=eddies(p);
 float ripple=sin(25.*d-9.*poolTime+drift.x*21.);
 vec2 localN=drift+(.032*ripple/(d+.16))*impact/(d+.01);
 localN+=p/(r+.01)*(.12*cos(21.*r-11.*poolTime)/(r+1.));
 vec3 waterN=normalize(vec3(localN,1.));
 float foam=1.-smoothstep(.05,.25,d+1.9*drift.x);
 foam+=1.-smoothstep(.1,.44,abs(r-.69)+drift.y*3.);
 // Fine turquoise mosaic under a clear surface and the inner edge shadow.
 vec2 bed=(p+localN*.49)*8.;
 vec2 line=min(fract(bed),1.-fract(bed))/max(fwidth(bed),vec2(.007));
 float tile=1.-smoothstep(.16,.82,min(line.x,line.y));
 float k=sin(floor(bed.x)*11.57+cos(floor(bed.y)*5.));
 float farFade=1.-smoothstep(.11,.82,length(fwidth(bed)));
 diffuseColor.rgb*=(.94+(.11*k-.24*tile)*farFade+1.7*drift.y)*(.48+.52*smoothstep(.0,.45,6.25-r));
 diffuseColor.rgb+=vec3(.24,.30,.30)*min(1.,foam);
`
function surface(noise,square=false,active=true){
 let effect=square?rings.replace('6.25-r','6.25-max(abs(p.x),abs(p.y))'):rings
 if(!active)effect=effect.replace('float d=length(impact);','float d=1e3;').replace('// Fine turquoise','foam=0.;\n // Fine turquoise')
 const mat=new T.MeshStandardMaterial({color:0x488b8e,metalness:.16,roughness:.129,envMapIntensity:2.15})
 mat.customProgramCacheKey=()=>'corniche-ripple-'+square+'-'+active
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{poolTime:clock,waveMap:{value:noise}})
  s.vertexShader='varying vec2 basinXY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n basinXY=position.xy;')
  s.fragmentShader='varying vec2 basinXY;\n'+waveGLSL+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+effect)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=mat3(viewMatrix)*waterN;')
   .replace('#include <opaque_fragment>',`
    outgoingLight+=.39*vec3(.7,.9,1.)*foam;
    outgoingLight+=.044*vec3(.52,.82,.86);
    #include <opaque_fragment>`)
 }
 return mat
}
// Restrict flowing highlights to surveyed wet surfaces (tag 4 also
// includes copper roofs in other parts of the export).
export function dressCascades(shader,noise){
 Object.assign(shader.uniforms,{poolTime:clock,waveMap:{value:noise}})
 shader.fragmentShader=waveGLSL+shader.fragmentShader
  .replace('#include <color_fragment>',`
   #include <color_fragment>
   bool wet=survey.x > -226. && survey.x < -132. && survey.y < 34. && survey.z < 6.;
   vec2 whirl=eddies(survey.xy+survey.z*vec2(.15,.52));
   float sparkle=sin(survey.z*31.+poolTime*15.+whirl.x*72.);
   if(wet){
    float run=smoothstep(.035,.17,diffuseColor.b-diffuseColor.r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.087,.24,.263)+(.5+.5*sparkle)*.163*run,.64);
    diffuseColor.rgb+=max(0.,whirl.y)*1.8;
   }`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(wet)roughnessFactor=.16;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(wet)normal=normalize(normal+mat3(viewMatrix)*vec3(whirl,.0));')
  .replace('#include <opaque_fragment>','#include <opaque_fragment>\n if(wet)gl_FragColor.rgb+=mix(vec3(.008,.034,.041),vec3(.28,.33,.35),smoothstep(.43,1.,sparkle)*smoothstep(.35,.63,diffuseColor.b));')
}
function rim(){
 const coords=[],indices=[],rgb=[],color=new T.Color()
 const profile=[[6.24,0],[6.24,.158],[6.257,.18],[6.565,.18],[poolRadius,.154],[poolRadius,.093],[6.574,.084],[6.574,.072],[6.58,.055],[6.58,-.015]]
 for(let j=0;j<160;j++){
  const a=tau*j/160,b=tau*(j+1)/160
  for(let k=1;k<profile.length;k++){
   const [x,z]=profile[k-1],[x1,z1]=profile[k],i=coords.length/3
   color.set(k===7?0x845c39:k===1?0x967f60:k===9?0xb6a281:0xe2d3b9)
   color.multiplyScalar(.965+.033*cos(Math.floor(j/4)*7.16))
   coords.push(x*cos(a),x*sin(a),z,x*cos(b),x*sin(b),z,x1*cos(b),x1*sin(b),z1,x1*cos(a),x1*sin(a),z1)
   for(let p=0;p<4;p++)rgb.push(color.r,color.g,color.b)
   indices.push(i,i+3,i+1,i+1,i+3,i+2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.51}))
 o.castShadow=o.receiveShadow=true
 return o
}

// Ballistic arcs. The drop attribute stores phase, flight rate, arc height
// and spread. Travel time comes from the peak under constant gravity.
function sprays(plinth=false){
 const jets=[],sizes=[],phase=[],directions=[],pos=[],streams=[],data=[],idx=[]
 let seed=1041
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function jet(a,r,R,h,width,baseZ=.08){
  const X=cos(a),Y=sin(a),start=vec(r*X,r*Y,baseZ),end=vec(R*X,R*Y,-.029)
  jets.push([start.x,start.y,width,baseZ])
  const line=new T.QuadraticBezierCurve3(start,vec(.5*(r+R)*X,.5*(r+R)*Y,h*2),end)
  const g=new T.TubeGeometry(line,21,width*.39,5,false)
  const base=streams.length/3
  for(const i of g.index.array)idx.push(base+i)
  for(let n=0;n<g.attributes.position.count;n++){
   const p=g.attributes.position
   streams.push(p.getX(n),p.getY(n),p.getZ(n))
   data.push(g.attributes.uv.getX(n),g.attributes.uv.getY(n),a*12.7)
  }
  g.dispose()
  for(let i=0;i<86;i++){
   const splash=i>=52,H=splash?.02+.22*rnd()**2:h,spread=splash?.34:width*(i<41?2.1:5)
   pos.push(...(splash?end:start).toArray())
   directions.push((splash?0:end.x-start.x)+spread*(rnd()-.5)*2,(splash?0:end.y-start.y)+spread*(rnd()-.5)*2)
   phase.push(rnd(),1/Math.sqrt(8*H/9.81),H*(.94+.12*rnd()),splash?.78:.57)
   sizes.push(.018+rnd()*.055)
  }
 }
 if(plinth==='roof'){
  for(let j=0;j<12;j++)jet(j*tau/12,2.83,4.89,.82+.15*(j%2),.085,.73)
  for(let j=0;j<5;j++)jet(j*tau/5,.4,3.94,1.48,.068,.73)
  jet(0,0,.01,2.11,.157,.73)
 }else if(plinth){
  // The market fountain has a raised square island. Each outward
  // jet clears the coping before it reaches the ring of blue tiles.
  for(let j=0;j<12;j++)jet(j*tau/12,1.15,3.78,1.16+(j%3===0?.31:0),.061,.242)
  for(let j=0;j<6;j++)jet(j*tau/6,.28,.77,1.93,.053,.384)
  jet(0,0,.01,2.82,.142,.394)
 }else{
 for(let j=0;j<12;j++)jet(j*tau/12,5.46,3.78,1.04,.042)
 for(let j=0;j<8;j++)jet(j*tau/8+.14,.32,.69,1.35+.31*(j%2),.055)
 jet(0,0,.01,2.45,.121)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(streams,3))
 g.setAttribute('pulse',new T.Float32BufferAttribute(data,3))
 g.setIndex(idx)
 const core=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 pulse; varying vec3 v; void main(){v=pulse; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform float clock;
   void main(){
    float strand=.5+.5*sin(12.566*v.y+sin(v.x*41.-clock*19.+v.z));
    float h=.5+.5*cos(v.x*67.-clock*36.+v.z);
    gl_FragColor=vec4(mix(vec3(.28,.52,.59),vec3(.97,1.,1.),strand+.14*h),.59+.23*strand-.19*v.x*h);
    #include <colorspace_fragment>
   }`
 })
 const lines=new T.Mesh(g,core)
 lines.renderOrder=3
 const drops=new T.BufferGeometry()
 drops.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 drops.setAttribute('flight',new T.Float32BufferAttribute(phase,4))
 drops.setAttribute('velocity',new T.Float32BufferAttribute(directions,2))
 drops.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
 drops.boundingSphere=new T.Sphere(vec(0,0,1),6.5)
 const spray=new T.Points(drops,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock},
  vertexShader:`
   uniform float clock;attribute vec4 flight;attribute vec2 velocity;attribute float size;
   varying float opacity;
   void main(){
    float t=fract(clock*flight.y+flight.x);
    vec3 p=position+vec3(velocity*t,4.*flight.z*t*(1.-t));
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(size*415./max(.2,-eye.z),1.,7.);
    opacity=flight.w*(.7+flight.x*.3)*smoothstep(.0,.08,t)*(1.-smoothstep(.93,1.,t));
   }`,
  fragmentShader:`varying float opacity;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.88,.969,1.,opacity*(1.-smoothstep(.13,.5,r)));
    #include <colorspace_fragment>
   }`
 }))
 spray.renderOrder=4
 return {jets,lines,spray}
}
function lawn(noise){
 const mat=new T.MeshStandardMaterial({roughness:.93,color:0x75894c})
 mat.customProgramCacheKey=()=>'corniche-turf'
 mat.onBeforeCompile=s=>{
  s.uniforms.sod={value:noise}
  s.vertexShader='varying vec2 grassXY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrassXY=position.xy;')
  s.fragmentShader='varying vec2 grassXY;uniform sampler2D sod;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 grass=texture2D(sod,grassXY*.053);
   float blade=texture2D(sod,grassXY*vec2(2.1,1.4)).b;
   float edge=max(abs(grassXY.x),abs(grassXY.y));
   diffuseColor.rgb*=.45+.59*grass.a+.32*grass.g+.35*(blade-.5);
   diffuseColor.rgb*=1.-.38*smoothstep(5.93,6.26,edge);
   diffuseColor.r+=.036*grass.b;
  `)
 }
 const turfPlane=new T.Mesh(new T.PlaneGeometry(lawnWidth-.18,lawnWidth-.18),mat)
 turfPlane.position.z=.012;turfPlane.receiveShadow=true
 return turfPlane
}

// Small tufted borders leaving most of the plot free to walk across.
function planting(){
 const g=new T.BufferGeometry(),pos=[],tint=[],C=new T.Color()
 let seed=123
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<1450;i++){
  const a=i%4*tau/4,corner=i<139?5.7*(1-rnd()*.24)*(i%2?1:-1):(rnd()-.5)*11.9
  const d=5.56+.49*rnd(),x=cos(a)*d-sin(a)*corner,y=sin(a)*d+cos(a)*corner
  const ht=(.065+.156*rnd())*(1+1.25*smooth(2.87,5.9,Math.abs(corner)))
  C.set([0x68782c,0x899c46,0x697e47,0x517042,0xadb766][i%5]).multiplyScalar(.74+.42*rnd())
  for(let n=0;n<4;n++){
   const angle=2.39*n+i*1.79,r=(.24+rnd()*.84)*ht,dx=cos(angle),dy=sin(angle),w=.023+.035*rnd()
   pos.push(x-dy*w,y+dx*w,.009,x+dy*w,y-dx*w,.009,x+dx*r,y+dy*r,ht*(1.03-.32*n/4))
   tint.push(C.r*.36,C.g*.36,C.b*.36,C.r*.61,C.g*.61,C.b*.61,C.r*1.13,C.g*1.13,C.b*1.13)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.computeVertexNormals()
 const p=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.89}))
 p.receiveShadow=true
 return p
}
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const annexPools=[[368.88,-21.24],[370.41,-94.22]]
const guildPool=[218.5,-51]
const skyPools=[[193.379,-144.586,13.585],[211.77,-168.39,13.585],[240.81,-145.18,9.965]]
const activeZones=[guildPool,...skyPools,...pools,...annexPools,...ponds,[-219,-152],[-210,-129],[-181,-154],[-164,-99],[-139,-155],[-143,-119],[-178,11],[-175,28]]
export function springs(scene,noise){
 const stone=rim(),mat=surface(noise),disk=new T.CircleGeometry(6.249,160)
 const root=group(scene),kit=batch(root)
 root.name='حدائق الكورنيش'
 const {jets,lines,spray}=sprays(),verdure=planting(),grass=lawn(noise)
 const accents=[]
 for(const [x,y] of pools){
  const p=group(root,x,y,quayLevel)
  p.name='نافورة دجلة'
  p.add(stone.clone())
  const water=new T.Mesh(disk,mat)
  water.receiveShadow=true;water.position.z=.107
  p.add(water)
  const m=group(p,0,0,.107);m.add(lines.clone(),spray.clone())
  accents.push([x,y,m,103])
  for(const [u,v,d] of jets){
   kit.disk(x+u,y+v,quayLevel+.115,d*2.2,.078,0x61442d,metal)
   kit.disk(x+u,y+v,quayLevel+.167,d*1.65,.044,0xb6965b,metal)
  }
 }
 // Replace the two static water caps, leaving the surveyed stone bowls.
 // Jet arcs, footprints and spray share the local radius of each basin.
 for(const [x,y] of annexPools){
  const p=group(root,x,y,-3.032)
  p.scale.set(.418,.418,.59)
  const w=new T.Mesh(disk,mat);w.receiveShadow=true;p.add(w)
  const m=group(p,0,0,.008);m.add(lines.clone(),spray.clone())
  accents.push([x,y,m,65])
  for(const [u,v,d] of jets)kit.disk(x+.418*u,y+.418*v,-3.013,d,.035,0x835d3e,metal)
 }
 // All stone edges and navigation boundaries are fitted to these exact
 // waterlines. Geometry and water programs are shared across the city.
 const square=new T.PlaneGeometry(12.5,12.5)
 const quiet=surface(noise,true,false),mirror=surface(noise,true,true)
 // Pool 845738 in front of the goldsmiths. The 4.9 m waterline and
 // the stone island share the shopfront's four degree rotation.
 {
  const fountain=group(root,...guildPool,.305,-.069813)
  fountain.name='نافورة سوق الصاغة'
  const basin=group(fountain),rim=batch(fountain)
  basin.scale.set(.392,.392,.77)
  const water=new T.Mesh(square,mirror)
  water.receiveShadow=true;basin.add(water)
  const cluster=sprays(true),m=group(basin)
  m.add(cluster.lines,cluster.spray)
  accents.push([...guildPool,m,106])
  rim.disk(0,0,.119,1.43,.035,0x4a655f)
  rim.disk(0,0,.138,1.382,.016,0xbe9655,metal)
  rim.disk(0,0,.151,1.326,.018,0x247571)
  rim.disk(0,0,.185,.61,.109,0xb49a69,metal)
  rim.disk(0,0,.244,.543,.023,0x234849,metal)
  for(let j=0;j<8;j++)rim.box(.827*cos(j*tau/8),.827*sin(j*tau/8),.108,.095,.095,.014,0x94552b,j*tau/8+tau/8)
  for(const [u,v,d,e] of cluster.jets){
   const finish=e*.77,foot=e>.3?.255:.16
   rim.disk(u*.392,v*.392,(finish+foot)/2,d*.92,finish-foot,0xba9556,metal)
  }
  rim.finish()
 }
 // The three raised dishes have a 1.52 m core and 2.87 m inner diameter.
 const bowl=sprays('roof')
 for(const [x,y,z] of skyPools){
  const p=group(root,x,y,z)
  const w=new T.Mesh(disk,mat)
  w.scale.setScalar(.229);w.receiveShadow=true;p.add(w)
  const m=group(p)
  m.scale.set(.229,.229,.593)
  m.add(bowl.lines.clone(),bowl.spray.clone())
  accents.push([x,y,m,74])
  kit.disk(x,y,z+.385,1.437,.025,0xbc9d65,metal)
  kit.disk(x,y,z+.401,1.379,.013,0x354747,metal)
  for(const [u,v,d] of bowl.jets)kit.disk(x+.229*u,y+.229*v,z+.42,d,.04,0xb19159,metal)
 }
 for(const [x,y,w,h,a,z,active] of ponds){
  const p=group(root,x,y,z,a)
  p.scale.set(w/12.5,h/12.5,Math.min(.66,Math.max(.39,Math.min(w,h)/10.2)))
  const pane=active===2?new T.Mesh(disk,mat):new T.Mesh(square,active?mirror:quiet)
  pane.receiveShadow=true;p.add(pane)
  if(active){
   const m=group(p,0,0,.012);m.add(lines.clone(),spray.clone())
   accents.push([x,y,m,81])
   const ornament=batch(p)
   for(const [u,v,d] of jets)ornament.disk(u,v,.009,d*2.63,.058,0xa17e4d,metal)
   ornament.finish()
  }
 }
 for(const [x,y] of turf){
  const p=group(root,x,y,quayLevel)
  p.name='مسطّح أخضر'
  const leaves=verdure.clone()
  p.add(grass.clone(),leaves);accents.push([x,y,leaves,68])
  for(const k of [-1,1]){
   kit.box(x+k*(lawnWidth/2-.05),y,quayLevel+.001,.1,lawnWidth,.041,0xbbab91)
   kit.box(x,y+k*(lawnWidth/2-.05),quayLevel+.001,lawnWidth-.2,.1,.041,0xbbab91)
  }
 }
 kit.finish()
 const f=new T.Frustum(),vp=new T.Matrix4(),b=new T.Sphere(vec(0,0,1),6.7)
 return (camera,time)=>{
  clock.value=time
  const cp=camera.position
  for(const [x,y,g,r] of accents)g.visible=cp.distanceToSquared(b.center.set(x,y,1))<r*r
  if(cp.z>44||cp.y>161||cp.y< -255||cp.x< -492||cp.x>425)return false
  camera.updateMatrixWorld()
  f.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  return activeZones.some(([x,y])=>cp.distanceToSquared(b.center.set(x,y,1))<50*50&&f.intersectsSphere(b))
 }
}
