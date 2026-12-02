/**
 * Fluxo didático sobre o GRAFO de condutores reais (world.conductors): CC (amarelo solar) dos módulos às proteções e inversores;
 * CA (ciano) do inversor ao quadro, às cargas e à rede. Cada trecho reto é um tubo próprio (cantos exatos, sem atravessar
 * telha ou parede); os pulsos andam por comprimento de arco ao longo da polilinha — nunca saem do condutor.
 * Representação educativa, não diagrama unifilar.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { World } from './world.ts';
import { conduitEnvelope } from '../experience/network-effects.ts';
import { routeOpacityAt } from '../experience/flow-narrative.ts';
import type { FlowStepId } from '../core/solar-engine.ts';
import type {OperationSnapshot} from '../experience/operation-model.ts';

export interface FlowViz {
  group: THREE.Group;
  setVisible(v: boolean): void;
  setStep(step: FlowStepId | null): void;
  setFocus(anchor:THREE.Vector3,step?:FlowStepId):void;
  /** Foco de filme reversível, calculado continuamente pelo scroll, sem piscar a cada cue. */
  setNarrativeProgress(T: number): void;
  /** Sem sol não há geração FV: some CC e saída dos inversores; a rede passa a suprir a carga (sentido invertido). */
  setProduction(producing: boolean): void;
  producing: boolean;
  setBalance(value:OperationSnapshot|null):void;
  tick(dt: number): void;
  active: boolean;
  /** QA: maior distância de um pulso ao seu condutor (deve ser ~0) */
  maxDeviation(): number;
}

const DC = new THREE.Color('#ffe032');
const AC = new THREE.Color('#8fe0ff');

/** Polilinha parametrizada por comprimento de arco. */
export function polyline(pts: THREE.Vector3[]) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const length = cum[cum.length - 1];
  return {
    length,
    at(u: number, out: THREE.Vector3) {
      const d = (((u % 1) + 1) % 1) * length;
      let lo=1,hi=cum.length-1;while(lo<hi){const mid=(lo+hi)>>>1;if(cum[mid]<d)lo=mid+1;else hi=mid;}const i=lo;
      const seg = cum[i] - cum[i - 1] || 1;
      return out.lerpVectors(pts[i - 1], pts[i], (d - cum[i - 1]) / seg);
    },
  };
}

