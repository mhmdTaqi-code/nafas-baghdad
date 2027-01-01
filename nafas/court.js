// Coordinates measured from the walking surfaces. Distances start at
// the lower landing, and grade is continuous through each top tread.
export const flights=[
 {x:353.856,y:-40.158,dx:-.98966,dy:.14347,b:2.5,l:7.7,c:1},
 {x:387.572,y:-38.986,dx:1,dy:0,b:2.65,l:7.7,c:1},
 {x:343.58,y:-121.41,dx:-1,dy:0,b:1.65,l:7.52},
 {x:387.58,y:-121.50,dx:1,dy:0,b:1.65,l:9.37}
]
const abs=Math.abs
export function courtFlight(x,y,z){
 if(x<334||x>400||y< -125||y> -34||z>.38||z< -3.7)return null
 for(const f of flights){
  const p=x-f.x,q=y-f.y,d=p*f.dx+q*f.dy,w=abs(q*f.dx-p*f.dy)
  if(d<-.63||d>f.l+.75||w>f.b+.09)continue
  if(w>f.b-.25||f.c&&w<.19&&d>-.14&&d<f.l+.14)return -328
  if(f.c){
   if(d<0)return -3.18
   if(d<2.7)return -3.18+1.58*d/2.7
   if(d<4.7)return -1.60
   return Math.min(0,-1.6+(d-4.7)*1.6/2.84)
  }
  return -3.18+3.2*Math.min(1,Math.max(0,d/f.l))
 }
 // Return stair inside the river wing. Two flights join the lower
 // landing to a split upper run. No cut through the centre balustrade.
 if(x<391.58||x>397.32||y< -84.7||y> -75.05)return null
 const v=abs(y+79.87)
 if(x<394.79){
  if(v>1.52)return null
  if(v>1.23)return -328
  return -3.18+1.58*Math.max(0,(x-392.085)/2.705)
 }
 if(x>396.76||v>1.61&&x<395.01)return -328
 return Math.min(0,-1.60+1.6*Math.max(0,v-1.5)/2.7)
}
export function courtLanding(scope,x,y,z){
 if(scope!=='walk'&&scope!=='level-4'||x<332||x>401||y< -145||y> -33)return null
 if(scope==='walk'&&z< -2.84&&x>342&&x<397&&y> -138)return 'level-4'
 if(scope==='level-4'&&z>-.28&&courtFlight(x,y,z)!=null)return 'walk'
 return null
}
