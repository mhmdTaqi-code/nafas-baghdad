// Stationary bronze in the gallery on Al-Rashid. The stepped plinth and
// its collisions are in qasim.py. Local -Y faces the pedestrian entrance.
import * as T from 'three'
import {group,batch,sign,metal,stone} from './kit.js'
import {bronzeCast} from './cast.js'
const tau=2*Math.PI
export function qasim(scene){
 const g=group(scene,186.47,56.84,0,Math.PI-.295)
 const {loft,finish}=bronzeCast()
 const suit=0x404341,sash=0x736249,light=0x62635b,dark=0x303331,skin=0x55554e
 const fin=batch(g),{box,ball,rod}=fin
 // Three vertical creases, welted boots, folded jacket and raised pockets.
 for(const s of [-1,1]){
  const x=s*.197,y=-s*.114
  loft([[.008,x,-.12+y,.167,.314],[.068,x,-.112+y,.17,.318],[.12,x,-.127+y,.171,.302],[.176,x,y,.161,.194],[.253,x,y,.131,.14]],dark,20,.005)
  loft([[.164,x,y,.168,.22,-.039*s],[.249,x,y,.18,.217],[.786,s*.173,y*.74,.144,.195],[1.007,s*.174,y*.765-.031,.153,.206],[1.12,s*.176,y*.665,.145,.173],[1.32,s*.177,y*.443,.172,.223],[1.795,s*.18,.028,.196,.275],[2.01,s*.174,.02,.183,.263]],suit,16,.045)
  rod(x,-.228+y,4.911,.175*s,-.273+y*.58,5.754,.019,light)
 }
 loft([[1.698,0,.006,.412,.298],[1.827,0,0,.407,.292],[2.133,.004,.019,.344,.259],[2.251,0,0,.335,.236],[2.694,0,0,.41,.279],[2.94,0,-.012,.475,.258],[3.015,0,-.006,.418,.206],[3.095,0,0,.188,.15]],suit,24)
 loft([[2.104,0,.019,.367,.266],[2.23,0,.006,.355,.251]],dark,20,.009)
 loft([[2.159,0,.012,.371,.263],[2.215,0,.007,.36,.257]],light,20,.007)
 for(const s of [-1,1]){
  loft([[2.659,0,-.283,.023,.013],[2.859,s*.092,-.264,.078,.025],[3.024,s*.194,-.166,.111,.053],[3.079,s*.167,-.091,.024,.035]],light,8)
  loft([[2.096,s*.464,.012,.116,.124],[2.323,s*.511,.017,.145,.146],[2.554,s*.496,.015,.149,.177],[2.875,s*.45,.014,.165,.187],[2.989,s*.385,0,.145,.151],[3.024,s*.352,.01,.067,.071]],suit,15)
  loft([[2.937,.381*s,0,.237,.104],[3.015,.392*s,-.01,.221,.122],[3.048,.292*s,0,.118,.086]],light,12)
  for(const h of [1.783,2.479]){
   const x=s*(h<2?.229:.214),y=h<2?-.24:-.221
   box(x,y,h+4.857,.223,.049,.256,suit,0,metal)
   box(x,y-.024,h+4.941,.246,.04,.069,light,0,metal)
   ball(x,y-.067,h+4.921,.035,.03,.033,sash,metal)
  }
 }
 // Right hand resting over the breast, left hanging at the seam.
 loft([[2.123,-.445,-.084,.121,.178],[2.293,-.383,-.176,.171,.186],[2.391,-.299,-.253,.173,.153],[2.501,-.183,-.324,.135,.151],[2.544,-.148,-.347,.12,.086]],suit,16)
 loft([[2.414,-.201,-.351,.101,.115],[2.5,-.119,-.363,.126,.127],[2.552,-.056,-.364,.145,.092],[2.667,.041,-.333,.146,.079],[2.728,.103,-.314,.062,.033]],skin,13)
 loft([[1.73,.471,-.094,.114,.126],[2.13,.48,.006,.138,.142],[2.385,.529,.041,.109,.143]],suit,18)
 loft([[1.407,.437,-.184,.057,.059],[1.456,.47,-.153,.083,.11],[1.607,.486,-.119,.084,.134],[1.784,.469,-.104,.076,.109]],skin,11)
 for(let i=0;i<4;i++){
  rod(.03,-.445,7.29+i*.032,.19-i*.012,-.414,7.329+i*.032,.033,light)
  ball(.443+i*.026,-.19+i*.027,6.203,.041,.067,.163,skin,metal)
 }
 box(0,-.256,6.879,.134,.036,.091,sash,0,metal)
 for(let i=0;i<3;i++)box(.188+i*.05,-.276,7.522,.048,.028,.049,sash,0,metal)
 for(let i=0;i<4;i++)ball(0,-.277,7.018+i*.148,.05,.039,.05,light,metal)
 loft([[3.015,0,-.029,.141,.153],[3.161,0,-.033,.129,.146],[3.226,0,-.033,.135,.15]],skin,16)
 loft([[3.109,0,-.179,.086,.112],[3.17,0,-.138,.143,.162],[3.28,0,-.088,.18,.207],[3.37,0,-.074,.176,.22],[3.438,0,-.069,.177,.218],[3.566,0,-.033,.174,.182],[3.649,0,-.033,.135,.134]],skin,22,.005)
 loft([[3.313,0,-.296,.045,.058],[3.349,.006,-.304,.036,.074],[3.439,0,-.262,.024,.037]],skin,10)
 for(const s of [-1,1]){
  loft([[3.246,s*.162,-.083,.017,.031],[3.337,s*.182,-.066,.046,.046],[3.392,s*.182,-.054,.025,.03]],skin,9)
  loft([[3.388,s*.07,-.278,.039,.016],[3.413,s*.074,-.274,.06,.035],[3.442,s*.08,-.27,.062,.026]],dark,11)
 }
 loft([[3.515,0,-.015,.184,.212],[3.579,-.014,-.031,.212,.194,-.02],[3.667,-.053,-.015,.174,.185,.035],[3.704,-.047,-.021,.128,.171,.037]],dark,22,.034)
 loft([[3.557,0,-.192,.194,.106],[3.589,0,-.19,.174,.095]],light)
 const figure=finish()
 figure.material.metalness=.265
 figure.material.roughness=.61
 figure.material.emissive.set(0x242320)
 figure.position.z=4.713
 figure.castShadow=figure.receiveShadow=true
 g.add(figure)
 // Deep bronze star with red enamel and central medallion on the stone.
 const disc=new T.CylinderGeometry(.5,.5,1,36)
 for(let i=0;i<8;i++){
  const a=tau*i/8,x=Math.cos(a),z=Math.sin(a)
  // Each ray uses a single shared geometry in the final instance batch.
  const spin=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI*.5-a)
  box(.491*x,-.813,3.553+.491*z,.994,.542,1.183,i%2?0x9b4834:0xb79b68,spin,metal,ray)
 }
 for(const [d,y,c] of [[.983,-.86,0xa68e51],[.836,-.92,0x533e2a],[.714,-.937,0x966b39],[.638,-.968,0x465f4e]])
  box(0,y,3.553,d,.087,d,c,0,metal,disc)
 box(0,-1.112,2.173,.746,.045,.771,0x4e3828)
 sign(g,0,-1.145,2.218,.689,.359,'عبد الكريم قاسم','١٩١٤  –  ١٩٦٣',0,'#523c2b','#efd8ac')
 // Separated ornamental fence wings with a clear central path up the steps.
 for(const s of [-1,1]){
  for(const z of [.22,.995])box(s*6.84,-6.315,z,9.71,.067,.086,0x343732)
  for(let i=0;i<31;i++)box(s*(2+i*.322),-6.315,.575,i%5?.025:.081,.073,1.047,0x39403c)
  for(let i=0;i<6;i++)for(const k of [-1,1]){
   const x=s*(2.804+i*1.61)
   rod(x+.675*k,-6.32,.6,x,-6.32,.961,.025,0x343732)
   rod(x+.675*k,-6.32,.6,x,-6.32,.229,.025,0x343732)
  }
 }
 const hedge=new T.IcosahedronGeometry(.5,1)
 const leaves=[0x52692e,0x747e39,0x617534,0x607937,0x55632d,0x576f34]
 for(const [x,y] of [[-11.53,2.66],[10.217,3.202],[-10.451,-6.34],[9.687,-3.607],[-2.747,-10.736],[7.98,-10.835]]){
  for(let i=0;i<39;i++){
   const a=i*2.4,d=1.32+.49*Math.sin(i*4.7),h=.542+.151*Math.cos(i*3.27)
   box(-x+d*Math.cos(a),-y+d*Math.sin(a),.245+h*.259,.759,.764,h,leaves[i%6],a,stone,hedge)
  }
 }
 fin.finish()
 return p=>{g.visible=(p.x-186.47)**2+(p.y-56.84)**2+p.z**2<330**2}
}
const ray=new T.ConeGeometry(.173,.574,5).rotateX(Math.PI*.5)
