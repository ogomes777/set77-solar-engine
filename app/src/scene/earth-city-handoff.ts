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
 // Converging 3D optical filaments, anchored in the actual feeder pole.
 // Static batched geometry, time-driven GPU pulses, no per-frame particle buffers.
 const chargeCores:THREE.BufferGeometry[]=[],chargeHalos:THREE.BufferGeometry[]=[];
 const lanes=quality==='high'?18:10;
 for(let i=0;i<lanes;i++){
  const ang=i*2.39996323,side=i%2===0?1:-1,range=10+(i%5)*3.1;
  const points:THREE.Vector3[]=[];
  for(let j=0;j<=14;j++){
   const t=j/14,r=range*Math.pow(1-t,1.45),theta=ang+side*t*2.45;
   points.push(pole.clone().add(new THREE.Vector3(Math.cos(theta)*r,Math.sin(theta)*r*.38+Math.sin(Math.PI*t)*2.6,Math.sin(theta)*r*.83)));
  }
  const curve=new THREE.CatmullRomCurve3(points);
  const make=(radius:number)=>{const g=new THREE.TubeGeometry(curve,quality==='high'?48:28,radius,5,false);g.setAttribute('aLane',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i),1));return g;};
  chargeCores.push(make(.032+(i%3)*.014));if(i%2===0)chargeHalos.push(make(.13));
 }
 function chargeBatch(parts:THREE.BufferGeometry[],halo:boolean){
  const geom=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());
  const mat=new THREE.ShaderMaterial({uniforms:{uClock:{value:0},uCharge:{value:0},uK:{value:0},uGold:{value:color},uHalo:{value:halo?1:0}},
   vertexShader:`attribute float aLane;varying vec2 vUv;varying float vLane,vFacing;void main(){vUv=uv;vLane=aLane;vec4 p=modelViewMatrix*vec4(position,1.);vFacing=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec2 vUv;varying float vLane,vFacing;uniform float uClock,uCharge,uK,uHalo;uniform vec3 uGold;
    void main(){float t=vUv.x;float travel=fract(t*2.8-uClock*(.55+uCharge*1.5)-vLane*.139);
     float head=pow(max(0.,sin(travel*3.14159)),14.);
     float tail=pow(max(0.,sin(fract(travel+.18)*3.14159)),5.);
     float start=smoothstep(0.,.12,t);float focus=.32+.68*pow(t,1.7);
     float visibility=smoothstep(.05,.3,uCharge)*uK;
     vec3 col=mix(vec3(.07,.45,.98),uGold,smoothstep(.12,.76,uCharge+t*.30));
     col=mix(col,vec3(1.,.96,.68),head*.58);
     float alpha=visibility*start*focus*(.09+.85*head+.27*tail)*mix(.9,.18*pow(vFacing,2.),uHalo);
     gl_FragColor=vec4(col,alpha);
     #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const mesh=new THREE.Mesh(geom,mat);root.add(mesh);return {mesh,mat};
 }
 const chargeLayers=[chargeBatch(chargeCores,false),chargeBatch(chargeHalos,true)];
 const glowMat=new THREE.ShaderMaterial({uniforms:{uK:{value:0},uCharge:{value:0},uClock:{value:0},uGold:{value:color}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uK,uCharge,uClock;uniform vec3 uGold;void main(){vec2 p=(vUv-.5)*2.;float r=length(p),ang=atan(p.y,p.x);float beat=.90+.10*sin(uClock*(3.+uCharge*5.));float a=exp(-r*r*12.)*.22+exp(-r*r*110.)*.97+uCharge*exp(-r*r*36.)*.48*beat;gl_FragColor=vec4(mix(uGold,vec3(1.,.96,.72),exp(-r*r*25.)),clamp(a*uK*(1.-smoothstep(.7,1.,r)),0.,1.));}`,
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(12,12),glowMat);glow.position.copy(pole);glow.rotation.y=Math.PI*.5;root.add(glow);
 const plasmaMat=new THREE.ShaderMaterial({uniforms:{uK:{value:0},uClock:{value:0},uGold:{value:color}},
  vertexShader:`varying vec3 vP;varying vec3 vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 vP,vN,vV;uniform float uK,uClock;uniform vec3 uGold;
   void main(){vec3 p=normalize(vP);float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
    float noise=sin(p.x*16.+p.y*12.+sin(p.z*10.+uClock*2.4)*2.)*sin(p.z*14.-p.y*9.-uClock*3.);
    float fold=pow(max(0.,1.-abs(noise)*2.6),4.);
    float alpha=uK*(rim*.34+fold*.20+pow(max(0.,noise),5.)*.15);
    gl_FragColor=vec4(mix(uGold,vec3(1.,.95,.69),fold*.55),alpha);
    #include <colorspace_fragment>
   }`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 const plasma=new THREE.Mesh(new THREE.SphereGeometry(1,quality==='high'?40:24,24),plasmaMat);plasma.position.copy(pole);root.add(plasma);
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
  glowMat.uniforms.uK.value=f.ignition;glowMat.uniforms.uCharge.value=f.charge;glow.scale.setScalar(.20+f.charge*.74);
  const release=Math.exp(-Math.pow((p-.39)/.027,2));
  light.intensity=f.ignition*(40+f.charge*290)+release*480;
  plasma.visible=f.charge>.10&&p<.435;plasma.scale.setScalar(.22+f.charge*1.45+release*2.3);plasmaMat.uniforms.uK.value=f.ignition*f.charge*(1-THREE.MathUtils.smoothstep(p,.385,.435));
  const hold=1-THREE.MathUtils.smoothstep(p,.372,.43);for(const layer of chargeLayers){layer.mat.uniforms.uCharge.value=f.charge;layer.mat.uniforms.uK.value=f.ignition*hold;layer.mesh.visible=f.charge>.04&&hold>.001;}return true;
 }
 function projectOrigin(camera:THREE.Camera){const p=pole.clone().project(camera);return {x:THREE.MathUtils.clamp(p.x,-1.2,1.2),y:THREE.MathUtils.clamp(p.y,-1.2,1.2)};}
 return {root,samplePose,setProgress,projectOrigin,get active(){return root.visible;},tick(dt:number){clock+=dt;plasmaMat.uniforms.uClock.value=clock;glowMat.uniforms.uClock.value=clock;for(const l of chargeLayers)l.mat.uniforms.uClock.value=clock;for(const m of materials)m.uniforms.uClock.value=clock;}};
}
