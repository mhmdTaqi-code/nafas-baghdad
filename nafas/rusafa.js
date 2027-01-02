// Looking upstream along the Rusafa bank. Keep the surveyed landmark line,
// bridge decks, Qishla and book market in the original scene at every distance.
import {sequence} from './distance.js'
import * as T from 'three'
import {edge} from './riveredge.js'
import {atlasMesh} from './relief.js'
import {coverage,crossing} from './shoreline.js'
const {sin,cos}=Math

// Low arcades, the trees immediately above the quay, and higher silhouettes
// occupy separate positions in plan. Panels follow the river (not the viewer).
const lots=[
 [474,562,17,false],[552,639,15,true],[630,710,14.8,false],
 [701,804,19,true],[793,886,16.5,false],[877,954,14,false],
 [945,1040,16.7,true],[1030,1123,18,false],[1113,1201,16,true],
 [-1250,-1134,19,false],[-1146,-1049,16,true],[-1061,-947,18,true],[-957,-840,19,false]
]
function compose(scene,city,palms){
 const row=new T.Group()
 row.name='جانب الرصافة · المشهد البعيد'
 let seed=8500714
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const far=atlasMesh(row,city,'الخط الخلفي للمدينة',-14,.19)
 const line=atlasMesh(row,city,'المحال والشناشيل',-10,.054)
 const crowns=atlasMesh(row,palms,'حدائق الواجهة النهرية',-7,.022)
 function add(batch,a,b,h,crop,mirror,loc,scale,left=3,right=1532){
  const path=[],n=Math.ceil((b-a)*.62)
  for(let i=0;i<=n;i++){
   const t=i/n,x=a+(b-a)*t,[y,shade]=loc(x)
   path.push([x,y,-.48,h-.48,mirror?1-t:t,shade])
  }
  batch.strip(path,crop,left,right,scale)
 }
 // The office blocks sit a street or more behind the historic two-storey row.
 for(const [a,b,h,l,r,flip] of [
  [-1290,-1085,43,0,1536,true],[-1114,-958,33,0,1536,false],
  [-982,-795,49,363,1536,false],[-824,-576,46,0,1536,true],
  [465,671,39,0,1536,false],[643,785,36,443,1535,true],
  [769,975,45,0,1536,false],[950,1138,40,0,1536,true],[1112,1342,38,0,1536,false],
  [1313,1510,35,0,1536,true],[1481,1662,32,0,1536,false],
  [1638,1866,38,0,1536,true],[1832,2089,51,0,1536,false],
  [-1923,-1680,47,0,1536,true],[-1713,-1469,46,0,1536,false],[-1497,-1255,41,0,1536,true]
 ]){
  const set=a===-824?211:80+next()*59
  add(far,a,b,h,[88,510],flip,x=>[edge(x)+set+3*sin(.068*x),.98],.97,l,r)
 }
 for(const [a,b,h,flip] of lots){
  const back=x=>edge(x)+26+1.16*sin(x*.18)+2.67*cos(x*.043)
  add(line,a,b,h,[640,1022],flip,x=>[back(x),.95+.05*sin(.68*x)],.902+next()*.14)
 }
 for(const [start,stop] of [[476,1630],[-1542,-844]]){
  let x=start,index=0
  while(x<stop-18){
   const w=Math.min(stop-x,27+next()*56),set=7+next()*8
   const top=index%3===1,h=Math.min(w*.276,8.2+next()*5.9)
   add(crowns,x,x+w,h,top?[275,528]:[0,258],next()<.5,
    u=>[edge(u)+set+sin(.37*u)*.77+cos(.12*u)*1.14,.935+.075*sin(.51*u)],.91+next()*.13)
   x+=w*(.78+next()*.61)
   index++
  }
 }
 far.finish();line.finish();crowns.finish()
 row.visible=false
 scene.add(row)
 return row
}

export function rusafa(scene,redraw){
 const loader=new T.TextureLoader(),atlas={value:null},amount={value:0}
 const change=crossing()
 let layers,loading=false
 async function request(){
  loading=true
  try{
   const [city,trees]=await sequence(['rusafa-elevations','bank-detail'],name=>loader.loadAsync('data/'+name+'.webp'))
   for(const t of [trees,city]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}
   layers=compose(scene,city,trees);atlas.value=city
   redraw(false)
  }catch(e){console.warn('Using mapped Rusafa blocks',e)}
 }
 function tick(pos,east,walk){
  const d=edge(pos.x)-pos.y
  if(walk&&!loading&&d>10)request()
  if(!layers||!east)return false
  const k=change(d,walk)
  amount.value=k
  coverage(layers,k,true)
  coverage(east,k,false)
  return k>0&&k<1
 }
 function reflect(p){
  const shader=lots.map(([a,b,h,flip])=>{
   const slope=(edge(b)-edge(a))/(b-a),c=edge(a)+26-a*slope
   return 'if(eX>'+a.toFixed(1)+'&&eX<'+b.toFixed(1)+'){\n'+
   ' float range=('+c.toFixed(2)+'-tigrisP.y+('+slope.toFixed(6)+')*tigrisP.x)/max(.08,vr.y-('+slope.toFixed(6)+')*vr.x);\n'+
   ' float u=(tigrisP.x+range*vr.x-('+a.toFixed(1)+'))/'+(b-a).toFixed(1)+';\n'+
   ' float v=(range*vr.z-4.02)/'+h.toFixed(2)+';\n'+
   ' vec4 col=texture2D(rusafaAtlas,vec2('+(flip?'1.-u':'u')+',.002+clamp(v,.0,1.)*.373));\n'+
   ' vec3 bank=mix(vec3(.17,.123,.093),col.rgb,smoothstep(-.15,.05,v));\n'+
   ' float opacity=col.a*smoothstep(0.,.056,min(u,1.-u))*(1.-smoothstep(.87,.995,v));\n'+
   ' outgoingLight=mix(outgoingLight,.056+bank*.76,rFade*opacity*.53);\n}'
  }).join('\n')
  p.uniforms.rusafaAtlas=atlas;p.uniforms.rusafaFade=amount
  p.fragmentShader='uniform sampler2D rusafaAtlas; uniform float rusafaFade;\n'+p.fragmentShader.replace('/* mirrored city */',`
   if (waterEye.y<-.055 && rusafaFade>.001) {
    vec3 vr=reflect(-waterEye,normalize(vec3(ripple*vec2(.54,.35),1.)));
    float eX=tigrisP.x+vr.x*max(0.,(-99.-.055*tigrisP.x-tigrisP.y)/max(.08,vr.y+.055*vr.x));
    float rFade=rusafaFade*(1.-smoothstep(.25,.91,waterEye.z));
    ${shader}
   }
   /* mirrored city */`)
 }
 return {tick,reflect}
}
