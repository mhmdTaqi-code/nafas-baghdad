import {facadeFit} from './facade-fit.js'
import {finish} from './finishes.js'
import {glass} from './kit.js'
import {coverage} from './shoreline.js'
import {grove,batchVista,projection} from './distance.js'
import {finishGrade,gardenRoot} from './ground-fix.js'
import {canopySupports} from './canopy-fix.js'
import {rooftops} from './rooftops.js'
import {shadowRange,softEdge,roomLight} from './daylight.js'
import {pavementGL} from './paving.js'
import * as T from 'three'
import { MeshoptDecoder as decoder } from './decoder.js'
import { plant } from '../tour/canopy.js'
import { skyProbe } from '../tour/sky-probe.js'
import { joinery } from './joinery.js'
import {stream} from './stream.js'
import {tileParts} from './tile-parts.js'
import {streets} from './streets.js'
import {civic} from './civic.js'
import {historic} from './oldtown.js'
import {poet} from './poet.js'
import {rusafi} from './rusafi.js'
import { district } from './district.js'

const tick=()=>new Promise(r=>setTimeout(r,0))
async function data(key){
 const res=await fetch('data/'+key+'.bin')
 if(!res.ok)throw Error(key+' '+res.status)
 const b=await res.blob(),head=new Uint8Array(await b.slice(0,2).arrayBuffer())
 const buf=head[0]===31&&head[1]===139?await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await b.arrayBuffer()
 const len=new DataView(buf).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)))
 return {buf,meta,at:len+4}
}
export async function walkGrid(key='walk'){
 const {buf,meta,at}=await data(key),Z=new Int16Array(buf.slice(at)),{w,h,x0,y0,r}=meta
 if(key==='walk')finishGrade(meta,Z)
 function floor(x,y){
  const a=Math.round((x-x0)*r),b=Math.round((y-y0)*r)
  return a<0||a>=w||b<0||b>=h?-328:Z[a+w*b]*.01
 }
 function safe(x,y,blocked){
  for(let d=0;d<65;d++)for(let j=-d;j<=d;j++)for(const [dx,dy] of [[j,d],[j,-d],[d,j],[-d,j]]){
   const X=x+dx/r,Y=y+dy/r,z=floor(X,Y)
   if(z>-5&&!blocked(X,Y,z)&&[floor(X-.27,Y),floor(X+.27,Y),floor(X,Y+.27),floor(X,Y-.27)].every(q=>Math.abs(q-z)<.32))return [X,Y,z]
  }
  throw Error('Invalid entry '+x+' '+y)
 }
 return {floor,safe,w,h,x0,y0,r}
}
const L=new T.TextureLoader(),light='../tour/light/'
async function texture(name,repeat=true){
 const map=await L.loadAsync(name)
 if(repeat){map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2}
 return map
}
function material(tag,shade,stone,wood){
 const glass=tag===1,screen=tag===2,recess=tag===6
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:glass?.15:recess?.213:screen?.51:.81,metalness:glass?.18:recess?.29:screen?.11:.01,envMapIntensity:glass?1.03:recess?.86:.30})
 m.shadowSide=T.DoubleSide
 if(glass){m.transparent=true;m.opacity=.57;m.depthWrite=false;m.forceSinglePass=true}
 m.customProgramCacheKey=()=>'nafas-'+tag
 m.onBeforeCompile=p=>{
  softEdge(p)
  Object.assign(p.uniforms,{shadowSheet:{value:shade},mineral:{value:stone},timber:{value:wood}})
  p.vertexShader='varying vec3 survey;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n survey = position;')
  p.fragmentShader=pavementGL+'uniform sampler2D shadowSheet,mineral,timber;\nvarying vec3 survey;\n'+p.fragmentShader
  // A signed normal matters here. Folding the axes to choose a texture
  // projection reverses the reflection on diagonally oriented windows.
  const paint=recess||glass?/* glsl */`
    vec3 sight=survey-cameraPosition;
    float pathLength=max(.001,length(sight));
    vec3 ray=sight/pathLength;
    float cosine=clamp(abs(dot(ray,paneNormal)),.001,1.);
    float glint=pow(1.-cosine,3.);
    vec3 bounceRay=reflect(ray,paneNormal);
    // Approximate the opposite shaded elevation, with the same offset
    // crossing a mullion. Fade the detail before it can shimmer at range.
    float reach=8.6/max(.3,cosine);
    vec3 across=survey+bounceRay*reach;
    float u=dot(across.xy,vec2(-paneNormal.y,paneNormal.x));
    float eaves=8.9+3.5*nfGrain(floor(across.xy*.091));
    float cover=1.-smoothstep(eaves-.62,eaves+.67,across.z);
    vec2 freq=vec2(u*.28,across.z*.25);
    vec2 aa=max(fwidth(freq),vec2(.001));
    vec2 opening=1.-smoothstep(vec2(.21)-aa,vec2(.30)+aa,abs(fract(freq)-.5));
    float nearPane=1.-smoothstep(19.,61.,pathLength);
    float reflected=opening.x*opening.y*(1.-smoothstep(.14,.48,max(aa.x,aa.y)))*nearPane;
    vec3 limestone=mix(vec3(.159,.14,.101),vec3(.025,.048,.063),reflected);
    vec3 reflectedLightTint=mix(vec3(.172,.251,.357),limestone,cover);
    ${glass?`
    // Thin glazing is clearest head-on. Preserve sightlines through the
    // close windows while recovering the blue sky at oblique angles.
    float heritage=smoothstep(326.,331.,survey.x)*(1.-smoothstep(417.,422.,survey.x))*smoothstep(-48.,-39.,survey.y);
    float nearOpacity=mix(.305,.148,heritage*smoothstep(.37,1.35,survey.z));
    diffuseColor.rgb*=vec3(.62,.76,.86);
    diffuseColor.a=mix(nearOpacity,.52,smoothstep(2.6,20.,pathLength))+.29*glint;
    totalEmissiveRadiance+=reflectedLightTint*(.43+.27*glint);
    `:`
    diffuseColor.rgb*=mix(vec3(.58,.65,.69),vec3(.73,.78,.82),cover);
    totalEmissiveRadiance+=reflectedLightTint*(.257+.27*glint);
    `}
  `:screen?
    'diffuseColor.rgb *= .77 + texture2D(timber,uvFace*.36).rrr*.66;':[
    'vec3 tint=texture2D(mineral,uvFace*.21).rgb;',
    'if(survey.z>cameraPosition.z&&survey.z>3.5&&n.z>.64&&diffuseColor.g>diffuseColor.r*1.16&&diffuseColor.g>diffuseColor.b*2.) diffuseColor.rgb=vec3(.73,.64,.49);',
    // Select surfaces from the surveyed swatch. Sampling grain first
    // made isolated texels on limestone ledges switch to ceiling plaster
    // (and back) as mip levels changed during a walk.
    'vec3 swatch=diffuseColor.rgb;',
    'diffuseColor.rgb*=.56+tint*.60;',
    'vec3 pedestrian=nfPaving(diffuseColor.rgb,uvFace,tint.g);',
    'if(n.z>.93&&swatch.b>.166&&survey.z<1.08&&cameraPosition.z>survey.z)diffuseColor.rgb=pedestrian;',
    // Warm plaster to the soffit. Street pavers never wrap around it.
    'if(n.z>.94&&swatch.b>.28&&survey.z>cameraPosition.z&&survey.x>326.&&survey.x<417.&&survey.y<24.&&survey.y> -129.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.755,.66)*(.90+.22*tint.r),.77);',
    'if(n.z<.34&&swatch.r>.16&&swatch.b<swatch.g*.80&&swatch.g<swatch.r*.884){',
    ' vec2 coursing=uvFace*vec2(3.68,12.1);vec2 aaw=max(vec2(.0005),fwidth(coursing));',
    ' coursing.x+=mod(floor(coursing.y),2.)*.5;vec2 ci=abs(fract(coursing)-.5);',
    ' vec2 joint=smoothstep(vec2(.481,.44)-aaw*.49,vec2(.481,.44)+aaw*.49,ci);',
    ' diffuseColor.rgb*=1.+(1.-smoothstep(.32,1.36,max(aaw.x,aaw.y)))*((nfGrain(floor(coursing))-.45)*.135-.13*max(joint.x,joint.y));',
    '}',
    // Windows are individual openings in the measured wall. Never stamp a
    // glass grid in world coordinates across an alley corner or party wall.
    tag===3?'if(n.z>.77&&survey.z>2.4)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.508,.412,.307),.32);':''].join('\n')
  p.fragmentShader=p.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>',
   // Take gradients relative to the eye. With absolute site coordinates
   // small pane-normal errors became visible as stipple in reflections.
   'vec3 paneNormal=inverseTransformDirection(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix);',
   'vec3 n=abs(paneNormal);',
   'vec2 uvFace=n.z>.62?survey.xy:(n.x>n.y?survey.yz:survey.xz);',paint,
   'vec2 sh=(survey.xy+vec2(552.,208.)+survey.z*vec2(.69,.47))/vec2(1104.,424.);',
   'float skyOcclusion=(1.-smoothstep(.42,3.1,survey.z))*texture2D(shadowSheet,sh).r*smoothstep(0.,.012,min(min(sh.x,1.-sh.x),min(sh.y,1.-sh.y)));',
   'diffuseColor.rgb*=1.-.15*skyOcclusion;'
  ].join('\n')).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directDiffuse *= 1.-.62*skyOcclusion;')
 }
 return m
}
const paletteCache=new WeakMap()
function packedColors(palette){
 if(paletteCache.has(palette))return paletteCache.get(palette)
 const colors=new Uint8Array(palette.length*3),c=new T.Color()
 palette.forEach(([,r,g,b],i)=>{
  c.setRGB(r/255,g/255,b/255,T.SRGBColorSpace).multiplyScalar(255)
  colors[i*3]=Math.round(c.r);colors[i*3+1]=Math.round(c.g);colors[i*3+2]=Math.round(c.b)
 })
 paletteCache.set(palette,colors)
 return colors
}

