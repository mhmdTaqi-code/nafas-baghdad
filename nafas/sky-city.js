import * as T from 'three'

// Bearing clockwise from the model's +Y axis. Calibrate the illustrated
// horizon of each sector independently. Their top margins contain sky only.
const sectors={east:.741,west:.785,centre:.733,north:.786}
const arc=Math.PI/2,steps=64,loader=new T.TextureLoader()
const pocket=matchMedia('(pointer:coarse)').matches
export function cityView(scene,redraw,bankDistance=null){
 const model=new T.Group()
 model.name='Baghdad · upper views'
 model.visible=false
 scene.add(model)
 const order=bankDistance?['centre','east','north','west']:['north','east','centre','west']
 const phase=bankDistance?-.127:.128
 const dusk={value:0}
 let pending=false,retry=0,anchor=null
 async function load(){
  if(pending||performance.now()<retry)return
  pending=true
  try{
   const maps=await Promise.all(order.map(id=>loader.loadAsync(new URL('./data/baghdad-'+id+'.webp',import.meta.url).href)))
   for(let i=0;i<4;i++){
    const map=maps[i],next=maps[(i+1)%4]
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=pocket?1:2
    const g=new T.BufferGeometry(),ix=[],uv=[]
    for(let j=0;j<=steps;j++){
     uv.push(j/steps,0,j/steps,1)
     const k=j*2
     if(j)ix.push(k-2,k,k+1,k-2,k+1,k-1)
    }
    g.setAttribute('position',new T.BufferAttribute(new Float32Array((steps+1)*6),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
    const mat=new T.ShaderMaterial({
     uniforms:{imageA:{value:map},imageB:{value:next},line:{value:new T.Vector2(sectors[order[i]],sectors[order[(i+1)%4]])},dusk},
     side:T.DoubleSide,depthWrite:true,transparent:true,forceSinglePass:true,toneMapped:false,
     vertexShader:`
      varying vec3 relative;
      varying float along;
      void main(){
       along=uv.x;
       vec4 world=modelMatrix*vec4(position,1.);
       relative=world.xyz-cameraPosition;
       gl_Position=projectionMatrix*viewMatrix*world;
      }`,
     fragmentShader:`
      varying vec3 relative;
      varying float along;
      uniform sampler2D imageA, imageB;
      uniform float dusk;
      uniform vec2 line;
      void main(){
       float slope=atan(relative.z,length(relative.xy));
       float sky=smoothstep(.064,.139,slope);
       if(sky>.999)discard;
       // At lower windows use just the distant portion. Keep the skyline
       // at eye level as the lift changes floor. Draw opaque roofs all the
       // way down to the surveyed neighbourhood.
       float t=1.34*slope/(1.+.745*max(0.,-slope));
       float u=.952*along+.048;
       vec3 c=texture2D(imageA,vec2(u,line.x+t)).rgb;
       if(u>.952){
        vec3 b=texture2D(imageB,vec2(u-.952,line.y+t)).rgb;
        float edge=.974+.006*sin(96.*t)+.003*cos(182.*t);
        float feather=mix(.002,.014,smoothstep(-.05,.01,slope));
        c=mix(c,b,smoothstep(edge-feather,edge+feather,u));
       }
       c=mix(c,vec3(.58,.65,.73),.046+.067*smoothstep(-.3,.02,slope));
       c*=mix(vec3(1.),vec3(.89,.588,.447),dusk);
       gl_FragColor=vec4(c,1.-sky);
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
  anchor=eye.clone()
  // A stationary shell gives parallax to the nearer buildings and rows
  // of palms. Push it all the way behind the water in river directions.
  const radius=bankDistance?98:Math.max(157,eye.z*.866)
  for(let i=0;i<4;i++){
   const p=model.children[i].geometry.attributes.position
   for(let j=0;j<=steps;j++){
    const a=(i-.5+j/steps)*arc+phase,dx=Math.sin(a),dy=Math.cos(a)
    const r=bankDistance?bankDistance(eye,dx,dy,radius):radius
    const x=eye.x+r*dx,y=eye.y+r*dy
    p.setXYZ(2*j,x,y,-5)
    p.setXYZ(2*j+1,x,y,eye.z+.20*r)
   }
   p.needsUpdate=true
  }
 }
 return (eye,active,evening=false)=>{
  if(active&&!model.children.length)load()
  model.visible=active&&model.children.length===4
  if(!model.visible)return false
  dusk.value=evening?1:0
  if(!anchor||Math.abs(eye.z-anchor.z)>3||Math.hypot(eye.x-anchor.x,eye.y-anchor.y)>(bankDistance?30:55))project(eye)
  return true
 }
}
