// Local footstep samples, played only after deliberate interaction.
const file=name=>new URL('./sound/'+name,import.meta.url).href
const wish={on:true,steps:true,stepsLevel:25}
const watchers=new Set()
const KEY='nafas-footsteps'
try{wish.on=localStorage.getItem(KEY)!=='off'}catch{}
let ctx,stepsOut,touched=false
function wake(){
 if(!wish.on||document.hidden)return
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 touched=true
 if(!ctx){
  ctx=new Audio()
  stepsOut=ctx.createGain()
  stepsOut.connect(ctx.destination)
 }
 stepsOut.gain.value=.05
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
for(const event of ['pointerdown','keydown','touchend'])addEventListener(event,wake,{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend().catch(()=>{});else if(touched)wake()})
export function change(key,value){
 if(key!=='on')return
 wish.on=value
 try{localStorage.setItem(KEY,value?'on':'off')}catch{}
 if(value)wake()
 else if(stepsOut)stepsOut.gain.value=0
 for(const fn of watchers)fn()
}
export const sound=()=>wish
export const watch=fn=>watchers.add(fn)
const sheets={hall:[16,.6],pave:[16,.42],deck:[16,.9],lawn:[16,.5],
 'run-hall':[16,.5],'run-pave':[16,.36],'run-deck':[16,.8],'run-lawn':[16,.42]}
// ---- steps
const loaded={}
function sheet(name){
 const s=loaded[name]
 if(s!==undefined)return s
 loaded[name]=null
 fetch(file(name+'.mp3?v=3')).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()})
  .then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(b=>{loaded[name]=b})
  .catch(()=>{setTimeout(()=>{if(!loaded[name])delete loaded[name]},9000)})
 return null
}
const recent=[] // the last few steps heard, so that none comes back too soon
let foot=1,sounding=0
function plant(name,force=1,rate=1){
 if(!ctx||ctx.state!=='running'||!wish.on||!wish.steps||!wish.stepsLevel)return false
 const b=sheet(name)
 if(!b)return false
 const [n,slot]=sheets[name]
 let i
 do i=Math.floor(Math.random()*n);while(recent.includes(i))
 if(recent.push(i)>5)recent.shift()
 foot=-foot
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=b;src.playbackRate.value=rate*(.94+Math.random()*.1)*(foot>0?1.012:.988)
 g.gain.value=force*(.8+Math.random()*.26)*(foot>0?1:.93)
 src.connect(g)
 if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=foot*.09;g.connect(p);p.connect(stepsOut)}
 else g.connect(stepsOut)
 src.start(0,i*slot,slot-.01)
 sounding++;src.onended=()=>{g.disconnect();sounding--}
 return true
}
let gone=0,quiet=0,going=false,next=1,tired=0
export const steps={planted:0,run:false}
// Called on every walking frame with the metres covered, the seconds they took and the floor under the visitor.
export function walked(distance,dt,now,floor,volume=1){
 if(distance<dt*.12){
  if(!going){tired=Math.max(0,tired-dt*.5);return}
  if((quiet+=dt)<.09)return
  // Coming to rest brings the trailing foot down softly beside the other.
  if(gone>.3&&plant(floor(),.42*volume,.96))steps.planted++
  going=false;gone=0;return
 }
 if(!going||now-steps.at>420){going=true;gone=.5;if(now-steps.at>6e3)tired=0;if(ctx&&wish.on&&wish.steps){const f=floor();sheet(f);sheet('run-'+f)}}
 steps.at=now;quiet=0
 if(!touched||!wish.on||!wish.steps)return
 const speed=distance/dt,run=Math.min(1,Math.max(0,(speed-1.54)/2.32))
 gone+=distance
 // An easy 110 steps a minute at a walk and 160 at a run, never quite even.
 const length=Math.min(1.45,Math.max(.56,.84+run*.61))*next
 if(gone<length)return
 gone=Math.min(gone-length,length*.5)
 next=.97+Math.random()*.06
 // On a long walk the steps draw back a little, as the ear stops minding them.
 tired=Math.min(1,tired+.055)
 volume*=1-.3*tired
 const name=floor()
 steps.floor=name
 // The running sound takes over once the pace is nearer a run; until its file is here the walking one stands in.
 const fast=run>.45&&plant('run-'+name,volume,.97+run*.05)
 if(fast||plant(name,volume,1+run*.05))steps.planted++
 steps.run=fast
}