// Create one worker lazily on the first local detail request. Keep the
// compact original payload for recovery if workers are blocked or lost.
let tileWorker,serial=0
const decoding=new Map()
function localOnly(){
 tileWorker?.terminate()
 tileWorker=null
 for(const complete of decoding.values())complete(null)
 decoding.clear()
}
function offload(job){
 if(tileWorker===null||typeof Worker==='undefined')return null
 if(!tileWorker){
  try{
   tileWorker=new Worker(new URL('./tile-worker.js?v=113',import.meta.url),{type:'module'})
   tileWorker.onerror=event=>{event.preventDefault();localOnly()}
   tileWorker.onmessageerror=localOnly
   tileWorker.onmessage=({data:{id,parts}})=>{
    decoding.get(id)?.(parts)
    decoding.delete(id)
   }
  }catch{localOnly();return null}
 }
 return new Promise(resolve=>{
  const id=++serial,timer=setTimeout(localOnly,6500)
  decoding.set(id,parts=>{clearTimeout(timer);resolve(parts)})
  try{
   const buf=job.buf.slice(job.at)
   tileWorker.postMessage({id,job:{...job,buf,at:0}},[buf])
  }catch{localOnly()}
 })
}
async function decode(file,scene,mats,meshes,progress,background=false){
 const {buf,meta,at}=file
 const job={buf,at,batches:meta.batches,screen:meta.screen,colors:packedColors(meta.palette)}
 const parts=background?await offload(job):null
 let t=performance.now(),k=0
 for(const {ox,oy,tag,pts,rgb,normals,ix,uv,occluders,min,max,center,radius} of parts??tileParts(job)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pts,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
  if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  g.setIndex(new T.BufferAttribute(ix,1))
  g.boundingBox=new T.Box3(new T.Vector3(...min),new T.Vector3(...max))
  g.boundingSphere=new T.Sphere(new T.Vector3(...center),radius)
  const mesh=new T.Mesh(g,mats[tag===7||tag===8?0:tag])
  // Position buffers are already in survey coordinates, even on swaps.
  mesh.matrixAutoUpdate=false
  mesh.name=['Architecture','Glazing','Khatam','Rusafa','Basin','Abbasid brick','Recessed panes','Carving','Fine joinery'][tag]+' '+ox+' '+oy
  mesh.userData.cell={ox,oy,tag,occluders,key:ox*10000+oy*10+tag};mesh.castShadow=tag!==1&&tag!==4;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh);meshes.push(mesh)
  ++k
  if(performance.now()-t>5){progress(k/meta.batches.length);await tick();t=performance.now()}
 }
}
async function garden(trees,scene,name='Rusafa gardens'){
 const group=new T.Group();group.name=name
 const box=new T.BoxGeometry(1,1,6).translate(0,0,3);box.computeBoundingBox()
 const clusters=new Map(),dummy=new T.Object3D()
 for(const raw of trees){
  const v=gardenRoot(raw)
  const [x,y]=v,key=(x>>6)+':'+(y>>6)+':'+(v[5]??0)
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push(v)
 }
 const init=new T.MeshBasicMaterial()
 for(const list of clusters.values()){
  const mesh=new T.InstancedMesh(box,init,list.length)
  mesh.name=list[0][5]?'Phoenix '+(Math.floor(Math.abs(list[0][0]))%4):'Canopy '+Math.abs(Math.floor(list[0][0]*83)%5)
  list.forEach(([x,y,z,d],i)=>{
   const base=list[i][4]??-.1
   dummy.position.set(x,y,base);dummy.scale.set(d/6,d/6,(z-base)/6);dummy.rotation.z=x*7.6
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
  })
  group.add(mesh)
 }
 await plant(group,true)
 if(group.children[0]?.geometry!==box){
  group.children.forEach(o=>{o.castShadow=o.receiveShadow=true})
  scene.add(group)
 }
 box.dispose();init.dispose()
 return group
}
export async function build(gpu,scene,progress,full,redraw,overviewOnly=false){
 const mobile=matchMedia('(pointer:coarse)').matches
 // Avoid forcing every unmoved mesh to recompose its transform per draw.
 scene.matrixAutoUpdate=false
 const startup=overviewOnly?data('vista').catch(()=>{overviewOnly=false;return data('horizon')}):data('horizon')
 const panorama=rooftops(scene,redraw)
 const quayside=poet(scene),square=rusafi(scene),oldTown=historic(scene,redraw),landmarks=civic(scene),fronts=streets(scene,redraw)
 let vehicles,traffic
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.29,side:T.DoubleSide,envMapIntensity:1.46})
 function startCars(){
  traffic??=import('./cars.js').then(m=>m.cars(scene,data,redraw,paint)).then(fn=>{vehicles=fn;redraw()}).catch(e=>console.warn('Traffic unavailable',e))
 }
 if(!mobile)startCars()
 const mineral=texture(light+'stone.webp'),river=import('./river3d.js')
 const screening=(mobile?data('lattice-mobile').catch(()=>data('lattice')):data('lattice')).catch(()=>null)
 const [shade,stone,wood,sky]=await Promise.all([texture('data/shade.webp',false),mineral,texture(light+'oak.webp'),texture(light+'morning.webp',false),decoder.ready])
 shade.flipY=false;sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
 scene.background=sky;scene.backgroundRotation.set(Math.PI/2,0,-1.718)
 skyProbe(gpu,scene)(sky);scene.environmentIntensity=.30;scene.backgroundIntensity=1.12
 scene.fog=new T.Fog(0xe4e0d1,418,1675)
 const ambient=new T.HemisphereLight(0xe5f1ff,0xf2dec5,.96),sun=new T.DirectionalLight(0xffecd4,3.38)
 ambient.position.set(0,0,1)
 sun.position.set(-.69,-.47,1).multiplyScalar(150);scene.add(ambient,sun,sun.target)
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFShadowMap;gpu.shadowMap.autoUpdate=false
 sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1280:2048)
 sun.shadow.bias=-.00008;sun.shadow.normalBias=.0;sun.shadow.radius=1.35
 const materials=[0,1,2,3,4,5,6].map(tag=>material(tag,shade,stone,wood))
 roomLight(scene,materials[0])
 // A scene-only environment makes Three use the same low ambient level
 // for every material. Bind the existing filtered probe on both pane types.
 for(const i of [1,6]){
  materials[i].envMap=scene.environment
  materials[i].envMapRotation.copy(scene.environmentRotation)
 }
 progress(.16)
 const first=await startup,foliage=garden(first.meta.trees,scene)
 const far=district(scene,mineral)
 const coarse=[],screen=new T.MeshBasicMaterial({color:0x784622,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
 const mask=await screening,info=first.meta.screen
 if(mask&&info&&[1,2].some(n=>mask.meta.width*n===info.width&&mask.meta.height*n===info.height)){
  // Coverage and all mip levels use one byte per texel. Preserve the curves
  // of the real wooden ribs without submitting every facet from far away.
  const tex=new T.DataTexture(new Uint8Array(mask.buf,mask.at),mask.meta.width,mask.meta.height,T.RedFormat)
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.anisotropy=2;tex.needsUpdate=true
  screen.alphaMap=tex;screen.color.set(0x9c6635);screen.opacity=1
  screen.onBeforeCompile=p=>{
   p.fragmentShader=p.fragmentShader.replace('#include <alphamap_fragment>',
    'diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv).r;')
  }
  screen.customProgramCacheKey=()=>'nafas-wood-coverage'
 }
 const {palette,blocks}=first.meta
 const distant=[materials[0],materials[1],screen,...materials.slice(3)]
 await decode(first,scene,distant,coarse,p=>progress(.19+.68*p))
 // The low-detail lattice uses a single-channel coverage atlas. The stock
 // depth pass would cast a solid rectangular shadow from every panel.
 if(screen.alphaMap){
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:screen.alphaMap})
  depth.onBeforeCompile=p=>{
   p.fragmentShader=p.fragmentShader.replace('#include <alphamap_fragment>',
    'if(texture2D(alphaMap,vAlphaMapUv).r<.36)discard;')
  }
  for(const m of coarse)if(m.material===screen)m.customDepthMaterial=depth
 }
 async function detailed(name){
  const out=[]
  try{
   const pkg=await data(name)
   pkg.meta.palette??=palette
   await decode(pkg,scene,materials,out,()=>{},mobile)
   return out
  }catch(e){
   for(const m of out){m.removeFromParent();m.geometry.dispose()}
   throw e
  }
 }
 let ground=full?walkGrid().catch(()=>null):null
 const load=async()=>{
  const g=await ground
  if(g)return g
  ground=walkGrid().catch(e=>{ground=null;throw e})
  return ground
 }
 // Distant entry keeps the complete streets and silhouettes. Expand the
 // same cells in place on approach so loaded blocks retain their fallback.
 const skyline=overviewOnly?await batchVista(scene,coarse):[]
 const streaming=stream(blocks,coarse,detailed,redraw,mobile,skyline)
 const prepare=streaming.prepare,lead=streaming.lead
 // A flight keeps its destination resident while the eye is still far away.
 // Fetch at most one extra vista patch alongside the two priority blocks.
 let flightPatch=false
 function fly(camera,p,q){
  streaming.fly(camera,p,q)
  flightPatch=false
  if(lead.enabled&&lead.range<255)startCars()
 }
 const cells=new Map(coarse.map(m=>[m.userData.cell.key,m]))
 const regions=(first.meta.regions||[]).map(([file,x,y,z,X,Y,Z])=>({
  file,box:new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z)),retry:0,parts:null
 }))
 let refining=false,shadowTimer
 function refine(eye,f){
  if(refining||document.hidden)return
  if(lead.flight){
   if(!lead.enabled||flightPatch)return
   eye=lead.eye;f=lead.frustum
  }else if(streaming.pending())return
  else if(lead.enabled){eye=lead.eye;f=lead.frustum}
  let nearest=306,next
  for(const r of regions){
   if(r.parts||r.retry>performance.now())continue
   const d=r.box.distanceToPoint(eye)
   if(d<nearest&&(d<42||f.intersectsBox(r.box))){nearest=d;next=r}
  }
  if(!next)return
  if(lead.flight)flightPatch=true
  refining=true
  detailed(next.file).then(list=>{
   next.parts=list.map(m=>{
    m.removeFromParent()
    const base=cells.get(m.userData.cell.key)
    return {base,near:m.geometry,far:base.geometry,cell:m.userData.cell,original:base.userData.cell}
   })
   clearTimeout(shadowTimer)
   shadowTimer=setTimeout(()=>{if(!lead.flight)redraw(true)},265)
  }).catch(()=>{next.retry=performance.now()+5000})
   .finally(()=>setTimeout(()=>{refining=false;redraw(false)},90))
 }
 canopySupports(scene)
 facadeFit(scene,materials[0])
 const ribs=joinery(async name=>(await detailed(name))[0],()=>redraw(false))
 const trees=await foliage,water=(await river).river3d(scene,materials[4],stone,redraw)
 const outskirts=await far;outskirts.children.forEach(o=>{o.castShadow=true});progress(.92)
 // Install both bank masks before the first parallel compilation. Delaying
 // them until photos arrive would re-link the occupied buildings on a turn.
 for(const bank of [outskirts.userData.east,outskirts.userData.west])coverage(bank,0,false)
 const edgeGarden=await garden(outskirts.userData.edgeTrees,scene,'district')
 for(const fixed of [outskirts,trees,edgeGarden]){
  fixed.updateMatrixWorld(true)
  fixed.traverse(o=>{o.matrixAutoUpdate=false})
 }
 const gardenView=grove(trees,mobile),edgeView=grove(edgeGarden,mobile)
 let prev=0,visibleWater=false,furnitureVisible
 function lightWindow(center,radius){
  const size=radius<24?23:radius<100?69:radius<230?160:660
  if(prev===size&&sun.target.position.distanceTo(center)<size*.3)return
  // Anchor the projection to whole light-space texels as the window travels.
  const target=sun.target.position.copy(center),dir=new T.Vector3(-.69,-.47,1).normalize()
  const right=new T.Vector3().crossVectors(sun.up,dir).normalize()
  for(const axis of [right,new T.Vector3().crossVectors(dir,right)]){
   const step=2*size/sun.shadow.mapSize.x,u=target.dot(axis)
   target.addScaledVector(axis,Math.round(u/step)*step-u)
  }
  sun.position.set(-.69,-.47,1).multiplyScalar(size+67).add(target)
  const c=sun.shadow.camera
  Object.assign(c,{left:-size,right:size,top:size,bottom:-size,near:.2,far:(size+72)*3})
  c.updateProjectionMatrix()
  sun.shadow.bias=-.000095-size*.00000023
  gpu.shadowMap.needsUpdate=true;prev=size
 }
 function frame(camera,target,walk,time){
  const d=walk?0:camera.position.distanceTo(target)
  // Keep millimetre-deep fabric and road markings stable at city scale.
  // The near plane always stays below the distance to a visible rooftop.
  const near=walk?.072:Math.min(58,Math.max(.18,Math.min(d*.07,(camera.position.z-39)*.38)))
  if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
  if(d<255||camera.position.z<80)startCars()
  for(const r of regions){
   if(!r.parts)continue
   const evict=r.box.distanceToPoint(camera.position)>440&&!(lead.enabled&&r.box.distanceToPoint(lead.eye)<360)
   for(const {base,near,far,cell,original} of r.parts){
    const fine=!evict&&far.boundingBox.distanceToPoint(camera.position)<(base.geometry===near?312:278)
    base.geometry=fine?near:far
    base.userData.cell=fine?cell:original
    if(evict)near.dispose()
   }
   if(evict)r.parts=null
  }
  shadowRange(walk)
  lightWindow(walk?camera.position:target,d)
  panorama(camera.position,walk)
  visibleWater=water(time,camera,outskirts.userData,walk);landmarks(camera);fronts(camera,lead);square(camera);quayside(camera);oldTown(camera,lead)
  let casters=null
  if(gpu.shadowMap.needsUpdate){
   sun.updateMatrixWorld();sun.target.updateMatrixWorld()
   sun.shadow.updateMatrices(sun)
   casters=sun.shadow.getFrustum()
  }
  const f=streaming(camera,d,casters)
  if(overviewOnly&&(d<390||camera.position.z<100||lead.enabled))refine(camera.position,f)
  // These batches are all in survey space, including the instanced palms.
  // Test full extents against solid walls only. Never cull a shadow caster
  // during a sun update because it may throw a shadow into the view.
  const visible=box=>!box||casters?.intersectsBox(box)||
   f.intersectsBox(box)&&(!walk||!mobile||!streaming.hidden(box))
  furnitureVisible=visible
  outskirts.userData.range(camera.position,walk,visible)
  vehicles?.(camera,f,casters)
  ribs(camera.position,d<49,f,mobile,lead)
  scene.fog.near=(walk?92:410)+camera.position.z*.73
  scene.fog.far=(walk?842:1650)+camera.position.z*.92
  gardenView(camera.position,d,visible,202);edgeView(camera.position,d,visible,175)
 }
 // Compile the real draw variants in parallel under the opening cover. These
 // proxies never render and allocate neither detail blocks nor GPU buffers.
 async function prime(camera){
  if(!gpu.extensions.has('KHR_parallel_shader_compile')){
   projection(scene,gpu,camera)
   return
  }
  const group=new T.Group(),geo=new T.BoxGeometry()
  for(const material of [glass,finish(scene,wood).plain]){
   const mesh=new T.InstancedMesh(geo,material,1)
   mesh.setColorAt(0,new T.Color());group.add(mesh)
  }
  group.add(new T.Mesh(geo,materials[2]),new T.Mesh(geo,oldTown.stock),new T.InstancedMesh(geo,paint,1))
  group.visible=false
  scene.add(group)
  try{
   const ready=gpu.compileAsync(scene,camera)
   projection(scene,gpu,camera,ready)
   await ready
  }
  finally{group.removeFromParent();geo.dispose()}
 }
 return {load,frame,wood,prepare,fly,prime,pending:streaming.pending,get furnitureVisible(){return furnitureVisible},get visibleWater(){return visibleWater}}
}
