import {photographs,projection} from './distance.js'
import * as T from 'three'
import {edge} from './riveredge.js'
import {shore,line} from './quay.js'
import {batch,group,stone,metal} from './kit.js'
import {coverage,crossing} from './shoreline.js'
import {relief} from './relief.js'
const {cos,sin,PI}=Math
const sq=x=>x*x
// Reconstructed views. From Rusafa +X appears on the LEFT looking across.
// Overlapping, staggered curved elevations behind the mapped bank, not a sky box.
// Each run = limits along the river, image, vertical metres, setback, flip.
const runs=[
 [-1070,-809,2,44,38,true],[-838,-625,4,32,13,false],
 [-640,-414,1,45,24,false],[-433,-249,3,37,11,true],
 [-266,-94,2,39,23,false],[-115,53,4,30,12,false],
 [34,238,3,38,23,false],[224,414,1,42,12,false],
 [397,607,2,41,23,true],[590,803,4,34,14,true],[790,1030,3,39,24,false]
]
// All seams follow the same continuously interpolated rear alignment. At
// glancing angles an offset at a seam used to cut a window into the sky.
function rear(x){return shore(x)-41+2.5*sin(x*.059)+2.72*cos(x*.034)}
function screens(parent,images){
 const sheets=group(parent);sheets.name='الشواكة · واجهة تقريبية بعيدة'
 const distant=[]
 for(let x=-1350,i=0;x<1160;x+=243,i++)distant.push([x,x+280,[1,3,2,4][i%4],[49,60,55,57][i%4],145,i%3===1])
 for(const [a,b,id,h,back,flip] of [...distant,...runs]){
  const far=back>100
  const p=[],uv=[],ix=[]
  const low=id===1?.060:.013
  const count=Math.ceil((b-a)*.29)
  for(let i=0;i<=count;i++){
   const t=i/count,x=a+(b-a)*t,u=flip?t:1-t
   const y=rear(x)-(far?104:0)+(back%2)*.04
   p.push(x,y,-.77,x,y,h-.77)
   uv.push(u,low,u,1)
   const j=i*2
   if(i)ix.push(j-2,j-1,j+1,j-2,j+1,j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
  const m=new T.MeshBasicMaterial({map:images[id-1],transparent:true,depthWrite:false,alphaTest:.015,toneMapped:false})
  m.customProgramCacheKey=()=>'karkh-elevation-'+far
  m.onBeforeCompile=prog=>{
   prog.fragmentShader=prog.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float side=min(vMapUv.x,1.-vMapUv.x);
    // Fade the street base only. Leave rooflines crisp against the sky.
    diffuseColor.a*=smoothstep(.001,.039,side);
    float trim=smoothstep(.001,.07,side);
    diffuseColor.a*=1.-smoothstep(.33,.66,vMapUv.y-.53*trim);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.458,.396),${far?'.226':'.072'}+.11*smoothstep(52.,372.,vFogDepth));
   `)
  }
  const o=new T.Mesh(g,m)
  o.renderOrder=far?-12:back>17?-9:-8
  sheets.add(o)
 }
 return sheets
}
// Billboards are disabled from above and from the Karkh pavement. High
// views and crossings retain the actual 3D buildings all the way inland.
function skyline(scene,redraw){
 const amount={value:0},maps=[1,2,3,4].map(i=>({value:null}))
 const change=crossing()
 let sheets,layers,loading=false
 async function request(){
  loading=true
  try{
   const tex=await photographs(scene,maps,(_,i)=>'data/karkh-'+(i+1)+'.webp',2)
   tex.forEach((t,i)=>{maps[i].value=t})
   sheets=screens(scene,tex)
   sheets.visible=false
   redraw(false)
   const [image]=await photographs(scene,['data/bank-detail.webp'],src=>src,4)
   const detail=relief(scene,image),context=projection(scene)
   // Prepare the crossing shader off screen before publishing this layer.
   coverage(detail,1,true);detail.visible=false
   if(context?.gpu.extensions.has('KHR_parallel_shader_compile')){
    await context.gpu.compileAsync(detail,context.camera,scene)
   }
   layers=detail
   redraw(false)
  }catch(e){console.warn('Using mapped Karkh blocks',e)}
 }
 function tick(pos,west,walk){
  const d=pos.y-shore(pos.x)
  if(walk&&!loading&&d>12&&(pos.z>7||pos.y<edge(pos.x)+110))request()
  if(!sheets||!west)return false
  const k=change(d,walk)
  amount.value=k
  coverage(sheets,k,true)
  if(layers)coverage(layers,k,true)
  coverage(west,k,false)
  return k>0&&k<1
 }
 return {amount,maps,tick}
}
function embankment(scene,stoneMap){
 const xyz=[],uv=[],indices=[],verts=new Set(line.map(p=>p[0]))
 for(let x=-1070;x<1020;x+=3)verts.add(x)
 const ramp=x=>Math.max(0,1-Math.abs(x-40)/14)
 let base=0
 for(const x of [...verts].sort((a,b)=>a-b)){
  const y=shore(x)
  const reach=10.85+1.15*cos(x*.085)+.57*sin(x*.047)-.94*ramp(x)
  for(const [u,v] of [[-.48,-.098],[.21,-.098],[.45,-.38],[reach,-4.86]]){
   xyz.push(x,y+u,v);uv.push(x,-v*2.51)
  }
  if(base)for(let k=0;k<3;k++){
   const m=base+k
   indices.push(m-4,m,m+1,m-4,m+1,m-3)
  }
  base+=4
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 const m=new T.MeshStandardMaterial({roughness:.93,color:0xb7a082})
 m.customProgramCacheKey=()=>'karkh-slope'
 m.onBeforeCompile=p=>{
  p.uniforms.quarry={value:stoneMap}
  p.vertexShader='varying vec2 runCoord;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrunCoord=uv;')
  p.fragmentShader='varying vec2 runCoord; uniform sampler2D quarry;\n'+p.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=runCoord;
    vec3 fleck=texture2D(quarry,q*.177).rgb;
    vec2 flag=q*vec2(1.36,2.1)+fleck.rg*.39;
    flag.x+=.5*mod(floor(flag.y),2.);
    vec2 edge=(.5-abs(fract(flag)-.5))/max(fwidth(flag),vec2(.01));
    float joint=1.-smoothstep(.14,1.,min(edge.x,edge.y));
    float wash=texture2D(quarry,q*vec2(.012,.071)).r;
    float buttress=1.-smoothstep(.014,.038,abs(fract(q.x*.061)-.5));
    float shade=sin(mod(floor(flag.x),57.)*13.61+cos(floor(flag.y)*11.3));
    diffuseColor.rgb*=.62*(.2+fleck)*(.46+wash)*1.75;
    diffuseColor.rgb*=1.-(.25*joint+.125*shade)*(1.-smoothstep(.24,1.73,length(fwidth(flag))));
    diffuseColor.rgb*=(1.-.71*smoothstep(9.57,11.47,q.y+wash*.74))*(1.-.32*buttress);
    diffuseColor.rgb*=.79+.23*texture2D(quarry,q*.93).r;
   `)
 }
 const slope=new T.Mesh(geo,m);slope.receiveShadow=true;slope.name='مسنّاة الكرخ'
 scene.add(slope)
}

