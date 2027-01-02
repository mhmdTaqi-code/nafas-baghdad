import * as T from 'three'

// Normalised profiles shared by all the instanced upholstered seats and
// timber edges. The bevel meets the original dimensions on every axis.
export function easedBlock(pad){
 const p=[],uv=[],index=[],r=pad?.083:.019,h=pad?.177:.112
 for(const [z,inset] of [[-.5,r*.38],[h-.5,0],[.5-h,0],[.5,r*.38]]){
  const v=.5-inset,w=.5-r
  for(const [x,y] of [[v,w],[w,v],[-w,v],[-v,w],[-v,-w],[-w,-v],[w,-v],[v,-w]]){
   p.push(x,y,z);uv.push(.5+x,.5+y)
  }
 }
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  for(let k=0;k<24;k+=8)index.push(k+i,k+j,k+8+j,k+i,k+8+j,k+8+i)
 }
 for(let j=1;j<7;j++)index.push(0,j+1,j,24,j+24,j+25)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index)
 const cut=g.toNonIndexed()
 cut.computeVertexNormals()
 return cut
}

// Draw a single woven panel when a visitor first reaches an interior.
// Staggered diamonds, selvedges and small alternating lozenges.
export function weave(){
 const cv=document.createElement('canvas')
 cv.width=768;cv.height=512
 const ctx=cv.getContext('2d')
 const teal='#244b49',cream='#ddc198',ember='#9c4933',ochre='#c58855',ink='#213738'
 function band(i,c){
  ctx.fillStyle=c;ctx.fillRect(i,i,768-2*i,512-2*i)
 }
 function diamond(x,y,r,c){
  ctx.beginPath();ctx.moveTo(x,y-r)
  for(const [dx,dy] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
   const m=r/6
   for(let n=0;n<6;n++){
    x+=dx*m;ctx.lineTo(x,y);y+=dy*m;ctx.lineTo(x,y)
   }
  }
  ctx.fillStyle=c;ctx.fill()
 }
 band(0,ink);band(5,cream);band(9,ember);band(14,teal)
 band(46,cream);band(50,ink);band(57,ochre);band(61,ember)
 for(const j of [30,482])for(let i=32;i<768;i+=32){
  diamond(i,j,12,cream);diamond(i,j,7,i%64?ochre:ember)
 }
 for(const i of [30,738])for(let j=62;j<474;j+=32){
  diamond(i,j,12,cream);diamond(i,j,7,j%64>32?ochre:ember)
 }
 for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  const x=104+i*80,y=96+j*80
  diamond(x,y,28,(i+j)%2?teal:ink)
  diamond(x,y,19,ochre);diamond(x,y,12,ember);diamond(x,y,6,cream)
  if(i&&j)diamond(x-40,y-40,9,cream)
 }
 for(let x=184;x<=584;x+=200){
  for(const [r,c] of [[100,cream],[93,ink],[82,teal],[59,ochre],[51,ember],[32,cream],[24,ink],[12,ochre]])diamond(x,256,r,c)
 }
 ctx.fillStyle='rgba(38,21,9,.13)'
 for(let i=0;i<512;i+=3)ctx.fillRect(0,i,768,1)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}
