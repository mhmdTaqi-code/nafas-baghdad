import {edge} from './riveredge.js'
import {shore} from './quay.js'
import {rashidY} from './alignment.js'

function blend(a,b,x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}

// Protect the real carriageway in the long views from the heritage centre.
// Test the sightline against the surveyed road, including its bend to the west.
export function rusafaDepth({x,y},dx,dy,r){
 const X=x+dx*r,Y=y+dy*r
 if(X>=-510&&X<=475){
  const span=Math.abs(Y-rashidY(X))
  const along=1-blend(18,58,span)
  r+=along*Math.max(0,480-r)
 }
 if(y+dy*r>edge(x+dx*r)+32)return r
 // Water and the opposite embankment must remain in front at every bearing.
 let far=r
 while(far<1150&&y+dy*far>shore(x+dx*far)-65)far+=12
 return far
}
