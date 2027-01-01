import * as T from 'three'
const tau=2*Math.PI
export function bronzeCast(){
 const v=[],colors=[]
 const bronze=new T.Color()
 const face=(a,b,c,col)=>{v.push(...a,...b,...c);bronze.set(col);for(let i=0;i<3;i++)colors.push(bronze.r,bronze.g,bronze.b)}
 function loft(sections,c=0x403c36,facets=18,pleat=.024){
  let prev
  for(const [z,x,y,w,d,tilt=0] of sections){
   const q=Array.from({length:facets},(_,i)=>{
    const a=tau*i/facets,s=1+pleat*Math.sin(5*a+.21*z)
    return [x+Math.cos(a)*w*s,y+Math.sin(a)*d*s,z+Math.cos(a)*tilt]
   })
   if(prev)for(let j=0;j<facets;j++){
    const n=(j+1)%facets
    face(prev[j],prev[n],q[n],c);face(prev[j],q[n],q[j],c)
   }
   else for(let i=1;i<facets-1;i++)face(q[0],q[i+1],q[i],c)
   prev=q
  }
  for(let i=1;i<facets-1;i++)face(prev[0],prev[i],prev[i+1],c)
 }
 function finish(){
 const body=new T.BufferGeometry()
 body.setAttribute('position',new T.Float32BufferAttribute(v,3));body.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 body.computeVertexNormals()
 const statue=new T.Mesh(body,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49,metalness:.54}))
  return statue
 }
 return {loft,face,finish}
}
