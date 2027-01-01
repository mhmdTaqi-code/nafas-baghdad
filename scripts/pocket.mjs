// Run from the project root after rebuilding lattice.bin.
// Keep full UV coordinates and average opacity, not colour, across 2x2 texels.
import {readFileSync, writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
const root='nafas/data/'
const file=gunzipSync(readFileSync(root+'lattice.bin'))
const at=4+file.readUInt32LE(0)
const {width:w,height:h}=JSON.parse(file.subarray(4,at))
if(w%2||h%2||w*h!==file.length-at)throw Error('Expected even single-channel dimensions')
const meta=Buffer.from(JSON.stringify({width:w/2,height:h/2}))
const output=Buffer.alloc(4+meta.length+w*h/4)
output.writeUInt32LE(meta.length)
meta.copy(output,4)
let dst=4+meta.length
for(let y=0;y<h;y+=2){
 for(let x=0;x<w;x+=2){
  const n=at+y*w+x
  const sum=file[n]+file[n+1]+file[n+w]+file[n+w+1]
  output[dst++]=Math.round(Math.round(sum*31/1020)*255/31)
 }
}
writeFileSync(root+'lattice-mobile.bin',gzipSync(output,{level:9}))
