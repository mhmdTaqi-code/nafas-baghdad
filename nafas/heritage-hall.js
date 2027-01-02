// Cultural heritage centre, ground floor sheet 02. U follows the
// 7.192 m structural grid. Keep the existing masonry and fixed benches.
export function groundHall({box,table,seat,light,carpet,glow,cube,disc,bookcase,art,pair,planter,display}){
 const a=-.145,c=Math.cos(a),s=Math.sin(a),pi=Math.PI,q=pi/2
 const at=(u,v)=>[348+c*u-s*v,9.3+s*u+c*v]
 const walnut=0x714530,oak=0xba8554,brass=0xc4a068,linen=0xe8d8bd,teal=0x36645c,bronze=0x382a22
 function B(u,v,z,w,d,h,color,r=0,solid=false,g=cube,m){
  box(...at(u,v),z,w,d,h,color,a+r,solid,g,m)
 }
 const strip=(u,v,w,r=0)=>light(...at(u,v),4.329,a+r,w,4.60)
 function book(u,v,z,r,col){
  B(u,v,z+.017,.32,.233,.034,col,r)
  B(u,v,z+.023,.314,.226,.021,linen,r)
  B(u,v,z+.026,.315,.23,.015,col,r)
  B(u,v,z+.036,.215,.013,.004,brass,r)
 }
 // A timber raft over reception. The cabinet behind it stands in front
 // of column G7. The pendant slots stop clear of the service screen.
 B(39.91,-7.02,4.567,4.98,6.25,.072,walnut)
 for(let i=-16;i<=16;i++)
  B(39.91+i*.148,-7.02,4.474,.084,6.21,.141,oak)
 for(const x of [38.14,39.91,41.68])light(...at(x,-7.02),4.351,a+q,5.52,4.512)
 carpet(...at(38.37,-6.96),.80,4.63,2.81,a+q)
 for(const x of [17.7,24.87,32.12])strip(x,-9.75,4.05)
 for(const x of [18.09,39.55])strip(x,-1.84,3.95)
 strip(33.72,-1.84,3.45)
 for(const [x,y] of [[7.161,-7.512],[14.353,-7.525],[21.546,-7.539],[28.738,-7.552],[35.929,-7.565],[43.122,-7.578],[35.916,-15.087],[43.109,-15.10]]){
  // Shallow dado and collars enclose existing 500 mm posts.
  B(x,y,.877,.554,.554,.16,bronze,-.0018)
  B(x,y,1.33,.53,.53,.772,walnut,-.0018)
  B(x,y,1.708,.544,.544,.022,brass,-.0018)
  B(x,y,4.548,.589,.589,.103,walnut,-.0018)
  B(x,y,4.482,.553,.553,.031,brass,-.0018)
 }
 // Reference room. Stacks against the side partitions leave the high
 // north windows clear, with a desk beside the two fixed benches.
 for(const y of [-1.17,1.33,3.83])bookcase(...at(3.16,y),.80,a-q,2.36)
 for(const y of [-.81,2.15,5.11])bookcase(...at(-6.78,y),.80,a+q,2.78)
 for(const u of [-3.69,-.69]){
  B(u,5.93,1.114,2.88,.5,.628,walnut,0,true)
  B(u,5.93,1.452,2.94,.524,.049,oak)
  for(let j=-2;j<=2;j++){
   B(u+.564*j,5.665,1.119,.55,.038,.53,oak)
   B(u+.564*j,5.636,1.247,.192,.027,.021,brass)
  }
 }
 pair(...at(.812,2.31),.80,a)
 carpet(...at(-1.10,1.45),.80,6.29,4.5,a)
 book(-3.86,5.91,1.476,.02,teal);book(-3.84,5.91,1.514,-.1,walnut)
 planter(...at(1.925,5.014),.8)
 for(const x of [-4.15,1.17])strip(x,1.85,4.73,q)
 // Joinery work table between the original benches. The east worktop
 // ends before the partition and the first stays clear of the column.
 for(const u of [9.24,12.79]){
  const w=u<10?2.79:2.06
  table(...at(u,.998),.80,a,w,1.02)
  if(u>10)for(const f of [-1,1])seat(...at(u,.998+f*.9),.8,a+(f>0?pi:0))
  strip(u,1,w-.16)
  for(let j=-2;j<=2;j++)B(u+j*.173,.94,1.585,.144,.81,.054,[oak,walnut,brass,bronze,oak][j+2])
  B(u+.07,1.169,1.63,w-.43,.077,.041,linen,.07)
 }
 // Lattice samples and labelled timber battens on the east wall.
 for(const v of [-.97,2.51]){
  B(14.189,v,2.517,.189,2.687,2.213,walnut)
  B(14.074,v,2.517,.052,2.483,2.011,teal)
  for(let j=-5;j<=5;j++)B(14.018,v+.219*j,2.517,.061,.047,2.047,oak)
  for(let j=-4;j<=4;j++)B(14.012,v,2.517+j*.218,.055,2.42,.045,oak)
  B(14.137,v,1.33,.304,.85,.12,brass)
 }
 // Each exhibition panel is read from the east, with a continuous
 // shadow gap, label, top wash and brass shoe. Leave the side doors free.
 for(const v of [-30.435,-24.364,-18.293,-12.223,-6.152]){
  const u=1.52+.0078*v
  B(u,v,.851,.367,2.741,.105,bronze)
  B(u,v,.924,.244,2.681,.044,brass)
  B(u,v,2.185,.155,2.65,2.54,walnut,0,true)
  B(u-.084,v,2.186,.021,2.51,2.43,teal)
  art(...at(u+.126,v),2.414,a+q,2.18,1.45)
  B(u+.103,v-.8,1.518,.067,.508,.15,brass)
  B(u+.14,v-.8,1.518,.01,.401,.036,bronze)
  B(u,v,3.479,.326,2.73,.092,oak)
  B(u+.138,v,3.426,.044,2.436,.017,linen,0,false,cube,glow)
  strip(u+1.97,v,2.21,q)
 }
 // Gift shop. The first bay faces the sill and the lift lobby stays free.
 for(const y of [-2.78,-5.52])bookcase(...at(66.33,y),.8,a-q,2.51)
 display(...at(63.53,-3.54),.8,a)
 for(const u of [60,63.53])strip(u,-3.79,3.76,q)
 // Courtyard coffee tables between the two structural bays.
 for(const [x,y] of [[37.68,-16.677],[41.65,-16.677],[37.68,-20.07],[41.65,-20.07]]){
  pair(...at(x,y),.8,a)
  B(x+.443,y,1.57,.225,.225,.028,brass,0,false,disc)
  B(x+.443,y,1.645,.112,.112,.118,linen,0,false,disc)
  B(x+.443,y,1.705,.09,.09,.009,walnut,0,false,disc)
  strip(x,y,2.11)
 }
}
