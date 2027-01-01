// Plate 05, central bay. All centres use the surveyed mullion axis.
// The central route runs north/south, four shop entrances face the sides.
export function gallery({box,seat,bookcase,table,planter,light,display,counter,pair,art,linen}){
 const a=-Math.atan(.0382),c=Math.cos(a),s=Math.sin(a),pi=Math.PI,q=pi/2
 const xy=(x,y)=>[218.5+c*x-s*y,-97.83+s*x+c*y]
 const lime=0xe9deca,wood=0x82543a,brass=0xac8851,oak=0xb17b4a,teal=0x325655,olive=0x768260
 const b=(x,y,z,w,d,h,col,t=0,block=false)=>box(...xy(x,y),z,w,d,h,col,a+t,block)
 const pot=(x,y,z=.315)=>planter(...xy(x,y),z)
 function settee(x,y,angle,color=teal,z=.315){
  const P=(u,v,...args)=>b(x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),...args)
  P(0,0,z+.158,2.48,.76,.316,wood,angle,true)
  for(const u of [-.761,0,.761]){
   P(u,0,z+.39,.74,.70,.17,color,angle)
   P(u,-.314,z+.672,.74,.158,.40,color,angle)
  }
  for(const u of [-1.19,1.19])P(u,0,z+.474,.09,.76,.313,oak,angle)
 }
 // Timber bench edges beside the planted courts. Pendants are supported
 // independently of the lower shop ceiling.
 for(const dir of [-1,1]){
  for(const t of [-1,1]){
   const y=t*11.35
   settee(dir*9.14,y,t===1?0:pi,olive,.298)
   pot(dir*11.37,y,.298)
   pot(dir*5.96,y,.298)
   for(const u of [6,16.4,22])light(...xy(dir*u,t*14.6),3.617,a,3.28,6.034)
   for(const u of [16.36,20.75])light(...xy(dir*u,t*4.91),3.25,a+q,4.16,3.642)
  }
  for(const v of [-6,0,6])light(...xy(dir*1.32,v),3.661,a+q,3.31,6.034)
  const X=dir*20.2
  settee(X,17.3,pi,dir>0?olive:teal,.298)
  pot(X-dir*1.995,17.3,.298)
  for(const u of [14.85,21.75])pot(dir*u,-11.34,.298)
 }
 // Waiting area and casual wear
 settee(-18.49,1.15,0)
 settee(-15.03,4.05,q)
 settee(-18.49,8.4,pi,olive)
 for(const u of [-19,-17])table(...xy(u,5),.315,a,1.46,.66)
 pot(-15,8.66);pot(-22.27,1.2)
 for(const y of [3.09,6.75])art(...xy(-13.905,y),1.96,a-q,2.59,1.54)
 counter(...xy(-18.39,-1.7),.315,a)
 for(const u of [-21,-17.32]){
  table(...xy(u,-6.85),.315,a+q,3.21,1.14)
  for(let k=0;k<4;k++)for(let j=0;j<4;j++){
   const v=-8.06+.776*k
   b(u,v,1.107+.087*j,.834,.512,.079,linen[(j+3*k)%10])
   b(u-.005,v,1.149+.087*j,.83,.045,.007,brass)
  }
 }

 // Coffee bar and retail shelving across the central passage.
 counter(...xy(15.77,5.11),.315,a+q)
 for(const u of [18.87,21.33]){
  for(const v of [2.12,7.74])pair(...xy(u,v),.315,a+q)
 }
 pot(15.03,8.35);pot(15.19,1.38)
 for(const i of [-1,0,1]){
  const x=19.86+1.54*i
  b(x,-5.42,.702,.48,4.62,.772,wood,0,true)
  for(const h of [1.087,1.461]){
   b(x,-5.42,h,.56,4.69,.045,oak)
   for(let j=0;j<11;j++){
    const v=-7.5+j*.42
    b(x,v,h+.143,.436,.284,.24,linen[(j+3*i+5)%10])
    b(x,v,h+.26,.458,.291,.035,j%2?lime:brass)
   }
  }
 }
 display(...xy(15.57,-6.96),.315,a+q)
 display(...xy(15.57,-3.84),.315,a+q)
}
