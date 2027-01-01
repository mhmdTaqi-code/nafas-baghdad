import {softEdge} from './daylight.js'
// World-space joints keep the same scale across the survey/district seam.
// A derivative-filtered running bond fades to a warm mineral colour at height.
export const pavementGL=/* glsl */`
float nfGrain(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
vec3 nfPaving(vec3 pigment,vec2 p,float coarse){
 vec2 v=p*vec2(1.6666667,3.3333333);
 vec2 fw=max(fwidth(v),vec2(.001));
 float yy=floor(v.y);
 v.x+=.5*mod(yy,2.);
 vec2 cell=floor(v);
 vec2 size=vec2(.0065,.013)+fw*.31;
 vec2 joint=.5-abs(fract(v)-.5);
 vec2 m=1.-smoothstep(size-fw*.5,size+fw*.5,joint);
 float gloss=(smoothstep(.002,.015,joint.y)-smoothstep(.015,.032,joint.y));
 float colour=nfGrain(cell);
 vec3 variation=(colour-.47)*vec3(.111,.12,.124)+vec3(.024,.011,-.006)*(nfGrain(cell.yx)-.5);
 float f=1.-smoothstep(.14,.73,max(fw.x,fw.y));
 float t=.955+coarse*.091;
 return pigment*t*(vec3(1.)+f*(variation+gloss*.06-vec3(.255*max(m.x,m.y))));
}
`
export function streetFinish(material,stone){
 material.customProgramCacheKey=()=>'Rusafa walking stone 2'
 material.onBeforeCompile=p=>{
  softEdge(p)
  p.uniforms.nfLime={value:stone}
  p.vertexShader='varying vec3 nfPos;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n nfPos=position;')
  p.fragmentShader='varying vec3 nfPos;uniform sampler2D nfLime;\n'+pavementGL+p.fragmentShader
  p.fragmentShader=p.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 norm=abs(normalize(cross(dFdx(nfPos),dFdy(nfPos))));
   vec2 surfaceUV=norm.z>.8?nfPos.xy:(norm.x>.45?nfPos.yz:nfPos.xz);
   float grit=texture2D(nfLime,surfaceUV*.33).g;
   vec3 tileColour=nfPaving(diffuseColor.rgb,surfaceUV,grit);
   if(norm.z>.8){
    if(diffuseColor.r>.235&&diffuseColor.r<.77)diffuseColor.rgb=tileColour;
    else diffuseColor.rgb*=.894+grit*.21;
   }
  `)
 }
}

