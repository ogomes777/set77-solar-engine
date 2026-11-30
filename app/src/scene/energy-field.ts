/**
 * SET77 SOLAR | ENERGIA VIVA v0.8
 * Travessia elétrica cinematográfica original, sem geometrias de túnel.
 * Os efeitos são cenográficos, não simulação física de descarga elétrica.
 */
import * as THREE from 'three';
import { clamp01, smoothstep, conduitLivePhase } from '../experience/network-effects.ts';
import type { WireRoute } from './wire-route.ts';
type Quality = 'high' | 'low';
const fract = (x:number) => x-Math.floor(x);
const rnd = (x:number) => fract(Math.sin(x*127.1+15.37)*43758.5453);
function radialTexture() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=128;
  const g=canvas.getContext('2d');
  if(g){const v=g.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,'rgba(255,255,255,1)');
    v.addColorStop(.15,'rgba(222,246,255,.85)');
    v.addColorStop(.4,'rgba(141,218,255,.3)');
    v.addColorStop(1,'rgba(84,178,238,0)');
    g.fillStyle=v;g.fillRect(0,0,128,128);}
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
const lightMat=(color:string)=>new THREE.MeshBasicMaterial({
  color,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending
});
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
        vec3 lively = position + normal * (0.014 + uBoost * 0.010) * tremor;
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
        float illumination = (0.50 + 0.78 * train + 0.22 * echo) * breathing;
        float alpha = clamp(uOpacity * illumination, 0.0, 0.92);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createEnergyField(quality:Quality,reducedMotion:boolean,route:WireRoute){
  /** Cada filamento é deslocamento radial pequeno NO fio real, nunca uma trajetória própria. */
  const pos = (u:number,lane:number) => {
    const {point,right,normal} = route.sample(u);
    const r = lane===0 ? .055 : .42 + ((lane-1)%4)*.26;
    const angle = lane*2.39996 + Math.sin(u*18.7+lane*1.2)*.36;
    point.addScaledVector(right,r*Math.cos(angle));
    point.addScaledVector(normal,r*Math.sin(angle));
    return point;
  };
  const group=new THREE.Group();group.name='energia_viva_filamentos';
  const high=quality==='high';
  const lanes=high?9:5;
  const beams: Array<{core:THREE.ShaderMaterial; aura:THREE.ShaderMaterial; i:number}> = [];
  for(let i=0;i<lanes;i++){
    const controls:THREE.Vector3[]=[];
    for(let j=0;j<=70;j++)controls.push(pos(j/70,i));
    const curve=new THREE.CatmullRomCurve3(controls,false,'centripetal');
    const geom=new THREE.TubeGeometry(curve,high?182:92,.045+(i%3)*.01,5,false);
    const hazy=new THREE.TubeGeometry(curve,high?182:92,.22+(i%2)*.05,5,false);
    const aura=livingFilament(i%3===0?'#91ddff':'#62bdec',i,true);
    const core=livingFilament(i%3===0?'#f0fcff':'#b1eaff',i,false);
    const w=new THREE.Mesh(hazy,aura),c=new THREE.Mesh(geom,core);
    w.frustumCulled=false;c.frustumCulled=false;
    w.renderOrder=6;c.renderOrder=7;group.add(w,c);
    beams.push({core,aura,i});
  }
  // Arcos quebrados, independentes do sentido do scroll, nunca aros repetidos.
  const arcs:Array<{mat:THREE.MeshBasicMaterial;i:number;u:number}>=[];
  const arcCount=high?25:11;
  for(let i=0;i<arcCount;i++){
    const u=.08+rnd(i+13)*.84;
    const a=pos(u,i%lanes),b=pos(Math.min(.99,u+.025+rnd(i+8)*.07),(i+2)%lanes);
    const knots=[a];
    for(let j=1;j<=5;j++){
      const p=a.clone().lerp(b,j/6);
      p.y+=(rnd(i*17+j*9)-.5)*1.7;
      p.z+=(rnd(i*11+j*19)-.5)*1.7;
      knots.push(p);
    }knots.push(b);
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(knots,false,'centripetal'),high?27:16,i%4===0?.052:.031,4,false);
    const mat=lightMat(i%4===0?'#e6f9ff':'#8dd9ff');
    const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=8;group.add(mesh);
    arcs.push({mat,i,u});
  }
  const particleCount=high?190:70;
  const ptMat=lightMat('#c6efff');
  const particles=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.16),ptMat,particleCount);
  particles.frustumCulled=false;particles.renderOrder=9;group.add(particles);
  const pulseCount=high?18:7;
  const pulseMat=lightMat('#e7faff');
  const pulses=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.29,0),pulseMat,pulseCount);
  pulses.frustumCulled=false;pulses.renderOrder=9;group.add(pulses);
  const dummy=new THREE.Object3D();
  const map=radialTexture();
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map,color:'#9bdfff',transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}));
  const coreGlow=new THREE.Sprite(new THREE.SpriteMaterial({map,color:'#eefbff',transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(7,7,1);coreGlow.scale.set(2.5,2.5,1);
  glow.renderOrder=8;coreGlow.renderOrder=10;group.add(glow,coreGlow);
  const dynamicLight=new THREE.PointLight('#9cddff',0,37,2);
  dynamicLight.castShadow=false;group.add(dynamicLight);
  let T=0,strength=0,time=0,scrollKick=0,particleAccumulator=0;
  let scrollDistance=0,pulseDistance=0,beamTravel=0;
  const placeParticles=()=>{
    for(let i=0;i<particleCount;i++){
      // Relógio + scroll. Mesmo com T constante, o campo percorre o fio.
      const u=fract(i/particleCount+conduitLivePhase(T,time,0)+scrollDistance+rnd(i+5)*.12);
      const p=pos(u,i%lanes);p.y+=Math.sin(u*72+i*2.1)*.75;p.z+=Math.cos(u*58+i*1.6)*.75;
      dummy.position.copy(p);
      const s=.45+rnd(i+31)*1.9;
      dummy.scale.set(s*.5,s,s*.5);dummy.rotation.set(i*.1,i*.2,i*.3);dummy.updateMatrix();
      particles.setMatrixAt(i,dummy.matrix);
    }particles.instanceMatrix.needsUpdate=true;
    for(let i=0;i<pulseCount;i++){
      const u=fract(i/pulseCount+(T-4.17)*2.7+pulseDistance);
      dummy.position.copy(pos(u,i%lanes));
      const s=.65+1.8*Math.sin(Math.PI*u);
      dummy.scale.setScalar(s);dummy.updateMatrix();pulses.setMatrixAt(i,dummy.matrix);
    }pulses.instanceMatrix.needsUpdate=true;
  };
  const shade=()=>{
    beams.forEach(({core,aura,i})=>{
      const breath=.88+.12*Math.sin(time*2.1+i*1.3);
      aura.uniforms.uOpacity.value=strength*(.20+(i%3)*.027)*breath;
      core.uniforms.uOpacity.value=strength*(.49+(i%4)*.058)*breath;
      core.uniforms.uTime.value=time;
      aura.uniforms.uTime.value=time;
      core.uniforms.uTravel.value=beamTravel;
      aura.uniforms.uTravel.value=beamTravel;
      core.uniforms.uBoost.value=scrollKick;
      aura.uniforms.uBoost.value=scrollKick;
    });
    const front=clamp01((T-4.22)/.58);
    arcs.forEach(({mat,i,u})=>{
      const flare=Math.pow(Math.max(0,Math.sin(T*43+i*2.2+time*2.8)),5);
      const near=.35+.65*Math.max(0,1-Math.abs(u-front)*2.2);
      mat.opacity=strength*near*(.08+.52*flare);
    });
    ptMat.opacity=strength*(.70+.09*scrollKick);
    pulseMat.opacity=strength*(.50+.15*Math.sin(time*2.1));
    (glow.material as THREE.SpriteMaterial).opacity=strength*(.43+.07*Math.sin(time*1.8));
    (coreGlow.material as THREE.SpriteMaterial).opacity=strength*(.66+.06*Math.sin(time*2.5));
    dynamicLight.intensity=strength*(high?0.9:0.35)*(.92+.08*Math.sin(time*2.0));
  };
  const setProgress=(t:number,envelope:number)=>{
    // A câmera continua sob o scroll; sua mudança apenas aumenta a vivacidade.
    if (strength>.002) scrollKick=clamp01(scrollKick+Math.abs(t-T)*13);
    T=t; strength=reducedMotion?0:clamp01(envelope);
    group.visible=strength>.002;
    if(!group.visible)return;
    const u=smoothstep(4.2,4.78,T);
    // A frente segue o mesmo condutor da cena e termina no primeiro poste urbano.
    const p=route.sample(u).point;
    glow.position.copy(p);coreGlow.position.copy(p);dynamicLight.position.copy(p);
    placeParticles();shade();
  };
  setProgress(0,0);
  return {
    group,
    get active(){return strength>.002&&!reducedMotion;},
    setProgress,
    /** Cursor/touch add a short, bounded accent; never start the flow. */
    nudge(amount=0.1){if(strength>.002&&!reducedMotion)scrollKick=clamp01(scrollKick+amount);},
    tick(dt:number){
      if(strength<=.002||reducedMotion)return;
      const step=Math.min(.05,Math.max(0,dt));
      time+=step;
      // Integrated distances never decrease, even as cursor/scroll boost fades.
      scrollDistance+=step*.12*scrollKick;
      pulseDistance+=step*(.20+.16*scrollKick);
      beamTravel+=step*(1.30+.85*scrollKick);
      scrollKick=Math.max(0,scrollKick-step*1.9);
      // GPU strands animate every frame; on low-tier devices instance buffer
      // updates are limited to ~30fps, preserving fluid beam motion.
      particleAccumulator+=step;
      if(high||particleAccumulator>=1/30){
        placeParticles();
        particleAccumulator=0;
      }
      shade();
    }
  };
}
