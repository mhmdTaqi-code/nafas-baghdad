import {sequence} from './distance.js'
import * as T from 'three'

// Bearing clockwise from the model's +Y axis. Calibrate the illustrated
// horizon of each sector independently. Their top margins contain sky only.
const sectors={east:.741,west:.785,centre:.733,north:.786}
const arc=Math.PI/2,steps=64
const pocket=matchMedia('(pointer:coarse)').matches
export function cityView(scene,redraw,bankDistance=null,photographs=null){
 const model=new T.Group()
 model.name='Baghdad · upper views'
 model.visible=false
 scene.add(model)
 const order=['centre','east','north','west']
 const phase=bankDistance?-.127:.128
 const dusk={value:0}
 let pending=false,retry=0,anchor=null
 async function load(){
  if(pending||performance.now()<retry)return
  pending=true
  try{
   const url=id=>new URL('./data/baghdad-'+id+'.webp',import.meta.url).href
   const maps=photographs?await photographs(scene,order,url,pocket?1:2)
     :await sequence(order,id=>new T.TextureLoader().loadAsync(url(id)))
   for(let i=0;i<4;i++){
    const map=maps[i],next=maps[(i+1)%4]
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=pocket?1:2
    const g=new T.BufferGeometry(),ix=[]
    for(let j=0;j<=steps;j++){
     const k=j*3
     if(j)for(const t of [k,k+1])ix.push(t-3,t,t+1,t-3,t+1,t-2)
    }
    g.setAttribute('position',new T.BufferAttribute(new Float32Array((steps+1)*9),3))
    g.setIndex(ix)
    const mat=new T.ShaderMaterial({
     uniforms:{axis:{value:i*arc+phase},imageA:{value:map},imageB:{value:next},line:{value:new T.Vector2(sectors[order[i]],sectors[order[(i+1)%4]])},dusk},
     side:T.DoubleSide,depthWrite:true,transparent:true,forceSinglePass:true,toneMapped:false,
     vertexShader:`
      varying vec3 relative;
      void main(){
       vec4 world=modelMatrix*vec4(position,1.);
       relative=world.xyz-cameraPosition;
       gl_Position=projectionMatrix*viewMatrix*world;
      }`,
     fragmentShader:`
      varying vec3 relative;
      uniform sampler2D imageA, imageB;
      uniform float dusk;
      uniform vec2 line;
      uniform float axis;
      void main(){
       float slope=atan(relative.z,length(relative.xy));
       float sky=smoothstep(.064,.139,slope);
       if(sky>.999)discard;
       // Never paint on the street, traffic or river. Restrict the transition
       // to the distant lower storeys, leaving the skyline itself opaque.
       float altitude=relative.z+cameraPosition.z;
       if(altitude<=2.8)discard;
       float high=smoothstep(90.,190.,cameraPosition.z);
       float foot=smoothstep(2.8,max(10.5,cameraPosition.z*mix(.215,.44,high)),altitude);
       float t=1.34*slope/(1.+.745*max(0.,-slope));
       // True bearing keeps the texture stable as the radius follows a bend.
       float delta=atan(relative.x,relative.y)-axis;
       float along=mod(delta+3.14159265,6.28318531)*.636619772-1.5;
       float u=.952*along+.048;
       vec3 c=texture2D(imageA,vec2(u,line.x+t)).rgb;
       if(u>.952){
        vec3 b=texture2D(imageB,vec2(u-.952,line.y+t)).rgb;
        float edge=.974+.006*sin(96.*t)+.003*cos(182.*t);
        float feather=mix(.002,.014,smoothstep(-.05,.01,slope));
        c=mix(c,b,smoothstep(edge-feather,edge+feather,u));
       }
       c=mix(c,vec3(.58,.65,.73),.046+.067*smoothstep(-.3,.02,slope));
       c=mix(c,vec3(.57,.514,.453),high*(1.-foot)*.25);
       c*=mix(vec3(1.),vec3(.89,.588,.447),dusk);
       gl_FragColor=vec4(c,(1.-sky)*foot);
       #include <colorspace_fragment>
      }`
    })
    const m=new T.Mesh(g,mat)
    m.frustumCulled=false
    // Composite sky before all physical glazing, never through it.
    m.renderOrder=-100
    model.add(m)
   }
   redraw(false)
  }catch(e){
   retry=performance.now()+12000;pending=false
   console.warn('Using the modeled skyline',e)
  }
 }
 function project(eye){
  if(!anchor)anchor=eye.clone()
  else anchor.copy(eye)
  // The higher the viewpoint the farther away the roofs meet the skyline.
  // Leave the complete street grid in view looking down from the tower.
  const radius=bankDistance?146:395+165*T.MathUtils.smoothstep(eye.z,72,200)
  for(let i=0;i<4;i++){
   const p=model.children[i].geometry.attributes.position
   for(let j=0;j<=steps;j++){
    const a=(i-.5+j/steps)*arc+phase,dx=Math.sin(a),dy=Math.cos(a)
    const r=bankDistance?bankDistance(eye,dx,dy,radius):radius
    // Flare the bottom past the built foreground. The third ring lets the
    // street continue towards its vanishing point even on a steep look down.
    // Keep the lower ray steeper than the middle ray even from the roof.
    const base=Math.max(r,Math.min(1.72*r,bankDistance?255:Math.max(555,eye.z*4.26)))
    p.setXYZ(3*j,base*dx,base*dy,2.8)
    p.setXYZ(3*j+1,r*dx,r*dy,Math.max(7,eye.z*.66))
    p.setXYZ(3*j+2,r*dx,r*dy,eye.z+.20*r)
   }
   p.needsUpdate=true
  }
 }
 return (eye,active,evening=false)=>{
  if(active&&!model.children.length)load()
  model.visible=active&&model.children.length===4
  if(!model.visible)return false
  dusk.value=evening?1:0
  model.position.set(eye.x,eye.y,0)
  if(!anchor||Math.abs(eye.z-anchor.z)>.35||(bankDistance&&Math.hypot(eye.x-anchor.x,eye.y-anchor.y)>.65))project(eye)
  return true
 }
}
