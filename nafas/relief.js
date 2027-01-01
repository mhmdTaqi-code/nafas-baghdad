import * as T from 'three'
import {shore} from './quay.js'
import {batch,group} from './kit.js'

// Side-lit elevation samples for the nearest bank. Units are metres, the
// coordinates below are texture pixels, not survey or property dimensions.
const W=1536,H=1024
const crops=[[0,258],[275,528],[557,800],[839,1004]]
const reaches=[
 [-626,0,69,11,6],[-548,1,62,10,10],[-463,0,58,10,5],[-392,1,74,13,8],
 [-331,0,68,12,13],[-272,1,54,9,6],[-218,0,55,10,11],[-153,1,65,10,7],
 [-84,0,68,12,5],[-40,1,46,8,12],[33,0,80,13,9],[98,1,62,11,6],
 [177,0,77,13,9],[247,1,71,12,12],[313,0,52,9,6],[382,1,60,9,7],
 [470,0,81,14,11],[573,1,81,14,6],[654,0,82,15,8]
]
// Each façade panel is on an actual recessed or projecting front with
// perpendicular returns. No camera-facing sprites. Stable under lateral motion.
const homes=[
 [-485,16,1,.96],[-429,17,4,1.11],[-361,21,2,.84],[-289,18,0,1.09],[-243,21,3,.93],
 [-184,16,0,1],[-119,18,1,.95],[-72,20,3,.84],[-9,19,4,1.1],[60,16,0,.92],
 [138,18,2,1.15],[207,18,0,.91],[279,22,4,.96],[353,19,2,1.07],[454,17,3,.95]
]
const slices=[[94,322],[342,537],[694,922],[928,1196],[1215,1450]]
const tint=[0xc8af8b,0xba9668,0xd4b998,0xb28c65,0xd2b182]
const sz=Math.sin,cz=Math.cos
export function atlasMesh(parent,tex,name,order,haze){
 const xyz=[],uv=[],ix=[],rgb=[],margin=[]
 function strip(p,rect,left=6,right=1530,level=1){
  const [top,bottom]=rect
  for(let i=0;i<p.length;i++){
   const [x,y,base,high,q,shade=1]=p[i],j=xyz.length/3
   xyz.push(x,y,base,x,y,high)
   const u=(left+(right-left)*q)/W
   const alpha=order<-6?Math.min(1,Math.min(q,1-q)*16):1
   margin.push(alpha,alpha)
   uv.push(u,1-bottom/H,u,1-top/H)
   const c=shade*level
   rgb.push(c*.68,c*.66,c*.657,c,c,c*.98)
   if(i)ix.push(j-2,j-1,j+1,j-2,j+1,j)
  }
 }
 function finish(){
  if(!ix.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(ix)
  geo.setAttribute('bankEdge',new T.Float32BufferAttribute(margin,1))
  const mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide,transparent:true,forceSinglePass:true,alphaTest:.037,depthWrite:false,toneMapped:false})
  mat.customProgramCacheKey=()=>'bank-detail-v1-'+haze
  mat.onBeforeCompile=p=>{
   p.vertexShader='attribute float bankEdge; varying float bankEnd;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bankEnd=bankEdge;')
   p.fragmentShader='varying float bankEnd;\n'+p.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.a*=smoothstep(.002,.92,bankEnd);
    float veil=${haze.toFixed(4)}+smoothstep(48.,355.,vFogDepth)*.086;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.424,.351),veil);
   `)
  }
  const el=new T.Mesh(geo,mat)
  el.name=name;el.renderOrder=order;parent.add(el)
 }
 return {strip,finish}
}
function gardenWall(wall,rnd){
 for(const [j,[center,type,width,height,back]] of reaches.entries()){
  const curve=[],mirror=j%3===1
  for(let i=0;i<=44;i++){
   const t=i/44,x=center+width*(t-.5)
   const y=shore(x)-back+1.42*cz(x*.19)+.58*sz(.33*x)
   curve.push([x,y,-.28,height-.28,mirror?t:1-t,1.022+.079*sz(x*.37)])
  }
  wall.strip(curve,crops[type],6,1530,.90+.135*rnd())
 }
 wall.finish()
}

function houses(parent,front,rnd){
 const k=batch(parent)
 for(const [x,back,first,scale] of homes){
  let X=x-17*scale
  for(let j=0;j<4;j++){
   const house=(first+j)%5
   const [left,right]=slices[house],width=(right-left)*.036*scale*(.96+.11*rnd())
   const h=(7.4+rnd()*1.86)*scale
   const c=X+width/2,y=shore(c)-back-4*rnd(),depth=8.1+rnd()*4.3
   k.box(c,y-depth/2-.06,h*.5-.19,width-.035,depth,h-.07,tint[house])
   k.box(c,y-depth*.5,h-.2,width+.047,depth+.17,.16,0xc8b48e)
   front.strip([[X,y,-.15,h-.07,1],[X+width,y,-.15,h-.07,0]],[571,799],left,right,.86+.26*rnd())
   // Project the upper timber screens with an actual sill and side boards.
   if(house!==1&&house!==3){
    k.box(c,y+.17,h*.40,width+.025,.46,.152,0xc7b897)
   }else{
    const w=width*(house===1?.72:.60),u=c+width*(house===1?-.015:.066)
    k.box(u,y+.34,h*.68,w,.733,h*.39,0x644935)
    k.box(u,y+.42,h*.485,w+.25,.96,.152,0x58402f)
    k.box(u,y+.42,h*.882,w+.22,.96,.12,0x785a3e)
    front.strip([[u-w/2,y+.74,h*.49, h*.89,1],[u+w/2,y+.74,h*.49,h*.89,0]],[596,695],house===1?385:998,house===1?517:1129,1.15)
   }
   if(j===first%4){
    k.box(c-.31,y-3.72,h+.46,width*.41,3.16,1.77,0xc2ad8e)
    k.disk(c+1.64,y-4.19,h+.34,.96,1.12,0xe1dbc9)
    k.box(c+.76,y-4.66,h+1.49,.056,.06,3.62,0x84664d)
   }
   X+=width
  }
 }
 k.finish()
 front.finish()
}
function cane(grass,rnd){
 for(let x=-861;x<848;){
  const w=4+rnd()*14.2
  x+=w*.69+Math.pow(rnd(),2)*9
  if(Math.abs(x-40)<18||Math.abs(x-413)<12||Math.abs(x+525)<14)continue
  const t=rnd()*.68,h=.64+.034*w+.93*rnd(),back=rnd()*1.38
  const row=[],mirror=rnd()<.5
  for(let i=0;i<=15;i++){
   const a=i/15,u=x+w*(a-.5)
   const y=shore(u)+10.32+1.15*cz(u*.085)+.57*sz(u*.047)+back+.4*sz(u*.98)
   const z=-4.7
   row.push([u,y,z,z+h*(.87+.16*cz(u*.66))*Math.min(1,(a+.04)*4,(1.04-a)*4),mirror?a:1-a])
  }
  grass.strip(row,crops[3],16+t*1240,502+t*1240,.73+rnd()*.32)
 }
 grass.finish()
}
export function relief(sheets,texture){
 let seed=132486
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bank=group(sheets);bank.name='الشوّاكة · عمق الضفة'
 gardenWall(atlasMesh(bank,texture,'أشجار الضفة',-4,.014),rnd)
 houses(bank,atlasMesh(bank,texture,'واجهات الشوّاكة',-5,.036),rnd)
 cane(atlasMesh(bank,texture,'قصب دجلة',-3,.018),rnd)
 return bank
}
