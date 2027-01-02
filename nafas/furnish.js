import {groundHall} from './heritage-hall.js'
import * as T from 'three'
import {easedBlock,weave} from './craft.js'
import {canopyFootings} from './canopy-fix.js'
import {gallery} from './square.js'
import {basement} from './basement.js'
import {interiors} from './interiors.js'
import {lampReflection,wallContacts} from './daylight.js'
// A single draw per material per wing. Keep the footprint test at human height.
export function furnish(scene,plan=null,wood=null,redraw=()=>{}){
 const pine=0xba8554,walnut=0x714530,arm=0x382a22,brass=0xc4a068,upholstery=0x406664
 const lights=[],obstacles=[],instances=new Map(),blocks=new Map(),things=[]
 const glow=new T.MeshBasicMaterial({color:0xffedd0,toneMapped:false})
 const plain=new T.MeshStandardMaterial({roughness:.50,metalness:.05})
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.38,1,14).rotateX(Math.PI/2)
 // Spines stand against a closed back and rest on a solid shelf. Keep
 // only the two boards, spine and cut top, even at close range.
 const book=cube.clone()
 book.setIndex(Array.from(cube.index.array).filter((_,i)=>i<12||i>=18&&i<30))
 // A curved, creased leaf, pointed at the tip. Its two faces have
 // opposite winding so a planter still reads from the corridor behind.
 let leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([
   0,0,-.5, -.45,-.08,-.16, 0,-.2,-.11, .45,-.08,-.16,
   -.35,-.35,.26, 0,-.44,.27, .35,-.35,.26, 0,-.7,.5
 ],3))
 const blade=[0,2,1,0,3,2,1,2,5,1,5,4,2,3,6,2,6,5,4,5,7,5,6,7]
 leaf.setIndex([...blade,...blade.slice().reverse()])
 leaf=leaf.toNonIndexed();leaf.computeVertexNormals()
 const feet=[]
 const pad=easedBlock(true),board=easedBlock(false)
 const rug=new T.MeshStandardMaterial({roughness:.96})
 const rugFace=new T.PlaneGeometry()
 const leg=cube.clone()
 const legPos=leg.attributes.position
 for(let i=0;i<legPos.count;i++)if(legPos.getZ(i)<0){
  legPos.setXY(i,.69*legPos.getX(i),.69*legPos.getY(i))
 }
 leg.computeVertexNormals()
 function carpet(x,y,z,w,d,a=0){
  if(!plan)box(x,y,z+.009,w,d,1,0xffffff,a,false,rugFace,rug)
 }
 const v=new T.Object3D(),c=new T.Color()
 const cell=(x,y)=>Math.floor(x/5)*10000+Math.floor(y/5)
 const p=(x,y,a,u,w)=>[x+Math.cos(a)*u-Math.sin(a)*w,y+Math.sin(a)*u+Math.cos(a)*w]
 function obstacle(x,y,z,w,d,h,a,surveyed=false){
  const bound=.5*Math.hypot(w,d)+.32,b={x,y,l:z-h*.5,u:z+h*.5,w:w*.5+.22,d:d*.5+.22,c:Math.cos(a),s:Math.sin(a)}
  if(surveyed)b.surveyed=true
  obstacles.push(b)
  for(let i=Math.floor((x-bound)/5);i<=Math.floor((x+bound)/5);i++)
   for(let j=Math.floor((y-bound)/5);j<=Math.floor((y+bound)/5);j++){
    const key=i*10000+j
    if(!blocks.has(key))blocks.set(key,[])
    blocks.get(key).push(b)
   }
 }
 function blocked(x,y,z){
  const B=blocks.get(cell(x,y))
  if(B)for(const b of B){
   if(z+.2>=b.u||z+1.82<=b.l)continue
   const u=x-b.x,v=y-b.y
   if(Math.abs(u*b.c+v*b.s)<b.w&&Math.abs(v*b.c-u*b.s)<b.d)return true
  }
  return false
 }
 function box(x,y,z,w,d,h,color,a=0,solid=false,g=cube,m=plain,tilt=0){
  if(g===cube&&textiles.has(color)&&Math.min(w,d,h)>.068)g=pad
  if(solid)obstacle(x,y,z,w,d,h,a)
  if(plan&&g!==leaf&&w>.037&&d>.037&&Math.max(w,d)>.185&&m!==glow)
   (plan.parts??=[]).push({x,y,z,w,d,h,color,a,round:g===cyl||g.type==='CylinderGeometry'||g.type==='LatheGeometry'})
  const code=[Math.floor(x/42),Math.floor(y/44),Math.floor((z+.12)/4),g.id,m.id].join()
  let batch=instances.get(code)
  if(!batch){
   batch={g,m,items:[],bounds:new T.Box3(),mesh:null}
   instances.set(code,batch)
  }
  batch.items.push({x,y,z,w,d,h,color,a,tilt})
  // Enclose all rotations. Only the creased planter leaves tilt.
  const xy=tilt?w+d+h*.56:(w+d)*.51,dz=tilt?h*.5+d:h*.5
  batch.bounds.expandByPoint(v.position.set(x-xy,y-xy,z-dz))
  batch.bounds.expandByPoint(v.position.set(x+xy,y+xy,z+dz))
 }
 function seat(x,y,z,a=0){
  const at=(u,v,...args)=>box(...p(x,y,a,u,v),...args)
  for(const u of [-.214,.214])for(const v of [-.19,.19]){
   at(u,v,z+.213,.049,.049,.414,walnut,a,false,leg)
   at(u,v,z+.022,.036,.036,.044,brass,a)
   feet.push([...p(x,y,a,u,v),z,.146])
  }
  at(0,0,z+.417,.52,.49,.06,walnut,a,true,board)
  at(0,.012,z+.474,.496,.457,.082,upholstery,a,false,pad)
  for(const u of [-.212,.212])at(u,-.217,z+.561,.041,.044,.264,walnut,a)
  at(0,-.231,z+.765,.5,.055,.317,pine,a,false,board)
  at(0,-.188,z+.762,.464,.067,.269,upholstery,a,false,pad)
  at(0,-.261,z+.782,.359,.01,.013,brass,a)
 }
 function table(x,y,z,a=0,w=2,d=1){
  box(x,y,z+.727,w,d,.06,pine,a,true,board)
  box(x,y,z+.696,w-.027,d-.027,.009,brass,a)
  box(x,y,z+.673,w-.13,d-.1,.058,walnut,a)
  for(const i of [-1,1])for(const j of [-1,1]){
   const foot=p(x,y,a,i*(w*.5-.13),j*(d*.5-.11))
   box(...foot,z+.351,.069,.069,.642,walnut,a,false,leg)
   box(...foot,z+.035,.051,.051,.07,brass,a)
   feet.push([...foot,z,.19])
  }
 }
 const linen=[0x84623f,0xbd905c,0x246160,0x524839,0x5c6c6e,0xe0d0a7,0x9f462a,0xb99a7d,0x474334,0x776753]
 function bookcase(x,y,z,a=0,width=2.3){
  const at=(u,v,...args)=>box(...p(x,y,a,u,v),...args)
  at(0,.147,z+1.075,width-.106,.048,2.15,walnut,a)
  obstacle(x,y,z+1.075,width,.34,2.15,a)
  for(const u of [-1,1])at(u*(width/2-.027),0,z+1.075,.054,.34,2.15,pine,a)
  at(0,0,z+.018,width-.106,.324,.036,walnut,a)
  at(0,0,z+2.151,width+.025,.374,.052,pine,a,false,board)
  at(0,-.175,z+2.102,width-.106,.012,.012,brass,a)
  for(let i=0;i<=6;i++){
   at(0,-.023,z+.05+i*.344,width-.106,.300,.04,pine,a)
   if(!i||plan)continue
   const n=Math.floor((width-.14)/.079)
   for(let j=0;j<n;j++){
    const k=Math.abs(31*j+59*i+Math.round(5*x+y)+13*(j%7)**2)
    const h=.196+(k%13)*.008,u=(j+.5-n/2)*.079
    // Replace one spine per bay with a full-depth upright. Recess
    // some spines and leave room for a short horizontal stack.
    if(j===Math.floor(n/2)){
     at(u,-.025,z+.05+(i-.5)*.344,.069,.300,.305,pine,a)
    }else if((i+Math.floor(x))%3===0&&j>=n-5&&n>=14){
     if(j===n-5)for(let q=0;q<3;q++){
      at(u+.121,-.005,z+.095+(i-1)*.344+q*.05,.278-q*.014,.245,.05,linen[(k+q)%10],a)
     }
    }else at(u,-.018-(k%4)*.006,z+.070+(i-1)*.344+h/2,.075,.255,h,linen[k%10],a,false,book)
   }
  }
 }
 function planter(x,y,z){
  box(x,y,z+.305,.62,.62,.61,0xa8704c,0,true,cyl)
  box(x,y,z+.613,.65,.65,.07,0xc9966d,0,false,cyl)
  box(x,y,z+.565,.614,.614,.022,brass,0,false,cyl)
  box(x,y,z+.65,.6,.6,.01,arm,0,false,cyl)
  for(let i=0;i<18;i++){
   const a=i*2.4+x*.46,t=.12+i*.052,h=1.07-.03*i+.14*Math.sin(i*3.26),r=.064+.5*h*Math.sin(t)
   box(x+Math.sin(a)*r,y-Math.cos(a)*r,z+.625+.5*h*Math.cos(t),.152,.21,h,[0x46653b,0x375838,0x749152,0x5e803e][i%4],a,false,leaf,plain,t)
  }
 }
 function light(x,y,z,a=0,w=2,soffit){
  // Recessed fixtures meet the slab directly. Other fittings use
  // the surveyed soffit height for their own room or gallery.
  if(soffit!==undefined){
   for(const u of [-w*.37,w*.37])box(...p(x,y,a,u,0),(soffit+z)/2,.025,.025,soffit-z,arm)
  }
  lights.push({x,y,z,w,a})
  box(x,y,z+.042,w+.07,.112,.086,arm,a)
  box(x,y,z,w,.093,.016,0xffffff,a,false,cube,glow)
 }
 // Share the six architectural prints across all display frames. Trim
 // the UVs to the mat opening so wide views never stretch vertically.
 const prints=[['court',753],['square',761],['lane',715],['site',350],['terrace',408],['hall',878]]
 const printMaterials=new Map(),loader=new T.TextureLoader()
 function art(x,y,z,a=0,w=1.5,h=1,projection=false){
  if(plan){plan.art.push([x,y,z,a,w,h]);return}
  box(x,y,z,w,.084,h,projection?0x243337:brass,a)
  box(...p(x,y,a,0,-.048),z,w-.057,.012,h-.058,projection?0x182f32:0xf6e8d0,a)
  if(w<.24||h<.25)return
  // The concealed backboard reaches the wall across the reveal.
  box(...p(x,y,a,0,.061),z,w-.077,.044,h-.077,arm,a)
  const frame=new T.PlaneGeometry(w-.166,h-.166).rotateX(Math.PI/2)
  const [key,pixels]=projection?prints[z>13?4:z>9?1:0]:prints[(things.length+Math.floor(things.length/prints.length))%prints.length]
  if(!printMaterials.has(key)){
   const mat=new T.MeshBasicMaterial({color:0xe3d8bc,toneMapped:false})
   mat.userData.src='../img/projects/nafas/'+key+'-mobile.webp'
   printMaterials.set(key,mat)
  }
  const ratio=(w-.166)*pixels/((h-.166)*960),uv=frame.attributes.uv
  const sx=Math.min(1,ratio),sy=Math.min(1,1/ratio)
  for(let k=0;k<uv.count;k++)uv.setXY(k,.5+sx*(uv.getX(k)-.5),.5+sy*(uv.getY(k)-.5))
  const obj=new T.Mesh(frame,printMaterials.get(key))
  obj.position.set(...p(x,y,a,0,-.057),z);obj.rotation.z=a;scene.add(obj);things.push(obj)
 }
 const disc=new T.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2)
 const vessels=[
  [[.24,0],[.24,.07],[.34,.12],[.491,.34],[.46,.59],[.35,.73],[.186,.81],[.17,.95],[.218,.98],[.207,1],[.15,.975],[.125,.78]],
  [[.184,0],[.211,.074],[.34,.23],[.418,.56],[.397,.675],[.17,.78],[.122,.857],[.14,.967],[.182,.978],[.174,1],[.126,.99],[.093,.825]],
  [[.292,0],[.315,.056],[.246,.109],[.391,.196],[.503,.539],[.456,.738],[.332,.91],[.39,.962],[.39,.999],[.34,1],[.29,.906],[.28,.69]]
 ].map(line=>new T.LatheGeometry(line.map(([r,h])=>new T.Vector2(r,h-.5)),28).rotateX(Math.PI/2))
 // A single low-poly turned profile for the market and craft workbenches.
 const jar=new T.LatheGeometry([[.24,0],[.36,.045],[.5,.37],[.46,.58],[.22,.77],[.19,.92],[.255,.965],[.255,1],[.157,1],[.12,.73],[0,.72]].map(([r,h])=>new T.Vector2(r,h-.5)),12).rotateX(Math.PI/2)
 interiors({box,seat,bookcase,table,planter,light,art,jar,glow,cube,disc})
 basement({box,seat,bookcase,table,planter,light,art,disc,cube,plain,glow,vessels,linen})
 // Photographs in the recently opened north court, on the gallery's axes.
 {
  const a=.14646547,at=(u,v)=>p(-150.99,-67.23,a,u,v)
  for(const u of [-3.58,0,3.58]){
   art(...at(u,5.225),1.779,a,2.926,1.668)
   light(...at(u,4.035),3.592,a,2.52,3.691)
   for(const s of [-1,1])box(...at(u+1.407*s,5.205),.928,.103,.048,.048,brass,a)
  }
  for(const s of [-1,1]){
   art(...at(5.35*s,2.867),1.754,a-s*Math.PI*.5,2.772,1.61)
   light(...at(3.51*s,1.682),3.592,a,2.47,3.691)
   planter(...at(4.713*s,4.59),.02)
   const U=3.063*s
   box(...at(U,2.516),.461,1.994,.521,.096,pine,a,true)
   box(...at(U,2.516),.522,1.91,.51,.068,upholstery,a)
   for(const o of [-.772,.772])box(...at(U+o,2.516),.226,.104,.412,.42,arm,a)
  }
 }
 const pi=Math.PI
 // Reading and workshops around the lobby. All original columns and circulation kept.
 function pair(x,y,z,a=0){
  table(x,y,z,a,1.5,.84)
  seat(...p(x,y,a,0,-.72),z,a);seat(...p(x,y,a,0,.72),z,a+pi)
  box(x,y,z+.785,.36,.26,.054,0x70492f,a)
  box(x,y,z+.811,.338,.25,.008,0xf6e9d0,a)
 }
 function display(x,y,z,a){
  box(x,y,z+.45,2,.84,.9,walnut,a,true)
  box(x,y,z+.9,2.14,1,.065,0xd8c9ab,a)
  for(const j of [-1,0,1]){
   const h=.27+.12*(j+1)
   const radius=.27+.032*(j+1)
   box(...p(x,y,a,j*.56,0),z+.932+h*.5,radius,radius,h,[0x256363,0xb57245,0x857555][j+1],a,false,jar)
  }
 }
 function counter(x,y,z,a){
  box(x,y,z+.51,4.2,.91,1.02,walnut,a,true)
  box(x,y,z+1.06,4.35,1.03,.095,0xd6c39f,a)
  for(let i=-19;i<=19;i++)box(...p(x,y,a,.105*i,-.466),z+.52,.069,.045,.89,pine,a)
  box(...p(x,y,a,0,-.49),z+.2,4.11,.03,.018,0xfef4d8,a,false,cube,glow)
  for(const u of [-1.1,1.1]){
   box(...p(x,y,a,u,0),z+1.245,.07,.084,.28,arm,a)
   box(...p(x,y,a,u,0),z+1.43,.59,.043,.344,0x242f30,a)
  }
 }
 counter(387.19,-3.38,.8,-pi/2-.145);planter(386.79,-6.23,.8);planter(387.56,-.43,.8)
 // A timber service screen wraps the structural post behind the reception counter.
 const a=-pi/2-.14
 box(389.05,-3.85,2.7,5.35,.19,3.8,walnut,a,true)
 for(let i=-27;i<=27;i++)box(...p(389.05,-3.85,a,i*.095,-.13),2.7,.052,.09,3.8,pine,a)
 for(const side of [-1,1])box(...p(388.75,-3.82,a,side*1.91,.15),3.06,.165,.156,.875,walnut,a)
 box(388.75,-3.82,3.06,4.22,.17,1.09,0x143c3b,a,true)
 if(!plan){
 const sign=document.createElement('canvas');sign.width=1536;sign.height=384
 const ctx=sign.getContext('2d')
 if(ctx?.fillText){
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe8b9';ctx.direction='rtl'
  ctx.font='500 133px Plex, Arial';ctx.fillText('مركز التراث الثقافي',768,143)
  ctx.font='52px Arial';ctx.direction='ltr';ctx.fillText('N A F A S     /     C U L T U R A L   H E R I T A G E',768,293)
  const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
  const name=new T.Mesh(new T.PlaneGeometry(4.18,1.045).rotateX(pi/2),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}))
  name.position.set(...p(388.75,-3.82,a,0,-.09),3.06);name.rotation.z=a
  scene.add(name);things.push(name)
 }
 }
 groundHall({box,table,seat,light,carpet,glow,cube,disc,bookcase,art,pair,planter,display})
 counter(-446.53,156.97,.015,pi);planter(-443.35,156,.015)
 pair(-444.35,159.84,.015)
 for(const x of [-447,-444]){
  light(x,160,3.21,pi/2,4,3.48)
  for(const y of [157,163])light(x,y,7.79,0,2,7.987)
 }
 for(const z of [.015,3.65]){
  art(-445.71,165.461,z+1.62,0,2.46,1.45)
  planter(-448.25,165.1,z);planter(-443.32,165.03,z)
 }
 pair(-444.78,158.08,3.65);pair(-444.6,163.46,3.65)
 bookcase(-444.053,154.949,3.65,pi,2.668);planter(-449.055,155.52,3.65)
 counter(-160.02,96.97,0,-.04);planter(-154,93,0)
 for(const x of [-165,-160,-155])light(x,91.3,3.52,pi/2,3,3.628)
 for(const x of [254,259,264,269,274]){
  for(const y of [-69,-73,-77,-81])light(x,y,3.52,-.08,3.25,6.011)
 }
 counter(262,-80,.24,pi-.08)
 for(const x of [260,271,275])planter(x,-76,.24)
 for(const x of [260,264,268,272]){
  bookcase(x,-85,.24,pi-.08,3.4)
  light(x===260?263:x,-88,3.52,-.08,2.9,6.011)
 }
 for(const x of [165,171,177])for(const y of [-60,-64,-68]){
  const corner=x===171&&y===-68
  light(corner?170.53:x,y,3.55,-.08,3.3,corner||x===165?5.815:3.872)
 }
 for(const y of [-136,-132,-128])light(250,y,3.5,-.50,4,7.258)
 
 for(const x of [-165,-158]){display(x,93.2,0,-.04);bookcase(x,95,0,-.04)}
 for(let i=0;i<3;i++){
  const y=-133-i*2.8
  display(250+.53*i,y,.24,-.5)
  bookcase(258+.55*i,y,.24,-pi/2-.5)
  display(162+5*i,-66,.24,-.08)
  bookcase(163+3*i,-72,.24,pi-.08)
  for(const x of [263,267,271])pair(x,-71-3.4*i,.24,-.08)
  bookcase(263+3*i,-84,.24,-.08)
 }
 gallery({box,seat,bookcase,table,planter,light,display,counter,pair,art,linen})
 // River wing. Keep the two entrance axes and the transverse passage
 // between the dining bays open. The underside of the slab is at +2.96.
 {
  const lamp=(x,y)=>{
   box(x,y,2.73,.021,.021,.462,arm)
   for(const [h,r,z,c] of [[.061,.132,2.548,arm],[.145,.318,2.453,brass],[.051,.265,2.379,0xffedc0]]){
    box(x,y,z,r,r,h,c,0,false,cyl,c===0xffedc0?glow:plain)
   }
  }
  for(const x of [393,397,403.95,406.67])for(const y of [-96.24,-101,-105.33]){
   pair(x,y,0)
   lamp(x,y)
   // A water glass and a brass tray at each table.
   box(x-.37,y,.771,.27,.27,.018,brass,0,false,cyl)
   box(x-.37,y,.84,.108,.108,.121,0xe5dcc8,0,false,cyl)
   box(x-.37,y,.904,.086,.086,.008,walnut,0,false,cyl)
  }
  counter(395.217,-109.36,0,Math.PI+.117)
  for(const [x,y] of [[389.2,-95.6],[389.48,-109.4],[399.05,-108.06],[406,-108.43]])planter(x,y,0)
  for(const x of [390.8,395.66,401.2])for(const y of [-55.67,-62.58]){
   light(x,y,2.874,0,2.9)
   display(x,y,0,0)
  }
  counter(402.259,-59.136,0,-1.451)
  for(const x of [379.04,383.6]){
   for(const y of [-54.7,-64.4]){
    display(x,y,0,0)
    light(x,y,2.874,0,1.901)
   }
  }
  for(const y of [-57.28,-61.67])planter(378.09,y,0)
 }
 // The open shop bays use the axes of the original winding arcade.
 {
  const shop=(x,y,a)=>((u,v)=>p(x,y,a,u,v)),ceramic=shop(-240.125,104.855,2.16888)
  const a=2.16888
  for(const j of [-1,1]){
   display(...ceramic(j*3.66,1.32),.01,a)
   display(...ceramic(j*3.25,4.15),.01,a+pi*.5)
   planter(...ceramic(j*5.515,1.04),.015)
   light(...ceramic(j*3.3,2.71),3.3,a,2.6,3.628)
  }
  counter(...ceramic(-.62,5.49),.012,a)
  light(...ceramic(0,4.7),3.31,a,2.56,3.628)
  const cloth=shop(-223.199,81.381,2.1848),b=2.1848
  for(const i of [-1,1,3]){
   const u=i*2.46
   table(...cloth(u,1.41),.014,b,1.97,.81)
   for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
    const col=linen[(i+3+3*j+k+10)%10]
    box(...cloth(u+.59*j,1.42),.821+k*.092,.506-.021*k,.68-.026*k,.088,col,b)
    box(...cloth(u+.59*j,1.23),.866+k*.092,.512-.021*k,.038,.009,brass,b)
   }
   light(...cloth(u,2.38),3.3,b,2.29,3.628)
  }
  counter(...cloth(1.72,3.66),.012,b)
  for(const u of [-4.313,1.674,7.681]){
   box(...cloth(u,5.179),1.576,.057,.064,3.15,arm,b)
   box(...cloth(u,5.179),.067,.41,.38,.135,brass,b)
  }
  box(...cloth(1.68,5.179),3.088,12.12,.078,.095,walnut,b)
  for(let k=0;k<8;k++){
   const u=k*1.49-3.53
   box(...cloth(u,5.161),1.827,1.28,.1,2.45,linen[k],b)
   for(const h of [.877,1.053,2.59,2.77])box(...cloth(u,5.087),h,1.28,.08,.043,brass,b)
  }
  const books=shop(-178.054,114.021,-1.53007),ang=-1.53007
  for(const j of [-1,1]){
   for(const v of [1.91,4.202,6.494])bookcase(...books(j*3.62,v),.015,ang-j*pi/2,2.19)
   pair(...books(j*1.86,4.45),.01,ang)
   light(...books(j*1.84,3.906),3.33,ang+pi/2,3.62,3.628)
  }
  counter(...books(.16,7.79),.01,ang)
  light(...books(.16,7.59),3.33,ang,2.3,3.628)
 }
 // Bridge lounge. The entire central axis stays clear for crossing.
 {
  const a=-1.66981,at=(u,v)=>p(-151.76,-96.28,a,u,v),z=4.023
  for(const side of [-1,1]){
   const u=3.245*side
   box(...at(u,0),z+.007,3.11,3.46,.014,0xb89a71,a)
   box(...at(u,0),z+.017,2.96,3.29,.01,side===1?0x68817d:0x975639,a)
   for(const i of [-1,1])box(...at(u+i*1.34,0),z+.024,.045,3.21,.011,0xe2c788,a)
   pair(...at(u,0),z+.022,a)
   planter(...at(4.58*side,-1.87),z)
   bookcase(...at(u,2.516),z,a,2.55)
   light(...at(u,0),7.06,a,1.88,7.544)
  }
  art(...at(0,2.663),5.72,a,2.61,1.59)
  for(const u of [-2.55,3.45]){
   const x=-178.927+.099*(u-1.42),y=-96.351+.995*(u+1.42)
   light(x,y,3.542,1.47137,1.24,u<0?3.842:3.85)
   light(x,y,7.54,1.47137,1.24,7.85)
  }
 }
 // Survey benches belong to the baked building, including their seats
 // inside the reference room and workshop. Trace them on the same grid.
 for(const [u,v,turned] of [[-1.61,-.60],[-1.63,3.5],[9.24,-1.015],[9.21,2.98],[8.32,-35.67],[8.32,-39.47],[8.32,-43.27],[.71,-41.42,1],[-3.735,-32.27]]){
  obstacle(...p(348,9.3,-.145,u,v),1.21,2.35,.646,.82,-.145+(turned?pi/2:0),true)
 }
 obstacle(378.48,-20.34,-1.815,.28,.28,2.63,0)
 canopyFootings(obstacle)
 if(plan){plan.obstacles=obstacles;return {blocked}}
 // The plans and collision volumes are always present. Allocate the
 // instanced buffers for a wing only when it can appear on screen.
 function populate(batch){
  const {g,m,items,bounds}=batch
  if(m===rug&&!m.map)m.map=weave()
  const geo=m===plain?g.clone():g
  if(m===plain)geo.setAttribute('finishCode',new T.InstancedBufferAttribute(Float32Array.from(items,surface),1))
  // At street scale a bevel is less than a pixel wide. Share both the
  // transforms and finish codes when switching to 12 triangles per piece.
  if(g===board||g===pad){
   batch.close=geo
   batch.far=cube.clone().setAttribute('finishCode',geo.getAttribute('finishCode'))
  }
  const mesh=new T.InstancedMesh(geo,m,items.length)
  items.forEach(({x,y,z,w,d,h,color,a,tilt},i)=>{
   v.position.set(x,y,z);v.rotation.set(tilt,0,a,'ZXY');v.scale.set(w,d,h);v.updateMatrix()
   mesh.setMatrixAt(i,v.matrix);mesh.setColorAt(i,c.set(color))
  })
  mesh.castShadow=m===plain&&g!==book&&g!==leaf
  mesh.receiveShadow=m===rug||mesh.castShadow
  mesh.boundingBox=bounds;mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
  mesh.name='Furnishings'
  scene.add(mesh);batch.mesh=mesh;batch.items=null
 }
 const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches
 let printing=false
 function loadPrint(mat){
  const src=mat.userData.src
  delete mat.userData.src
  printing=true
  const release=()=>{printing=false;redraw()}
  loader.load(src,map=>{
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
   mat.color.set(0xffffff);mat.map=map;mat.needsUpdate=true
   release()
  },undefined,()=>{
   release()
   setTimeout(()=>{mat.userData.src=src;redraw()},8000)
  })
 }
 const illuminate=localLight(scene,lights,obstacles,plain,wood,feet)
 return {blocked,frame:(camera,visible)=>{
  illuminate(camera.position)
  for(const batch of instances.values()){
   const box=batch.bounds
   const distance=box.distanceToPoint(camera.position)
   const show=distance<67&&(!visible||visible(box))
   if(show&&!batch.mesh)populate(batch)
   if(show&&batch.close){
    const near=batch.mesh.geometry===batch.close
    batch.mesh.geometry=distance<(near?18:15)?batch.close:batch.far
   }
   if(batch.mesh)batch.mesh.visible=show
  }
  // Six large prints used to request and upload at startup, even for
  // a distant bird's eye view. Share each texture across nearby frames.
  let nearest,best=Infinity
  for(const mesh of things){
   const mat=mesh.material,src=mat.userData.src
   const distance=mesh.position.distanceToSquared(camera.position)
   mesh.visible=distance<35*35
   if(!src||distance>39*39)continue
   if(!mobile){loadPrint(mat);continue}
   // Re-evaluate after every image so a turn or lift ride changes priority.
   const dz=mesh.position.z-camera.position.z
   const score=distance+dz*dz*12
   if(score<best){nearest=mat;best=score}
  }
  if(nearest&&!printing)loadPrint(nearest)
 }}
}

