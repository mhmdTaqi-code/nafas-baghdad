// Heritage centre. The local axes follow the grid of the columns rather than
// the world axes. Loose furniture is interpreted from the project sheets.
export function interiors({box,seat,bookcase,table,planter,light,art,jar,cube,glow}){
 const a=-.145,c=Math.cos(a),s=Math.sin(a),pi=Math.PI,q=pi/2
 const xy=(u,v)=>[348+c*u-s*v,9.3+s*u+c*v]
 const walnut=0x72472e,oak=0xb37b4a,bronze=0x574436,linen=0xe8d8bd,ink=0x243337,teal=0x36645c,rust=0xb4633e
 let z=4.8
 const B=(x,y,h,w,d,t,col,angle=0,solid=false)=>box(...xy(x,y),z+h,w,d,t,col,a+angle,solid)
 const chair=(x,y,r=0)=>seat(...xy(x,y),z,a+r)
 const plant=(x,y)=>planter(...xy(x,y),z)
 const books=(x,y,r=0,w=2.3)=>bookcase(...xy(x,y),z,a+r,w)
 const lamp=(x,y,w=2.5,r=0)=>{
  const h=z<0?3.64:3.8
  for(const k of [-.33,.33])B(x+w*k*Math.cos(r),y+w*k*Math.sin(r),h-.15,.018,.018,.3,bronze)
  light(...xy(x,y),z+h-.3,a+r,w)
 }
 function panel(x,y,w,r=0){
  B(x,y,1.28,w,.16,2.56,0xd5c2a4,r,true)
  B(x,y,.13,w+.06,.27,.26,walnut,r)
  B(x,y,2.56,w+.06,.21,.07,oak,r)
  for(const sign of [-1,1])art(...xy(x+sign*.122*Math.sin(r),y-sign*.122*Math.cos(r)),z+1.46,a+r+(sign<0?pi:0),w*.75,1.46)
 }
 function screen(x,y,w,r=0){
  B(x,y,1.8,w,.22,3.6,walnut,r,true)
  B(x+.13*Math.sin(r),y-.13*Math.cos(r),1.89,w-.6,.07,2.41,ink,r)
  B(x+.18*Math.sin(r),y-.18*Math.cos(r),1.89,w-.76,.04,2.25,linen,r)
 }
 function reader(x,y,w=2.4){
  table(...xy(x,y),z,a,w,1.08)
  for(const t of [-1,1]){
   chair(x+.24*t*w,y-.98)
   chair(x+.24*t*w,y+.98,pi)
   B(x+.24*t*w,y+.18*t,.772,.37,.25,.038,t>0?teal:rust,.15*t)
   B(x+.24*t*w,y+.18*t,.794,.34,.23,.009,linen,.15*t)
  }
  B(x,y,.948,.036,.036,.4,bronze)
  B(x,y,1.16,w*.6,.12,.06,0xb69459)
  box(...xy(x,y),z+1.123,w*.59,.10,.016,0xffffff,a,false,cube,glow)
 }
 function sofa(x,y,r,w=2.14){
  const at=(u,v,...args)=>[x+u*Math.cos(r)-v*Math.sin(r),y+v*Math.cos(r)+u*Math.sin(r),...args]
  B(x,y,.155,w-.16,.75,.26,walnut,r)
  B(x,y,.35,w,.91,.28,teal,r,true)
  B(...at(0,-.395,.63,w,.16,.52,teal,r))
  for(const t of [-1,1]){
   B(...at(t*(w-.14)/2,0,.51,.14,.91,.35,teal,r))
   B(...at(t*.25*(w-.28),.067,.487,(w-.31)*.5,.72,.103,0x9aa58f,r))
   B(...at(t*(w*.5-.42),-.20,.715,.4,.21,.38,t>0?rust:linen,r))
  }
 }
 function lounge(x,y){
  sofa(x,y-1.48,0);sofa(x,y+1.48,pi)
  B(x,y,.24,1.22,.57,.42,oak,0,true)
  B(x,y,.474,1.4,.69,.052,linen)
  B(x+.21,y,.529,.39,.27,.055,teal,.12)
  B(x+.21,y,.568,.33,.24,.028,walnut,.18)
 }
 // First floor. Cross-aisles on the two column lines, central reading
 // avenue between the book stacks and paired lamps above the desks.
 for(const x of [33,38,41.5,45,49]){
  for(const y of [-2.05,-5.27]){
   books(x-.18,y,-q,2.56);books(x+.18,y,q,2.56)
  }
  lamp(x+1.44,-3.64,4.85,q)
 }
 for(const x of [53.1,55.97,60.41]){
  for(const y of x>51?[-1.85]:[-1.85,-5.91]){reader(x,y);lamp(x,y)}
 }
 for(const x of [10.35,15.4,20.45,32.5,38.6,44.2,64.6]){
  reader(x,-10.23);lamp(x,-10.23)
 }
 for(const x of [10.35,15.4,20.45]){reader(x,-3.53);lamp(x,-3.53)}
 for(const x of [23,34.5,42.08,66.47])plant(x,-8.9)
 plant(51.1,-1.86);plant(65.7,-1.82)
 // Lecture hall. A split bank of seats keeps the structural post clear.
 screen(-.15,6.4,8.1)
 B(-3.95,4.76,.61,.88,.67,1.22,walnut,0,true)
 B(-3.95,4.76,1.245,1.02,.75,.06,oak)
 for(const x of [-5.25,5.25])plant(x,5.54)
 for(const x of [-3.54,4.06]){
  for(const y of [2,-1,-4,-7,-10,-13])lamp(x,y,3.7)
  for(let i=0;i<9;i++){
   const y=2.03-i*1.48
   for(let k=-2;k<=2;k++)chair(x+k*.815,y)
  }
 }
 for(const x of [-6.24,6.4])for(const y of [2,-4,-10])if(x<0||y!==-10)panel(x,y,3.2,x<0?q:-q)
 for(const y of [-18.6,-23.1,-27.45,-31.62]){
  panel(-3.8,y,3.72);lamp(-3.8,y-1.1,2.7)
 }
 panel(3,-17.6,4);panel(4.8,-21,2.85,q)
 plant(-5.7,-16.7);plant(8.87,-20.6)
 for(const x of [36.8,44,52.6,57.7,64.2]){lounge(x,-18.14);lamp(x,-18.14,2.42)}
 for(const x of [39.5,49.7,60.8])plant(x,-20)
 for(const y of [-23,-27.6,-32.3]){reader(48.65,y,1.84);lamp(48.65,y,2.1)}
 // Second floor. Digital workstations, ceramics workbenches and studio.
 z=8.8
 function station(x,y){
  table(...xy(x,y),z,a,2.26,.92)
  for(const u of [x-.54,x+.54]){
   chair(u,y-.86)
   B(u,y+.2,.79,.29,.18,.055,ink)
   B(u,y+.2,.94,.062,.065,.32,bronze)
   B(u,y+.2,1.22,.785,.071,.47,ink)
   B(u,y+.158,1.22,.738,.016,.419,0x567885)
   B(u,y-.15,.769,.45,.146,.024,0x484944)
   B(u+.325,y-.14,.775,.067,.109,.036,0x243337)
  }
 }
 for(const x of [-4.6,2.75,6.39,10]){
  for(const y of [3.2,5.64]){station(x,y);lamp(x,y,2)}
 }
 for(const x of [-4.6,1.22,6.39,10.31])for(const y of [-2.1,-5.9,-10.72]){station(x,y);lamp(x,y)}
 plant(-1.62,5.1);plant(12.1,2.33)
 function ceramics(x,y){
  table(...xy(x,y),z,a,2.03,1.13)
  for(const u of [x-.52,x+.52]){
   chair(u,y-.96)
   const glaze=u<x?0xa45c3c:0x688879
   B(u,y,.79,.50,.48,.08,oak)
   const h=u<x?.51:.402
   box(...xy(u,y),z+.83+h*.5,.365,.365,h,glaze,a,false,jar)
  }
  lamp(x,y,2)
 }
 for(const x of [5.56,10.61])for(const y of [-17.98,-21.5])ceramics(x,y)
 for(const y of [-18,-22.5,-27.3,-31.98])ceramics(-2.4,y)
 books(10.53,-15.75);plant(4.7,-23.19)
 for(const x of [17.4,20.2,24.5,27.35])for(const y of [-10.8]){reader(x,y);lamp(x,y)}
 for(const x of [47,52,57,62])for(const y of (x>48?[-3.5]:[-3.5,-10.6])){station(x,y);lamp(x,y)}
 station(55.79,-13.42);lamp(55.79,-13.42)
 for(let j=0;j<10;j++){
  B(54.5+j*1.12,-19.82,1.72,1.06,.33,3.44,j%2?walnut:ink,0,true)
  B(54.5+j*1.12,-19.63,1.72,.075,.06,3.44,oak)
 }
 sofa(60.72,-18.2,0);plant(62.9,-18.71)
 for(const x of [56.1,61,65.2])lamp(x,-17.16,2.38)
 // Roof terrace and cinema. Keep the promenade around the court clear.
 z=12.84
 for(const y of [-1.15,-5.14,-9.05]){plant(-5.3,y);sofa(-3.7,y,-q)}
 for(const x of [-2.5,.9,3.75])plant(x,-.58)
 z=12.8
 // The parapet angles inwards at the last two seating bays.
 for(const x of [9,14,19,24,29,34,39]){
  const y=1.51-.056*Math.max(0,x-29)
  plant(x,y+1.22);sofa(x,y,pi)
 }
 screen(15.67,-9.65,5.6,q)
 for(const x of [18.5,22.8,27.27,31.1])for(const y of [-5.78,-10.8])lamp(x,y,2.36,q)
 for(let j=0;j<6;j++)for(const y of [-5.43,-6.49,-9.17,-10.23,-11.29,-12.35])chair(18.51+j*1.82,y,q)
 // Literary salon and the small enclosed panorama landing.
 z=16.8
 sofa(60.13,-1.85,pi);sofa(56.6,-1.68,pi)
 for(const x of [56.6,60.13,63.92])lamp(x,-4.36)
 books(64,-8.43,-q,2.3)
 panel(65.4,-4.09,3.74,-q)
 plant(55.04,-2.1);plant(63.31,-1.86)
 z=16.84
 for(const y of [-1.56,-5.46,-9.35]){sofa(49.8,y,q);plant(44.85,y)}
 z=20.8
 panel(64.54,-3.04,2.72,q);lamp(65.47,-3.1,2.3,q);plant(66.69,-9.42)
 // Basement slab finish is 3.04 m below the project datum.
 z=-3.04
 for(const x of [-4.2,.53,5.4,8.82]){
  for(const y of [-18.86,-26.18,-34.29]){
   table(...xy(x,y),z,a,1.44,.88)
   lamp(x,y,1.72)
   for(const t of [-1,1]){
    chair(x,y+t*.89,t>0?pi:0)
    B(x,y+t*.25,.766,.26,.23,.022,linen,.13)
   }
   B(x,y,.883,.125,.125,.26,teal)
  }
 }
 for(const x of [-4.41,2.01,8.86])plant(x,-22.46)
}
