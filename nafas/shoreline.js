import {stone,metal,glass,light} from './kit.js'
const shared=new Set([stone,metal,glass,light])
// A representation switch has a finite duration. In particular, stopping on
// a bridge or walking into an upper room can never leave two images exposed.
// Hysteresis avoids toggling when looking around on a landing. Every sample
// is either a cutout or a mesh, never a translucent mix of an entire district.
export function crossing(){
 let far=false,phase=0,changed=-Infinity
 return function(distance,walk){
  const now=performance.now()
  if(!walk){far=false;phase=0;changed=-Infinity;return 0}
  const next=distance>(far?44:59)
  const t=Math.min(1,(now-changed)/185)
  const k=phase+((far?1:0)-phase)*t*t*(3-2*t)
  if(next!==far){phase=k;changed=now;far=next;return next?Math.max(k,.0001):Math.min(k,.9999)}
  return k
 }
}
const shader=`
uniform float shorelineMix;
float bankGrain(){
 vec2 f=floor(gl_FragCoord.xy);
 vec3 p=fract(f.xyx*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
`
const patches=new WeakMap()
export function coverage(group,k,photo){
 group.visible=photo?k>0:k<1
 if(!group.visible)return
 let value=patches.get(group)
 if(!value){
  value={value:k};patches.set(group,value)
  const seen=new Set(),local=new Map()
  group.traverse(o=>{
   // Never install the riverbank discard shader on a material also
   // used by lamps, paving, balustrades and buildings in other blocks.
   if(o.isMesh&&shared.has(o.material)){
    if(!local.has(o.material))local.set(o.material,o.material.clone())
    o.material=local.get(o.material)
   }
   if(!o.isMesh||seen.has(o.material))return
   const m=o.material,prepare=m.onBeforeCompile,cache=m.customProgramCacheKey()
   seen.add(m)
   m.customProgramCacheKey=()=>cache+'|quay3-'+photo
   m.onBeforeCompile=(p,r)=>{
    prepare.call(m,p,r);p.uniforms.shorelineMix=value
    const mask=photo?'if(shorelineMix<1. && bankGrain()>=shorelineMix) discard;':
     'if(shorelineMix>0. && bankGrain()<shorelineMix) discard;'
    p.fragmentShader=shader+p.fragmentShader.replace('#include <clipping_planes_fragment>',
     '#include <clipping_planes_fragment>\n'+mask)
   }
   m.needsUpdate=true
  })
 }
 value.value=k
}
