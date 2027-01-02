// Heritage centre. The local axes follow the grid of the columns rather than
// the world axes. Loose furniture is interpreted from the project sheets.
export function* interiors({box,seat,bookcase,table,planter,light,art,jar,cube,glow,disc}){
 const a=-.145,c=Math.cos(a),s=Math.sin(a),pi=Math.PI,q=pi/2
 const xy=(u,v)=>[348+c*u-s*v,9.3+s*u+c*v]
 const brass=0xb69459,celadon=0x688879,clay=0xa45c3c
 const walnut=0x72472e,oak=0xb37b4a,bronze=0x574436,linen=0xe8d8bd,ink=0x243337,teal=0x36645c,rust=0xb4633e
 let z=4.8
 const B=(x,y,h,w,d,t,col,angle=0,solid=false,g=cube)=>box(...xy(x,y),z+h,w,d,t,col,a+angle,solid,g)
 const chair=(x,y,r=0)=>seat(...xy(x,y),z,a+r)
 const plant=(x,y)=>planter(...xy(x,y),z)
 const books=(x,y,r=0,w=2.3)=>bookcase(...xy(x,y),z,a+r,w)
 const lamp=(x,y,w=2.5,r=0)=>{
  const h=z<0?3.64:3.8
  light(...xy(x,y),z+h-.3,a+r,w,z+h)
 }
 function panel(x,y,w,r=0){
  B(x,y,1.28,w,.16,2.56,0xd5c2a4,r,true)
  B(x,y,.13,w+.06,.27,.26,walnut,r)
  B(x,y,2.56,w+.06,.21,.07,oak,r)
  for(const sign of [-1,1])art(...xy(x+sign*.122*Math.sin(r),y-sign*.122*Math.cos(r)),z+1.46,a+r+(sign<0?pi:0),w*.75,1.46)
 }
 function screen(x,y,w,r=0){
  B(x,y,1.8,w,.22,3.6,walnut,r,true)
  const width=w-.54,height=Math.min(2.38,width*.594)
  const at=(u,v)=>[x+u*Math.cos(r)+v*Math.sin(r),y+u*Math.sin(r)-v*Math.cos(r)]
  B(...at(0,.13),1.95,width+.1,.05,height+.12,ink,r)
  art(...xy(...at(0,.219)),z+1.95,a+r,width,height,true)
  for(const side of [-1,1])for(let j=0;j<3;j++)
   B(...at(side*(w/2-.04-j*.063),.129),1.8,.031,.041,3.56,oak,r)
  B(...at(0,.117),.22,w-.11,.025,.024,brass,r)
 }
 function reader(x,y,w=2.4){
  table(...xy(x,y),z,a,w,1.08)
  for(const t of [-1,1]){
   chair(x+.24*t*w,y-.98)
   chair(x+.24*t*w,y+.98,pi)
   B(x+.24*t*w,y+.18*t,.776,.37,.25,.038,t>0?teal:rust,.15*t)
   B(x+.24*t*w,y+.18*t,.799,.34,.23,.009,linen,.15*t)
  }
  B(x,y,.948,.036,.036,.4,bronze)
  B(x,y,1.16,w*.6,.12,.06,0xb69459)
  box(...xy(x,y),z+1.123,w*.59,.10,.016,0xffffff,a,false,cube,glow)
 }
 function sofa(x,y,r,w=2.14){
  const at=(u,v,...args)=>[x+u*Math.cos(r)-v*Math.sin(r),y+v*Math.cos(r)+u*Math.sin(r),...args]
  B(x,y,.085,w-.26,.68,.17,bronze,r)
  B(x,y,.187,w-.16,.75,.102,walnut,r)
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
  B(x,y,.06,1.08,.48,.12,bronze)
  B(x,y,.26,1.22,.57,.38,oak,0,true)
  B(x,y,.474,1.4,.69,.052,linen)
  B(x+.21,y,.529,.39,.27,.055,teal,.12)
  B(x+.21,y,.568,.33,.24,.028,walnut,.18)
 }
 // Use the same furniture axis as the survey for the seat pair and its
 // desktop accessories. Keep the centre of the circle on the column grid.
 function roundTable(x,y,h=.747,w=.83){
  B(x,y,.024,w*.55,w*.55,.048,bronze,0,false,disc)
  B(x,y,h*.5,.088,.088,h,brass,0,false,disc)
  B(x,y,h-.05,w-.046,w-.046,.061,walnut,0,false,disc)
  B(x,y,h-.012,w,w,.034,linen,0,true,disc)
 }
 function cafe(x,y,angle=0){
  roundTable(x,y)
  for(const sign of [-1,1]){
   const u=sign*Math.cos(angle),v=sign*Math.sin(angle)
   chair(x+.775*u,y+.775*v,angle+q*sign)
   B(x+.23*u,y+.23*v,.765,.154,.154,.025,linen,0,false,disc)
   B(x+.23*u,y+.23*v,.832,.093,.093,.11,celadon,0,false,disc)
   B(x+.23*u,y+.23*v,.888,.071,.071,.005,walnut,0,false,disc)
  }
 }
 function folio(x,y,h,r=0,cover=teal){
  B(x,y,h+.022,.389,.286,.044,cover,r)
  B(x,y,h+.047,.373,.272,.009,linen,r)
  B(x,y,h+.058,.389,.286,.013,cover,r)
  B(x,y,h+.067,.147,.044,.006,brass,r)
 }
 function plinth(x,y,glaze){
  B(x,y,.052,.69,.69,.104,bronze)
  B(x,y,.535,.78,.78,.87,walnut,0,true)
  B(x,y,.976,.82,.82,.04,brass)
  B(x,y,1.035,.853,.853,.081,linen)
  B(x,y,1.384,.453,.453,.62,glaze,0,false,jar)
 }
 function loom(x,y,r){
  const local=(u,v,...args)=>[x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r),...args]
  B(x,y,.105,2.36,.764,.21,walnut,r,true)
  for(const i of [-1,1])B(...local(i*1.04,0,1.224,.127,.151,2.375,oak,r))
  for(const h of [.44,1.36,2.257])B(x,y,h,2.199,.137,.14,walnut,r)
  // A partially woven rug and the exposed warp above the working rail.
  B(x,y,.922,1.745,.052,.88,rust,r)
  for(const h of [.529,.776,1.064,1.285])B(x,y,h,1.753,.058,.071,teal,r)
  for(const h of [.606,.906,1.212])B(x,y,h,1.759,.061,.029,linen,r)
  for(let i=-14;i<=14;i++)B(...local(i*.059,0,1.81,.014,.013,.783,linen,r))
 }
 // Ground-floor east reading hall and side workshops on sheet 02.
 // Leave all four entrances and the centre of the reading hall open.
 z=.8
 for(const x of [55.15,61.32])for(const y of [-23.47,-28.95]){
  // This double-height bay has a rooflight. Use the integral desk lamp.
  reader(x,y,1.88)
 }
 for(const y of [-24,-28.55]){
  table(...xy(46.9,y),z,a,1.66,.91)
  chair(46.9,y-.82);folio(46.72,y,.758,-.21);lamp(46.9,y,1.56)
 }
 for(const y of [-6.2,-11.39,-17.6,-25.4,-33.41]){
  table(...xy(-4.76,y),z,a,1.81,.91)
  chair(-4.76,y-.844)
  folio(-5.14,y,.758,.08)
  folio(-4.35,y,.758,-.08,rust)
  lamp(-4.76,y,1.84)
 }
 books(-6.52,-9,q,2.45)
 books(-6.52,-32.38,q,2.42)
 loom(11.63,-29.37,-q);loom(11.63,-34.3,-q)
 for(const y of [-29.57,-33.68]){
  table(...xy(8.71,y),z,a,1.59,.93)
  chair(8.71,y-.811)
  for(let i=-2;i<=2;i++)B(8.71+.223*i,y,.817,.208,.638,.121,[teal,rust,linen,celadon,walnut][i+2])
  lamp(9.86,y,2.48)
 }
 // Sheet 04. The manuscript cabinets are backed by the lecture wall.
 // The archaeology cases flank an open path. Stacks and paired desks
 // belong in the tapering east reading room above the lift entrance.
 yield
 z=4.8
 for(const y of [-1.66,-4.27,-6.88])books(7.72,y,q,2.36)
 for(const x of [11,15.4,19.8]){
  panel(x,-3.22,2.84)
  lamp(x,-3.99,2.61)
  plinth(x,-9.04,x===11?clay:celadon)
  lamp(x,-9.04,1.36)
 }
 for(const x of [35.1,39.3,43.5,47.7]){
  panel(x,-3.48,3.41)
  lamp(x,-2.05,2.72)
  plinth(x,-5.44,x<41?clay:0x216463)
 }
 for(const x of [35.2,39.1,43.2]){
  plinth(x,-10.67,celadon);lamp(x,-10.67,1.38)
 }
 for(const y of [-2.21,-4.98])books(51.29,y,q,2.39)
 for(const y of [-2.99,-5.59])books(65.64,y,-q,2.28)
 // Leave the whole landing free in front of lift B, including chair backs.
 for(const x of [53.71,58.24,63.42]){
  for(const y of [-2.29-.047*(x-53.71),-5.74]){
   if(x===58.24&&y===-5.74)continue
   table(...xy(x,y),z,a+q,1.97,.887)
   for(const t of [-1,1])for(const sign of [-1,1]){
    chair(x+sign*.81,y+t*.505,sign*q)
    folio(x+sign*.226,y+t*.526,.758,q+sign*.035,t>0?teal:rust)
   }
   lamp(x,y,1.74,q)
  }
 }
 plant(49.97,-1.93);plant(62.04,-1.65)
 // Lecture hall. A split bank of seats keeps the structural post clear.
 // Repeat the same projection on both sides of the column line.
 screen(-2.18,6.4,4.26);screen(2.11,6.4,4.26)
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
 for(const y of [-23.57,-26.19,-28.32,-33.56]){
  cafe(46.83,y);cafe(50.42,y)
  lamp(48.63,y,3.03)
 }
 // Second floor. Digital workstations, ceramics workbenches and studio.
 yield
 z=8.8
 function station(x,y){
  table(...xy(x,y),z,a,2.26,.92)
  for(const u of [x-.54,x+.54]){
   chair(u,y-.86)
   B(u,y+.2,.784,.29,.18,.055,ink)
   B(u,y+.2,.94,.062,.065,.32,bronze)
   B(u,y+.2,1.22,.785,.071,.47,ink)
   B(u,y+.158,1.22,.738,.016,.419,0x567885)
   B(u,y-.15,.769,.45,.146,.024,0x484944)
   B(u+.325,y-.14,.775,.067,.109,.036,0x243337)
  }
 }
 // Sheet 05. Digital lab, design tables, the central multipurpose hall
 // and study circles follow the 7.192 m structural bays.
 for(const x of [-4.87,-2.12,2.85,5.68]){
  for(const y of [3.05,5.72]){station(x,y);lamp(x,y,2)}
 }
 for(const x of [-4.86,-1.51,2.04])for(const y of [-2.33,-6.11,-10.55]){
  table(...xy(x,y),z,a,2.25,1.11)
  for(const t of [-1,1]){
   chair(x+t*.563,y-.91)
   B(x+t*.563,y,.781,.84,.628,.048,oak)
   B(x+t*.563,y-.032,.808,.714,.454,.008,linen)
   B(x+t*.563,y-.229,.818,.788,.034,.013,bronze)
  }
  lamp(x,y,1.95)
 }
 for(const y of [-3.3,-8.2])books(6.03,y,-q,2.4)
 plant(-6.53,4.46);plant(9.1,2.33)
 screen(19.98,-4.89,5.97)
 for(const x of [18.36,23.87]){
  for(const y of [-8.26,-10.34,-12.42])lamp(x,y,3.28)
  for(let i=0;i<5;i++)for(const k of [-1.5,-.5,.5,1.5])chair(x+k*.889,-8.26-1.04*i)
 }
 function ceramics(x,y){
  table(...xy(x,y),z,a,2.03,1.13)
  for(const u of [x-.52,x+.52]){
   chair(u,y-.96)
   const glaze=u<x?clay:celadon
   B(u,y,.795,.50,.48,.08,oak)
   const h=u<x?.51:.402
   B(u,y,.835+h*.5,.365,.365,h,glaze,0,false,jar)
  }
  lamp(x,y,2)
 }
 for(const x of [5.56,10.61])for(const y of [-17.98,-21.5])ceramics(x,y)
 books(10.53,-15.75);plant(4.7,-23.19)
 for(const x of [-5,0.46])for(const y of [-17.74,-21.55,-26.77,-30.8]){
  table(...xy(x,y),z,a,2.18,1.09)
  for(const sign of [-1,1]){
   const u=x+.545*sign
   chair(u,y-.887)
   B(u,y,.766,.672,.414,.018,linen,sign*.136)
   B(u,y+.354,.88,.156,.156,.25,celadon,0,false,disc)
   for(let j=-1;j<=1;j++)B(u+.036*j,y+.354,1.048,.016,.016,.21,j?oak:ink)
  }
  lamp(x,y,1.85)
 }
 // Children's reading islands and book displays, well clear of core A.
 for(const y of [-4.84,-7.97,-11.1]){
  books(34.34,y,q,2.63)
  roundTable(38.19,y,.722,1.04)
  for(const sign of [-1,1]){
   chair(38.19+.84*sign,y,sign*q);chair(38.19,y+.84*sign,sign>0?pi:0)
  }
  folio(38.19,y,.728,.17,rust)
 }
 lamp(38.19,-4.84,1.62);lamp(38.19,-10.99,1.62)
 for(const x of [46.49,50.19,54.53,58.21,61.8,65]){
  cafe(x,-4.42)
  lamp(x,-4.42,1.67)
 }
 cafe(46.49,-9.71);lamp(46.49,-9.71,1.67)
 // Recording booth. Align the engineer's console and two speakers with
 // the glazed wall, with writing space at the front of the console.
 station(55.79,-13.42);lamp(55.79,-13.42)
 for(const x of [54.41,57.17]){
  B(x,-13.42,.527,.341,.365,1.054,bronze,0,true)
  B(x,-13.42,1.248,.404,.378,.486,ink)
  for(const h of [1.174,1.387])B(x,-13.62,h,.224,.047,h<1.3?.202:.093,brass)
 }
 table(...xy(57.63,-17.02),z,a,2.31,1.088)
 for(const sign of [-1,1]){
  chair(57.63+sign*.682,-17.934)
  const x=57.63+.625*sign
  B(x,-17.09,.777,.291,.221,.04,ink)
  B(x,-17.09,1.014,.035,.035,.455,brass)
  B(x,-17.09,1.271,.114,.114,.241,ink,0,false,disc)
  B(x,-17.09,1.192,.118,.118,.024,brass,0,false,disc)
 }
 lamp(57.63,-17.02,2.09)
 for(let j=0;j<10;j++){
  B(54.5+j*1.12,-19.82,1.72,1.06,.33,3.44,j%2?walnut:ink,0,true)
  B(54.5+j*1.12,-19.63,1.72,.075,.06,3.44,oak)
 }
 sofa(60.72,-18.2,0);plant(62.9,-18.71)
 for(const x of [61,65.2])lamp(x,-17.16,2.38)
 // Roof terrace and cinema. Keep the promenade around the court clear.
 yield
 z=12.84
 for(const y of [-1.15,-5.14,-9.05]){plant(-5.3,y);sofa(-3.7,y,-q)}
 for(const x of [-2.5,.9,3.75])plant(x,-.58)
 z=12.8
 // The parapet angles inwards at the last two seating bays.
 for(const x of [9,14,19,24,29,34,39]){
  const y=1.51-.056*Math.max(0,x-29)
  plant(x,y+1.22);sofa(x,y,pi)
 }
 screen(15.67,-10.46,5.31,q);screen(15.67,-5.91,2.89,q)
 for(const x of [18.5,22.8,27.27,31.1])for(const y of [-5.78,-10.8])lamp(x,y,2.36,q)
 for(let j=0;j<6;j++)for(const y of [-5.43,-6.49,-9.17,-10.23,-11.29,-12.35])chair(18.51+j*1.82,y,q)
 // Sheet 06. Keep the archive stack bays west of the director's desk.
 // The two entries to the east stair and lift remain on a clear cross-aisle.
 for(const x of [44.31,46.74])for(const y of [-1.93,-4.71,-7.49,-10.27])books(x,y,x<46?q:-q,2.41)
 for(const y of [-2.45,-7.86])lamp(45.58,y,3.29,q)
 for(const x of [49.4,55.26,61.1,64.61]){
  table(...xy(x,-2.51),z,a,2.17,.994)
  chair(x,-1.622,pi)
  B(x,-2.43,.77,1.02,.59,.026,teal)
  folio(x+.777,-2.48,.758,.214,rust)
  B(x,-2.7,.847,.048,.048,.174,bronze)
  B(x,-2.7,1.136,.749,.068,.467,ink)
  B(x,-2.657,1.136,.709,.022,.421,0x567885)
  lamp(x,-2.51,1.95)
 }
 plant(52.2,-1.05)
 // Sheet 07. A central conversation setting and a second reading bay.
 yield
 z=16.8
 sofa(58.36,-1.21,pi,2.02)
 sofa(56.57,-3.34,-q,1.99);sofa(60.11,-3.34,q,1.99)
 roundTable(58.33,-3.37,.474,1.17)
 folio(58.29,-3.31,.48,.12,rust)
 lamp(58.36,-3.37,2.04)
 books(65.95,-4.87,-q,2.6);books(65.95,-2.48,-q,2.08)
 sofa(63.63,-1.89,pi,1.84)
 roundTable(63.63,-3.18,.477,.73)
 plant(55.04,-2.1)
 lamp(63.83,-3.76,1.94)
 lamp(66.22,-8.96,1.8,q)
 z=16.84
 for(const y of [-1.56,-5.46,-9.35]){sofa(49.8,y,q);plant(44.85,y)}
 // Sheet 08. Two table settings along the glazing and a sofa beyond
 // the solitary column. The middle terrace doorway stays open.
 yield
 z=20.8
 roundTable(65.83,-2.43)
 chair(65.24,-1.764,pi+.34);chair(65.24,-3.16,-.44)
 folio(65.83,-2.42,.753,.14)
 lamp(65.61,-2.48,1.46,q)
 roundTable(66.44,-6.07)
 chair(66.45,-5.27,pi);chair(66.45,-6.87)
 lamp(66.52,-5.97,1.94,q)
 sofa(66.11,-10.39,0,2.29)
 roundTable(66.09,-9.09,.488,.914)
 folio(66.07,-9.09,.494,-.14)
 chair(65.48,-8.12,pi+.27);chair(66.77,-8.12,pi-.27)
 lamp(66.07,-9.04,1.88)
 // Basement slab finish is 3.04 m below the project datum.
 yield
 z=-3.04
 // Sheet 01. Two lines of four dining tables with small paired
 // settings between them, keeping the approach from the courtyard clear.
 for(const x of [-3.19,2.96]){
  for(const y of [-25.83,-30.12,-34.54,-38.85]){
   table(...xy(x,y),z,a,1.986,1.01)
   lamp(x,y,1.72)
   for(const t of [-1,1])for(const side of [-1,1]){
    const u=x+side*.481,v=y+t*.264
    chair(u,y+t*.928,t>0?pi:0)
    B(u,v,.763,.581,.386,.012,teal)
    B(u,v,.781,.252,.252,.024,linen,0,false,disc)
    B(u+.195,v,.779,.088,.275,.02,rust)
   }
   B(x,y,.899,.13,.13,.285,celadon,0,false,jar)
  }
 }
 for(const x of [.07,5.51])for(const y of [-27.32,-34.67])cafe(x,y,q)
 for(const x of [-4.41,2.01,8.86])plant(x,-22.46)
}