function moorings(parent,rnd){
 const k=batch(parent),paint=[0x567684,0x796046,0x376663,0x626361,0xc3b387,0x855446],ivory=0xe3d9bc
 const xyz=[],rgb=[],indices=[],tint=new T.Color()
 function face(col,...p){
  const n=xyz.length/3
  tint.set(col)
  for(const pt of p){xyz.push(...pt);rgb.push(tint.r,tint.g,tint.b)}
  indices.push(n,n+1,n+2,n+2,n+3,n)
 }
 for(const x of [-411,-329,-217,-105,119,203,326]){
  const a=Math.atan((shore(x+8)-shore(x-8))/16),c=cos(a),s=sin(a),y=shore(x)+15.15
  const P=(u,v,z)=>[x+u*c-v*s,y+v*c+u*s,z-4.5]
  const box=(u,v,z,w,d,h,col)=>k.box(...P(u,v,z),w,d,h,col,a)
  const large=x===-329||x===119||x===-105
  const deck=large?16:8
  box(0,0,.12,deck,3.52,.57,0x534937)
  box(0,0,.44,deck+.036,3.6,.09,0xbc956e)
  for(let j=-deck/2+.1;j<deck/2;j+=2.36)for(const d of [-1.7,1.7])box(j,d,.49,.088,.088,1.81,0x635d4f)
  k.rod(...P(-1,-1.7,.34),...P(-1,-14.8,4.39),.065,0x715d49,metal,true)
  k.rod(...P(1,-1.7,.34),...P(1,-14.8,4.39),.065,0x715d49,metal,true)
  for(let j=0;j<=24;j++)box(0,-1.74-.551*j,.38+.166*j,2,.58,.145,0xb59775)
  if(large){
   for(let j=-7;j<7;j+=2.44)for(const d of [-1.62,1.62])box(j,d,1.6,.087,.087,2.5,0x5a584f)
   box(-.87,.23,1.55,6.09,2.91,2.21,0x999079)
   box(-.87,1.71,1.8,5.52,.037,.82,0x2c393e)
   box(-.8,0,2.86,13.65,3.81,.175,x>0?0x8a5e44:0xa7b6b6)
  }
  for(let l=0;l<(large?3:2);l++){
   const A=l===1?deck*.5+3.6:l===2?-deck*.5-3.33:0
   const B=l===0?3.14:2.05+rnd()
   const col=paint[Math.floor(rnd()*paint.length)],sz=.76+.32*rnd()
   const at=(i,j,q)=>P(A+i*sz,B+j*sz,q)
   const hull=[[-4.02,.84,.63],[-1,.91,.59],[2,.82,.65],[3.6,.44,.76],[4.45,.06,1.02]]
   for(let i=1;i<hull.length;i++){
    const [u,r,z]=hull[i-1],[v,R,h]=hull[i]
    for(const f of [-1,1]){
     face(col,at(.94*u,.65*r*f,-.14),at(.94*v,.65*R*f,-.14),at(v,R*f,h),at(u,r*f,z))
     face(ivory,at(u,r*f,z-.14),at(v,R*f,h-.14),at(v,R*f,h),at(u,r*f,z))
    }
    face(0x695744,at(u,-r,.26),at(u,r,.26),at(v,R,.26),at(v,-R,.26))
   }
   for(let n=-3;n<3;n+=1.6)box(A+n*sz,B,.53,.26,sz*1.53,.076,0xb28f6a)
   box(A-4*sz,B,.32,.13,sz*1.6,.62,col)
   box(A-4.11*sz,B,.69,.365,.37,.45,0x2d3739)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals()
 const hull=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 parent.add(hull);k.finish()
}

// Height and siting approximated from the bridge view, not a cadastral survey.
function mast(parent){
 const p=group(parent,-174,shore(-174)-18,-.18)
 const {box,rod,finish}=batch(p)
 const pt=(i,z)=>[cos(2*PI*i/3)*(.16+1.91*sq(1-z/48)),sin(2*PI*i/3)*(.16+1.91*sq(1-z/48)),z]
 for(let i=0;i<3;i++)for(let j=0;j<15;j++){
  const z=2.9*j,color=j>9&&j%4<2?0xaf6950:0x736c61
  rod(...pt(i,z),...pt(i,z+2.9),.136-j*.005,color,metal,true)
  rod(...pt(i,z),...pt(i+1,z),.067,color,metal,true)
  rod(...pt(i,z),...pt(i+1,z+2.9),.058,color,metal,true)
  rod(...pt(i+1,z),...pt(i,z+2.9),.045,color,metal,true)
 }
 box(0,0,44.8,.11,.11,3.6,0x9a8477)
 box(0,0,46.7,.173,.173,.21,0xbb5634)
 finish()
}
export function karkh(scene,stoneMap,redraw){
 const horizon=skyline(scene,redraw)
 let seed=81592
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 embankment(scene,stoneMap)
 const bank=group(scene)
 bank.name='الشواكة · المراسي والقصب'
 moorings(bank,rnd);mast(bank)
 return horizon
}

// Use the same run coordinates for reflections on the river and photo
// elevations. Reflect a perturbed ray into a local linear bank segment.
// No full-screen mirror, cube camera or additional scene pass on phones.
export function reflections(p,sky){
 const shader=runs.map(([a,b,id,h,back,flip],i)=>{
  const slope=(shore(b)-shore(a))/(b-a),intercept=shore(a)-slope*a
  return (i?'else ':'')+'if (bankX<'+(b-7).toFixed(1)+') {\n'+
  ' reachBank=('+ (intercept-41).toFixed(2)+'-tigrisP.y + ('+slope.toFixed(5)+')*tigrisP.x)/min(-.06,refDir.y-('+slope.toFixed(5)+')*refDir.x);\n'+
  ' shoreU=(tigrisP.x+reachBank*refDir.x-('+a.toFixed(2)+'))/'+(b-a).toFixed(1)+';\n'+
  ' shoreV=(reachBank*refDir.z-4.11)/'+h.toFixed(2)+';\n'+
  ' viewK=texture2D(karkh'+id+',vec2('+(flip?'shoreU':'1.-shoreU')+',max(0.,shoreV)*'+(id===1?'.942+.058':'.991+.009')+'));\n}'
 }).join('\n')
 const header=sky.maps.map((v,i)=>{p.uniforms['karkh'+(i+1)]=v;return 'uniform sampler2D karkh'+(i+1)+';'}).join('\n')
 p.uniforms.karkhFade=sky.amount
 p.fragmentShader=header+'\nuniform float karkhFade;\n'+p.fragmentShader.replace('/* mirrored city */',`
  if(waterEye.y>.09 && karkhFade>.001){
   vec3 refDir=reflect(-waterEye,normalize(vec3(ripple*vec2(.52,.33),1.)));
   float bankX=tigrisP.x + refDir.x*max(0.,(318.+.124*tigrisP.x+tigrisP.y)/max(.14,-refDir.y-.124*refDir.x));
   vec4 viewK;
   float reachBank,shoreU,shoreV;
   ${shader}
   vec3 west=mix(vec3(.23,.198,.164),viewK.rgb,smoothstep(-.17,.006,shoreV));
   float horizon=(1.-smoothstep(.28,.95,waterEye.z))*karkhFade*viewK.a;
   outgoingLight=mix(outgoingLight,.062+west*.78,horizon*.55);
  }
 `)
}
