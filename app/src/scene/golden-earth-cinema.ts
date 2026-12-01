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
  const earthMat=new THREE.ShaderMaterial({uniforms:{...solarColors,uDay:{value:day},uNight:{value:night},uBorders:{value:borders},uLight:{value:0},uReveal:{value:0},uPhase:{value:0}},vertexShader:vertex,fragmentShader:`
    uniform sampler2D uDay,uNight,uBorders;uniform float uLight,uReveal,uPhase;uniform vec3 uGold,uDeep,uHot,uWhite;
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
      float detail=pow(max(.001,lum),.76);
      float borders=texture2D(uBorders,vUv).r;
      // Keep oceans comparatively dark, with a champagne-gold land surface and
      // a bright solar highlight instead of the previous brown/copper grading.
      float landMask=smoothstep(.015,.20,land);
      float terrain=clamp(detail*1.32+landMask*.19,0.,1.);
      vec3 ocean=mix(vec3(.006,.008,.011),uDeep*.19,daySide);
      ocean+=uGold*(.025+.070*uLight)*daySide;
      vec3 landGold=mix(uDeep*.90,uGold,terrain);
      landGold=mix(landGold,uHot,detail*.20*daySide);
      vec3 base=mix(ocean,landGold,.10+landMask*.90);
      vec3 gold=base*(.46+.94*daySide);
      gold+=uGold*(detail*.24+landMask*.13)*uLight;
      // A restrained warm specular lobe follows the spherical light, preserving
      // satellite relief, coastlines and visible urban texture beneath it.
      float spec=pow(max(dot(N,normalize(L+V)),0.),25.);
      gold+=uHot*spec*(.085+.14*uLight)*(.35+.65*(1.-landMask));
      // Actual photographed city clusters, with a localized optical bloom.
      float citySignal=max(night.r,max(night.g,night.b));
      vec2 px=vec2(1./4096.,1./2048.);
      float surround=0.;
      surround+=texture2D(uNight,vUv+px*vec2(2.,0.)).r;
      surround+=texture2D(uNight,vUv-px*vec2(2.,0.)).r;
      surround+=texture2D(uNight,vUv+px*vec2(0.,2.)).r;
      surround+=texture2D(uNight,vUv-px*vec2(0.,2.)).r;
      surround*=.25;
      float city=pow(max(0.,citySignal),.40);
      float core=smoothstep(.008,.48,citySignal);
      float sweep=smoothstep(-.15,.18,uLight*1.45-(vPosition.x*.32+vPosition.y*.18+.48));
      gold*=1.-.14*uLight;
      gold+=uDeep*(.045+.14*landMask)*uLight;
      gold+=city*uGold*4.65*sweep*uLight;
      gold+=pow(max(0.,surround),.48)*uGold*1.68*sweep*uLight;
      gold+=core*uHot*1.75*sweep*uLight;
      gold+=borders*uGold*.31*uReveal*(.55+.45*daySide);
      float pulse=exp(-pow((vPosition.x*.55+vPosition.y*.26+.45-uPhase*1.4)*14.,2.));
      gold+=uGold*.88*pulse*landMask*uLight*(1.-uLight)*2.;
      gold+=rim*uGold*(.035+.065*daySide);
      // Compress only overbright values, protecting the yellow hue and texture
      // rather than allowing additive city highlights to clip to flat white.
      float peak=max(gold.r,max(gold.g,gold.b));
      gold/=1.+max(0.,peak-.95)*.82;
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
       float t=clamp((uProgress-.235)/.29,0.,1.);
       float env=smoothstep(.185,.255,uProgress)*(1.-smoothstep(.47,.63,uProgress));
       float front=t*2.0;
       float shock=exp(-pow((r-front)*19.,2.));
       float decay=exp(-r*2.2);
       float rays=pow(.5+.5*sin(theta*31.+sin(theta*9.)*2.1),10.);
       float fine=pow(.5+.5*sin(theta*67.+sin(theta*17.)*1.4),15.);
       float stream=pow(.5+.5*sin(r*32.-uClock*6.+theta*5.),4.);
       float reach=1.-smoothstep(front-.10,front+.13,r);
       float halo=exp(-r*r/(.008+.14*t));
       float core=exp(-r*r/(.0008+.011*t));
       float a=env*(core*.92+halo*.30+shock*.25*decay+(rays*.46+fine*.21)*stream*reach*decay);
       vec3 col=mix(uGold,uHot,core*.75+shock*.20);
       gl_FragColor=vec4(col,clamp(a,0.,.95));
       #include <colorspace_fragment>
      }`,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  burstScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),burstMat));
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
    earthMat.uniforms.uLight.value=f.light;earthMat.uniforms.uReveal.value=f.reveal;earthMat.uniforms.uPhase.value=f.progress;
    atmo.uniforms.uAlpha.value=f.art*(.10+.18*f.light);
    burstMat.uniforms.uOrigin.value.set(origin.x,origin.y);burstMat.uniforms.uAspect.value=a;burstMat.uniforms.uProgress.value=f.progress;burstMat.uniforms.uClock.value=clock;
    planet.visible=f.reveal>.001;atmosphere.visible=f.art>.001;
    renderer.render(scene,camera);
    if(f.progress>.185&&f.progress<.63){renderer.autoClear=false;renderer.render(burstScene,burstCamera);renderer.autoClear=true;}
  }
  return {paint};
}
