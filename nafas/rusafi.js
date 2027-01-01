import {bronzeCast} from './cast.js'
// Static bronze monument. The inscription face, marble steps, alternating
// flags and three-arm street lights are based on the site's field photos.
// Geometry is an original small-scale study, not a photogrammetric scan.
import * as T from 'three'
import {group,batch,metal,stone,sign} from './kit.js'
const tau=Math.PI*2
const pale=0xe8e2d3,lip=0xc8bdab,tarnish=0x494138,iron=0x393e3b
const rodColour=0xa69b81
const square=new T.CylinderGeometry(.5,.5,1,88).rotateX(Math.PI/2)
const stroke=new T.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2)
function monument(plaza){
 const foot=group(plaza,0,7.95,0,.153)
 const k=batch(foot),{box,rod}=k
 // A stepped eight-faceted stone drum, narrow at the inscription.
 const points=[],uv=[],index=[]
 const courses=[[.16,2.89,2.25],[.32,2.89,2.25],[.32,2.62,2.08],[.51,2.62,2.08],[.51,2.36,1.93],[.69,2.36,1.93],[.69,2.10,1.78],[.91,2.10,1.78],[1,1.85,1.52],[1.16,1.76,1.48],[4.63,1.68,1.42],[4.88,1.56,1.29],[4.97,1.49,1.27],[4.97,0,0]]
 function row([z,x,d]){
  return [[-.68*x,-d],[.68*x,-d],[x,-d*.61],[x,d*.64],[x*.68,d],[-x*.68,d],[-x,d*.64],[-x,-d*.61]].map(p=>[...p,z])
 }
 for(let j=1;j<courses.length;j++){
  const a=row(courses[j-1]),b=row(courses[j])
  for(let t=0;t<8;t++){
   const m=points.length/3,n=(t+1)%8
   points.push(...a[t],...a[n],...b[n],...b[t])
   uv.push(0,0,1,0,1,1,0,1);index.push(m,m+1,m+2,m,m+2,m+3)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(index);g.computeVertexNormals()
 const drum=new T.Mesh(g,new T.MeshStandardMaterial({color:0xe5e0d6,roughness:.59}))
 drum.castShadow=drum.receiveShadow=true;foot.add(drum)
 for(let i=0;i<3;i++)for(const s of [-1,1]){
  const x=1.575-i*.031
  box(s*x,.09,2.91,.135,2,3.62,pale)
 }
 for(let i=0;i<3;i++)box(0,0,1.23+i*1.14,2.39,2.974-.04*i,.014,lip)
 sign(foot,0,-1.488,3.98,2.13,.62,'معروف الرصافي','',0,'#e3ddd1','#38342e')
 sign(foot,0,-1.503,3.46,1.57,.33,'١٨٧٥   –   ١٩٤٥','',0,'#e3ddd1','#5e5040')
 box(0,0,5,2.67,2.1,.103,lip);box(0,0,5.084,2.32,1.74,.083,tarnish)
 k.finish()
 // Sculpt the silhouette with closed, tapered sections. The coat front
 // and arm lie over the fitted waistcoat, and one shoe is advanced.
 const {loft,face,finish}=bronzeCast()
 const coat=0x393a35,edges=0x574d3e,skin=0x514a3f,trousers=0x43423b
 for(const s of [-1,1]){
  const X=.235*s,Y=.106*s
  loft([[0,X,Y-.135,.16,.344],[.055,X,Y-.135,.181,.35],[.14,X,Y-.128,.172,.33],[.215,X,Y,.14,.196]],0x302e29)
  loft([[.139,X,Y,.178,.20],[.235,X,Y,.187,.222],[.29,X,Y,.156,.16],[.8,X*.95,Y,.168,.196],[1,X*.94,Y-.036,.192,.207],[1.16,X*.94,Y-.045,.206,.204],[1.56,X*.94,Y*.79,.237,.252],[2.18,X*.92,Y*.53,.25,.292]],trousers,16,.051)
 }
 loft([[1.81,0,0,.48,.323],[2.14,0,0,.483,.317],[2.36,0,-.025,.45,.315],[2.63,0,.01,.469,.361],[2.88,0,.022,.51,.358],[3.20,0,.026,.525,.288],[3.31,0,0,.195,.181]],coat)

 for(const s of [-1,1]){
  loft([[1.7,s*.377,.021,.202,.35,.03*s],[1.92,s*.351,.012,.215,.375],[2.15,s*.321,.01,.205,.371],[2.56,s*.285,.003,.225,.355],[2.93,s*.317,0,.217,.35],[3.16,s*.381,.015,.241,.259,-.036*s],[3.26,s*.327,.04,.179,.214]],coat)
  const a=[.22*s,-.282,3.275],b=[.285*s,-.348,3.0],c=[.065*s,-.377,2.49],d=[.206*s,-.378,2.95]
  face(a,b,c,edges);face(a,d,c,0x4d493c)
 }
 loft([[2.54,-.022,-.348,.051,.022],[2.72,-.013,-.364,.093,.032],[3.16,0,-.259,.046,.019],[3.205,0,-.261,.083,.063]],0x605445)
 loft([[1.76,-.658,-.176,.064,.078],[1.94,-.678,-.165,.103,.096],[2.09,-.671,-.126,.091,.09]],skin,12)
 loft([[2,-.68,-.13,.153,.18],[2.13,-.684,-.097,.158,.169],[2.47,-.654,.02,.147,.173],[2.56,-.654,.017,.183,.179],[2.94,-.573,.018,.18,.207],[3.17,-.527,.017,.162,.16],[3.23,-.47,.015,.109,.134]],coat)
 loft([[2.55,.705,-.075,.144,.136],[2.64,.679,-.049,.184,.208],[2.79,.635,.041,.173,.214],[3.03,.562,.033,.187,.205],[3.16,.516,.023,.162,.183],[3.245,.412,.013,.109,.124]],coat)
 loft([[2.624,.662,-.149,.106,.235],[2.699,.493,-.263,.305,.179],[2.79,.448,-.337,.31,.165],[2.874,.389,-.363,.2,.075]],0x44433b)
 loft([[2.699,.166,-.37,.091,.062],[2.749,.115,-.417,.158,.071],[2.843,.084,-.433,.155,.068],[2.93,.07,-.426,.071,.053]],skin)
 loft([[3.16,0,.033,.168,.188],[3.464,-.013,-.031,.148,.176]],skin)
 loft([[3.326,-.015,-.156,.118,.144],[3.382,-.018,-.128,.181,.222],[3.511,-.03,-.095,.217,.239],[3.596,-.041,-.084,.209,.221],[3.67,-.043,-.079,.225,.26],[3.77,-.057,-.052,.232,.239],[3.872,-.056,-.053,.18,.194],[3.935,-.053,-.031,.065,.088]],skin,20,.012)
 loft([[3.695,-.04,.033,.241,.174],[3.805,-.041,-.001,.232,.193],[3.882,-.046,-.019,.189,.186],[3.954,-.05,-.043,.076,.086]],coat)
 loft([[3.491,-.057,-.313,.066,.052],[3.55,-.059,-.342,.051,.075],[3.696,-.059,-.303,.034,.029]],0x635647,10)
 for(const s of [-1,1]){
  const x=s*.217-.032
  loft([[3.495,x,-.055,.024,.05],[3.577,x,-.035,.048,.052],[3.638,x,-.05,.036,.042]],skin,9)
  loft([[3.424,s*.057-.055,-.334,.061,.025,-.017*s],[3.458,s*.059-.055,-.343,.074,.03,-.018*s],[3.502,s*.033-.055,-.331,.058,.025]],0x302f28,10)
  loft([[3.608,s*.099-.051,-.294,.053,.023],[3.627,s*.1-.052,-.295,.071,.031],[3.65,s*.103-.046,-.278,.063,.021]],0x2e302d,10)
 }
 const statue=finish()
 statue.position.set(0,0,5.118);statue.scale.setScalar(1.145);statue.rotation.z=.103
 statue.castShadow=statue.receiveShadow=true;statue.name='معروف الرصافي · دراسة النصب';foot.add(statue)
 return foot
}

function flag(){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=512
 const p=canvas.getContext('2d')
 for(const [i,c] of ['#b92727','#fcf8eb','#1c1d1f'].entries()){p.fillStyle=c;p.fillRect(0,i*512/3,768,172)}
 p.fillStyle='#126839';p.textAlign='center';p.direction='rtl';p.font='bold 123px Plex, Arial'
 p.fillText('الله أكبر',386,291)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}

export function rusafi(scene){
 const plaza=group(scene,-522.1,229.6)
 plaza.name='ساحة الرصافي · المأمون'
 const floor=batch(plaza)
 floor.box(0,0,.065,23.78,33.47,.226,0xbfb59f,0,stone,square)
 floor.box(0,0,.16,23.16,32.92,.061,0xccc0ac,0,stone,square)
 floor.box(0,7.95,.2,7.53,7.53,.08,lip,0,stone,square)
 for(let i=0;i<100;i++){
  const a=tau*i/100,b=tau*(i+1)/100
  floor.rod(11.65*Math.cos(a),16.48*Math.sin(a),.096,11.65*Math.cos(b),16.48*Math.sin(b),.096,.206,i%2?0xc2baab:0x988c7a,stone,true)
 }
 const close=group(plaza),k=batch(close),{box,disk,rod}=k
 for(let i=0;i<29;i++){
  const y=(i-14)*1.09,w=2*Math.sqrt(Math.max(0,1-(y/16.28)**2))*11.43
  box(0,y,.19,w,.014,.015,0x9a8c79)
 }
 for(let i=-10;i<=10;i++){
  const x=i*1.09,d=2*Math.sqrt(Math.max(0,1-(x/11.34)**2))*16.28
  box(x,0,.19,.017,d,.016,0xa39882)
 }
 const silk=flag()
 for(const s of [-1,1]){
  const x=s*5,y=6.8
  disk(x,y,4.23,.103,8.13,rodColour,metal);disk(x,y,.53,.221,.66,tarnish)
  k.ball(x,y,8.37,.207,.207,.207,0x99865a,metal)
  const g=new T.PlaneGeometry(1,1,18,6),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   const u=g.attributes.uv.getX(j),v=g.attributes.uv.getY(j)
   const a=u*8.3+v*.95+s*.55
   p.setXYZ(j,2.24*u,u*(.32*Math.sin(a)+.11*Math.sin(a*2.3)),(v-1)*1.44-u*.47+.14*u*Math.sin(a+.25))
  }
  g.computeVertexNormals()
  const cloth=new T.Mesh(g,silk);cloth.rotation.z=.43;cloth.position.set(x,y,8.24);cloth.castShadow=true;close.add(cloth)
  for(const [X,Y]of [[s*7.4,3.6],[s*6.9,-8]]){
   disk(X,Y,5.42,.148,10.57,iron)
   disk(X,Y,.615,.294,.838,iron)
   for(let i=0;i<3;i++){
    const a=i*tau/3+.236,dx=Math.cos(a),dy=Math.sin(a)
    rod(X,Y,10.47,X+dx*1.34,Y+dy*1.34,10.83,.056,iron)
    box(X+dx*1.34,Y+dy*1.34,10.856,.76,.395,.108,iron,a)
    box(X+dx*1.34,Y+dy*1.34,10.8,.665,.34,.057,0xf6ead3,a)
   }
  }
 }
 function zebra(x,y,a,n){
  for(let i=-n;i<=n;i++)box(x+Math.sin(a)*i*.805,y-Math.cos(a)*i*.805,.054,2.92,.38,.006,0xe8dfc8,a)
 }
 zebra(28.8,-20,-.23,4);zebra(-.58,35.6,Math.PI*.5,7)
 zebra(-30.68,-2,.096,4)
 floor.finish();k.finish()
 const statue=monument(plaza)
 return c=>{
  const d=plaza.position.distanceTo(c.position)
  // Keep the silhouette, pedestal and flags together even on the complete city view.
  plaza.visible=d<2400;close.visible=d<1320;statue.visible=plaza.visible
 }
}
