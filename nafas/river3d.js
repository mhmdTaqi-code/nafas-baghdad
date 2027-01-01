import * as T from 'three'

import {rusafa} from './rusafa.js'
import {karkh,reflections} from './karkh.js'
import {springs,dressCascades} from './springs.js'
import {crossings} from './bridges.js'
const smooth=t=>{t=Math.max(0,Math.min(t,1));return t*t*(3-2*t)}
function batch(){
 const pos=[],rgb=[],idx=[],palette=new Map()
 function face(col,...pts){
  let c=palette.get(col)
  if(!c){c=new T.Color(col);palette.set(col,c)}
  const k=pos.length/3
  for(const p of pts){pos.push(...p);rgb.push(c.r,c.g,c.b)}
  for(let j=2;j<pts.length;j++)idx.push(k,k+j-1,k+j)
 }
 function box(col,[x,y,z],w,d,h,dx=0,dz=0){
  const p=(i,j,z)=>[x+i*w*.5+j*d*.5*dx,y+j*d*.5,z+j*d*.5*dz]
  const ring=z=>[p(-1,-1,z),p(1,-1,z),p(1,1,z),p(-1,1,z)]
  const l=ring(z),u=ring(z+h)
  face(col,...u);face(col,l[3],l[2],l[1],l[0])
  for(let i=0;i<4;i++){const j=(i+1)%4;face(col,l[i],l[j],u[j],u[i])}
 }
 function add(scene,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71,metalness:.065}))
  m.name=name;m.castShadow=m.receiveShadow=true;scene.add(m)
  return m
 }
 return {face,box,add}
}
// A small illustrative launch landing at the opposite quay. Its gangway
// descends from the surveyed bank at (40,-323.25) to a timber pontoon.
function landing(scene){
 const {face,box,add}=batch(),steel=0x4b5555,oak=0xa98057
 box(steel,[40,-309,-4.68],26,3.12,.8)
 box(oak,[40,-309,-3.88],26.1,3.2,.12)
 for(let i=-12;i<=12;i+=4){
  box(steel,[40+i,-309,-5],.21,.21,1.92)
  box(0xece6cd,[40+i,-309,-3.08],.22,.22,.13)
 }
 for(let i=0;i<24;i++)box(stoneColor(i),[40,-323.7+i*.56,-.19-i*.158],2.3,.565,.18)
 function stoneColor(i){return i%2?0xc6b89e:0xbcb199}
 for(const dx of [-1.1,1.1]){
  box(steel,[40+dx,-317.25,-.91],.077,13.52,.08,0,-.282)
  for(let j=0;j<24;j+=3)box(steel,[40+dx,-323.7+j*.56,-.04-j*.158],.08,.08,.98)
 }
 for(const [mx,col] of [[33.7,0x256b76],[46.1,0xac522e]]){
  const at=(x,y,z)=>[mx+x,-305.7+y,-4.5+z]
  const hull=[[-5,.77],[-3.5,1.15],[2.7,1.15],[4.6,.78],[5.5,.07]]
  for(const dir of [-1,1]){
   for(let j=1;j<hull.length;j++){
    const [x,y]=hull[j-1], [X,Y]=hull[j]
    face(col,at(x*.95,y*.78*dir,-.24),at(X*.95,Y*.78*dir,-.24),at(X,Y*dir,.78),at(x,y*dir,.78))
    face(0xefe7cb,at(x,y*dir,.78),at(X,Y*dir,.78),at(X,Y*dir,.91),at(x,y*dir,.91))
    if(dir===1)face(oak,at(x,y,.91),at(X,Y,.91),at(X,-Y,.91),at(x,-y,.91))
   }
   for(let i=-3;i<=3;i+=2)box(steel,at(i,dir*.97,.91),.066,.066,1.67)
   box(0xf6e9c8,at(0,dir*.97,2.42),6.3,.07,.16)
  }
  for(let i=-2;i<3;i+=1.2)box(col,at(i,0,.91),.37,1.74,.47)
  box(0xebe5cd,at(0,0,2.56),6.5,2.11,.12)
  box(steel,at(-5.08,0,.24),.52,.56,.93)
  face(col,at(-4.75,-.61,-.24),at(-4.75,.61,-.24),at(-5,.77,.91),at(-5,-.77,.91))
 }
 add(scene,'Karkh · landing')
}

