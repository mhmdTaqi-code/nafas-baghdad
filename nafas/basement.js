// Replace the abstract plinth symbols on the basement plan in place.
// The rotated room grid is independent of the row of exhibits on the
// eastern wall. The two public doors open into a shared cross-aisle.
export function basement({box,seat,bookcase,table,planter,light,art,disc,cube,plain,glow,vessels,linen}){
 const a=-.145,q=Math.PI/2,pi=Math.PI,z=-3.04
 const oak=0xba8554,nut=0x714530,teal=0x406664,bronze=0x382a22,brass=0xc4a068,ivory=0xe2d3ba
 const local=(x,y,a)=>(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]
 const xy=local(395.6,-12.91,a)
 const B=(u,v,h,w,d,t,c,r=0,solid=false,g=cube,m=plain)=>box(...xy(u,v),z+h,w,d,t,c,a+r,solid,g,m)
 function lamp(x,y,r,w){
  const at=local(x,y,r)
  for(const u of [-.36,.36])box(...at(w*u,0),.434,.019,.019,.348,bronze)
  light(x,y,.245,r,w)
 }
 function library(){
  for(const u of [1.74,5.28]){
   for(const v of [-6.81,-9.76]){
    B(u,v,.72,1.19,1.19,.069,oak,0,true,disc)
    B(u,v,.35,.12,.12,.7,bronze,0,false,disc)
    B(u,v,.032,.61,.61,.064,bronze,0,false,disc)
    for(const s of [-1,1]){
     seat(...xy(u+s*.86,v),z,a+s*q)
     B(u+s*.305,v+.029,.775,.236,.315,.04,s===1?teal:0xb4633e,-s*.19)
     B(u+s*.305,v+.029,.798,.218,.302,.006,ivory,-s*.19)
    }
    B(u,v,.933,.026,.026,.36,brass)
    B(u,v,1.135,.09,.56,.05,teal)
    B(u,v,1.104,.076,.539,.012,ivory,0,false,cube,glow)
   }
   lamp(...xy(u,-7.94),a+q,3.73)
  }
  bookcase(...xy(4.38,-.336),z,a,2.33)
  bookcase(...xy(6.86,-.336),z,a,2.32)
  bookcase(...xy(5.65,-11.51),z,a+pi,2.16)
  planter(...xy(.58,-11.13),z)
  lamp(...xy(5.52,-1.77),a,3.11)
 }
 function seminar(){
  // A reading screen along the column line, leaving a shared entrance.
  for(const [v,len] of [[-6.036,3.20],[-9.908,3.21]]){
   B(7.23,v,1.125,.137,len,2.25,nut,0,true)
   B(7.16,v,1.232,.036,len-.12,1.87,ivory)
   for(let i=-13;i<=13;i++)B(7.31,v+.114*i,1.174,.065,.045,2.15,oak)
   B(7.23,v,2.268,.201,len+.021,.061,oak)
  }
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const u=8.41+.944*i,v=-5.57-.834*j
   seat(...xy(u,v),z,a-q)
   B(u+.258,v-.242,.693,.343,.162,.035,oak)
   B(u+.15,v-.234,.553,.036,.036,.29,bronze)
  }
  B(14.23,-7.19,1.606,.225,5.16,3.19,nut,0,true)
  B(14.091,-7.19,1.856,.068,4.44,2.38,0x292724)
  art(...xy(13.982,-7.11),z+1.856,a-q,3.76,2.245,true)
  B(13.759,-9.51,.517,.551,.803,1.034,oak,0,true)
  B(13.75,-9.51,1.064,.622,.864,.061,nut)
  for(const u of [9.15,12.02])lamp(...xy(u,-7.58),a+q,4.31)
 }
 function pottery(x,y,i){
  const at=local(x,y,-q)
  const make=(u,v,h,w,d,t,col,solid=false,g=cube,m=plain)=>box(...at(u,v),z+h,w,d,t,col,-q,solid,g,m)
  make(0,0,.049,.744,.744,.098,bronze)
  make(0,0,.526,.791,.791,.902,nut,true)
  make(0,0,.908,.816,.816,.064,brass)
  make(0,0,.987,.868,.868,.102,ivory)
  for(let k=-6;k<=6;k++)make(k*.059,-.408,.49,.032,.03,.75,oak)
  make(0,-.429,.76,.352,.035,.114,bronze)
  make(0,-.449,.768,.182,.008,.015,brass)
  const h=[.547,.667,.491][i]
  make(0,0,1.036,.433,.433,.072,bronze,false,disc)
  make(0,0,h*.5+1.071,.445,.445,h,[0x216463,0xae532a,0xb69459][i],false,vessels[i])
  lamp(x,y,-q,1.21)
 }
 function heritage(){
  for(const [i,y] of [-26.136,-23.337,-20.537].entries()){
   pottery(410.992,y,i)
   art(413.93,y,-1.236,-q,2.148,1.43)
  }
  planter(412.69,-17.33,z)
  // Catalogue tables behind the lower hall. Keep all lobby doors clear.
  for(const x of [394.792,396.991,398.591]){
   table(x,-34.436,z,0,1.206,.783)
   seat(x,-35.174,z)
   for(let n=0;n<3;n++)box(x+.211,-34.471,z+.784+.051*n,.282,.375,.05,linen[(n+Math.round(x))%10],.21*n)
  }
  lamp(396.76,-34.5,0,4.387)
  for(const y of [-31.68,-34.106]){
   table(406.36,y,z,0,2.04,1.244)
   for(const d of [-1,1]){
    seat(406.36+d*1.35,y,z,q*d)
    box(406.36+d*.49,y,z+.773,.46,.306,.032,ivory,.13*d)
   }
   lamp(406.36,y,0,2.007)
  }
 }
 function lobby(){
  for(const u of [358.92,366.12,389.24]){
   for(const v of [-3.99,3.43]){
    lamp(u,v-(u-370)*.145,a,3.357)
   }
  }
  lamp(393.25,-6.9,a+q,2.13)
  // The two banks of five low stacks sit between the east columns.
  // Each bank faces across the lamp aisle, clear of the stair landing.
  const stacks=local(348,9.3,a)
  for(const s of [-1,1]){
   const u=62.28+s*1.89
   box(...stacks(u,-3.82),z+.46,.722,4.26,.92,nut,a,true)
   box(...stacks(u,-3.82),z+.951,.833,4.329,.069,ivory,a)
   for(let i=0;i<5;i++){
    const v=-2.124-i*.848
    for(const h of [.296,.674]){
     box(...stacks(u-.386*s,v),z+h,.058,.799,.348,oak,a)
     box(...stacks(u-.427*s,v),z+h,.031,.201,.086,brass,a)
     box(...stacks(u-.449*s,v),z+h,.016,.163,.051,ivory,a)
    }
   }
  }
  lamp(...stacks(62.28,-3.79),a+q,3.78)
  // Place benches along the closed flanks. The western two kiosks
  // face across the hall, the third opens into the south corridor.
  for(const [x,y,r,offset,sides] of [[347.692,6.489,a+q,2.41,[-1]],[348.549,13.64,a+q,2.12,[-1]],[383.89,-13.269,a,2.41,[-1,1]]]){
   const at=local(x,y,r)
   for(const s of sides){
    const center=at(offset*s,0)
    box(...center,z+.426,.568,2.52,.079,nut,r,true)
    for(const u of [-.85,.85])box(...at(s*offset,u),z+.197,.434,.253,.389,ivory,r)
    for(let j=-2;j<=2;j++)box(...at(offset*s+j*.11,0),z+.481,.099,2.521,.048,oak,r)
   }
  }
 }
 library()
 seminar()
 heritage()
 lobby()
}
