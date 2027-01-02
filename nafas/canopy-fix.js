import {batch,group} from './kit.js'

// The two perforated parts of Revit 786481 are 150 mm thick. Keep the
// measured soffit at +7.85 and the slots open. Work in metres, Z up.
const angle=-.10036,c=Math.cos(angle),s=Math.sin(angle)
const court=(u,v)=>[-190.713+c*u-s*v,-66.604+s*u+c*v]
// The elbow is carried on the neighbouring pavilion. Leave the centre of
// the court and the route along the return free of additional columns.
const posts=[[.23,.26],[.23,9.4],[.23,18.55],[10.14,.26],[10.14,18.55]].map(p=>court(...p))
export function canopyFootings(obstacle){
 // Use the widest stone shoe, with the same walking margin as other piers.
 for(const [x,y] of posts)obstacle(x,y,3.76,.48,.48,7.54,angle)
}

export function canopySupports(scene){
 const root=group(scene)
 root.name='Al Nahr · court and arcade frames'
 const {box,finish}=batch(root)
 const limestone=0xe3d7bf,arris=0xf0e6d1,sand=0xc7ae87
 const walnut=0x875332,bronze=0x64422e,brass=0xc1985b
 // Continuous ledgers, with a recessed wood fillet under the perimeter.
 // Secondary beams stop above the fillet where the two runs meet.
 function beam(a,b,primary=false){
  const dx=b[0]-a[0],dy=b[1]-a[1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
  const L=Math.hypot(dx,dy),rotation=Math.atan2(dy,dx)
  if(primary){
   box(x,y,7.693,L+.23,.264,.324,limestone,rotation)
   box(x,y,7.504,L+.17,.196,.062,walnut,rotation)
  }else box(x,y,7.741,L+.065,.18,.226,sand,rotation)
 }
 function pier([x,y],z,r,size){
  const pad=(lo,hi,w,tone)=>box(x,y,(lo+hi)*.5,w,w,hi-lo,tone,r)
  const base=z<0?.32:.16
  pad(z-.025,z+base,size+.18,limestone)
  pad(z+base,z+base+.065,size+.135,sand)
  pad(z+base+.065,z+base+.111,size+.042,bronze)
  pad(z+base+.111,7.23,size,walnut)
  pad(7.23,7.276,size+.047,brass)
  pad(7.276,7.356,size+.083,bronze)
  pad(7.356,7.429,size+.156,walnut)
  pad(7.429,7.55,size+.244,arris)
 }
 // L-shaped shade over the plaza. The return and perimeter follow
 // the slab's own 5.75 degree rotation, not the orthogonal grid above.
 for(const p of posts)pier(p,-.03,angle,.30)
 for(const u of [.23,10.14])beam(court(u,.26),court(u,18.55),true)
 for(const v of [.26,6.49])beam(court(.23,v),court(22.09,v),true)
 beam(court(.23,18.55),court(10.14,18.55),true)
 beam(court(22.09,.26),court(22.09,6.49),true)
 beam(court(5.10,.26),court(5.10,13.2))
 beam(court(.23,13.2),court(10.14,13.2))
 beam(court(15.54,.26),court(15.54,6.49))
 // Pick up the two masonry piers at the façade clear of the windows.
 for(const v of [2.19,5.25]){
  beam(court(21.94,v),court(22.84,v))
  box(...court(22.5,v),7.57,.98,.24,.14,limestone,angle)
  box(...court(22.64,v),7.415,.43,.25,.18,sand,angle)
 }
 // At the inner corner the timber pavilion already has a full-height
 // post and a cap at +6.995. Transfer the corner to that existing post.
 box(-179.23,-61.86,7.19,.227,.227,.42,walnut,-.127)
 box(...court(10.56,5.87),7.452,1.19,.33,.145,limestone,angle)
 box(...court(10.14,5.87),7.54,.406,.406,.114,bronze,angle)

 // Tapered gallery. The arcade and the roof edge are not parallel.
 // Use the actual individual pier centres on the 3.50 m coping.
 const arcade=[[-135.91,-28.52],[-136.975,-24.695],[-138.207,-20.287],
  [-139.443,-15.882],[-140.658,-11.488],[-141.877,-7.098],[-143.11,-2.69]]
 for(const [x,y] of arcade){
  pier([x,y],3.5,.271,.215)
  // The old arcade diverges by up to 0.35 m from the eave at the street.
  // Centre the projecting abacus on the bearing between both axes.
  box(x-.146,y-.04,7.551,.747,.384,.12,limestone,.271)
 }
 // Stepped head runs along the edge, bridging the small offset to
 // the top of each column. The adjacent terrace wall is 600mm higher.
 const edge=y=>[-136.037-.26487*(y+28.963),y]
 const ledge=y=>[-149.13+.0885*(y+24.06),y]
 const west=[-24.06,-19.56,-12.42,-6.14]
 for(const y of west)pier(ledge(y),4.10,-.088,.203)
 const westEnd=[-158.071,-28.40]
 pier(westEnd,4.50,-.10,.20)
 beam([-136.26,-28.52],[-143.767,-.19],true)
 beam(westEnd,arcade[0],true)
 beam(ledge(-28.45),ledge(-1.56),true)
 beam([-157.87,-28.40],[-157.444,-24.061],true)
 beam([-157.635,-24.061],ledge(-24.06))
 for(const [y,t] of [[-24.06,-24.31],[-19.56,-19.95],[-15.12,-15.52],[-10.68,-10.96],[-6.14,-6.39]]){
  beam(ledge(y),edge(t))
 }
 beam([-147.025,-.05],[-143.69,-.19])
 finish()
}
