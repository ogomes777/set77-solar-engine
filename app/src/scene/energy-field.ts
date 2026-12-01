/**
 * SET77 SOLAR | ENERGIA VIVA v0.8
 * Travessia elétrica cinematográfica original, sem geometrias de túnel.
 * Os efeitos são cenográficos, não simulação física de descarga elétrica.
 */
import * as THREE from 'three';
import { clamp01 } from '../experience/network-effects.ts';
import type { WireRoute } from './wire-route.ts';
type Quality = 'high' | 'low';
/** GPU-only traveling highlights on ALL blue strands.
 * A texture-free procedural shader avoids uploads/geometry rebuild every frame,
 * and follows the existing TubeGeometry UV along the actual cable route. */
function livingFilament(color: string, lane: number, aura: boolean) {
  return new THREE.ShaderMaterial({
    name: aura ? 'solar_blue_live_aura' : 'solar_blue_live_core',
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uTravel: { value: 0 },
      uLane: { value: lane },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uBoost;
      uniform float uLane;
      varying vec2 vCableUv;
      void main() {
        vCableUv = uv;
        float tremor = sin(uv.x * 109.0 - uTime * 5.1 + uLane * 1.31)
                     * sin(uv.x * 36.0 + uTime * 1.85 + uLane);
        vec3 lively = position + normal * (0.006 + uBoost * 0.004) * tremor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(lively, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uBoost;
      uniform float uTravel;
      uniform float uLane;
      varying vec2 vCableUv;
      void main() {
        // Accumulated phase is continuous as the scroll boost decays.
        float along = vCableUv.x * 16.0 - uTravel + uLane * 0.23;
        float carrier = 0.5 + 0.5 * sin(along * 6.2831853);
        float train = pow(carrier, 9.0);
        float echo = pow(0.5 + 0.5 * sin(along * 6.2831853 - 1.25), 5.0);
        float breathing = 0.92 + 0.08 * sin(uTime * 2.7 + uLane * 1.7);
        float illumination = (0.43 + 0.70 * train + 0.12 * echo) * breathing;
        float alpha = clamp(uOpacity * illumination, 0.0, 0.92);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.AdditiveBlending,
  });
}

/** One central conductor, a few close strands, one shared halo. No per-frame geometry uploads. */
export const NETWORK_BUDGET = {
  high: { lanes: 3, segments: 112, radial: 5, radius: .10, halo: .17 },
  low: { lanes: 2, segments: 72, radial: 4, radius: .075, halo: .12 },
} as const;

export function createEnergyField(quality:Quality,reducedMotion:boolean,route:WireRoute){
  const group=new THREE.Group();group.name='energia_viva_filamentos';
  const budget=NETWORK_BUDGET[quality];
  const beams: Array<{core:THREE.ShaderMaterial; aura:THREE.ShaderMaterial|null; i:number}> = [];
  for(let i=0;i<budget.lanes;i++){
    const controls:THREE.Vector3[]=[];
    for(let j=0;j<=budget.segments;j++){
      const u=j/budget.segments,{point,right,normal}=route.sample(u);
      const r=i===0?.035:budget.radius;
      const angle=i*2.39996+Math.sin(u*18.7+i*1.2)*.13;
      point.addScaledVector(right,r*Math.cos(angle));
      point.addScaledVector(normal,r*Math.sin(angle));
      controls.push(point);
    }
    const curve=new THREE.CatmullRomCurve3(controls,false,'centripetal');
    const geom=new THREE.TubeGeometry(curve,budget.segments,i===0?.042:.025,budget.radial,false);
    const core=livingFilament(i===0?'#e5faff':'#9bdfff',i,false);
    const c=new THREE.Mesh(geom,core);c.renderOrder=7;group.add(c);
    let aura:THREE.ShaderMaterial|null=null;
    if(i===0){
      aura=livingFilament(quality==='high'?'#91ddff':'#62bdec',i,true);
      const w=new THREE.Mesh(new THREE.TubeGeometry(curve,budget.segments,budget.halo,budget.radial,false),aura);
      w.renderOrder=6;group.add(w);
    }
    beams.push({core,aura,i});
  }
  let T=0,strength=0,time=0,scrollKick=0,beamTravel=0;
  const shade=()=>{
    beams.forEach(({core,aura,i})=>{
      const breath=.92+.08*Math.sin(time*2.1+i*1.3);
      core.uniforms.uOpacity.value=strength*(i===0?.78:.42)*breath;
      core.uniforms.uTime.value=time;
      core.uniforms.uTravel.value=beamTravel;
      core.uniforms.uBoost.value=scrollKick;
      if(aura){
        aura.uniforms.uOpacity.value=strength*.13*breath;
        aura.uniforms.uTime.value=time;
        aura.uniforms.uTravel.value=beamTravel;
        aura.uniforms.uBoost.value=scrollKick;
      }
    });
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