// Re-use the surveyed oak rather than downloading an additional atlas.
// Keep grain in the long direction of each board, including skewed desks.
// The V coordinate of oak.webp runs along the grain.
const timber=new Set([0xba8554,0x714530,0x382a22,0x72472e,0xb37b4a,0x70492f,0x574436,0x82543a,0xb17b4a])
const textiles=new Set([0x406664,0x36645c,0xb4633e,0x9aa58f,0x325655,0x768260])
const metals=new Set([0xc4a068,0xb69459,0xc49355,0xac8851])
const ceramics=new Set([0x256363,0xb57245,0x857555,0xa45c3c,0x688879,0x216463,0xae532a])
function surface({color,w,d,h}){
 if(d===.255&&w===.075)return 5
 if(ceramics.has(color))return 7
 if(color===0x567885)return 8
 if(color===0x484944)return 9
 if(timber.has(color))return h>=w&&h>=d?3:w>=d?1:2
 if(textiles.has(color))return 4
 return metals.has(color)?6:0
}
function detail(p,wood){
 p.uniforms.grain={value:wood}
 p.vertexShader=`
   attribute float finishCode;
   varying vec3 survey;
   varying vec3 faceCoord;
   varying vec2 part;
   varying vec3 partNormal;
 `+p.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   survey=(instanceMatrix*vec4(position,1.)).xyz;
   part=vec2(finishCode,fract(dot(instanceMatrix[3].xy,vec2(.57,1.41))));
   partNormal=abs(normal);
   vec3 len=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   faceCoord=finishCode>4.5?position:position*len;
 `)
 p.fragmentShader=`
   uniform sampler2D grain;
   varying vec3 survey;
   varying vec3 faceCoord;
   varying vec2 part;
   varying vec3 partNormal;
 `+p.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 t=faceCoord; vec3 N=partNormal;
   if(part.x>.5&&part.x<3.5){
     vec2 g=part.x<1.5?vec2(t.y+t.z,t.x+N.x*t.z):
       (part.x<2.5?vec2(t.x+t.z,t.y+N.y*t.x):vec2(t.x+t.y,t.z+N.z*t.y));
     float v=texture2D(grain,g*vec2(1.35,.624)+vec2(part.y,.37*part.y)).r;
     diffuseColor.rgb*=clamp(.986+3.9*(v-.565)+.058*(part.y-.5),.65,1.32);
   }else if(part.x>3.5&&part.x<4.5){
     vec2 st=N.z>.62?t.xy:(N.x>.62?t.yz:t.xz);
     float att=1.-smoothstep(.15,.83,length(fwidth(st*200.)));
     vec2 weave=sin(st*1256.6);
     diffuseColor.rgb*=.993+att*(weave.x*.066+weave.y*.045);
   }else if(part.x>4.5&&part.x<5.5){
     // Thin board caps, gilt tooling on the spine and a cut paper edge.
     vec2 aa=max(fwidth(t.xz),vec2(.0001));
     float cap=1.-smoothstep(.434-aa.y,.434+aa.y,abs(t.z));
     float middle=1.-smoothstep(.397-aa.x,.397+aa.x,abs(t.x));
     float pages=cap*middle*(1.-step(.5,N.y));
     float bar=abs(abs(t.z-.104+(part.y-.5)*.213)-.080);
     float gilt=(1.-smoothstep(.014-aa.y*.54,.014+aa.y*.54,bar))*middle*step(.57,N.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.67,.48),pages*.86+gilt*.56*(1.-smoothstep(.04,.19,aa.y)));
     diffuseColor.rgb*=.87+.13*middle;
   }else if(part.x>6.5&&part.x<7.5){
     float glaze=abs(abs(t.z-.089)-.108);
     float aa=max(.001,fwidth(t.z));
     float stripe=(1.-smoothstep(.016-aa,.016+aa,glaze))*(1.-smoothstep(.02,.12,aa));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.6,.24),stripe*.7);
     diffuseColor.rgb*=.78+.28*smoothstep(-.4,.35,t.z);
   }else if(part.x>7.5&&part.x<8.5){
     // A muted screen with a cyan horizon and reflected upper light.
     vec3 shade=mix(vec3(.016,.056,.086),vec3(.158,.312,.336),smoothstep(-.49,.47,t.z+.34*t.x));
     shade+=vec3(.088,.092,.08)*smoothstep(.30,.354,t.z-.4*t.x);
     diffuseColor.rgb=shade;
   }else if(part.x>8.5&&N.z>.61){
     vec2 key=t.xy*vec2(17.,5.);
     vec2 aa=fwidth(key);
     vec2 cap=1.-smoothstep(vec2(.385)-aa*.4,vec2(.45)+aa*.4,abs(fract(key+.5)-.5));
     diffuseColor.rgb*=.51+.76*cap.x*cap.y*(1.-smoothstep(.45,1.17,aa.x));
   }
 `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=part.x>8.5?.63:part.x>7.5?.19:part.x>5.5?.32:(part.x>3.5?.86:.51);
 `).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   if(part.x>5.5&&part.x<6.5)metalnessFactor=.62;
 `)
}

