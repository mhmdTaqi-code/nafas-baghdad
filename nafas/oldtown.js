// Signpainting and public furniture for the historic north bank.
// A single cached page of lettering is shared by all the market bays.
import * as T from 'three'
import {batch,group,metal,light} from './kit.js'
import {details} from './oldtown-data.js'
const tau=2*Math.PI
const legends={
 cbilabel:['البنك المركزي العراقي'], cbiseal:['CBI'],
 qadi:['حافظ القاضي'],murjan:['جامع مرجان'],abboud:['عمارة عبّود'],
 booksname:['الكتب الأدبية','كتب وفنون','دواوين الشعر','الكتاب العراقي','للكتب والنشر','المكتبة','كتب التراث','الكتب العلمية','كتب ومخطوطات','الرواية العربية','الخط العربي','دوريات وصحف'],
 sarainame:['تجليد الكتب','للورق والأقلام','القرطاسية','الطباعة','ورق وحبر','لوازم الخط','أدوات الرسم','الورّاق'],
 bridgename:['الأقمشة','شاي وقهوة','حلويات','ألبسة رجالية','الصياغة','التحف','العطور','الساعات'],
 rashidname:['دجلة','المكتبة','الأقمشة','الأحذية','الملابس','الأدوات الكهربائية','الساعات','مطبعة'],
 cafe:['مقهى الشابندر'],qishla:['القشلة'],wazir:['جامع الوزير'],
 poem:['أَعَزُّ مَكانٍ في الدُّنى سَرجُ سابِحٍ     وَخَيرُ جَليسٍ في الزَمانِ كِتابُ'],
 souq:['سوق السراي'],shah:['شارع المتنبي'],landing:['مرسى المتنبي'],verse:['أبو الطيب المتنبي']
}
const pigments=['#612f29','#203c3c','#765038','#38342b','#38465a','#384c38','#583e30','#1e464e']
const leaves=['#8d4239','#d3ad6c','#5d8f81','#983a29','#cdbba5','#614836','#825a37','#c59643','#96916b','#e4d0a2','#317378','#41322b','#7f8774','#b85d40','#284552','#736045']
// Lettering and book spines share a single atlas. Draw it a few signs
// per frame as a street comes into range. A direct visit drains the same job.
const stock=new T.MeshStandardMaterial({map:new T.Texture(),roughness:.79,alphaTest:.5})
let sheet,press
function printshop(budget=Infinity){
 if(sheet)return sheet
 press??=printAtlas()
 const until=performance.now()+budget
 do{
  const step=press.next()
  if(step.done){press=null;return sheet=step.value}
 }while(performance.now()<until)
}
function* printAtlas(){
 const page=document.createElement('canvas'),w=page.width=2048,h=page.height=2048
 const c=page.getContext('2d'),slots=new Map()
 let x=0,y=0,H=0
 function mount(key,W,D,paint){
  if(x+W>w){x=0;y+=H;H=0}
  if(y+D>h)throw Error('Market atlas overflow')
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,D);c.clip()
  paint(W,D)
  c.restore()
  slots.set(key,[(x+1)/w,1-(y+D-1)/h,(x+W-1)/w,1-(y+1)/h])
  H=Math.max(H,D);x+=W
 }
 for(const [kind,text] of Object.entries(legends))for(const [j,ar] of text.entries()){
  if(j%3===0)yield
  if(kind==='cbilabel'){
   mount(kind+j,512,60,(W,H)=>{
    c.fillStyle='#373346';c.fillRect(0,0,W,H)
    c.fillStyle='#f3e4bf';c.direction='rtl';c.textAlign='center'
    c.font='bold 45px Arial';c.fillText(ar,W/2,41)
   })
   continue
  }
  if(kind==='cbiseal'){
   mount(kind+j,320,320,(W,H)=>{
    c.translate(W*.5,H*.5)
    const ring=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
    ring(156,'#474255');ring(152,'#ded5bc');ring(148,'#938a83')
    ring(145,'#d8d3c7');ring(118,'#928b85');ring(115,'#c3beb3')
    for(let t=0;t<96;t++){
     c.rotate(tau/96);c.fillStyle='#68645c';c.fillRect(-1,140,2,4)
    }
    c.fillStyle='#746d68';c.beginPath()
    for(const [x,y] of [[-84,-14],[-56,-31],[-46,-75],[-26,-71],[-5,-90],[18,-82],[38,-54],[61,-46],[54,-22],[89,21],[80,30],[98,63],[49,61],[31,83],[-49,40],[-87,32]])c.lineTo(x,y)
    c.fill()
    c.fillStyle='#fbf4de';c.textAlign='center';c.font='bold 53px Georgia,serif';c.fillText('CBI',1,17)
    c.fillStyle='#3d3b41';c.font='bold 20px Arial'
    const label='CENTRAL BANK OF IRAQ'
    for(let i=0;i<label.length;i++){
     c.save();c.rotate((9.5-i)*.112);c.fillText(label[i],0,136);c.restore()
    }
    c.direction='rtl';c.font='bold 17px Arial';c.fillText(legends.cbilabel[0],0,-119,140)
   })
   continue
  }
  if(kind==='qadi'){
   mount(kind+j,768,72,(W,D)=>{
    c.fillStyle='#233336';c.fillRect(0,0,W,D)
    c.fillStyle='#fff0ca';c.textBaseline='middle';c.textAlign='center'
    c.font='bold 45px Arial';c.fillText('HAFIDH AL-KADI',W*.268,D*.515,W*.481)
    c.fillRect(W*.546,8,2,D-16)
    c.direction='rtl';c.font='bold 57px Traditional Arabic, serif';c.fillText(ar,W*.773,D*.422,W*.38)
   })
   continue
  }
  const poem=kind==='poem',historic=poem||kind==='cafe'||kind==='qishla',white=kind==='cafe'||j%6===3
  mount(kind+j,poem?1024:historic?512:256,poem?160:historic?96:64,(W,D)=>{
   c.fillStyle=white?'#ece0c5':poem?'#855c33':kind==='wazir'?'#23416d':pigments[(j+kind.length)%8]
   c.fillRect(0,0,W,D)
   c.fillStyle=c.strokeStyle=white?'#301f15':historic?'#ffe7ae':'#fff1ce'
   c.strokeRect(5.5,4.5,W-11,D-9)
   c.direction='rtl';c.textBaseline='middle';c.textAlign='center'
   c.font=(poem?'700 71px ':historic?'700 64px ':'600 39px ')+(poem||historic?'Traditional Arabic, Georgia, serif':'Plex, Arial')
   c.fillText(ar,W*.5,D*.46,W*.897)
  })
 }
 yield
 for(let side=0;side<2;side++)mount('dial'+side,384,384,()=>{
  c.translate(192,192)
  const ring=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
  ring(190,'#774e27');ring(182,'#2f3028');ring(166,'#d9caa3');ring(158,'#f7edcd')
  for(let i=0;i<60;i++){
   const a=i*tau/60
   c.save();c.rotate(a);c.fillStyle='#232725'
   c.fillRect(-2,-159,4,i%5?8:15)
   c.restore()
   if(i%5)continue
   const j=i/5
   c.textAlign='center';c.textBaseline='middle';c.font='bold 40px Georgia, serif'
   const num=side?['١٢','١','٢','٣','٤','٥','٦','٧','٨','٩','١٠','١١'][j]:['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j]
   c.fillText(num,117*Math.sin(a),-117*Math.cos(a),53)
  }
  for(const [a,l,d] of [[1.05,131,8],[-.968,95,13]]){
   c.save();c.rotate(a);c.fillStyle='#222620';c.fillRect(-d/2,-l,d,l+25)
   c.translate(0,-l+22);c.rotate(.7854);c.fillRect(-d,-d,d*2,d*2);c.restore()
  }
  ring(12,'#362e27');ring(7,'#b98f5e')
 })

 yield
 for(let j=0;j<8;j++)mount('books'+j,384,320,(W,D)=>{
  c.fillStyle='#3f2b1d';c.fillRect(0,0,W,D)
  let s=5381+j
  function next(){s=s*16807%2147483647;return s/2147483647}
  for(let n=1;n<=5;n++){
   let x=3
   const b=n*64-6
   while(x<W-4){
    const thick=6+Math.floor(next()*12),len=34+Math.floor(next()*17)
    c.fillStyle=leaves[Math.floor(next()*leaves.length)]
    c.fillRect(x,b-len,thick,len)
    for(let t=1;t<4;t++){
     c.fillStyle=next()>.46?'#ebddbcaa':'#3a251f55'
     c.fillRect(x+2,b-len+3+t*5,thick-3,1.8)
    }
    c.fillStyle='#251f1b77';c.fillRect(x,b-len,1.8,len)
    c.fillStyle='#ffe2ad99';c.fillRect(x+2,b-4,thick-3,1.6)
    x+=thick+.65
   }
   c.fillStyle='#dead74';c.fillRect(0,b,W,1.5)
   c.fillStyle='#84522b';c.fillRect(0,b+1.5,W,4.5)
  }
 })
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 stock.map=map;stock.needsUpdate=true
 return {slots,mat:stock}
}
function districtLayer(parent,stops){
 const {slots,mat}=printshop(),k=batch(parent),v=[],index=[],uv=[]
 const walnut=0x68452f,brass=0xb48a53,ink=0x283834,paper=0xe6cca0
 for(const [type,x,y,a,z,w,h,i] of stops){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,d,t)=>[x+u*c-s*d,y+u*s+d*c,z+t]
  const B=(u,d,t,X,Y,Z,col,m,r=0)=>k.box(...at(u,d,t),X,Y,Z,col,a+r,m)
  const R=(u,d,t,U,D,T,diam,col,m)=>k.rod(...at(u,d,t),...at(U,D,T),diam,col,m)
  function plate(id,width=w,height=h,u=0,d=0,t=0){
   const j=v.length/3,[a,b,c,e]=slots.get(id)
   v.push(...at(u-width*.5,d,t-height*.5),...at(u+width*.5,d,t-height*.5),
          ...at(u+width*.5,d,t+height*.5),...at(u-width*.5,d,t+height*.5))
   uv.push(a,b,c,b,c,e,a,e);index.push(j,j+1,j+2,j,j+2,j+3)
  }
  if(legends[type])plate(type+(i%legends[type].length))
  else if(type==='dial')plate('dial'+(i%2))
  else if(type==='books')plate('books'+i%8)
  else if(type==='counter'){
   // Folded fabric and leather goods, in two staggered rows on each stall.
   for(let j=-2;j<=2;j++)for(const s of [-1,1]){
    const u=j*w*.192,d=s*.191,count=2+((j+4)*11+i*3+s)%4
    const col=leaves[(j*5+32+i*7)%leaves.length]
    for(let r=0;r<count;r++){
     const shift=.026*Math.sin(j*7+i*3+s*r)
     const color=leaves[(29+5*j+i*11+r+3*s)%leaves.length]
     const t=.729+r*.062
     B(u+shift,d,t,w*.162,.347,.059,color,undefined,shift)
     B(u+shift,d-.174,t,w*.154,.008,.014,paper)
    }
    if(s<0&&j%2===0){
     B(u,-.435,.517,w*.154,.027,.49,col)
     for(const t of [.312,.335,.726])B(u,-.451,t,w*.154,.008,.013,brass)
    }
   }
  }
  else if(type==='table'){
   B(0,0,.739,w,h,.071,walnut)
   for(const t of [-1,1]){
    B(t*w*.426,0,.37,.08,h*.825,.74,walnut)
    B(0,t*h*.446,.675,w*.94,.055,.102,walnut)
   }
   const count=Math.max(3,Math.floor(w/.333))
   for(let p=0;p<count;p++)for(const m of [-1,1]){
    const u=w*((p+.5)/count-.5),t=p*2+i+m+1,hh=.048+.025*(t%5)
    const wd=Math.min(.265,w/count-.021),col=leaves[(t*7+m+4)%leaves.length]
    B(u,h*m*.242,.776+hh/2,wd,h*.399,hh,paper)
    B(u,h*m*.242,.776+hh,wd+.014,h*.409,.014,col,undefined,.077*Math.cos(t))
    B(u,h*m*.242-.031,.785+hh,wd*.63,.03,.004,paper)
   }
  }else if(type==='tea'){
   const red=0x823632
   k.disk(x,y,z+.64,.74,.063,walnut)
   R(0,0,.04,0,0,.633,.098,ink)
   k.disk(x,y,z+.066,.51,.099,ink)
   for(const j of [-1,1]){
    B(j*.791,0,.43,.441,.498,.084,walnut)
    for(const r of [-1,1])for(const t of [-1,1])B(j*.791+r*.186,.205*t,.23,.042,.042,.46,ink)
    B(j*.998,0,.731,.054,.471,.549,walnut)
    B(j*.791,0,.498,.438,.487,.104,red)
    k.disk(...at(j*.14,.039,.686),.173,.02,0xece5d3)
    k.disk(...at(j*.14,.039,.75),.071,.104,0x903617)
    k.disk(...at(j*.14,.039,.815),.091,.023,brass)
   }
  }else if(type==='settee'){
   for(let j=-2;j<=2;j++)B(0,.101*j,.417,w,.086,.051,walnut)
   for(let j=0;j<3;j++)B(0,.215,.622+j*.123,w,.062,.1,walnut)
   for(const t of [-1,1]){
    B(t*.76,0,.228,.08,.412,.431,ink)
    B(t*.76,.26,.67,.056,.066,.556,ink)
    B(t*.793,0,.617,.073,.51,.053,ink)
   }
  }

  else if(type==='cloth'){
   const post=h-.68
   R(0,0,0,0,0,h+.06,.052,ink)
   const ribs=8,radius=w*.5
   const tint=[0xb6906d,0x7e4234,0x5f726a,0xc68e47][i%4]
   for(let t=0;t<ribs;t++){
    const q=t*tau/ribs
    const corners=[at(0,0,h),at(radius*Math.cos(q),radius*Math.sin(q),post),at(radius*Math.cos(q+tau/ribs),radius*Math.sin(q+tau/ribs),post)]
    canopies.push([t%2?tint:0xddc7a5,corners])
    R(0,0,h-.042,radius*Math.cos(q),radius*Math.sin(q),post-.017,.025,walnut)
   }
  }else if(type==='lantern'||type==='sconce'||type==='pendant'){
   const tall=type==='lantern',z0=tall?h-.79:0,d=tall?.212:.119
   if(tall){
    R(0,0,-.165,0,0,z0,.086,ink)
    R(0,0,-.165,0,0,.802,.184,ink)
    R(0,0,.703,0,0,.772,.208,brass)
   }else if(type!=='pendant')R(0,0,-.168,0,i>0?-.426:.433,-.168,.046,ink)
   B(0,0,z0,d*1.57,d*1.57,.333,0xffedbd,light)
   for(let r of [-1,1])for(let t of [-1,1])B(d*r*.8,d*t*.8,z0,.024,.024,.356,ink)
   for(let t of [-1,1])B(0,0,z0+t*.186,d*2,d*2,.054,ink)
   B(0,0,z0+.251,d*1.21,d*1.21,.07,ink)
   k.ball(...at(0,0,z0+.336),.113,.113,.131,brass,metal)
  }
 }
 k.finish()
 if(v.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(index)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  const m=new T.Mesh(g,mat)
  m.receiveShadow=true;parent.add(m)
 }
 if(canopies.length){
  const g=new T.BufferGeometry(),points=[],colors=[]
  for(const [tint,tri] of canopies){
   const c=new T.Color(tint)
   for(const p of tri){points.push(...p);colors.push(c.r,c.g,c.b)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const m=new T.Mesh(g,awning)
  m.castShadow=m.receiveShadow=true;parent.add(m);canopies.length=0
 }
}
const canopies=[],awning=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.944})
// Flag artwork (public domain) from https://commons.wikimedia.org/wiki/File:Flag_of_Iraq.svg
// The CBI flagpole is in the base survey, independent of the street detail tiles.
function bankFlag(scene,redraw){
 const mast=group(scene,-34.72,79.069,48.88,.094)
 mast.name='علم العراق · البنك المركزي'
 const fabric=new T.PlaneGeometry(1,1,30,10)
 const {position:p,uv}=fabric.attributes
 const colors=[]
 for(let j=0;j<p.count;j++){
  const u=uv.getX(j),v=uv.getY(j)
  const a=u*8.25+v*.68
  p.setXYZ(j,4.5*u,.27*u*Math.sin(a)+.075*u*Math.sin(a*2.2),3*(v-1)-.32*u+.105*u*Math.sin(a+.44))
  const k=.94+.055*Math.cos(a)-.085*u*Math.sin(1.8*a)
  colors.push(k,k,k)
 }
 // Reverse winding and UV on the other face to keep the Kufic lettering legible.
 const reverse=fabric.clone(),ix=reverse.index.array
 for(let j=0;j<ix.length;j+=3){const a=ix[j];ix[j]=ix[j+1];ix[j+1]=a}
 for(let j=0;j<p.count;j++)reverse.attributes.uv.setX(j,1-uv.getX(j))
 const map=new T.TextureLoader().load('data/iraq.svg',()=>{mast.visible=true;redraw(true)})
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const silk=new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false})
 mast.visible=false
 for(const side of [fabric,reverse]){
  side.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const cloth=new T.Mesh(side,silk)
  cloth.castShadow=true; mast.add(cloth)
 }
}
export function historic(scene,redraw){
 bankFlag(scene,redraw)
 const cells=new Map(),d=46
 for(const e of details){
  const a=Math.round(e[1]/d),b=Math.round(e[2]/d),key=a*1000+b
  if(!cells.has(key))cells.set(key,{x:a*d,y:b*d,list:[],node:null})
  cells.get(key).list.push(e)
 }
 for(const cell of cells.values())cell.radius=cell.list.some(e=>e[0]==='dial')?311:143
 let dirty=false
 const update=(camera,lead)=>{
  const {x,y,z}=camera.position
  if(!sheet&&lead?.enabled){
   const p=lead.eye
   for(const cell of cells.values()){
    if((p.x-cell.x)**2+(p.y-cell.y)**2+p.z**2<cell.radius**2){printshop(3);break}
   }
  }
  if(z>273){
   for(const cell of cells.values())if(cell.node)cell.node.visible=false
   return
  }
  for(const cell of cells.values()){
   const distance=Math.hypot(x-cell.x,y-cell.y,z)
   const range=cell.radius
   if(!cell.node&&distance<range){
    const root=cell.node=group(scene)
    root.name='Bookstalls'
    districtLayer(root,cell.list)
    dirty=true
   }
   if(cell.node)cell.node.visible=distance<range+16
  }
  if(dirty){dirty=false;redraw(true)}
 }
 update.stock=stock
 return update
}
