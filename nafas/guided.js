import {routeTo} from './path.js'
const distance=(p,q)=>Math.hypot(p.x-q[0],p.y-q[1])
export function guided(){
 let line=null,wait=0,velocity=0
 function stop(){line=null;wait=0;velocity=0}
 function start(grid,p,x,y,blocked,run){
  line=routeTo(grid,p,x,y,blocked)
  if(!line?.length){stop();return false}
  wait=0;velocity=0
  return true
 }
 function tick(dt,p,z,angle,floor,blocked,canTurn,run){
  let remaining=dt,dist=0,stall=false
  while(line?.length&&remaining>.00001){
   const target=line[0],length=distance(p,target)
   if(length<.001){p.x=target[0];p.y=target[1];line.shift();continue}
   const ux=(target[0]-p.x)/length,uy=(target[1]-p.y)/length
   const desired=Math.atan2(ux,uy),delta=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))
   const speed=(run?4.12:2.03)*Math.min(1,line.length>1?1:.38+length*1.43)
   const slice=Math.min(.015,remaining)
   remaining-=slice
   if(canTurn)angle+=delta*(1-Math.exp(-7.4*slice))
   velocity+=(speed-velocity)*(1-Math.exp(-12*slice))
   const ds=Math.min(length,velocity*slice),x=p.x+ds*ux,y=p.y+ds*uy,next=floor(x,y,z)
   if(Math.abs(next-z)>.34||blocked(x,y,next)){
    // Let a sliding door open. Never snap through a wall or a closing door.
    wait+=slice
    if(wait>.98){stall=true;stop()}
    continue
   }
   wait=0;dist+=ds;p.x=x;p.y=y;z=next
  }
  if(!line?.length)stop()
  return {z,angle,dist,stall}
 }
 return {start,stop,tick,get active(){return !!line}}
}
