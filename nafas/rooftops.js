import {sequence} from './distance.js'
import * as T from 'three'
import {edge} from './riveredge.js'
import {shore} from './quay.js'
import {rusafaDepth} from './horizon.js'
import {cityView} from './sky-city.js'

// The two images have different photographed horizon lines. Statistics are
// pixel coordinates in the original 2172 x 724 files. Alpha is for the sky
// only. A distant roof has depth and obscures everything directly behind it.
const runs=[
 [-.611,.461,0,0,1],[.402,1.522,1,.022,.967],
 [1.435,2.513,0,.956,.039],[2.438,3.555,1,.969,.122],
 [3.462,4.577,0,.029,.95],[4.485,5.744,1,.95,.039]
]
const {sin,cos,PI}=Math
function build(maps){
 const group=new T.Group()
 group.name='الرصافة · أفق المدينة'
 maps.forEach((map,i)=>{
  const p=[],uv=[],margin=[],ix=[]
  const n=64,level=i===0?.599:.664
  for(const [a,b,layer,left,right] of runs){
   if(layer!==i)continue
   for(let j=0;j<=n;j++){
    const q=j/n,t=a+q*(b-a),u=left+q*(right-left)
    const k=p.length/3
    // Gently stagger the parapets along the perimeter. These are world
    // azimuths, never aligned with the face of the viewer.
    const r=1+.022*sin(21*t)+.039*cos(9*t)+.061*layer
    const scale=(b-a)/3/Math.abs(right-left)*.94
    for(const v of [0,1]){
     p.push(sin(t)*r,cos(t)*r,(v-level)*scale)
     uv.push(u,v)
     margin.push(Math.min(q,1-q))
    }
    if(j)ix.push(k-2,k,k+1,k+1,k-1,k-2)
   }
  }
  const geometry=new T.BufferGeometry()
  geometry.setIndex(ix)
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('overlap',new T.Float32BufferAttribute(margin,1))
  const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.43,toneMapped:false,fog:false})
  m.customProgramCacheKey=()=>'city-azimuth-2'
  m.onBeforeCompile=p=>{
   p.vertexShader='attribute float overlap; varying float seam; varying float distant; varying float elevation;\n'+p.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    seam=overlap;
    vec3 world=(modelMatrix*vec4(position,1.)).xyz;
    elevation=world.z;
    float toward=length(cameraPosition.xy-world.xy);
    distant=smoothstep(88.,385.,toward);
   `)
   p.fragmentShader='varying float seam; varying float distant; varying float elevation;\n'+p.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    // A staggered solid splice. Do not blend the next facade through it.
    // The street-level panorama is scenery above the low roofs only.
    if(elevation<2.8||seam<.012+.006*sin(vMapUv.y*192.))discard;
    float dust=.068+.124*distant+.073*smoothstep(.24,.68,vMapUv.y);
    diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.99,.955,.91),vec3(.555,.579,.593),dust);
   `)
  }
  const mesh=new T.Mesh(geometry,m)
  mesh.renderOrder=4;group.add(mesh)
 })
 group.visible=false
 return group
}

export function rooftops(scene,redraw){
 const overhead=cityView(scene,redraw,rusafaDepth)
 const L=new T.TextureLoader()
 let started=false,ring
 async function load(){
  started=true
  try{
   const maps=await sequence(['rusafa-roofs','rusafa-offices'],id=>L.loadAsync('data/'+id+'.webp'))
   for(const map of maps){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
   ring=build(maps);scene.add(ring)
   redraw(false)
  }catch(e){console.warn('Using mapped skyline',e)}
 }
 const smooth=T.MathUtils.smoothstep
 return (eye,walking)=>{
  const upper=walking&&eye.z>8.5
  if(overhead(eye,upper)){if(ring)ring.visible=false;return}
  if(walking&&!upper&&!started)load()
  if(!ring)return
  ring.visible=walking
  if(!walking)return
  const {x,y,z}=eye
  // Lock the shell to the building as the visitor approaches the upper
  // gallery. Near parapets and palms then have full lateral parallax.
  const high=smooth(z,7,23),tower=high*(1-smooth(Math.hypot(x-403,y+5),18,61))
  const R=390-239*high
  const ox=x+(406-x)*tower,oy=y+(-4-y)*tower
  const h=14+high*9.8
  if(Math.abs(ox-ring.position.x)+Math.abs(oy-ring.position.y)+Math.abs(R-ring.scale.x)<.032)return
  ring.position.set(ox,oy,h)
  ring.scale.setScalar(R)
  // Keep the photograph behind the opposite bank and its reflections.
  // No vertical walls appear in the river when seen from upper floors.
  for(const mesh of ring.children){
   const p=mesh.geometry.attributes.position
   if(!mesh.userData.rest)mesh.userData.rest=p.array.slice()
   const rest=mesh.userData.rest
   for(let i=0;i<p.count;i+=2){
    const a=rest[3*i],b=rest[3*i+1]
    const X=ox+R*a,Y=oy+R*b
    const wet=smooth(Y,shore(X)-103,shore(X)+18)*(1-smooth(Y,edge(X)-31,edge(X)+62))
    const projection=1+wet*2.28
    for(const j of [i,i+1])p.setXYZ(j,a*projection,b*projection,rest[3*j+2]*projection*.84-wet*.09)
   }
   p.needsUpdate=true
   mesh.frustumCulled=false
  }
 }
}
