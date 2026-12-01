/** Single-purpose, lazily allocated transparent render surface; no animation loop.
 * One sphere, one atmosphere, one batched energy mesh. The original world renderer
 * is suspended by film.ts once this scene's black backdrop fully covers it. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { EarthFrame } from '../ui/golden-earth.ts';
export interface EarthCinema{paint(f:EarthFrame):void}
const vertex=`
varying vec2 vUv;varying vec3 vNormal;varying vec3 vPosition;varying vec3 vView;
void main(){vUv=uv;vNormal=normalize(normalMatrix*normal);vPosition=position;vec4 p=modelViewMatrix*vec4(position,1.);vView=-p.xyz;gl_Position=projectionMatrix*p;}
`;
export async function createEarthCinema(canvas:HTMLCanvasElement):Promise<EarthCinema>{
  const low=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!low,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const loader=new THREE.TextureLoader();
  let day:THREE.Texture,night:THREE.Texture;
  try{[day,night]=await Promise.all([loader.loadAsync('/media/earth/blue-marble-4k.jpg'),loader.loadAsync('/media/earth/black-marble-4k.jpg')]);}
  catch(e){renderer.dispose();throw e;}
  for(const t of [day,night]){t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(low?2:8,renderer.capabilities.getMaxAnisotropy());}
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2,2,1.6,-1.6,.1,20);camera.position.set(0,0,5);
  const root=new THREE.Group(),planet=new THREE.Group();root.add(planet);scene.add(root);
  const sphere=new THREE.SphereGeometry(1,low?64:112,low?40:72);
  const earthMat=new THREE.ShaderMaterial({uniforms:{uDay:{value:day},uNight:{value:night},uLight:{value:0},uReveal:{value:0},uPhase:{value:0}},vertexShader:vertex,fragmentShader:`
    uniform sampler2D uDay,uNight;uniform float uLight,uReveal,uPhase;
    varying vec2 vUv;varying vec3 vNormal,vPosition,vView;
    void main(){
      vec3 N=normalize(vNormal),V=normalize(vView),L=normalize(vec3(-.62,.42,.67));
      float incidence=dot(N,L),daySide=smoothstep(-.24,.75,incidence);
      float rim=pow(1.-max(0.,dot(N,V)),2.7);
      vec3 photo=texture2D(uDay,vUv).rgb;
      vec3 night=texture2D(uNight,vUv).rgb;
      float lum=dot(photo,vec3(.2126,.7152,.0722));
      // Preserve the real coastline, mountain relief and vegetation texture.
      float land=clamp((photo.r+photo.g)*.9-photo.b*.95,0.,1.);
      float detail=pow(max(.001,lum),.68);
      vec3 base=mix(vec3(.012,.022,.034),vec3(.55,.27,.055),smoothstep(.015,.20,land));
      base+=detail*vec3(.54,.31,.105);
      vec3 gold=base*(.18+.95*daySide)+detail*vec3(.17,.09,.018)*uLight;
      float city=pow(max(night.r,max(night.g,night.b)),.74);
      float sweep=smoothstep(-.15,.18,uLight*1.45-(vPosition.x*.32+vPosition.y*.18+.48));
      gold+=city*vec3(1.45,.73,.065)*sweep*uLight*(.45+.55*(1.-daySide));
      float pulse=exp(-pow((vPosition.x*.55+vPosition.y*.26+.45-uPhase*1.4)*14.,2.));
      gold+=vec3(.65,.32,.025)*pulse*land*uLight*(1.-uLight)*2.0;
      gold+=rim*vec3(.23,.12,.015)*(.45+.55*daySide);
      float reveal=smoothstep(-.12,.19,uReveal*1.42-(vPosition.y*.28+vPosition.x*.27+.48));
      float alpha=reveal*smoothstep(0.,.12,uReveal);
      if(alpha<.008)discard;
      gl_FragColor=vec4(gold,alpha);
      #include <colorspace_fragment>
    }
  `,transparent:true,depthWrite:true,toneMapped:false});
  planet.add(new THREE.Mesh(sphere,earthMat));
  const atmo=new THREE.ShaderMaterial({uniforms:{uAlpha:{value:0}},vertexShader:vertex,fragmentShader:`
    uniform float uAlpha;varying vec3 vNormal,vView;
    void main(){float fres=pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vView)))),3.4);gl_FragColor=vec4(.95,.47,.055,fres*uAlpha);}
  `,transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const atmosphere=new THREE.Mesh(sphere,atmo);atmosphere.scale.setScalar(1.035);atmosphere.renderOrder=3;root.add(atmosphere);
  // Blue optical filaments arrive from the preceding network and warm into gold at the Earth.
  const pieces:THREE.BufferGeometry[]=[];
  const lanes=low?5:9;
  for(let i=0;i<lanes;i++){
    const angle=i*2.39996,rr=.27+(i%3)*.19;
    const end=new THREE.Vector3(-.70,Math.cos(angle)*rr,Math.sin(angle)*rr+.30).normalize().multiplyScalar(1.008);
    const points=[new THREE.Vector3(-6.6,Math.cos(angle)*.8-.14,Math.sin(angle)*.7),
      new THREE.Vector3(-3.4,Math.cos(angle)*.52-.08,Math.sin(angle)*.52),
      new THREE.Vector3(-1.9,Math.cos(angle)*.46,Math.sin(angle)*.45),
      new THREE.Vector3(-1.16,Math.cos(angle)*.48,Math.sin(angle)*.43+.15),end];
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),low?36:64,.007+(i%3)*.003,4,false);
    g.setAttribute('aLane',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(i),1));pieces.push(g);
  }
  const combined=mergeGeometries(pieces,false)!;pieces.forEach(g=>g.dispose());
  const flowMat=new THREE.ShaderMaterial({uniforms:{uProgress:{value:0},uTransfer:{value:0}},
    vertexShader:`attribute float aLane;varying vec2 vUv;varying float vLane;void main(){vUv=uv;vLane=aLane;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uProgress,uTransfer;varying vec2 vUv;varying float vLane;
      void main(){float u=vUv.x;float front=smoothstep(-.2,.10,uProgress*2.4-u);float phase=fract(u*4.5-uProgress*10.+vLane*.13);
      float pulse=smoothstep(.48,.93,phase)*(1.-smoothstep(.93,1.,phase));float tail=exp(-pow((u-uProgress*1.7)*4.,2.));
      vec3 col=mix(vec3(.11,.62,1.),vec3(1.,.62,.07),smoothstep(.38,.92,u));
      gl_FragColor=vec4(col,(.12+.70*pulse+.30*tail)*front*uTransfer);}
    `,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const flow=new THREE.Mesh(combined,flowMat);flow.renderOrder=2;root.add(flow);
  let width=0,height=0,last=-1;
  function paint(f:EarthFrame){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const key=Math.round(f.progress*1500);
    if(w===width&&h===height&&key===last)return;last=key;
    if(w!==width||h!==height){width=w;height=h;const ratio=Math.min(window.devicePixelRatio||1,low?1:1.5,1920/w,1280/h);renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const a=w/h;camera.left=-1.6*a;camera.right=1.6*a;camera.updateProjectionMatrix();}
    const a=w/h,portrait=w<=860,scale=portrait?Math.min(1.03,1.6*a*.86):Math.min(1.30,1.6*a*.56);
    root.position.set(portrait?0:.50*1.6*a,portrait?.43:0,0);
    root.scale.setScalar(scale);
    planet.rotation.set(.09,-f.longitude*Math.PI/180,-.13);
    planet.scale.setScalar(f.scale);atmosphere.scale.setScalar(f.scale*1.035);
    earthMat.uniforms.uLight.value=f.light;earthMat.uniforms.uReveal.value=f.reveal;earthMat.uniforms.uPhase.value=f.progress;
    atmo.uniforms.uAlpha.value=f.art*(.19+.39*f.light);flowMat.uniforms.uProgress.value=f.progress;flowMat.uniforms.uTransfer.value=f.transfer;
    planet.visible=f.reveal>.001;atmosphere.visible=f.art>.001;flow.visible=f.transfer>.001;
    renderer.render(scene,camera);
  }
  return {paint};
}