// Bake soft pools of light and contact shadows once per visited part of a floor.
// Coordinates are relative to the surveyed plan and stay still as the visitor turns.
function localLight(scene,lights,obstacles,plain,wood,feet){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 texture.flipY=false
 const area=new T.Vector3(0,0,-333)
 const mats=new Set([plain])
 scene.traverse(o=>{if(o.isMesh&&o.name.startsWith('Architecture '))mats.add(o.material)})
 for(const m of mats){
  const compile=m.onBeforeCompile.bind(m),stock=m===plain
  m.onBeforeCompile=p=>{
   compile(p)
   p.uniforms.nfArea={value:area};p.uniforms.nfLight={value:texture}
   if(stock)detail(p,wood)
   p.fragmentShader='uniform vec3 nfArea; uniform sampler2D nfLight;\n'+p.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 roomCoord=survey-nfArea;',
    'if(roomCoord.z>-.14&&roomCoord.z<3.94&&max(abs(roomCoord.x),abs(roomCoord.y))<23.9){',
    'vec2 lamp=texture2D(nfLight,roomCoord.xy/48.+.5).rg;',
    'float edgeFall=1.-smoothstep(18.,23.9,max(abs(roomCoord.x),abs(roomCoord.y)));',
    'outgoingLight+=edgeFall*lamp.g*(diffuseColor.rgb*vec3(.43,.327,.212)+vec3(.012,.008,.006));',
    'outgoingLight*=1.-edgeFall*lamp.r*.77*(1.-smoothstep(.02,.58,roomCoord.z));',
    stock?'':lampReflection,
    '}',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
 }
 return function update(pos){
  if(pos.z>23){area.z=-333;return}
  if(Math.abs(area.z+1.62-pos.z)<.5&&Math.hypot(pos.x-area.x,pos.y-area.y)<8)return
  area.set(pos.x,pos.y,Math.round((pos.z-1.62)*10)/10)
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over'
  ctx.fillStyle='black';ctx.fillRect(0,0,768,768)
  ctx.setTransform(16,0,0,16,384-area.x*16,384-area.y*16)
  ctx.globalCompositeOperation='lighter'
  wallContacts(scene,ctx,area)
  const soft=ctx.createRadialGradient(0,0,0,0,0,1)
  soft.addColorStop(0,'#ae0000');soft.addColorStop(.48,'#840000');soft.addColorStop(.8,'#1b0000');soft.addColorStop(1,'#000')
  const spread=ctx.createRadialGradient(0,0,0,0,0,1)
  spread.addColorStop(0,'#00e200');spread.addColorStop(.45,'#007500');spread.addColorStop(1,'#000')
  function spot(x,y,a,w,h,grad){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(w,h)
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  for(const obj of obstacles){
   if(obj.u<area.z||obj.l>area.z+1.55||Math.abs(obj.x-area.x)>26||Math.abs(obj.y-area.y)>26)continue
   spot(obj.x,obj.y,Math.atan2(obj.s,obj.c),obj.w*1.4,obj.d*1.42,soft)
  }
  for(const [x,y,z,r] of feet){
   if(Math.abs(z-area.z)<.15&&Math.abs(x-area.x)<24&&Math.abs(y-area.y)<24)spot(x,y,0,r,r,soft)
  }
  for(const l of lights){
   if(l.z<area.z+1.96||l.z>area.z+4.05||Math.abs(l.x-area.x)>31||Math.abs(l.y-area.y)>31)continue
   spot(l.x,l.y,l.a,2.85+l.w*.58,3.46,spread)
   ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.a)
   ctx.fillStyle='#0000ff';ctx.fillRect(-l.w*.5,-.078,l.w,.156);ctx.restore()
  }
  texture.needsUpdate=true
 }
}
