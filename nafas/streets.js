import * as T from 'three'
import {batch,group,metal,stone,light,glass} from './kit.js'
import {bays} from './mamun.js'
import {addresses} from './frontage.js'
const {sin,cos,PI}=Math
const palette=[0xe2caa5,0xb99668,0xb88966,0xeddac1,0xb3987b,0xd2b789,0xd1b08c,0xd1ae7e]
const plaster=[0xf1dec0,0xd4b991,0xe4c69c,0xd4b895,0xe8d6bd,0xe0c393]
const wood=[0x4e3326,0x3d2e22,0x73482e,0x60412f,0x594333]
const cloth=[0x90342a,0x29594f,0xe3c391,0xc69864,0x824238,0x416574,0x444152,0x455046]
const iron=0x463e37,glassDark=0x34413d,gold=0xb08a51
const crown=new T.CylinderGeometry(.5,.355,1,12).rotateX(PI/2)
const arc=new T.TorusGeometry(.5,.022,5,22,PI).rotateX(PI/2)
const loop=new T.TorusGeometry(.5,.037,4,12).rotateX(PI/2)
const names=[
 ['مكتبة','BOOKS'],['دار الأقمشة','TEXTILES'],['قهوة','COFFEE'],['ألبسة','MENSWEAR'],
 ['أقمشة','FABRIC'],['سجاد','CARPETS'],['أحذية','SHOES'],['البزّاز','DRAPERY'],
 ['صياغة','GOLD'],['عطور','PERFUMES'],['فضّيّات','SILVER'],['التحف','ANTIQUES'],
 ['حليّ','JEWELLERY'],['نحاسيّات','COPPER'],['أحجار كريمة','GEMS'],['ساعات','WATCHES']
]
let atlas
function lettering(){
 if(atlas)return atlas
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=8*122
 const g=cv.getContext('2d')
 if(!g?.fillText)return
 names.forEach(([ar,en],i)=>{
  const x=(i%2)*512,y=Math.floor(i/2)*122
  g.fillStyle=['#453026','#364d43','#693b27','#3e3630','#5e2a29','#54432d','#614938'][i%7]
  g.fillRect(x,y,512,122)
  g.strokeStyle='#c79b58';g.lineWidth=1.8;g.strokeRect(x+8,y+7,496,108)
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff2cd'
  g.direction='rtl';g.font='600 57px Plex, Arial';g.fillText(ar,x+256,y+50,388)
  g.direction='ltr';g.fillStyle='#e0bf84';g.font='17px Georgia';g.fillText(en.split('').join(' '),x+256,y+92)
  for(const d of [34,478]){
   g.beginPath();g.moveTo(x+d,y+49);g.lineTo(x+d+8,y+61);g.lineTo(x+d,y+73);g.lineTo(x+d-8,y+61);g.closePath();g.fill()
  }
 })
 const map=new T.CanvasTexture(cv);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 atlas=new T.MeshBasicMaterial({map,toneMapped:false})
 return atlas
}
let displays
function shopLight(dirty){
 if(!displays){
  const m=new T.MeshBasicMaterial({color:0x413429,toneMapped:false})
  const src='./data/shop-interiors.webp'
  const apply=tex=>{
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   m.map=tex;m.color.setHex(0xeadbc9);m.needsUpdate=true;dirty()
  }
  const fallback=()=>new T.TextureLoader().load(src,apply)
  if(typeof createImageBitmap==='function'){
   new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none'})
    .load(src,image=>{const tex=new T.Texture(image);tex.needsUpdate=true;apply(tex)},undefined,fallback)
  }else fallback()
  displays=m
 }
 return displays
}
// One atlas for 16 different trades. The display is recessed behind the
// mullions and pane. Crop within a cell to fit narrow bays without squashing.
function signs(parent,dirty){
 function panel(cols,rows,material,shop){
  const pos=[],uv=[],idx=[]
  function add(f,x,y,z,w,h,k){
   if(w<=0||h<=0)return
   const [a,b]=f.point(x-w*.5,y),[c,d]=f.point(x+w*.5,y),i=pos.length/3,l=z+f.z-h/2
   pos.push(a,b,l,c,d,l,c,d,l+h,a,b,l+h)
   const u=(k%cols+.5)/cols,v=1-(Math.floor(k/cols)+.5)/rows
   const du=(shop?.481*Math.min(1,w/h):.496)/cols,dv=(shop?.481*Math.min(1,h/w):.48)/rows
   uv.push(u-du,v-dv,u+du,v-dv,u+du,v+dv,u-du,v+dv)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function finish(){
   if(!pos.length)return
   const mat=material(dirty)
   if(!mat)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx)
   parent.add(new T.Mesh(g,mat))
  }
  return {add,finish}
 }
 const label=panel(2,8,lettering,false),shelf=panel(4,4,shopLight,true)
 return {title:label.add,display:shelf.add,finish:()=>{label.finish();shelf.finish()}}
}
function framing(f,kit){
 const {point,a,z}=f
 function box(u,v,h,w,d,l,color,m=stone,geo,rot=0){
  kit.box(...point(u,v),z+h,w,d,l,color,a+rot,m,geo)
 }
 function post(u,v,h,d,l,color,m=stone){
  kit.disk(...point(u,v),z+h,d,l,color,m)
 }
 function bar(u,v,h,U,V,H,w,color,m=metal,square=false){
  kit.rod(...point(u,v),z+h,...point(U,V),z+H,w,color,m,square)
 }
 return {box,post,bar}
}
// The capitals, shafts and steps are concentric at both spring lines.
// Straight galleries alternate with the timber bays seen on Al Rashid.
function arcade(f,kit,stonework){
 const {columns,L,lintel:h,overhang:r,id}=f
 if(!columns.length)return
 const {box,post}=kit
 box(0,-r*.5,h-.089,L+.07,r+.17,.195,stonework)
 box(0,-r-.108,h-.16,L+.107,.082,.068,0xa98961)
 for(const [u,v] of columns){
  box(u,v,.13,.467,.469,.49,0x998569)
  post(u,v,.4,.448,.123,stonework)
  post(u,v,.48,.385,.067,0xb8976e)
  post(u,v,(h-.93)*.5+.49,.302,h-.89,stonework)
  post(u,v,h-.51,.38,.078,0xad8c66)
  box(u,v,h-.368,.543,.546,.259,stonework,stone,crown)
  box(u,v,h-.235,.576,.573,.119,stonework)
  if(id%3===0)for(let n=0;n<8;n++)post(u+.149*cos(n*PI/4),v+.149*sin(n*PI/4),h*.5,.022,h-1.075,0xcab18a)
 }
}