// Periodic, mip-filtered noise. One texture serves long eddies, cross-current
// chop and capillary ripples; the standard shader supplies Fresnel, sky and sun.
function noise(){
 const n=256,data=new Uint8Array(n*n*4)
 let seed=9377
 for(let k=0;k<4;k++){
  const m=[32,32,16,8][k],a=Float32Array.from({length:m*m},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  const val=(x,y)=>a[(x%m)+m*(y%m)]
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*m/n,y=j*m/n,r=Math.floor(x),s=Math.floor(y),u=smooth(x-r),v=smooth(y-s)
   data[(i+n*j)*4+k]=255*((1-v)*((1-u)*val(r,s)+u*val(r+1,s))+v*((1-u)*val(r,s+1)+u*val(r+1,s+1)))
  }
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
const flow=`
 vec2 delta = vec2(tigrisP.x, tigrisP.y + .112*tigrisP.x);
 vec2 current = vec2(tigrisClock,0.);
 vec4 drift = texture2D(tigrisTex,(delta-current*.33)*vec2(.0023,.0121));
 vec2 st = delta + (drift.rg-.5)*vec2(.63,.26);
 vec4 ridge = texture2D(tigrisTex,(st-current*.43)*vec2(.012,.053));
 vec2 wind = mat2(.919,.394,-.394,.919)*st;
 vec2 little = texture2D(tigrisTex,(wind-current*.27)*vec2(.071,.141)).rg;
 vec2 fine = texture2D(tigrisTex,(st-current*.21)*vec2(.15,.36)).rg;
 vec2 ripple = vec2(.038,.075)*(drift.rg-.5) + vec2(.068,.163)*(ridge.rg-.5)
             + vec2(.086,.13)*(little-.5) + .083*(fine-.5);
 vec3 waterN = normalize(vec3(ripple,1.));
 vec3 waterEye = normalize(cameraPosition-vec3(tigrisP,-4.5));
 vec3 waterRay = reflect(-waterEye,waterN);
 // Approximate the low, terraced bank's reflected silhouette in a single
 // pass. Its color is blended with the filtered environment at grazing angles.
 float dirBank = step(0.,waterRay.y);
 float sideBank = mix(-1.,1.,dirBank);
 float slope = mix(.14,.055,dirBank);
 float distanceBank = max(0.,sideBank*(mix(-318.,-125.,dirBank)-tigrisP.y-slope*tigrisP.x));
 float reach = distanceBank/max(.025,sideBank*(waterRay.y+slope*waterRay.x));
 float bankNoise = texture2D(tigrisTex,vec2((tigrisP.x+reach*waterRay.x)*.0027,dirBank*.37)).r;
 float reflectedBank = (1.-smoothstep(8.,21.,reach*waterRay.z + 8.*(bankNoise-.5))) *
                       (1.-smoothstep(100.,420.,reach));
 diffuseColor.rgb *= .83 + .32*drift.a + .095*ridge.b;
`
export function river3d(scene,basins,stoneMap,redraw){
 const spans=crossings(scene);landing(scene)
 const clock={value:0},map=noise()
 const gardens=springs(scene,map),sky=karkh(scene,stoneMap,redraw),east=rusafa(scene,redraw)
 const normal=basins.onBeforeCompile
 basins.onBeforeCompile=p=>{normal(p);dressCascades(p,map)}
 const f=new T.Frustum(),vp=new T.Matrix4(),strip=new T.Box3(new T.Vector3(-921,-432,-4.6),new T.Vector3(570,-68,-4.4))
 const mat=new T.MeshStandardMaterial({color:0x586748,roughness:.156,metalness:.034,envMap:scene.environment,envMapIntensity:.83})
 mat.envMapRotation.copy(scene.environmentRotation)
 mat.customProgramCacheKey=()=>'nafas-tigris'
 mat.onBeforeCompile=p=>{
  Object.assign(p.uniforms,{tigrisClock:clock,tigrisTex:{value:map}})
  p.vertexShader='varying vec2 tigrisP;\n'+p.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n tigrisP=(modelMatrix*vec4(position,1.)).xy;')
  p.fragmentShader='varying vec2 tigrisP; uniform float tigrisClock; uniform sampler2D tigrisTex;\n'+p.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+flow)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal = mat3(viewMatrix)*waterN;')
   .replace('#include <opaque_fragment>',`
    outgoingLight = mix(outgoingLight, vec3(.14,.13,.092)*(.65+bankNoise), reflectedBank*.39);
    outgoingLight *= 1. - .24*(1.-smoothstep(0.,7.,distanceBank));
    // The sky becomes clearer toward the horizon. Suppress the sharp
    // lobe where the reflected ray instead lands on an embankment.
    float grazing=1.-max(0.,dot(waterEye,waterN));
    outgoingLight -= reflectedLight.indirectSpecular*reflectedBank*.43;
    outgoingLight += vec3(.014,.029,.041)*grazing*(1.-reflectedBank);
    /* mirrored city */
    #include <opaque_fragment>`)
  east.reflect(p);reflections(p,sky)
 }
 // The detailed banks end outside the survey. Fade the land beyond them into haze.
 const base=new T.MeshBasicMaterial({color:0xcdbd9e})
 for(const y of [2040,-2470]){
  const terrain=new T.Mesh(new T.PlaneGeometry(8200,3670),base)
  terrain.position.set(0,y,-3.2);scene.add(terrain)
 }
 // Keep high, oblique views from exposing the bottom of the sky map past the survey.
 const horizon=new T.Mesh(new T.PlaneGeometry(16000,16000),base)
 horizon.position.z=-8;scene.add(horizon)
 const plane=new T.Mesh(new T.PlaneGeometry(6200,1740),mat)
 plane.position.set(0,-210,-4.5);plane.name='دجلة';plane.receiveShadow=true
 // Draw after other opaque surfaces so covered pixels skip the ripple shader.
 plane.renderOrder=2;scene.add(plane)
 return (seconds,camera,banks,walk)=>{
  clock.value=seconds;spans(camera.position)
  const a=sky.tick(camera.position,banks.west,walk),b=east.tick(camera.position,banks.east,walk)
  if(a||b)redraw(false)
  if(gardens(camera,seconds))return true
  const {z,y}=camera.position
  if(z>42||y< -453||y> -65)return false
  camera.updateMatrixWorld()
  return f.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(strip)
 }
}

