import {buildings,toLocal,navFloor} from './circulation.js'
// Plan only the current level. Lifts and stairs still require boarding on
// foot, and the runtime collision check waits for each opening leaf.
export function routeTo(grid,p,goalX,goalY,blocked){
 const {r}=grid
 if(!Number.isFinite(goalX+goalY)||Math.hypot(goalX-p.x,goalY-p.y)>168)return null
 const open=()=>1
 function height(x,y){
  for(const c of buildings){
   if(Math.abs(x-c.x)>7||Math.abs(y-c.y)>7)continue
   const [u,v]=toLocal(c,x,y)
   if(v>-.27&&v<c.d+.33&&Math.abs(u)<c.w/2+.31)return -328
  }
  const z=grid.floor(x,y)
  if(z<-5||blocked(x,y,z))return -328
  return navFloor(x,y,z,grid,open,open)
 }
 if(Math.abs(height(p.x,p.y)-p.z)>.34)return null
 const x0=Math.floor((Math.min(p.x,goalX)-22)*r),y0=Math.floor((Math.min(p.y,goalY)-22)*r)
 const w=Math.ceil((Math.max(p.x,goalX)+22)*r)-x0,h=Math.ceil((Math.max(p.y,goalY)+22)*r)-y0,N=w*h
 const at=(x,y)=>Math.round(x*r)-x0+(Math.round(y*r)-y0)*w,X=i=>(x0+i%w)/r,Y=i=>(y0+Math.floor(i/w))/r
 const start=at(p.x,p.y)
 let goal=at(goalX,goalY),dmin=Infinity
 for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
  const i=at(goalX,goalY)+a+b*w,d=Math.hypot(X(i)-goalX,Y(i)-goalY)
  if(d<dmin&&height(X(i),Y(i))>-5){goal=i;dmin=d}
 }
 if(dmin>.98||start===goal)return null
 const z=new Int16Array(N).fill(-32768),prev=new Int32Array(N),cost=new Float32Array(N).fill(Infinity),done=new Uint8Array(N)
 const check=i=>z[i]===-32768?(z[i]=Math.round(Math.max(-320,height(X(i),Y(i)))*100)):z[i]
 const heap=[],targetX=goal%w,targetY=Math.floor(goal/w)
 const heuristic=i=>{
  const x=Math.abs(i%w-targetX),y=Math.abs(Math.floor(i/w)-targetY)
  return (Math.max(x,y)+.4142*Math.min(x,y))*1.16
 }
 function push(i,val){
  let k=heap.length
  while(k>0){
   const j=(k-1)>>1
   if(heap[j].val<=val)break
   heap[k]=heap[j];k=j
  }
  heap[k]={i,val}
 }
 function pop(){
  const i=heap[0].i,tail=heap.pop()
  if(!heap.length)return i
  let k=0
  while(k*2+1<heap.length){
   let ch=k*2+1
   if(ch+1<heap.length&&heap[ch+1].val<heap[ch].val)ch++
   if(heap[ch].val>=tail.val)break
   heap[k]=heap[ch];k=ch
  }
  heap[k]=tail
  return i
 }
 cost[start]=0;push(start,0)
 let iter=0
 const steps=[1,-1,w,-w,w+1,w-1,1-w,-w-1]
 while(heap.length&&iter++<64000){
  const i=pop()
  if(i===goal)break
  if(done[i]||i<w||i>N-w-1||i%w<1||i%w===w-1)continue
  done[i]=1
  const base=check(i)
  for(let k=0;k<8;k++){
   const d=steps[k],j=i+d
   if(done[j]||Math.abs(check(j)-base)>32)continue
   if(k>3){
    const dy=Math.sign(d)*w
    if(Math.abs(check(i+dy)-base)>32||Math.abs(check(i+d-dy)-base)>32)continue
   }
   const v=cost[i]+(k>3?1.4142:1)
   if(v+.00015>=cost[j])continue
   prev[j]=i;cost[j]=v;push(j,v+heuristic(j))
  }
 }
 if(!isFinite(cost[goal]))return null
 const raw=[]
 for(let k=goal;k!==start;k=prev[k])raw.push([X(k),Y(k)])
 raw.push([p.x,p.y]);raw.reverse()
 function clear([x,y],[u,v]){
  let prev=height(x,y)
  const steps=Math.ceil(Math.hypot(u-x,v-y)*14)
  for(let k=1;k<=steps;k++){
   const a=x+(u-x)*k/steps,b=y+(v-y)*k/steps,h=height(a,b)
   if(Math.abs(prev-h)>.32)return false
   prev=h
  }
  return true
 }
 const way=[]
 for(let i=0;i<raw.length-1;){
  let end=Math.min(i+102,raw.length-1)
  while(end>i+1&&!clear(raw[i],raw[end]))end=i+Math.floor((end-i)*.78)
  if(!clear(raw[i],raw[end]))return null
  way.push(raw[end]);i=end
 }
 return way
}
