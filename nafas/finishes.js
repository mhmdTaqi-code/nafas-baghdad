import * as T from 'three'
import {roomLight} from './daylight.js'

// Share program state with the first indoor batches without instantiating
// furniture or starting any interior image downloads in the overview.
const finishes=new WeakMap()
export function finish(scene,wood){
 if(!finishes.has(scene)){
  const plain=new T.MeshStandardMaterial({roughness:.50,metalness:.05})
  const field=roomLight(scene,plain,p=>detail(p,wood))
  finishes.set(scene,{plain,field})
 }
 return finishes.get(scene)
}

function detail(p,wood){
 p.uniforms.grain={value:wood}
 p.vertexShader=`
   attribute float finishCode;
   varying vec3 survey;
   varying vec3 faceCoord;
   varying vec2 part;
   varying vec3 partNormal;
 `+p.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   survey=(instanceMatrix*vec4(position,1.)).xyz;
   part=vec2(finishCode,fract(dot(instanceMatrix[3].xy,vec2(.57,1.41))));
   partNormal=abs(normal);
   vec3 len=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   faceCoord=finishCode>4.5?position:position*len;
 `)
 p.fragmentShader=`
   uniform sampler2D grain;
   varying vec3 survey;
   varying vec3 faceCoord;
   varying vec2 part;
   varying vec3 partNormal;
 `+p.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 t=faceCoord; vec3 N=partNormal;
   if(part.x>.5&&part.x<3.5){
     vec2 g=part.x<1.5?vec2(t.y+t.z,t.x+N.x*t.z):
       (part.x<2.5?vec2(t.x+t.z,t.y+N.y*t.x):vec2(t.x+t.y,t.z+N.z*t.y));
     float v=texture2D(grain,g*vec2(1.35,.624)+vec2(part.y,.37*part.y)).r;
     diffuseColor.rgb*=clamp(.986+3.9*(v-.565)+.058*(part.y-.5),.65,1.32);
   }else if(part.x>3.5&&part.x<4.5){
     vec2 st=N.z>.62?t.xy:(N.x>.62?t.yz:t.xz);
     float att=1.-smoothstep(.15,.83,length(fwidth(st*200.)));
     vec2 weave=sin(st*1256.6);
     diffuseColor.rgb*=.993+att*(weave.x*.066+weave.y*.045);
   }else if(part.x>4.5&&part.x<5.5){
     // Thin board caps, gilt tooling on the spine and a cut paper edge.
     vec2 aa=max(fwidth(t.xz),vec2(.0001));
     float cap=1.-smoothstep(.434-aa.y,.434+aa.y,abs(t.z));
     float middle=1.-smoothstep(.397-aa.x,.397+aa.x,abs(t.x));
     float pages=cap*middle*(1.-step(.5,N.y));
     float bar=abs(abs(t.z-.104+(part.y-.5)*.213)-.080);
     float gilt=(1.-smoothstep(.014-aa.y*.54,.014+aa.y*.54,bar))*middle*step(.57,N.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.67,.48),pages*.86+gilt*.56*(1.-smoothstep(.04,.19,aa.y)));
     diffuseColor.rgb*=.87+.13*middle;
   }else if(part.x>6.5&&part.x<7.5){
     float glaze=abs(abs(t.z-.089)-.108);
     float aa=max(.001,fwidth(t.z));
     float stripe=(1.-smoothstep(.016-aa,.016+aa,glaze))*(1.-smoothstep(.02,.12,aa));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.6,.24),stripe*.7);
     diffuseColor.rgb*=.78+.28*smoothstep(-.4,.35,t.z);
   }else if(part.x>7.5&&part.x<8.5){
     // A muted screen with a cyan horizon and reflected upper light.
     vec3 shade=mix(vec3(.016,.056,.086),vec3(.158,.312,.336),smoothstep(-.49,.47,t.z+.34*t.x));
     shade+=vec3(.088,.092,.08)*smoothstep(.30,.354,t.z-.4*t.x);
     diffuseColor.rgb=shade;
   }else if(part.x>8.5&&N.z>.61){
     vec2 key=t.xy*vec2(17.,5.);
     vec2 aa=fwidth(key);
     vec2 cap=1.-smoothstep(vec2(.385)-aa*.4,vec2(.45)+aa*.4,abs(fract(key+.5)-.5));
     diffuseColor.rgb*=.51+.76*cap.x*cap.y*(1.-smoothstep(.45,1.17,aa.x));
   }
 `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=part.x>8.5?.63:part.x>7.5?.19:part.x>5.5?.32:(part.x>3.5?.86:.51);
 `).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   if(part.x>5.5&&part.x<6.5)metalnessFactor=.62;
 `)
}
