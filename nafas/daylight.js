import {ShaderChunk,Vector3} from 'three'

// The walking sun window recentres every 6.9 m. Attenuate by observer
// distance *before* that square can clip a shadow. At altitude use the
// light's own UV so the centre of the aerial view stays fully shaded.
const mode={value:0}
export function shadowRange(walk){mode.value=walk?1:0}

// Avoid the PCF taps once the receiver is outside the shaded area.
const weight='nfSunWeight(vDirectionalShadowCoord[ i ], vViewPosition)'
const lightSource=ShaderChunk.lights_fragment_begin.replace(
 'receiveShadow ) ? getShadow( directionalShadowMap[ i ],',
 'receiveShadow && '+weight+' > 0. ) ? getShadow( directionalShadowMap[ i ],'
).replace('directionalLightShadow.shadowIntensity,','directionalLightShadow.shadowIntensity * '+weight+',')
const helper=/* glsl */`
uniform float nfStreetView;
float nfSunWeight(vec4 coord, vec3 eye) {
 vec2 edge=abs(coord.xy/coord.w-vec2(.5));
 float overhead=1.-smoothstep(.295,.498,max(edge.x,edge.y));
 float foot=1.-smoothstep(9.*9.,15.95*15.95,dot(eye,eye));
 return mix(overhead,foot,nfStreetView);
}
`
export function softEdge(shader){
 shader.uniforms.nfStreetView=mode
 shader.fragmentShader=helper+shader.fragmentShader.replace('#include <lights_fragment_begin>',lightSource)
}

// Bounce from the linear pendants on polished stone. The placement of each
// luminaire is already drawn into the local finish map. Intersect a reflected
// ray with that plan and use the map's built-in mip chain for the soft lobe.
export const lampReflection=/* glsl */ `
 // Soft cove light around suspended fittings, with a restrained warm
 // return at the base of limestone walls. The lamp field follows the floor.
 float cove=smoothstep(2.27,3.51,roomCoord.z);
 float wash=edgeFall*lamp.g*(.06+.14*cove);
 outgoingLight+=diffuseColor.rgb*vec3(1.,.771,.519)*wash;
 outgoingLight*=1.-cove*edgeFall*lamp.r*.34;
 if(n.z>.97 && roomCoord.z>-.105 && roomCoord.z<.11 && cameraPosition.z>survey.z && swatch.b>.15){
  vec3 eye=cameraPosition-survey;
  vec2 trace=eye.xy*(3.46/max(eye.z,.24));
  vec2 hit=(roomCoord.xy-trace)/48.+.5;
  float margin=max(abs(hit.x-.5),abs(hit.y-.5));
  float strength=(1.-smoothstep(.396,.496,margin))*(1.-smoothstep(28.,95.,dot(trace,trace)));
  if(strength>.001){
   float cosine=eye.z*inversesqrt(max(dot(eye,eye),.001));
   float skim=1.-cosine;
   vec3 bounce=textureLod(nfLight,hit,1.18+skim*1.98).rgb;
   float reflection=(bounce.b*(.135+.575*skim*skim)+bounce.g*.019)*(1.-lamp.r*.95);
   outgoingLight+=vec3(1.,.774,.528)*strength*reflection*edgeFall;
  }
 }
`

// A floor contact belongs to the actual wall footprint. Reuse nearby survey
// triangles once per coarse tile, independent of the camera's visibility and
// the higher-detail tile streamed over it. The trace shares the furniture field.
const wallEdges=new WeakMap()
function uprights(geometry){
 if(wallEdges.has(geometry))return wallEdges.get(geometry)
 const p=geometry.attributes.position.array,tri=geometry.index.array,lines=[]
 for(let k=0;k<tri.length;k+=3){
  const a=tri[k]*3,b=tri[k+1]*3,c=tri[k+2]*3
  const lo=Math.min(p[a+2],p[b+2],p[c+2]),hi=Math.max(p[a+2],p[b+2],p[c+2])
  if(hi-lo<1.22)continue
  // Only take the level lower edge of a directly extruded face.
  const t=p[a+2]===hi?a:p[b+2]===hi?b:c
  const i=t===a?b:a,j=t===c?b:c
  if(p[i+2]!==p[j+2])continue
  if((p[i]!==p[t]||p[i+1]!==p[t+1])&&(p[j]!==p[t]||p[j+1]!==p[t+1]))continue
  if(Math.abs(p[i]-p[j])+Math.abs(p[i+1]-p[j+1])<.24)continue
  lines.push(p[i],p[i+1],p[j],p[j+1],lo,hi)
 }
 const result=Float32Array.from(lines)
 wallEdges.set(geometry,result)
 return result
}
export function wallContacts(scene,ctx,area){
 let found=false
 ctx.beginPath()
 for(const m of scene.children){
  if(m.userData.cell?.tag!==0||m.userData.preview)continue
  const {min,max}=m.geometry.boundingBox
  if(min.x>area.x+25||max.x<area.x-25||min.y>area.y+25||max.y<area.y-25||max.z<area.z+.97||min.z>area.z+.08)continue
  const edges=uprights(m.geometry)
  for(let i=0;i<edges.length;i+=6){
   if(edges[i+4]>area.z+.08||edges[i+5]<area.z+.97)continue
   ctx.moveTo(edges[i],edges[i+1]);ctx.lineTo(edges[i+2],edges[i+3]);found=true
  }
 }
 if(!found)return
 ctx.save()
 ctx.lineCap='round'
 for(const [w,color] of [[.98,'#090000'],[.61,'#0d0000'],[.31,'#150000'],[.135,'#250000']]){
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
 }
 ctx.restore()
}

// The architecture shader may already be cached when a phone first enters
// a room. Install its light field before the first render, then connect the
// local canvas without recompiling the district or loading its furnishings.
const fields=new WeakMap()
export function roomLight(scene,material,decorate){
 if(!fields.has(scene))fields.set(scene,{area:{value:new Vector3(0,0,-333)},map:{value:null}})
 const field=fields.get(scene),compile=material.onBeforeCompile.bind(material)
 material.onBeforeCompile=p=>{
  compile(p)
  p.uniforms.nfArea=field.area;p.uniforms.nfLight=field.map
  if(decorate)decorate(p)
  p.fragmentShader='uniform vec3 nfArea; uniform sampler2D nfLight;\n'+p.fragmentShader.replace('#include <opaque_fragment>',[
   'vec3 roomCoord=survey-nfArea;',
   'if(roomCoord.z>-.14&&roomCoord.z<3.94&&max(abs(roomCoord.x),abs(roomCoord.y))<23.9){',
   'vec2 lamp=texture2D(nfLight,roomCoord.xy/48.+.5).rg;',
   'float edgeFall=1.-smoothstep(18.,23.9,max(abs(roomCoord.x),abs(roomCoord.y)));',
   'outgoingLight+=edgeFall*lamp.g*(diffuseColor.rgb*vec3(.43,.327,.212)+vec3(.012,.008,.006));',
   'outgoingLight*=1.-edgeFall*lamp.r*.77*(1.-smoothstep(.02,.58,roomCoord.z));',
   decorate?'':lampReflection,
   '}',
   '#include <opaque_fragment>'
  ].join('\n'))
 }
 return field
}