export function buildFlow(world: World, glow: THREE.Texture, reducedMotion: boolean): FlowViz {
  const group = new THREE.Group(); group.name = 'energy_flow'; group.visible = false;
  const routes: Array<{ id: string; steps: FlowStepId[]; line: THREE.Mesh; lineMat: THREE.MeshBasicMaterial; pts: THREE.Points; ptsMat: THREE.PointsMaterial; path: ReturnType<typeof polyline>; offsets: Float32Array; speed: number; gen: boolean; rev: boolean; dir: number; src: THREE.Vector3[] }> = [];
  for (const c of world.conductors) {
    const color = c.kind === 'dc' ? DC : AC;
    const L = c.pts.reduce((a, p, i) => (i ? a + p.distanceTo(c.pts[i - 1]) : 0), 0);
    const big = L > 250, mid = !big && L > 60 && c.kind === 'ac';
    const r = big ? 0.05 : mid ? 0.038 : 0.026;
    const geos: THREE.BufferGeometry[] = [];
    for (let i = 1; i < c.pts.length; i++) {
      const a = c.pts[i - 1], b = c.pts[i]; if (a.distanceTo(b) < 1e-3) continue;
      geos.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 6, false));
      if (i < c.pts.length - 1) geos.push(new THREE.SphereGeometry(r, 6, 4).translate(b.x, b.y, b.z).toNonIndexed());
    }
    const merged = mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { g.deleteAttribute('uv'); return g; }))!;
    const lineMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
    const line = new THREE.Mesh(merged, lineMat); line.name = `flow_${c.id}`; line.renderOrder = 3; line.frustumCulled = !big;
    group.add(line);
    const path = polyline(c.pts);
    const spacing = c.kind === 'dc' ? 1.4 : big ? 7 : mid ? 3.6 : 1.6;
    const n = Math.max(3, Math.min(240, Math.round(path.length / spacing)));
    const offsets = new Float32Array(n); const pos = new Float32Array(n * 3); const tmp = new THREE.Vector3();
    for (let i = 0; i < n; i++) { offsets[i] = i / n; path.at(offsets[i], tmp); pos.set([tmp.x, tmp.y, tmp.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const ptsMat = new THREE.PointsMaterial({ map: glow, color, size: big ? 2.2 : mid ? 1.1 : 0.42, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const pts = new THREE.Points(geo, ptsMat); pts.renderOrder = 4; pts.frustumCulled = false;
    group.add(pts);
    const mps = c.kind === 'dc' ? 2.4 : big ? 26 : mid ? 11 : 3.6; // m/s visuais (não é velocidade física da energia)
    routes.push({ id: c.id, steps: c.steps, line, lineMat, pts, ptsMat, path, offsets, speed: mps / path.length, src: c.pts, gen: c.kind === 'dc' || c.id.startsWith('ac_inv'), rev: ['ac_grid', 'ac_sub', 'ac_rural', 'ac_bess'].includes(c.id) || c.id.endsWith('_drop'), dir: 1 });
  }
  const tmp = new THREE.Vector3();
  const api: FlowViz = {
    group, active: false, producing: true,
    setProduction(producing) {
      if (producing === api.producing) return; api.producing = producing;
      for (const r of routes) {
        if (r.gen) { r.line.visible = producing; r.pts.visible = producing; }
        else if (r.rev) r.dir = producing ? 1 : -1; // noite: a rede supre as cargas (sem promessa de exclusividade)
      }
    },
    setBalance(value){for(const r of routes){if(r.id==='ac_bess'){r.dir=value?(value.discharge>.001?-1:1):(api.producing?1:-1);r.line.visible=r.pts.visible=!value||value.charge>.001||value.discharge>.001;}else if(r.rev)r.dir=value?(value.importKW>value.exportKW?-1:1):(api.producing?1:-1);}},
    setVisible(v) { group.visible = v; api.active = v && !reducedMotion; },
    setStep(step) {
      for (const r of routes) {
        const on = !step || r.steps.includes(step);
        r.lineMat.opacity = !step ? 0.5 : on ? 0.85 : 0.14;
        r.ptsMat.opacity = on ? 1 : 0.18;
      }
    },
    setFocus(anchor,step) {
      const seg=new THREE.Line3(),closest=new THREE.Vector3();
      for(const r of routes){let d=Infinity;for(let i=1;i<r.src.length;i++){seg.set(r.src[i-1],r.src[i]);seg.closestPointToPoint(anchor,true,closest);d=Math.min(d,closest.distanceTo(anchor));}
        const near=d<60,match=!step||r.steps.includes(step);r.lineMat.opacity=near?(match?.98:.40):.08;r.ptsMat.opacity=near?(match?1:.42):.07;
      }
    },
    setNarrativeProgress(T) {
      for (const r of routes) {
        const { line, points } = routeOpacityAt(T, r.steps);
        const overlap=['ac_grid','ac_sub','ac_city_feeder'].includes(r.id)?conduitEnvelope(T):0;
        r.lineMat.opacity = line*(1-.60*overlap);
        r.ptsMat.opacity = points*(1-overlap);
      }
    },
    tick(dt) {
      if (!group.visible || reducedMotion) return;
      for (const r of routes) {
        if(!r.pts.visible||r.ptsMat.opacity<.01)continue;
        const attr = r.pts.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < r.offsets.length; i++) { r.offsets[i] = (r.offsets[i] + dt * r.speed * r.dir + 1) % 1; r.path.at(r.offsets[i], tmp); attr.setXYZ(i, tmp.x, tmp.y, tmp.z); }
        attr.needsUpdate = true;
      }
    },
    maxDeviation() {
      let worst = 0; const p = new THREE.Vector3(), seg = new THREE.Line3(), cp = new THREE.Vector3();
      for (const r of routes) {
        const attr = r.pts.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          p.fromBufferAttribute(attr, i); let best = Infinity;
          for (let k = 1; k < r.src.length; k++) { seg.set(r.src[k - 1], r.src[k]); seg.closestPointToPoint(p, true, cp); best = Math.min(best, cp.distanceTo(p)); }
          worst = Math.max(worst, best);
        }
      }
      return worst;
    },
  };
  return api;
}
