import {MeshoptDecoder as decoder} from './decoder.js'
import {tileParts} from './tile-parts.js?v=113'

// A single module worker services the small queues for buildings, timber
// screens and panorama patches. Only transferable geometry crosses back.
self.onmessage=async ({data:{id,job}})=>{
 try{
  await decoder.ready
  const parts=Array.from(tileParts(job)),transfer=[]
  for(const {pts,rgb,normals,ix,uv} of parts){
   transfer.push(pts.buffer,rgb.buffer,normals.buffer,ix.buffer)
   if(uv)transfer.push(uv.buffer)
  }
  self.postMessage({id,parts},transfer)
 }catch{
  self.postMessage({id,parts:null})
 }
}
