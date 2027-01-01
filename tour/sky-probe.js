import * as T from 'three'

// Filter the same sky the visitor sees. Preserve a warm ground bounce below
// the horizon. The probe changes only on a daylight change, never per frame.
export function skyProbe(gpu,scene){
 const cache=new WeakMap()
 let current=null
 function apply(texture,night=false){
  if(!texture?.image?.width||texture===current)return
  if(!cache.has(texture)){
   const canvas=document.createElement('canvas')
   canvas.width=1024;canvas.height=512
   const ctx=canvas.getContext('2d')
   ctx.drawImage(texture.image,0,0,1024,512)
   const ground=ctx.createLinearGradient(0,238,0,512)
   ground.addColorStop(0,'rgba(0,0,0,0)')
   ground.addColorStop(.09,night?'#775d51':'#b6aa94')
   ground.addColorStop(.21,night?'#493935':'#948575')
   ground.addColorStop(1,night?'#584537':'#c8b79e')
   ctx.fillStyle=ground;ctx.fillRect(0,238,1024,274)
   const env=new T.CanvasTexture(canvas)
   env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
   const generator=new T.PMREMGenerator(gpu)
   cache.set(texture,generator.fromEquirectangular(env))
   generator.dispose();env.dispose()
  }
  scene.environment=cache.get(texture).texture
  scene.environmentRotation.set(Math.PI/2,0,-1.718)
  current=texture
 }
 return apply
}
