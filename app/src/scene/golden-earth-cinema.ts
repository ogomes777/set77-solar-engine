/** Single-purpose, lazily allocated transparent render surface; visible-only frame scheduling in UI.
 * One sphere, one atmosphere, one batched energy mesh. The original world renderer
 * is suspended by film.ts once this scene's black backdrop fully covers it. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { EarthFrame } from '../ui/golden-earth.ts';
export interface EarthCinema{paint(f:EarthFrame,offset?:number,tilt?:number,clock?:number):void}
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
  const earthMat=new THREE.ShaderMaterial({uniforms:{uDay:{value:day},uNight:{value:night},uBorders:{value:borders},uLight:{value:0},uReveal:{value:0},uPhase:{value:0}},vertexShader:vertex,fragmentShader:`
    uniform sampler2D uDay,uNight,uBorders;uniform float uLight,uReveal,uPhase;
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
      vec3 base=mix(vec3(.004,.012,.023),vec3(.22,.105,.016),smoothstep(.015,.20,land));
      base+=detail*vec3(.40,.24,.079);
      vec3 gold=base*(.20+.76*daySide)+detail*vec3(.10,.045,.007)*uLight;
      float city=pow(max(night.r,max(night.g,night.b)),.48);
      float core=smoothstep(.025,.68,max(night.r,max(night.g,night.b)));
      float sweep=smoothstep(-.15,.18,uLight*1.45-(vPosition.x*.32+vPosition.y*.18+.48));
      gold+=city*vec3(1.85,.86,.075)*sweep*uLight*(.70+.30*(1.-daySide));
      gold+=core*vec3(1.25,1.03,.38)*sweep*uLight;
      gold+=borders*vec3(.30,.17,.026)*uReveal*(.20+.80*daySide);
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
  // A volumetric optical field approaches from deep space, folds around the sphere,
  // then diffuses into the city's real night-light texture. Two static batched draws.
  const pieces:THREE.BufferGeometry[]=[],halos:THREE.BufferGeometry[]=[];
  const lanes=low?12:22;
  for(let i=0;i<lanes;i++){
    const angle=i*2.39996,rr=.36+(i%5)*.12,side=i%2===0?1:-1;
    const target=new THREE.Vector3(-.38,Math.cos(angle)*rr,Math.sin(angle)*rr+.24).normalize();
    const points:THREE.Vector3[]=[];
    for(let j=0;j<=12;j++){
      const t=j/12,spread=5.6*Math.pow(1-t,1.7)+.35,theta=angle+Math.pow(t,1.3)*side*1.7;
      const x=-2.5*(1-t)+Math.cos(theta)*spread,y=Math.sin(theta)*spread*.67,z=-16*(1-t)+.35;
      const k=THREE.MathUtils.smoothstep(t,.67,1);
      points.push(new THREE.Vector3(x,y,z).lerp(target,k));
    }
    const curve=new THREE.CatmullRomCurve3(points);
    const make=(r:number)=>{const g=new THREE.TubeGeometry(curve,low?48:80,r,5,false);g.setAttribute('aLane',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(i),1));return g;};
    pieces.push(make(.008+(i%4)*.003));
    if(i%2===0)halos.push(make(.032+(i%3)*.009));
  }
  function batch(parts:THREE.BufferGeometry[],aura:boolean){
    const combined=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());
    const mat=new THREE.ShaderMaterial({uniforms:{uProgress:{value:0},uTransfer:{value:0},uClock:{value:0},uAura:{value:aura?1:0}},
      vertexShader:`attribute float aLane;varying vec2 vUv;varying float vLane,vDepth,vFacing;void main(){vUv=uv;vLane=aLane;vec4 p=modelViewMatrix*vec4(position,1.);vDepth=-p.z;vFacing=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,
      fragmentShader:`uniform float uProgress,uTransfer,uClock,uAura;varying vec2 vUv;varying float vLane,vDepth,vFacing;
      void main(){float u=vUv.x;float front=smoothstep(-.18,.11,uProgress*2.75-u);
      float phase=fract(u*3.6-uProgress*6.-uClock*.50+vLane*.077);
      float pulse=pow(max(0.,sin(phase*3.14159265)),12.);
      float wake=pow(max(0.,sin(fract(phase+.19)*3.14159265)),4.);
      vec3 col=mix(vec3(.035,.30,.92),vec3(1.,.58,.035),smoothstep(.38,.96,u));
      col=mix(col,vec3(.62,.86,1.),pulse*.27*(1.-u));col=mix(col,vec3(1.,.92,.48),pulse*.48*u);
      float depth=1.-smoothstep(7.,30.,vDepth);float profile=mix(.75+.25*vFacing,pow(vFacing,2.),uAura);
      float a=(.16+.85*pulse+.23*wake)*front*uTransfer*(.24+.76*depth)*profile*mix(.78,.17,uAura);
      gl_FragColor=vec4(col,a);}
      `,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const mesh=new THREE.Mesh(combined,mat);mesh.renderOrder=aura?1:2;root.add(mesh);return {mesh,mat};
  }
  const flow=batch(pieces,false),halo=batch(halos,true);
  let width=0,height=0,last=-1;
  function paint(f:EarthFrame,offset=0,tilt=0,clock=0){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const key=Math.round(f.progress*1500)+Math.round(offset*40)*10000+Math.round(tilt*40)*100000000+Math.round(clock*30)*.00001;
    if(w===width&&h===height&&key===last)return;last=key;
    if(w!==width||h!==height){width=w;height=h;const ratio=Math.min(window.devicePixelRatio||1,low?1:1.5,1920/w,1280/h);renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const a=w/h;camera.aspect=a;camera.updateProjectionMatrix();}
    const a=w/h,portrait=w<=860,scale=portrait?Math.min(1.03,1.6*a*.86):Math.min(1.30,1.6*a*.56);
    root.position.set(portrait?0:.50*1.6*a,portrait?.43:0,0);
    root.scale.setScalar(scale);
    planet.rotation.set(.09+tilt*Math.PI/180,-(f.longitude+offset)*Math.PI/180,-.13);
    planet.scale.setScalar(f.scale);atmosphere.scale.setScalar(f.scale*1.035);
    earthMat.uniforms.uLight.value=f.light;earthMat.uniforms.uReveal.value=f.reveal;earthMat.uniforms.uPhase.value=f.progress;
    atmo.uniforms.uAlpha.value=f.art*(.19+.39*f.light);for(const layer of [flow,halo]){layer.mat.uniforms.uProgress.value=f.progress;layer.mat.uniforms.uTransfer.value=f.transfer;layer.mat.uniforms.uClock.value=clock;layer.mesh.visible=f.transfer>.001;}
    planet.visible=f.reveal>.001;atmosphere.visible=f.art>.001;
    renderer.render(scene,camera);
  }
  return {paint};
}
