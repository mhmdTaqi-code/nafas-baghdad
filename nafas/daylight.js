import {ShaderChunk} from 'three'

// The walking sun window recentres every 6.9 m. Attenuate by observer
// distance *before* that square can clip a shadow. At altitude use the
// light's own UV so the centre of the aerial view stays fully shaded.
const mode={value:0}
export function shadowRange(walk){mode.value=walk?1:0}

// Avoid the PCF taps once the receiver is outside the shaded area.
const weight='nfSunWeight(vDirectionalShadowCoord[ i ], vViewPosition)'
const lightSource=ShaderChunk.lights_fragment_begin.replace(
 'receiveShadow ) ? getShadow( directionalShadowMap[ i ],',
 'receiveShadow && '+weight+' > 0. ) ? getShadow( directionalShadowMap[ i ],'
).replace('directionalLightShadow.shadowIntensity,','directionalLightShadow.shadowIntensity * '+weight+',')
const helper=/* glsl */`
uniform float nfStreetView;
float nfSunWeight(vec4 coord, vec3 eye) {
 vec2 edge=abs(coord.xy/coord.w-vec2(.5));
 float overhead=1.-smoothstep(.295,.498,max(edge.x,edge.y));
 float foot=1.-smoothstep(9.*9.,15.95*15.95,dot(eye,eye));
 return mix(overhead,foot,nfStreetView);
}
`
export function softEdge(shader){
 shader.uniforms.nfStreetView=mode
 shader.fragmentShader=helper+shader.fragmentShader.replace('#include <lights_fragment_begin>',lightSource)
}
