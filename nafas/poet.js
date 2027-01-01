import * as T from 'three'
import {batch,group,metal} from './kit.js'

// The river end of the book street. Centre from OSM node 4425781030,
// registered to the same Revit survey as the campanile and the pier.
// Original, static sculptural study. The wide sleeve, scroll and sloped
// cloak are made with closed cross-sections in the normal of each limb.
const tau=Math.PI*2
const marble=0xe5dfcf,band=0xbcb39b,basalt=0x47433d
const bronze=0x4f4c43,ridge=0x696254
const V=(x,y,z)=>new T.Vector3(x,y,z)
export function poet(scene){
 const pedestal=group(scene,-670.484,-74.303,.005,2.8545)
 pedestal.name='المتنبي · ساحة المرسى'
 const k=batch(pedestal),{box,rod}=k
 // Ground courses, recessed joints and a bronze frieze on the stone dado.
 for(const [z,w,d,h,col] of [
  [.009,4.754,3.913,.219,band],[.218,4.345,3.587,.172,marble],
  [.39,3.942,3.171,.183,marble],[.571,3.524,2.889,.094,basalt],
  [.665,3.437,2.806,.474,marble],[1.139,3.48,2.848,.084,band],
  [1.221,3.286,2.65,1.52,marble],[2.735,3.402,2.778,.087,band],
  [2.821,3.382,2.754,.298,bronze],[3.115,3.489,2.895,.123,marble],
  [3.233,3.08,2.577,.097,basalt],[3.327,2.75,2.124,.08,bronze]
 ])box(0,0,z+h/2,w,d,h,col)
 for(const s of [-1,1]){
  box(0,1.328*s,1.553,3.28,.007,.012,band)
  box(1.647*s,0,1.553,.007,2.654,.012,band)
  for(let x=-1.521;x<1.59;x+=.178)rod(x,s*1.38,2.851,x+.12,s*1.384,3.086,.041,ridge,metal,true)
  for(let y=-1.318;y<1.22;y+=.178)rod(1.694*s,y,2.851,1.695*s,y+.127,3.085,.041,ridge,metal,true)
 }
 inscription(pedestal)
 k.finish()
 // One batched casting. Keep the detailed face out of distant street
 // views. Build it only once on approach and retain it for return visits.
 const silhouette=bronzeCasting(true)
 const sculpture=new T.Mesh(silhouette,burnished())
 let detail
 sculpture.name='أبو الطيّب المتنبّي'
 sculpture.position.z=3.403
 sculpture.castShadow=sculpture.receiveShadow=true
 pedestal.add(sculpture)
 return camera=>{
  const d2=pedestal.position.distanceToSquared(camera.position)
  pedestal.visible=d2<1620*1620
  if(d2<104*104)sculpture.geometry=detail??=bronzeCasting(false)
  else if(d2>125*125)sculpture.geometry=silhouette
 }
}
// A static, indexed sculpture. The two wrapped garments are sculpted in
// one coordinate system, with common seams between their control sections.
const {cos,sin,PI,abs,exp,pow,max,min}=Math
const mix=(a,b,t)=>a+(b-a)*t
const sat=t=>max(0,min(1,t))
const brown=0x756c5a, aged=0x626254, high=0x988164, dark=0x413f36, skin=0x8c7b65
function bronzeCasting(coarse){
 const xyz=[],col=[],idx=[],tint=new T.Color()
 function vertex(p,m,light=1){
  // Recesses hold more verdigris, crowns catch wear. World-space
  // variation stays fixed to the bronze as the visitor walks past it.
  const {x,y,z}=p
  const stain=sin(17*x+sin(23*y))*sin(22*y+sin(5*x))*cos(16*z+3*y)
  const salt=.5+.25*sin(8*x+12*y+sin(16*z))+.25*stain
  tint.set(m)
  col.push(tint.r*light*(1.032-.28*salt),tint.g*light*(1.01+.076*stain)+.023*salt,tint.b*light+.037*salt)
  xyz.push(x,y,z)
  return xyz.length/3-1
 }
 function bridge(a,b,wrap=true){
  for(let i=0;i<a.length-(wrap?0:1);i++){
   const j=(i+1)%a.length
   idx.push(a[i],a[j],b[i],b[i],a[j],b[j])
  }
 }
 function cap(loop,first){
  // Split the normal at each cut (sleeve lips, soles and collar).
  const ring=loop.map(j=>{
   const i=j*3
   xyz.push(xyz[i],xyz[i+1],xyz[i+2])
   col.push(col[i]*.93,col[i+1]*.93,col[i+2]*.93)
   return xyz.length/3-1
  })
  if(first)ring.reverse()
  for(let i=1;i<ring.length-1;i++)idx.push(ring[0],ring[i],ring[i+1])
 }
 // Subdivide the drape cross-sections. Each station holds its own profile;
 // longitudinal seams follow the movement of the cloth.
 function loft(stations,n,m,point,sub=2){
  if(coarse){n=max(6,Math.round(n*.42));sub=1}
  let last
  const end=stations.length-1
  for(let k=0;k<=end*sub;k++){
   const l=k/sub,j=min(Math.floor(l),end-1),s=l-j
   const dims=stations[j].map((b,c)=>{
    const a=stations[max(j-1,0)][c],d=stations[min(j+2,end)][c],u=stations[j+1][c]
    return b+.5*s*((u-a)+s*((2*a-5*b+4*u-d)+s*(-a+3*b-3*u+d)))
   })
   const row=Array.from({length:n},(_,i)=>{
    const h=tau*i/n
    const [v,f=1]=point(dims,cos(h),sin(h),h,l/end)
    return vertex(v,m,f)
   })
   if(last)bridge(last,row);else cap(row,true)
   last=row
  }
  cap(last,false)
 }
 const world=(x,y,z)=>V(x,y,z)
 function oval(rows,m,n=22,frame=world){
  loft(rows,n,m,([x,y,z,u,v],c,s)=>[frame(x+u*c,y+v*s,z)])
 }
 // Smooth tapered sweep with a parallel transported section. Radius is
 // part of each control point, so ends and finger joints may taper.
 function sweep(nodes,m,n=7,sub=2,frame=world){
  if(coarse){n=max(5,Math.round(n*.43));sub=1}
  let prev,e
  const path=new T.CatmullRomCurve3(nodes.map(p=>frame(p[0],p[1],p[2])))
  const steps=(nodes.length-1)*sub
  for(let i=0;i<=steps;i++){
   const t=i/steps,k=min(Math.floor(i/sub),nodes.length-2)
   const c=path.getPoint(t),d=path.getTangent(t)
   const r=mix(nodes[k][3],nodes[k+1][3],i/sub-k)
   if(!e)e=abs(d.z)<.94?V(0,0,1):V(0,1,0)
   e.addScaledVector(d,-e.dot(d)).normalize()
   const g=d.clone().cross(e)
   const row=Array.from({length:n},(_,j)=>{
    const a=j*tau/n
    return vertex(c.clone().addScaledVector(e,r*cos(a)).addScaledVector(g,r*sin(a)),m)
   })
   if(prev)bridge(prev,row);else cap(row,true)
   prev=row
  }
  cap(prev,false)
 }

 // A forward step. The weight stays on the straight leg, with the front
 // of the tunic drawn upward over the advancing knee.
 for(const s of [-1,1]){
  const x=s*.356,y=s>0?-.39:.173
  const foot=(u,v,z)=>V(x+u-.18*s*v,y+v,z)
  oval([[0,-.152,0,.174,.362],[0,-.152,.035,.18,.369],[0,-.152,.074,.176,.367]],dark,20,foot)
  oval([[0,-.153,.067,.177,.356],[0,-.159,.132,.174,.352],[0,-.123,.183,.155,.296],[0,-.02,.222,.132,.191],[0,0,.314,.137,.156],[0,0,.38,.149,.168]],aged,24,foot)
  for(const z of [.264,.304,.351]){
   oval([[0,0,z-.026,.136,.158],[0,0,z,.15,.169],[0,0,z+.017,.14,.161]],brown,15,foot)
  }
  loft([[0,0,.305,.14,.154],[0,0,.433,.161,.161],[0,.039,.68,.176,.18],[-s*.02,.071,.87,.173,.162],[-s*.052,s>0?.102:-.037,1.01,.153,.141],[-s*.168,s>0?.24:-.089,1.317,.121,.095]],25,aged,
    ([u,v,z,w,d],c,t,a)=>[foot(u+w*c,v+d*t+.012*cos(a*6+z),z)])
 }
 loft([[0,.02,.458,.643,.468,.272],[.034,.021,.512,.641,.481,.27],[.044,.018,.684,.639,.489,.278],[.047,.012,1.05,.597,.463,.275],[.016,.036,1.419,.559,.437,.173],[-.023,.065,1.755,.531,.417,.054],[-.031,.041,2.047,.463,.379,.03],[-.023,.023,2.222,.407,.335,.012],[.008,-.008,2.481,.458,.352,.023],[.012,-.029,2.764,.541,.381,.01],[.003,-.051,2.973,.581,.358,.015],[.001,-.033,3.082,.548,.308,0],[0,-.063,3.197,.252,.233,0]],64,brown,
   ([x,y,z,w,d,k],c,s,a)=>{
    const wave=a+.051*sin(z*3+a*2)
    const fld=.095*cos(9*wave+z*.36)+.032*sin(16*wave-z*.52)-.051*pow(.5+.5*sin(9*wave+.5*z),4)
    const r=1+fld*(.51+.58*sat(2.35-z))
    const limb=exp(-((c-.59)**2)/.11)*max(0,-s)
    return [V(x+w*r*c,y+d*r*s-k*(.65*c+limb),z+.047*c+sat(1.07-z)*(.29*limb+.095*cos(5*a))),.95+fld*1.6]
   })

 // Wind catches the trailing edge of the cloak. A few deep, long
 // folds run from just over the shoulder to the stone under the hem.
 loft([[-.41,.471,.022,.611,.183,.098],[-.39,.488,.097,.668,.241,.114],[-.38,.458,.34,.76,.271,.152],[-.426,.441,.704,.795,.311,.168],[-.413,.37,1.275,.836,.313,.204],[-.35,.302,1.738,.837,.331,.223],[-.241,.201,2.223,.811,.378,.268],[-.135,.138,2.622,.766,.39,.293],[-.061,.087,2.986,.684,.326,.269],[-.045,.071,3.116,.583,.302,.213],[0,.033,3.261,.266,.197,.036]],54,aged,
  ([x,y,z,w,d,k],c,s,a)=>{
   const t=a+.073*sin(2*z+a)
   const fold=.154*cos(t*8+.6*z)+.053*cos(t*13-.73*z)
   return [V(x+w*c*(1+fold*.56),y+d*s*(1+fold)-k*pow(abs(c),3),z+sat(z*4)*sat((3.2-z)*1.3)*(.18*c+.061*cos(a*3))),1+fold*1.41]
  })
 // Sash with the returned end tucked into the belt.
 for(let i=0;i<4;i++){
  loft([[2.007+i*.053,.467,.408],[2.043+i*.053,.491,.418],[2.085+i*.053,.465,.389]],33,i===2?high:brown,
   ([z,w,d],c,s,a)=>[V(-.02+w*c,.029+d*s,z+.056*c+.022*sin(3*a+i*.5)),.9+.09*cos(7*a)])
 }
 for(let i=0;i<2;i++){
  const x=i*.097
  sweep([[x-.31,-.29,2.161,.05],[x-.315,-.356,2.03,.076],[x-.368,-.351,1.793,.072],[x-.289,-.365,1.562,.057],[x-.337,-.326,1.386+i*.16,.018]],brown,9,3)
 }
 // Shoulder seams and layered lapels.
 for(const s of [-1,1]){
  sweep([[-.035*s,-.019,3.16,.068],[.227*s,-.165,3.163,.134],[.396*s,-.238,3.027,.156],[.474*s,-.252,2.794,.118],[.473*s,-.214,2.531,.088],[.311*s,-.303,2.271,.067],[.248*s,-.275,2.153,.038]],aged,12,3)
  for(let i=0;i<(coarse?1:3);i++){
   const k=.042*i
   sweep([[.153*s,-.057,3.222,.043],[(.197+k)*s,-.242,3.159,.053],[(.247+k)*s,-.337,3.067,.047],[(.158+k)*s,-.395,2.947,.042],[(.026+k)*s,-.426,2.761,.039],[(-.086+k)*s,-.331,2.408,.018]],i===2?high:brown,9,3)
  }
 }
 // Raised left arm. A bell sleeve, with a shaded opening and raised
 // piping, is shaped around the arm rather than stretched to the hand.
 loft([[.397,-.057,2.982,.231,.239,0],[.555,-.086,3.063,.285,.293,.084],[.76,-.12,3.119,.237,.26,.199],[.934,-.155,3.213,.206,.237,.249],[1.091,-.21,3.321,.222,.235,.409],[1.192,-.267,3.409,.235,.212,.68],[1.231,-.303,3.446,.248,.211,.845],[1.273,-.318,3.476,.244,.21,.915],[1.279,-.317,3.466,.208,.191,.838],[1.16,-.257,3.358,.141,.157,.431],[1.044,-.202,3.278,.108,.079,.181]],36,aged,
  ([x,y,z,w,h,d],c,s,a,t)=>{
   const g=pow(max(0,-s),1.54)
   const f=.115*sin(6*a+t*3.1)+.05*sin(10*a-t)
   return [V(x-s*h*(.27+.37*t)+c*w*.196+g*d*.125,y+c*w*(1+f)-.036*g,z+s*h*(1+f)-g*d*(1-.062*c)),(.994+f*1.71)*(t>.79?.49:1)]
  },3)
 sweep([[1.046,-.199,3.279,.159],[1.228,-.293,3.469,.145],[1.459,-.396,3.673,.117],[1.596,-.452,3.811,.081],[1.656,-.481,3.866,.078],[1.711,-.506,3.929,.046]],skin,17,3)
 for(let i=0;i<3;i++){
  const d=i*.04
  sweep([[1.18+d,-.263-.41*d,3.44+d,.152],[1.2+d,-.278-.41*d,3.462+d,.164],[1.221+d,-.285-.41*d,3.49+d,.148]],brown,15,2)
 }
 // The hand opens upwards and out. Width across the metacarpals lies
 // on the palm plane. Fingers follow distinct arcs and taper at the tips.
 const along=V(.73,-.32,.75).normalize(),across=V(.38,.923,.026)
 across.addScaledVector(along,-across.dot(along)).normalize()
 const up=along.clone().cross(across)
 const palm=(u,v,w)=>V(1.669,-.485,3.888).addScaledVector(across,u).addScaledVector(up,v).addScaledVector(along,w)
 oval([[0,0,-.086,.042,.04],[0,0,-.018,.076,.069],[0,0,.037,.085,.064],[-.009,.007,.115,.125,.069],[.002,.01,.205,.124,.052],[.008,.009,.231,.108,.039],[.008,.008,.244,.095,.011]],skin,22,palm)
 for(let i=0;i<4;i++){
  const k=i-1.5,t=k*.059,l=[.434,.489,.484,.451][i]
  sweep([[t,.013,.189,.032],[t*1.077,.007,.244,.031],[t*1.296,-.018,.317,.026],[t*1.45,-.006,l-.072,.025],[t*1.62,.025,l-.02,.021],[t*1.646,.036,l,.009]],skin,9,2,palm)
 }
 sweep([[.048,.018,.046,.046],[.104,.046,.083,.045],[.156,.076,.138,.038],[.206,.101,.19,.033],[.236,.139,.231,.026],[.241,.146,.24,.016]],skin,10,2,palm)

 // The free arm presses a scroll against the hip, the long cuff
 // falling into the cloak with a scallop under the elbow.
 loft([[-1.06,.004,.562,.069,.114],[-1.029,.043,.789,.137,.162],[-.933,.059,1.169,.214,.20],[-.848,.018,1.67,.241,.286],[-.738,-.102,2.076,.275,.359],[-.703,-.091,2.46,.247,.297],[-.641,-.054,2.821,.213,.267],[-.57,-.042,3.037,.22,.234],[-.487,-.038,3.202,.105,.138]],33,aged,
  ([x,y,z,w,d],c,s,a)=>{
   const f=.145*sin(7*a+.74*z)
   return [V(x+w*c*(1+f),y+d*s*(1+f),z+.14*c*sat(2.85-z)),1+f*1.46]
  })
 sweep([[-.655,-.102,2.69,.103],[-.695,-.149,2.542,.204],[-.719,-.281,2.341,.235],[-.696,-.421,2.235,.187],[-.603,-.483,2.191,.142],[-.49,-.508,2.199,.092]],brown,20,3)
 // Rolled manuscript and projecting rim.
 sweep([[-.869,-.528,1.985,.077],[-.831,-.528,2.016,.086],[-.416,-.513,2.308,.083],[-.147,-.508,2.494,.089]],high,17,2)
 sweep([[-.198,-.508,2.459,.096],[-.151,-.508,2.492,.106],[-.139,-.508,2.501,.09]],brown,19)
 sweep([[-.14,-.508,2.503,.061],[-.13,-.508,2.51,.057]],dark,14)
 oval([[-.539,-.565,2.118,.058,.068],[-.488,-.59,2.185,.141,.078],[-.444,-.558,2.274,.131,.081],[-.423,-.514,2.344,.067,.044]],skin,22)
 for(let i=0;i<4;i++){
  const x=-.527+.045*i,z=2.228+.0315*i
  sweep([[x+.026,-.585,z+.035,.036],[x+.014,-.651,z,.034],[x+.043,-.642,z-.076,.03],[x+.066,-.6,z-.101,.021]],skin,8,2)
 }
 sweep([[-.577,-.455,2.261,.061],[-.498,-.499,2.316,.058],[-.446,-.593,2.346,.043],[-.382,-.616,2.342,.025]],skin,10)
 // Neck and head. Turn the face towards the lifted hand and ease the
 // chin up so the eyes and nose still read from the bottom of the steps.
 oval([[0,-.051,3.071,.211,.187],[.011,-.071,3.24,.159,.156],[.022,-.082,3.498,.177,.179]],skin)
 const turn=.343,pitch=-.107
 const head=(x,y,z)=>{
  const f=y*cos(pitch)-(z-3.536)*sin(pitch)
  return V(.047+x*cos(turn)-f*sin(turn),-.132+x*sin(turn)+f*cos(turn),3.536+y*sin(pitch)+(z-3.536)*cos(pitch))
 }
 const wire=(pts,m,n=7)=>sweep(pts,m,n,2,head)
 const shape=(pts,m,n=22)=>oval(pts,m,n,head)
 // Planes of the cheekbones, the hollow rising from the jaw and the
 // eye sockets cut directly into a single continuous head.
 loft([[3.319,.052,.079,-.101],[3.353,.136,.131,-.081],[3.409,.173,.188,-.043],[3.49,.203,.206,-.006],[3.562,.208,.224,.006],[3.627,.201,.237,.008],[3.683,.204,.237,.012],[3.746,.213,.245,.019],[3.84,.211,.234,.023],[3.936,.151,.178,.032],[3.98,.061,.079,.028]],52,skin,
   ([z,w,d,cy],c,s)=>{
    const x=w*c
    const bump=(u,h,sx,sz)=>exp(-(((abs(x)-u)/sx)**2+((z-h)/sz)**2))
    const eye=bump(.093,3.617,.063,.035)
    const lip=bump(.003,3.448,.082,.055)
    const relief=.035*bump(.122,3.541,.057,.043)+.028*bump(.083,3.664,.076,.017)
               +.024*bump(0,3.401,.072,.038)+.031*lip-.048*eye-.021*bump(.142,3.471,.027,.037)
    return [head(x,cy+d*s-max(0,-s)*relief,z),1-.399*eye+.117*lip]
   },4)
 for(const s of [-1,1]){
  shape([[s*.188,0,3.448,.018,.019],[s*.214,-.004,3.482,.031,.047],[s*.212,.001,3.56,.041,.061],[s*.208,0,3.611,.031,.052],[s*.204,-.006,3.622,.017,.028]],brown,12)
  wire([[s*.218,-.04,3.497,.009],[s*.239,-.032,3.531,.014],[s*.241,.004,3.582,.013],[s*.223,.027,3.607,.008]],high)
  if(coarse)continue
  // Upper and lower eyelid and softly modelled brow.
  wire([[s*.036,-.219,3.611,.009],[s*.077,-.217,3.617,.015],[s*.111,-.196,3.62,.012],[s*.153,-.159,3.614,.006]],dark)
  wire([[s*.037,-.227,3.617,.006],[s*.074,-.228,3.631,.007],[s*.109,-.205,3.633,.007],[s*.151,-.164,3.62,.006]],high)
  wire([[s*.038,-.229,3.609,.003],[s*.077,-.222,3.604,.009],[s*.119,-.194,3.607,.008],[s*.151,-.164,3.615,.003]],skin)
  shape([[s*.091,-.221,3.606,.003,.006],[s*.091,-.223,3.616,.009,.008],[s*.091,-.222,3.628,.004,.004]],dark,9)
  wire([[s*.062,-.219,3.593,.003],[s*.105,-.203,3.586,.005],[s*.135,-.18,3.599,.002]],aged)
  wire([[s*.017,-.236,3.651,.011],[s*.052,-.246,3.659,.016],[s*.114,-.214,3.67,.017],[s*.154,-.17,3.661,.014],[s*.184,-.114,3.64,.004]],dark)
 }
 // Nose bridge, nostrils, upper and lower lip.
 shape([[0,-.230,3.504,.021,.019],[0,-.254,3.516,.05,.038],[0,-.271,3.544,.041,.056],[0,-.248,3.591,.032,.035],[0,-.214,3.661,.032,.03],[0,-.198,3.686,.033,.034]],high,22)
 for(const s of [-1,1]){
  shape([[s*.043,-.242,3.508,.019,.02],[s*.042,-.251,3.524,.027,.03],[s*.044,-.231,3.549,.021,.021]],skin,13)
  wire([[s*.025,-.265,3.509,.006],[s*.039,-.27,3.512,.011],[s*.054,-.26,3.511,.005]],dark)
 }
 wire([[-.089,-.222,3.447,.008],[0,-.254,3.449,.018],[.093,-.224,3.444,.007]],dark,10)
 wire([[-.061,-.236,3.438,.006],[0,-.254,3.431,.018],[.061,-.235,3.435,.006]],skin,11)
 // Beard taper, with engraved locks following the cheek and jaw.
 shape([[.014,-.181,3.193,.043,.063],[.003,-.143,3.243,.109,.118],[0,-.105,3.311,.161,.146],[0,-.093,3.383,.179,.153],[0,-.071,3.449,.188,.119],[0,-.021,3.526,.185,.11]],dark,30)
 if(!coarse)for(let i=-9;i<=9;i++){
  const f=i/9,k=abs(f)
  wire([[.175*f,-.212+.149*k*k,3.411+.143*k**3,.005],[.17*f,-.247+.129*k*k,3.389+.063*k*k+.012*cos(i),.021],[.129*f+.014,-.254+.085*k*k,3.308+.031*k*k+.007*sin(i),.019],[.093*f+.003,-.249+.061*k*k,3.235+.011*sin(i*4),.013],[.065*f+.021,-.235+.039*k*k,3.199+.038*k+.007*sin(i),.004]],i%3?aged:brown,6)
 }
 for(const s of [-1,1]){
  wire([[0,-.249,3.487,.016],[s*.038,-.257,3.481,.027],[s*.087,-.24,3.466,.025],[s*.139,-.195,3.433,.019],[s*.161,-.139,3.446,.008]],dark,10)
  wire([[s*.011,-.272,3.494,.006],[s*.052,-.282,3.482,.008],[s*.097,-.254,3.461,.008],[s*.147,-.194,3.433,.003]],brown)
 }

 // Tucked turban tails. A succession of oblique courses sits above
 // the brow, with a raised twist at the temple and a cloth crown.
 shape([[0,.016,3.693,.228,.231],[0,.016,3.759,.274,.283],[0,.02,3.889,.302,.307],[0,.014,3.995,.258,.261],[0,0,4.058,.129,.143],[0,-.013,4.066,.057,.072]],brown,32)
 for(let i=0;i<5;i++){
  const mid=3.747+.056*i
  const r=[.256,.291,.311,.299,.257][i]
  const tilt=[-.163,.108,.175,-.188,-.146][i]
  loft([[-.050,r-.029],[-.019,r+.013],[.014,r+.022],[.054,r-.027]],42,i===1||i===3?brown:aged,
   ([v,d],c,s,a)=>[head(d*c,.013+d*s*1.056,mid+v+c*tilt*.231+.013*sin(3*a+.756*i)),.97+.079*sin(7*a-.325*i)])
 }
 for(let i=0;i<3;i++){
  const u=i*.044
  wire([[-.213-u*.51,.118,3.836,.075],[-.258-u,.112,3.634,.046],[-.253-u,.121,3.453,.066],[-.316-u,.034,3.29,.061],[-.323-u,-.086,3.148,.061],[-.386-u,-.143,3.018,.042],[-.421-u,-.126,2.898,.034],[-.437-u,-.024,2.809,.016]],brown,10)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(idx)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 return g
}
function burnished(){
 const surface=new T.MeshStandardMaterial({
  side:T.DoubleSide,vertexColors:true,roughness:.49,metalness:.43,
  envMapIntensity:1.24
 })
 // Diffuse sky bounce off the marble. Preserve the detail on the shaded
 // side at noon, especially below the turban and sleeve.
 surface.onBeforeCompile=p=>{
  p.fragmentShader=p.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=1.-abs(dot(normalize(vViewPosition),normal));
    outgoingLight+=diffuseColor.rgb*(.23+.159*pow(clamp(rim,0.,1.),2.));
    #include <opaque_fragment>
  `)
 }
 return surface
}

// Print only the carved letterforms. Alpha testing leaves the actual veining,
// joints and cast shadows in the limestone visible around the script.
function inscription(base){
 if(typeof document==='undefined')return
 const page=document.createElement('canvas')
 page.width=1536;page.height=514
 const c=page.getContext('2d')
 if(!c?.fillText)return
 c.direction='rtl';c.textAlign='center';c.textBaseline='middle'
 for(const [name,y,h] of [['أبو الطّيّب المتنبّي',186,213],['٣٠٣ – ٣٥٤ هـ',407,87]]){
  c.font='bold '+h+'px "Traditional Arabic", "Arabic Typesetting", Plex, Arial'
  c.fillStyle='#fff4d9';c.fillText(name,771,y+5,1440)
  c.fillStyle='#352e27';c.fillText(name,768,y,1440)
 }
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const script=new T.Mesh(new T.PlaneGeometry(2.946,.986).rotateX(PI/2),
  new T.MeshStandardMaterial({map,roughness:.79,alphaTest:.32,alphaToCoverage:true}))
 script.position.set(0,-1.334,2.105)
 script.receiveShadow=true
 base.add(script)
}
