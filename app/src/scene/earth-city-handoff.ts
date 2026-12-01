/** Actual city conductor topology -> distant feeder pole -> cinematic ignition. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { finaleAt } from '../experience/golden-earth-finale.ts';
import { EARTH_GOLD } from '../experience/golden-earth-palette.ts';
import type { World } from './world.ts';
import type { FilmPose } from './camera-rig.ts';
export function createEarthCityHandoff(world:Pick<World,'conductors'>,quality:'high'|'low',reduced:boolean){
 const root=new THREE.Group();root.name='earth_finale_city_network';root.visible=false;
 const feeder=world.conductors.find(c=>c.id==='ac_city_feeder')!.pts;
 const pole=feeder[feeder.length-1].clone();
 const routes=world.conductors.filter(c=>/^ac_city_(feeder|[ns]\d+)$/.test(c.id));
 const core:THREE.BufferGeometry[]=[],aura:THREE.BufferGeometry[]=[];
 for(const c of routes){
  const points=c.id==='ac_city_feeder'?c.pts.slice(2):[...c.pts].reverse();
  const total=points.slice(1).reduce((n,p,i)=>n+p.distanceTo(points[i]),0);let dist=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=a.distanceTo(b);if(len<.001)continue;
   const make=(radius:number)=>{const g=new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,radius,quality==='high'?5:4,false);
    const uv=g.getAttribute('uv');for(let j=0;j<uv.count;j++)uv.setX(j,(dist+uv.getX(j)*len)/Math.max(total,1));return g;};
   core.push(make(.115));aura.push(make(.38));dist+=len;
  }
 }
 const color=new THREE.Color(EARTH_GOLD.gold);
 function batch(parts:THREE.BufferGeometry[],soft:boolean){
  const geom=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());
  const mat=new THREE.ShaderMaterial({uniforms:{uProgress:{value:0},uClock:{value:0},uStrength:{value:0},uGold:{value:color},uSoft:{value:soft?1:0}},
   vertexShader:`varying vec2 vUv;varying float vFacing;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vFacing=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform float uProgress,uClock,uStrength,uSoft;uniform vec3 uGold;varying vec2 vUv;varying float vFacing;
    void main(){float phase=fract(vUv.x*3.8-uClock*.72-uProgress*5.);float head=pow(max(0.,sin(phase*3.14159)),9.);
    float arrival=smoothstep(-.13,.08,uProgress*5.2-vUv.x);vec3 col=mix(vec3(.05,.42,.95),uGold,smoothstep(.045,.25,uProgress));
    float a=arrival*uStrength*(.22+.78*head)*mix(.92,.18*pow(vFacing,2.),uSoft);
    gl_FragColor=vec4(mix(col,vec3(1.,.93,.56),head*.3),a);}`,
   transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  root.add(new THREE.Mesh(geom,mat));return mat;
 }
 const materials=[batch(core,false),batch(aura,true)];
 const glowMat=new THREE.ShaderMaterial({uniforms:{uK:{value:0},uCharge:{value:0},uClock:{value:0},uGold:{value:color}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uK,uCharge,uClock;uniform vec3 uGold;void main(){vec2 p=(vUv-.5)*2.;float r=length(p),ang=atan(p.y,p.x);float beat=.7+.3*sin(uClock*(6.+uCharge*12.));float rings=pow(.5+.5*cos(r*32.+uClock*9.),12.)*exp(-r*r*3.);float rays=pow(.5+.5*sin(ang*13.+r*10.+uClock*2.),10.)*exp(-r*4.);float a=exp(-r*r*7.)*.45+exp(-r*r*80.)*.95+uCharge*(rings*.42+rays*.55)*beat;gl_FragColor=vec4(mix(uGold,vec3(1.,.96,.72),exp(-r*r*25.)),clamp(a*uK*(1.-smoothstep(.7,1.,r)),0.,1.));}`,
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(12,12),glowMat);glow.position.copy(pole);glow.rotation.y=Math.PI*.5;root.add(glow);
 const light=new THREE.PointLight(EARTH_GOLD.gold,0,34,2);light.position.copy(pole);root.add(light);
 let progress=0,clock=0;
 const wideEye=new THREE.Vector3(),wideTarget=new THREE.Vector3(),nearEye=new THREE.Vector3(),nearTarget=new THREE.Vector3();
 function samplePose(pose:FilmPose,p:number,aspect:number){
  const f=finaleAt(p),portrait=aspect<.9;
  wideEye.set(pole.x+160,portrait?138:94,pole.z+95);wideTarget.set(pole.x+90,7,pole.z-20);
  nearEye.set(pole.x+18,13,pole.z+(portrait?12:8));nearTarget.copy(pole);
  wideEye.lerp(nearEye,f.dive);wideTarget.lerp(nearTarget,f.dive);
  pose.eye.lerp(wideEye,f.approach);pose.target.lerp(wideTarget,f.approach);
  pose.lens=THREE.MathUtils.lerp(pose.lens,THREE.MathUtils.lerp(portrait?25:31,portrait?37:45,f.dive),f.approach);
 }
 function setProgress(p:number){
  p=reduced?0:p;if(Math.abs(progress-p)<.00001)return false;progress=p;
  const f=finaleAt(p);root.visible=f.network>.001||f.ignition>.001;
  for(const mat of materials){mat.uniforms.uProgress.value=p;mat.uniforms.uStrength.value=f.network;}
  glowMat.uniforms.uK.value=f.ignition;glowMat.uniforms.uCharge.value=f.charge;glow.scale.setScalar(.25+f.charge*1.15);light.intensity=f.ignition*(40+f.charge*380);return true;
 }
 function projectOrigin(camera:THREE.Camera){const p=pole.clone().project(camera);return {x:THREE.MathUtils.clamp(p.x,-1.2,1.2),y:THREE.MathUtils.clamp(p.y,-1.2,1.2)};}
 return {root,samplePose,setProgress,projectOrigin,get active(){return root.visible;},tick(dt:number){clock+=dt;glowMat.uniforms.uClock.value=clock;for(const m of materials)m.uniforms.uClock.value=clock;}};
}
