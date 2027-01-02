import * as T from 'three'

// Survey coordinates, metres, Z up. Each station is [inside the outer
// leaf, inside the structural slab]. The two alignments are not parallel.
// Keep the original windows, jambs and open arcades below these infills.
export function facadeFit(scene,material){
 const vertices=[],indices=[],colors=[]
 // Use the survey swatches and the same linear byte colors as site.js.
 const swatch=hex=>new T.Color(hex).multiplyScalar(255).toArray().map(Math.round)
 const plaster=swatch(0xeeefec)
 function prism(ring,lo,hi,color=plaster){
  const start=vertices.length/3
  const [a,b,c]=ring
  if((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]))ring=ring.slice().reverse()
  for(const z of [lo,hi])for(const [x,y] of ring){vertices.push(x,y,z);colors.push(...color)}
  const quad=(a,b,c,d)=>indices.push(start+a,start+b,start+c,start+a,start+c,start+d)
  quad(0,3,2,1)
  quad(4,5,6,7)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(i,j,j+4,i+4)
  }
 }
 function span(a,b,lo,hi,color){prism([a[0],a[1],b[1],b[0]],lo,hi,color)}
 function shift(p,dx,dy){return p.map(([x,y])=>[x+dx,y+dy])}
 function end(a,dir,from,to){
  span(a,shift(a,-.023*dir,.22*dir),from,to)
 }

 // Daftardar, Revit 786618. Only the last four bays at the river
 // already have a roof. Their first floor still ends at the inner leaf.
 // Set the patch faces just inside the adjacent 150 mm deck to keep
 // the overlaps out of the depth buffer, including on mobile.
 const east=[
  [[-129.45,-86.47],[-131.65,-86.66]],
  [[-128.41,-95.51],[-130.77,-95.47]],
  [[-127.09,-105.72],[-129.05,-105.74]],
  [[-126.06,-114.76],[-128.14,-114.99]],
  [[-124.87,-126.20],[-126.99,-126.44]],
  [[-122.84,-144.67],[-125.12,-144.91]],
  [[-120.94,-162.88],[-123.27,-163.13]]
 ]
 for(const i of [0,2,4]){
  const a=east[i],b=east[i+1]
  span(a,b,3.448,3.995)
  if(i===4)span(b,east[6],3.448,3.995)
  span(a,b,7.855,7.995)
  end(a,-1,3.405,7.865)
  end(a,-1,7.99,8.75)
  if(i!==4){
   end(b,1,3.405,7.865)
   end(b,1,7.99,8.75)
  }
 }

 // Opposite elevation, 786561. Carry the recessed upper cornice up
 // behind the existing decorative crest and follow both masonry offsets.
 const west=[
  [[-151.84,-128.44],[-150.09,-128.62]],
  [[-153.12,-140.62],[-151.30,-140.81]],
  [[-152.96,-140.50],[-151.29,-140.67]],
  [[-154.23,-152.64],[-152.52,-152.82]],
  [[-154.36,-152.61],[-152.52,-152.82]],
  [[-155.64,-164.84],[-153.50,-164.84]]
 ]
 for(const i of [0,2,4]){
  const a=west[i],b=west[i+1]
  span(a,b,7.855,7.995)
  span([a[0],b[0]],shift([a[0],b[0]],.22,-.023),6.51,7.87)
 }
 end(west[0],-1,3.30,7.87)

 // Short, three-storey corner projection at the north end of the souq.
 const elbow=[[-197.30,-28.36],[-196.76,-28.15]]
 const north=[[-196.15,-15.94],[-195.54,-16.04]]
 const south=[[-186.30,-28.56],[-186.42,-28.26]]
 for(const z of [4,8,12]){
  span(elbow,north,z-.145,z-.005)
  span(elbow,south,z-.145,z-.005)
 }
 end(north,-1,3.11,11.86)
 prism([[-197.30,-28.36],[-196.78,-28.31],[-196.78,-27.64],[-197.06,-27.64]],3.11,11.86)

 // Recessed joints between separate Revit instances. Stay behind the
 // mouldings and clear of the arched openings on both storeys.
 for(const [x,y] of [[-128.93,-91],[-126.58,-110.24],[-124.36,-130.74],
  [-123.84,-135.3],[-123.32,-139.89],[-122.48,-149.17],[-121.96,-153.73],[-121.44,-158.3]]){
  const jamb=[[x-.08,y-.093],[x+.09,y-.074]]
  span(jamb,shift(jamb,-.019,.17),3.36,9.545)
 }

 // Measured stairwell rooflights. The glass itself is raised by the same
 // amount in the local and worker decoders. Add a recessed dark lining,
 // a narrow bronze frame and an upstand that seats on the existing roof.
 const bronze=swatch(0x605647),well=swatch(0x587580)
 function panel(a,b,seam){
  span(a,b,7.985,8.105,well)
  for(const i of [0,1])rail(a[i],b[i])
  if(seam)rail(a[0],a[1])
 }
 function rail([x,y],[u,v]){
  const s=.043/Math.hypot(u-x,v-y),dx=(v-y)*s,dy=(x-u)*s
  span([[x-dx,y-dy],[x+dx,y+dy]],[[u-dx,v-dy],[u+dx,v+dy]],7.99,8.21,bronze)
 }
 function fan(x,y,r,width,start=3.31636,stop=5.81785){
  const line=t=>[r,r+width].map(d=>[x+d*Math.cos(t),y+d*Math.sin(t)])
  let a=line(start)
  for(let i=0;i<12;i++){
   const b=line(start+(stop-start)*(i+1)/12)
   panel(a,b,i%3===0)
   a=b
  }
  rail(a[0],a[1])
 }
 fan(-139.704,-111.167,1.60,1.05)
 fan(-133.437,-130.977,1.60,1)
 fan(-132.737,-142.525,1.684,1.05,3.4744,5.8792)
 // U-shaped glazing above the straight stair.
 const uv=(u,v)=>[-128.215+.99885*u-.048*v,-155.429-.048*u-.99885*v]
 function pane(x,u,y,v){
  const a=[uv(x,y),uv(x,v)],b=[uv(u,y),uv(u,v)]
  panel(a,b,true)
  rail(b[0],b[1])
 }
 pane(0,4.05,0,1.15)
 pane(1,4.05,1.4,2.4)
 pane(3,4.05,1.15,1.4)

 // Rusafa pavilions. Only close the narrow reveals between the parapet
 // and the surveyed slab. Adjacent open courts and atria stay open.
 const sandstone=swatch(0xcbbda4)
 function strip(x0,x1,y0,y1,z=16.012){
  span([[x0,y0],[x1,y0]],[[x0,y1],[x1,y1]],z-1.135,z,sandstone)
 }
 strip(-318.59,-307.48,24.76,25.21)
 strip(-318.59,-307.48,36.49,37.20)
 strip(-308.03,-307.48,25.21,36.49)
 strip(-330.49,-319.59,62.54,62.82)
 strip(-330.49,-330.34,62.82,74.36)
 strip(-356.69,-343.95,51.06,51.23)
 strip(-344.12,-343.95,51.23,62.65)
 span([[-318.57,13.64],[-318.57,13.78]],[[-307.43,13.44],[-307.43,13.78]],11.88,12.012,sandstone)

 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(indices)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 const mesh=new T.Mesh(g,material)
 mesh.name='Daftardar · arcade roof and floor returns'
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return mesh
}
