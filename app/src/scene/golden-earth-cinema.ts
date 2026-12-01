/** Single-purpose, lazily allocated transparent render surface; visible-only frame scheduling in UI.
 * One sphere, one atmosphere, one batched energy mesh. The original world renderer
 * is suspended by film.ts once this scene's black backdrop fully covers it. */
import * as THREE from 'three';
import type { EarthFrame } from '../ui/golden-earth.ts';
import { EARTH_GOLD } from '../experience/golden-earth-palette.ts';
export interface EarthCinema{paint(f:EarthFrame,offset?:number,tilt?:number,clock?:number,origin?:{x:number;y:number}):void}
const vertex=`
varying vec2 vUv;varying vec3 vNormal;varying vec3 vPosition;varying vec3 vView;
void main(){vUv=uv;vNormal=normalize(normalMatrix*normal);vPosition=position;vec4 p=modelViewMatrix*vec4(position,1.);vView=-p.xyz;gl_Position=projectionMatrix*p;}
`;
export async function createEarthCinema(canvas:HTMLCanvasElement):Promise<EarthCinema>{
  const low=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!low,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const loader=new THREE.TextureLoader();
  let day:THREE.Texture,night:THREE.Texture,borders:THREE.Texture;
  try{[day,night,borders]=await Promise.all([loader.loadAsync('/media/earth/blue-marble-4k.jpg'),loader.loadAsync('/media/earth/black-marble-4k.jpg'),loader.loadAsync('/media/earth/boundaries-4k.svg')]);}
  catch(e){renderer.dispose();throw e;}
  for(const t of [day,night]){t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(low?2:8,renderer.capabilities.getMaxAnisotropy());}
  borders.colorSpace=THREE.NoColorSpace;borders.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35.5,1,.1,65);camera.position.set(0,0,5);
  const root=new THREE.Group(),planet=new THREE.Group();root.add(planet);scene.add(root);
  const sphere=new THREE.SphereGeometry(1,low?64:112,low?40:72);
  const solarColors={uGold:{value:new THREE.Color(EARTH_GOLD.gold)},uDeep:{value:new THREE.Color(EARTH_GOLD.deep)},uHot:{value:new THREE.Color(EARTH_GOLD.hot)},uWhite:{value:new THREE.Color(EARTH_GOLD.white)}};
  const earthMat=new THREE.ShaderMaterial({uniforms:{...solarColors,uDay:{value:day},uNight:{value:night},uBorders:{value:borders},uLight:{value:0},uReveal:{value:0},uPhase:{value:0},uClock:{value:0}},vertexShader:vertex,fragmentShader:`
    uniform sampler2D uDay,uNight,uBorders;uniform float uLight,uReveal,uPhase,uClock;uniform vec3 uGold,uDeep,uHot,uWhite;
    varying vec2 vUv;varying vec3 vNormal,vPosition,vView;
    void main(){
      vec3 N=normalize(vNormal),V=normalize(vView),L=normalize(vec3(-.62,.42,.67));
      float incidence=dot(N,L),daySide=smoothstep(-.24,.75,incidence);
      float rim=pow(1.-max(0.,dot(N,V)),2.7);
      vec3 photo=texture2D(uDay,vUv).rgb;
      vec3 night=texture2D(uNight,vUv).rgb;
      // Selective photographic grade: no chartreuse, no yellow oceans.
      // Natural dark terrain stays intact; bright land becomes metallic solar gold.
      float lum=dot(photo,vec3(.2126,.7152,.0722));
      float landMask=smoothstep(.006,.12,max(photo.r,photo.g)-photo.b*.78);
      float green=max(0.,photo.g-max(photo.r,photo.b));
      float brightLand=landMask*smoothstep(.045,.25,lum);
      vec3 natural=mix(vec3(lum),photo,.76);
      natural.g-=green*.34*landMask;
      natural=max(vec3(0.),natural);
      float relief=pow(clamp(lum*2.5,0.,1.),.83);
      vec3 metal=mix(uDeep*.58,uGold,relief);
      metal=mix(metal,uHot,relief*relief*.23);
      vec3 albedo=mix(natural,metal,brightLand*.94);
      vec3 gold=albedo*(.40+.73*daySide);
      // Ocean stays deep blue, with a restrained natural specular reflection.
      gold+=vec3(.002,.008,.024)*(1.-landMask);
      float spec=pow(max(dot(N,normalize(L+V)),0.),44.);
      gold+=vec3(.06,.15,.29)*spec*.18*(1.-landMask);
      // City lights: compact, high-contrast cores, no yellow fog over the land.
      float citySignal=max(night.r,max(night.g,night.b));
      vec2 px=vec2(1./4096.,1./2048.);
      float surround=0.;
      surround+=texture2D(uNight,vUv+px*vec2(1.5,0.)).r;
      surround+=texture2D(uNight,vUv-px*vec2(1.5,0.)).r;
      surround+=texture2D(uNight,vUv+px*vec2(0.,1.5)).r;
      surround+=texture2D(uNight,vUv-px*vec2(0.,1.5)).r;
      surround*=.25;
      float city=pow(max(0.,citySignal-.008),.55);
      float core=smoothstep(.035,.42,citySignal);
      float sweep=smoothstep(-.15,.18,uLight*1.45-(vPosition.x*.32+vPosition.y*.18+.48));
      float flicker=.97+.03*sin(uClock*2.2+vUv.x*91.+vUv.y*73.);
      vec3 emission=city*uGold*4.4+pow(max(0.,surround-.018),.72)*uGold*.68+core*uHot*.90;
      float e=max(emission.r,max(emission.g,emission.b));
      emission/=1.+max(0.,e-.82)*1.05;
      // Blend bright city cores over the grade, rather than adding a green/yellow wash.
      float urban=clamp(e*.72,0.,.95)*sweep*uLight;
      gold=mix(gold,emission,urban*flicker);
      float borders=texture2D(uBorders,vUv).r;
      float boundary=smoothstep(.18,.78,borders);
      gold=mix(gold,uGold*(.60+.24*daySide),boundary*uReveal*.76);
      float pulse=exp(-pow((vPosition.x*.55+vPosition.y*.26+.45-uPhase*1.4)*17.,2.));
      gold=mix(gold,metal,pulse*brightLand*uLight*(1.-uLight)*.70);
      gold+=rim*vec3(.012,.045,.11)*(.40+.60*daySide);
      float peak=max(gold.r,max(gold.g,gold.b));
      gold/=1.+max(0.,peak-.96)*.9;
      float reveal=smoothstep(-.12,.19,uReveal*1.42-(vPosition.y*.28+vPosition.x*.27+.48));
      float alpha=mix(reveal*smoothstep(0.,.12,uReveal),1.,smoothstep(.75,1.,uReveal));
      if(alpha<.008)discard;
      gl_FragColor=vec4(gold,alpha);
      #include <colorspace_fragment>
    }
  `,transparent:true,depthWrite:true,toneMapped:false});
  planet.add(new THREE.Mesh(sphere,earthMat));
  const atmo=new THREE.ShaderMaterial({uniforms:{uAlpha:{value:0},uGold:solarColors.uGold},vertexShader:vertex,fragmentShader:`
    uniform float uAlpha;uniform vec3 uGold;varying vec3 vNormal,vView;
    void main(){float fres=pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vView)))),3.4);gl_FragColor=vec4(uGold,fres*uAlpha);}
  `,transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const atmosphere=new THREE.Mesh(sphere,atmo);atmosphere.scale.setScalar(1.035);atmosphere.renderOrder=3;root.add(atmosphere);
  // Optical handoff is projected from the actual city pole in the other scene.
  // The expanding wave and planet share that origin; no disconnected ribbons.
  const burstScene=new THREE.Scene(),burstCamera=new THREE.Camera();
  const burstMat=new THREE.ShaderMaterial({uniforms:{uOrigin:{value:new THREE.Vector2()},uAspect:{value:1},uProgress:{value:0},uClock:{value:0},uGold:solarColors.uGold,uHot:solarColors.uHot},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform vec2 uOrigin;uniform float uAspect,uProgress,uClock;uniform vec3 uGold,uHot;
      void main(){
       vec2 p=(vUv*2.-1.-uOrigin)*vec2(uAspect,1.);
       float r=length(p),theta=atan(p.y,p.x);
       float t=clamp((uProgress-.375)/.24,0.,1.);
       float env=smoothstep(.372,.398,uProgress)*(1.-smoothstep(.53,.66,uProgress));
       float front=t*2.8;
       float shock=exp(-pow((r-front)*19.,2.));
       float decay=exp(-r*2.2);
       float rays=pow(.5+.5*sin(theta*19.+sin(theta*7.)*2.1),14.);
       float fine=pow(.5+.5*sin(theta*43.+sin(theta*13.)*1.4),22.);
       float stream=pow(.5+.5*sin(r*32.-uClock*6.+theta*5.),4.);
       float reach=1.-smoothstep(front-.10,front+.13,r);
       float halo=exp(-r*r/(.008+.14*t));
       float core=exp(-r*r/(.0008+.011*t));
       float kick=exp(-pow((t-.095)*9.,2.));
       float a=env*(core*1.6+halo*(.44+.55*kick)+shock*.65*exp(-r*.8)+(rays*.50+fine*.18)*stream*reach*exp(-r*1.35));
       vec3 col=mix(uGold,uHot,core*.75+shock*.20);
       gl_FragColor=vec4(col,clamp(a,0.,.95));
       #include <colorspace_fragment>
      }`,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  burstScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),burstMat));
  // Small occasional outward optical pulses; one batched set of curves in local
  // planet space. Gold arcs stay attached to the rotating surface.
  const arcPositions:number[]=[],arcPhases:number[]=[];
  for(let i=0;i<(low?6:12);i++){
    const theta=i*2.39996323,lat=Math.sin(i*1.7)*.85;
    const normal=new THREE.Vector3(Math.cos(lat)*Math.cos(theta),Math.sin(lat),Math.cos(lat)*Math.sin(theta));
    const tangent=new THREE.Vector3(-Math.sin(theta),.18,Math.cos(theta)).normalize();
    const sample=(t:number)=>normal.clone().multiplyScalar(1.008+.24*Math.sin(Math.PI*t)+.12*t).addScaledVector(tangent,.22*t);
    for(let j=0;j<18;j++){for(const t of [j/18,(j+1)/18]){const p=sample(t);arcPositions.push(p.x,p.y,p.z);arcPhases.push(i+t*.48);}}
  }
  const arcGeo=new THREE.BufferGeometry();arcGeo.setAttribute('position',new THREE.Float32BufferAttribute(arcPositions,3));arcGeo.setAttribute('aPhase',new THREE.Float32BufferAttribute(arcPhases,1));
  const arcMat=new THREE.ShaderMaterial({uniforms:{uClock:{value:0},uK:{value:0},uGold:solarColors.uGold},
    vertexShader:`attribute float aPhase;varying float vPhase;void main(){vPhase=aPhase;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float vPhase;uniform float uClock,uK;uniform vec3 uGold;void main(){float cycle=fract(uClock*.19+floor(vPhase)*.173);float t=fract(vPhase)*2.0833;float gate=smoothstep(.05,.18,cycle)*(1.-smoothstep(.34,.56,cycle));float head=exp(-pow((t-cycle*2.6)*7.,2.));gl_FragColor=vec4(uGold,uK*gate*head*.66);#include <colorspace_fragment>
    }`.replace(';#include',';\n#include'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const arcs=new THREE.LineSegments(arcGeo,arcMat);planet.add(arcs);
  const originWorld=new THREE.Vector3(),targetWorld=new THREE.Vector3();
  let width=0,height=0,last='';
  function paint(f:EarthFrame,offset=0,tilt=0,clock=0,origin={x:0,y:0}){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const key=[Math.round(f.progress*1500),Math.round(offset*40),Math.round(tilt*40),Math.round(clock*30),origin.x.toFixed(4),origin.y.toFixed(4)].join(':');
    if(w===width&&h===height&&key===last)return;last=key;
    if(w!==width||h!==height){width=w;height=h;const ratio=Math.min(window.devicePixelRatio||1,low?1:1.5,1920/w,1280/h);renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const a=w/h;camera.aspect=a;camera.updateProjectionMatrix();}
    const a=w/h,portrait=w<=860,scale=portrait?Math.min(1.03,1.6*a*.86):Math.min(1.30,1.6*a*.56);
    // Unproject the exact pole screen position onto the planet's plane.
    const halfH=5*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    originWorld.set(origin.x*halfH*a,origin.y*halfH,0);
    targetWorld.set(portrait?0:.50*1.6*a,portrait?.43:0,0);
    root.position.copy(originWorld).lerp(targetWorld,f.handoff);
    root.scale.setScalar(scale);
    planet.rotation.set(.09+tilt*Math.PI/180,-(f.longitude+offset)*Math.PI/180,-.13);
    planet.scale.setScalar(f.scale);atmosphere.scale.setScalar(f.scale*1.035);
    earthMat.uniforms.uLight.value=f.light;earthMat.uniforms.uReveal.value=f.reveal;earthMat.uniforms.uPhase.value=f.progress;earthMat.uniforms.uClock.value=clock;
    atmo.uniforms.uAlpha.value=f.art*(.045+.085*f.light);
    burstMat.uniforms.uOrigin.value.set(origin.x,origin.y);burstMat.uniforms.uAspect.value=a;burstMat.uniforms.uProgress.value=f.progress;burstMat.uniforms.uClock.value=clock;
    planet.visible=f.reveal>.001;atmosphere.visible=f.art>.001;
    arcMat.uniforms.uClock.value=clock;arcMat.uniforms.uK.value=f.light*f.reveal;arcs.visible=f.light>.55;
    renderer.render(scene,camera);
    if(f.progress>.372&&f.progress<.66){renderer.autoClear=false;renderer.render(burstScene,burstCamera);renderer.autoClear=true;}
  }
  return {paint};
}