function floorWindows(f,k,stonework,timber,j){
 const {L,id,height,lintel,floors,w,count,arch,road}=f
 const h=(height-lintel)/(floors-1),z=lintel+(j-1)*h
 const r=(arch?f.overhang:.064)+.029
 const {box,bar}=k
 const enclosed=(id%5===2||id%7===4)&&road!==2
 const grille=id%4===1
 const balcony=road!==2&&!enclosed&&h>2.34&&id%4!==3
 const color=palette[id%palette.length]
 const cols=Math.max(1,Math.round(L/(enclosed?1.19:1.84)))
 const bay=L/cols
 box(0,-r/2,z+h/2,L,r,h,color)
 box(0,-r-.034,z+.083,L+.049,.141,.163,stonework)
 if(enclosed){
  box(0,-r-.173,z+h*.527,L,.44,h*.88,timber)
  box(0,-r-.284,z+.281,L+.12,.44,.083,0x987047)
 }
 for(let b=0;b<cols;b++){
  const u=(b+.5-cols*.5)*bay
  const v=-(r+(enclosed?.414:.081)),wide=Math.min(1.52,(enclosed?.92:grille?.75:.578)*bay)
  const cut=h*(enclosed?.69:balcony?.64:.55),head=z+h*.78,mid=head-cut*.5
  box(u,v+.042,mid,wide+.154,.167,cut+.147,enclosed?0x795036:stonework)
  box(u,v-.059,mid,wide,.07,cut,timber)
  box(u,v-.103,mid,wide-.11,.018,cut-.128,(id+b)%5===2?0x52564c:0x283639)
  const bars=enclosed?4:grille?3:2
  for(let m=1;m<bars;m++)box(u+wide*(m/bars-.5),v-.126,mid,.039,.037,cut,timber)
  for(let m=enclosed?1:3;m<4;m++)box(u,v-.135,mid+cut*(m/4-.5),wide,.03,.038,timber)
  box(u,v-.059,head-cut-.049,wide+.202,.227,.093,enclosed?timber:stonework)
  if(!enclosed&&id%3!==2){
   box(u,v-.02,head+.126,wide+.335,.19,.098,stonework)
   if(id%4===0&&h>2.62){
    box(u,v-.043,head+.137,wide+.14,.19,.46,stonework,stone,arc)
    box(u,v-.038,head+.248,.152,.122,.265,stonework)
   }
  }
 }
 if(balcony){
  const y=-r-.687
  if(arch&&j===1){
   box(0,-r+.012,z-.235,L,.183,.476,stonework)
   box(0,-r-.045,z-.463,L+.074,.16,.064,0xb59973)
  }
  for(let b=0;b<count;b++){
   const u=(b+.5-count*.5)*w
   const W=w*(id%2?.94:.77)
   box(u,y+.329,z+.063,W+.062,.756,.142,stonework)
   for(const t of [-1,1]){
    const p=u+t*(W*.5-.045)
    box(p,y+.286,z+.983,.042,.585,.048,iron,metal)
    box(p,y+.335,z-.045,.173,.74,.108,stonework)
    bar(p,y+.094,z-.048,p,y+.722,z-.386,.146,stonework,stone,true)
    box(p,y+.66,z-.233,.186,.136,.415,stonework)
   }
   for(const at of [.218,.835,.977])box(u,y,z+at,W,.044,.035,iron,metal)
   const n=Math.max(4,Math.round(W/.222))
   for(let q=0;q<=n;q++){
    const B=u+W*(q/n-.5)
    box(B,y,z+.556,.026,.029,.877,iron,metal)
    if(q<n&&id%3===0)box(B+W/n*.5,y,z+.574,.23,.23,.456,iron,metal,loop)
   }
  }
 }
 // Stepped projecting cornice with brick corbels.
 const top=z+h
 box(0,-r-.085,top-.125,L+.098,.256,.105,stonework)
 box(0,-r-.17,top-.037,L+.124,.324,.068,timber)
 if(j===floors-1){
  box(0,-r/2,top+.137,L,r+.069,.275,color)
  box(0,-r/2,top+.302,L+.067,r+.162,.086,stonework)
  for(let i=-L*.5+.24;i<L*.5-.075;i+=.457)box(i,-r-.135,top-.235,.127,.235,.13,stonework)
 }
}
function shops(f,k,sg,stonework,timber){
 const {box,bar}=k
 const {id,L,count,w,lintel,arch,road}=f
 const head=lintel-.17
 const h=Math.min(head-.41,2.81),inset=arch?.48:.331
 const n=Math.max(.13,Math.min(.317,w*.063))
 // Face treatment stays outside the blank study elevations. The surveyed
 // hotel and centre entrances are separate components with sliding leaves.
 // Recess the dark backing behind both stone end returns. At the outside
 // corners equal widths put the two different finishes on the very same face.
 box(0,-.04,lintel*.49,L-n,.116,lintel+.15,0x382b22)
 for(let j=0;j<=count;j++){
  const x=w*(j-.5*count)+(j===0?n*.5:j===count?-n*.5:0)
  box(x,-inset*.54+.012,head*.5-.026,n,inset*1.08+.024,head+.24,stonework)
  if(road===1){
   box(x,-inset*.56,head-.126,n+.04,inset*1.19,.127,stonework)
   box(x,-inset*.56,.382,n+.026,inset*1.18,.073,stonework)
  }
  box(x,-inset*.57,.118,n+.037,inset*1.17,.467,0x8b7960)
 }
 for(let b=0;b<count;b++){
  const seed=id+11*b,typ=seed%8+(road===1?8:0)
  const u=(b+.5-count/2)*w,d=w-n*2-.027,s=seed%2===0?-1:1
  const v=-inset
  const dz=Math.min(1.083,d*.422),X=u+(d-dz)*.5*s
  const win=d-dz-.064,A=u-.5*s*(dz+.045)
  box(u,v*.6,.06,d+.16,inset+.03,.144,0xb7a07e)
  box(X,v+.108,h*.5,dz,.172,h,timber)
  box(X,v+.004,h*.55,dz-.142,.041,h*.73,glassDark)
  box(X,v-.024,h*.8,dz,.071,.052,timber)
  box(X-.34*s*dz,v-.072,1.1,.036,.058,.478,gold,metal)
  box(A,v+.142,h*.5,win,.09,h,0x44372b)
  for(const dir of [-1,1])box(A+dir*win*.49,v-.037,h*.5,.055,.062,h,timber)
  for(const level of [.164,h-.051,h*.806])box(A,v-.056,level,win,.054,.059,timber)
  if(seed%11===6){
   box(A,v-.035,h*.5,win,.04,h-.112,0x968671)
   for(let z=.27;z<h;z+=.119)box(A,v-.058,z,win,.023,.026,0x73614f)
  }else{
   sg.display(f,A,v+.079,h*.5,win-.018,h-.183,typ)
   box(A,v-.014,h-.126,win-.074,.064,.017,0xffdfb9,light)
   box(A,v-.069,h*.5,win,.014,h-.139,0xb0d5d1,glass)
   if(win>2.21)box(A,v-.083,h*.5,.04,.069,h,timber)
  }
  box(u,v+.121,(head+h)*.5,d+.245,.249,head-h+.045,timber)
  const height=Math.min(head-h-.04,.576,w*.206)
  sg.title(f,u,v-.026,h+(head-h)*.49,Math.min(w-.094,height*5.2),height,typ)
  if((arch||road===1)&&seed%3!==0){
   const a=arch?1.24:.678
   const W=Math.min(d-.11,2.07)
   const n=Math.floor(W/.229)
   for(let t=0;t<n;t++){
    const x=A+W*((t+.5)/n-.5)
    const c=t%2?0xe6dbb9:cloth[seed%6]
    box(x,v-a*.5,h-.025,W/n+.001,a,.071,c)
    box(x,v-a,h-.095,W/n,.033,.145,c)
   }
   for(const dir of [-1,1]){
    const x=A+dir*W*.488
    bar(x,v-.04,h-.383,x,v-a,h-.067,.028,iron,metal,true)
   }
  }
 }
 if(f.floors===1){
  box(0,-.113,(head+f.height)/2,L,.321,f.height-head,stonework)
  box(0,-.195,f.height+.045,L+.045,.425,.092,timber)
 }
}
function sector(parent,list,dirty){
 const root=group(parent)
 const base=batch(root),sg=signs(root,dirty)
 for(const f of list){
  const k=framing(f,base),s=plaster[f.id%plaster.length],t=wood[(f.id>>2)%wood.length]
  arcade(f,k,s)
  shops(f,k,sg,s,t)
  for(let j=1;j<f.floors;j++)floorWindows(f,k,s,t,j)
 }
 base.finish();sg.finish()
 return root
}
export function streets(scene,dirty){
 const zones=new Map()
 for(const f of addresses){
  const key=f.road+':'+Math.round(f.x/32)
  if(!zones.has(key))zones.set(key,{x:f.x,y:f.y,fronts:[],root:null})
  zones.get(key).fronts.push(f)
 }
 const storefronts=group(scene)
 storefronts.name='الرشيد وشارع النهر'
 const places=Array.from(zones.values())
 let bridgeShops
 function mamoun(){
  const root=group(storefronts),s=signs(root,dirty)
  bays.forEach(([x,y,a,w],i)=>{
   const c=cos(a),t=sin(a)
   const f={z:0,point:(u,v)=>[x+c*u-t*v,y+t*u+c*v]}
   const k=[0,9,1,7,6,2,15,4,13,5,14,3,11,8,10,12][i%16]
   s.title(f,0,-.234,3.47,2.62,.561,k)
   s.display(f,-w/6,.025,1.478,w*.657,2.231,k)
  })
  s.finish()
  return root
 }
 let lastX=1e4,lastY=1e4,lastZ=1e4
 let next=0
 return (camera,lead)=>{
  // Decode the shared shop atlas and construct a single approaching row at
  // a time. Visibility still uses the camera, never the predicted position.
  if(lead?.enabled&&performance.now()>next){
   next=performance.now()+100
   const p=lead.eye
   const row=places.find(s=>!s.root&&(s.x-p.x)**2+(s.y-p.y)**2+(p.z-5)**2<112*112)
   if(row){
    if(!displays)shopLight(dirty)
    else{
     row.root=sector(storefronts,row.fronts,dirty)
     row.root.visible=false
     lastZ=1e4
    }
   }
  }
  const {x,y,z}=camera.position
  if((lastX-x)**2+(lastY-y)**2+(lastZ-z)**2<.49)return
  lastX=x;lastY=y;lastZ=z
  const nearMamun=x< -370&&x> -630&&y<301&&y> -77&&z<89
  if(nearMamun&&!bridgeShops)bridgeShops=mamoun()
  if(bridgeShops)bridgeShops.visible=nearMamun
  for(const s of places){
   const distance=(s.x-x)**2+(s.y-y)**2+(z-5)**2
   const visible=distance<112*112
   if(visible&&!s.root){s.root=sector(storefronts,s.fronts,dirty);dirty()}
   if(s.root)s.root.visible=visible
  }
 }
}
