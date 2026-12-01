/**
 * SET77 SOLAR | ENERGIA VIVA v0.8
 * Travessia elétrica cinematográfica original, sem geometrias de túnel.
 * Os efeitos são cenográficos, não simulação física de descarga elétrica.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01 } from '../experience/network-effects.ts';
import type { WireRoute } from './wire-route.ts';
type Quality = 'high' | 'low';
/** GPU-only traveling highlights on ALL blue strands.
 * A texture-free procedural shader avoids uploads/geometry rebuild every frame,
 * and follows the existing TubeGeometry UV along the actual cable route. */
function livingFilament(aura: boolean) {
  return new THREE.ShaderMaterial({
    name: aura ? 'solar_blue_live_aura' : 'solar_blue_live_core',
    uniforms: {
      uAura: { value: aura ? 1 : 0 },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uTravel: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uBoost;
      attribute float aLane;
      attribute vec3 aTint;
      varying float vLane,vDepth,vFacing;
      varying vec3 vTint;
      varying vec2 vCableUv;
      void main() {
        vCableUv = uv;
        vLane=aLane;vTint=aTint;
        float uLane=aLane;
        float tremor = sin(uv.x * 109.0 - uTime * 5.1 + uLane * 1.31)
                     * sin(uv.x * 36.0 + uTime * 1.85 + uLane);
        vec3 lively = position + normal * (0.016 + uBoost * 0.010) * tremor;
        vec4 viewPos=modelViewMatrix*vec4(lively,1.0);
        vDepth=-viewPos.z;
        vFacing=max(0.,dot(normalize(normalMatrix*normal),normalize(-viewPos.xyz)));
        gl_Position = projectionMatrix * viewPos;
      }
    `,
    fragmentShader: `
      uniform float uAura;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uBoost;
      uniform float uTravel;
      varying float vLane,vDepth,vFacing;
      varying vec3 vTint;
      varying vec2 vCableUv;
      void main() {
        float uLane=vLane;
        // Accumulated phase is continuous as the scroll boost decays.
        float along = vCableUv.x * 16.0 - uTravel + uLane * 0.23;
        float carrier = 0.5 + 0.5 * sin(along * 6.2831853);
        float train = pow(carrier, 9.0);
        float echo = pow(0.5 + 0.5 * sin(along * 6.2831853 - 1.25), 5.0);
        float breathing = 0.92 + 0.08 * sin(uTime * 2.7 + uLane * 1.7);
        // Saturated blue body, short traveling highlights, softer cylindrical halo.
        float surge=pow(0.5+0.5*sin(along*3.14159265-uTime*.36),14.);
        float illumination = (0.54 + 0.90 * train + 0.24 * echo + .18*surge) * breathing;
        float profile=mix(.60+.40*vFacing,pow(vFacing,1.9),uAura);
        float alpha=clamp(uOpacity*illumination*profile,0.,.88)*smoothstep(.06,.44,vDepth);
        vec3 tint=mix(vTint,vec3(.55,.90,1.),train*(1.-uAura)*.34);
        gl_FragColor = vec4(tint,alpha);
      }
    `,
    transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Restore the original tunnel volume while batching all strands into two static draws.
 * The actual cable remains the axis; no CPU shards or per-frame geometry uploads. */
export const NETWORK_BUDGET = {
  high: { lanes: 8, segments: 156, radial: 5, halos: 4, spread: .84 },
  low: { lanes: 5, segments: 96, radial: 4, halos: 2, spread: .76 },
} as const;

export function createEnergyField(quality:Quality,reducedMotion:boolean,route:WireRoute){
  const group=new THREE.Group();group.name='energia_viva_filamentos';
  const budget=NETWORK_BUDGET[quality];
  const cores:THREE.BufferGeometry[]=[],halos:THREE.BufferGeometry[]=[];
  const palette=['#9bdfff','#45b8f7','#58caff','#1686dd','#91ddff','#32a3ef','#62bdec','#39bdf5'];
  const makeGeometry=(curve:THREE.CatmullRomCurve3,i:number,radius:number,color:string)=>{
    const g=new THREE.TubeGeometry(curve,budget.segments,radius,budget.radial,false);
    const n=g.attributes.position.count,tint=new THREE.Color(color);
    const lanes=new Float32Array(n).fill(i),colors=new Float32Array(n*3);
    for(let j=0;j<n;j++){colors[j*3]=tint.r;colors[j*3+1]=tint.g;colors[j*3+2]=tint.b;}
    g.setAttribute('aLane',new THREE.BufferAttribute(lanes,1));
    g.setAttribute('aTint',new THREE.BufferAttribute(colors,3));
    return g;
  };
  for(let i=0;i<budget.lanes;i++){
    const controls:THREE.Vector3[]=[];
    for(let j=0;j<=budget.segments;j++){
      const u=j/budget.segments,{point,right,normal}=route.sample(u);
      const r=i===0?.055:(.42+((i-1)%4)*.26)*budget.spread;
      const angle=i*2.39996+Math.sin(u*18.7+i*1.2)*.36;
      point.addScaledVector(right,r*Math.cos(angle));
      point.addScaledVector(normal,r*Math.sin(angle));
      controls.push(point);
    }
    const curve=new THREE.CatmullRomCurve3(controls,false,'centripetal');
    cores.push(makeGeometry(curve,i,.045+(i%3)*.008,palette[i]));
    if(i%2===0&&halos.length<budget.halos)
      halos.push(makeGeometry(curve,i,.16+(i%3)*.018,i===0?'#91ddff':'#62bdec'));
  }
  const core=livingFilament(false),aura=livingFilament(true);
  const batch=(parts:THREE.BufferGeometry[],mat:THREE.ShaderMaterial,order:number)=>{
    const geometry=mergeGeometries(parts,false)!;
    parts.forEach(g=>g.dispose());
    const mesh=new THREE.Mesh(geometry,mat);mesh.renderOrder=order;group.add(mesh);
  };
  batch(halos,aura,6);batch(cores,core,7);
  let T=0,strength=0,time=0,scrollKick=0,beamTravel=0;
  const shade=()=>{
    core.uniforms.uOpacity.value=strength*.70;
    aura.uniforms.uOpacity.value=strength*.18;
    for(const mat of [core,aura]){
      mat.uniforms.uTime.value=time;
      mat.uniforms.uBoost.value=scrollKick;
    }
    core.uniforms.uTravel.value=beamTravel;
    aura.uniforms.uTravel.value=beamTravel;
  };
  const setProgress=(t:number,envelope:number)=>{
    if(strength>.002)scrollKick=clamp01(scrollKick+Math.abs(t-T)*13);
    T=t;strength=reducedMotion?0:clamp01(envelope);
    group.visible=strength>.002;
    if(group.visible)shade();
  };
  setProgress(0,0);
  return {
    group,
    get active(){return strength>.002&&!reducedMotion;},
    setProgress,
    nudge(amount=0.1){if(strength>.002&&!reducedMotion)scrollKick=clamp01(scrollKick+amount);},
    tick(dt:number){
      if(strength<=.002||reducedMotion)return;
      const step=Math.min(.05,Math.max(0,dt));
      time+=step;
      beamTravel+=step*(1.30+.85*scrollKick);
      scrollKick=Math.max(0,scrollKick-step*1.9);
      shade();
    }
  };
}
