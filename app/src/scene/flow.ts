/**
 * Visualização didática do fluxo: CC (lima) dos módulos às proteções/inversores; CA (ciano) do inversor ao quadro,
 * às cargas internas e à medição/rede. Traçado ILUSTRATIVO — não é diagrama unifilar nem rota executiva.
 */
import * as THREE from 'three';
import type { World } from './world.ts';
import { BZ } from './world.ts';
import type { FlowStepId } from '../core/solar-engine.ts';

export interface FlowViz {
  group: THREE.Group;
  setVisible(v: boolean): void;
  setStep(step: FlowStepId | null): void;
  tick(dt: number): void;
  active: boolean;
}

const DC = new THREE.Color('#d7ec96');
const AC = new THREE.Color('#8fe0ff');

export function buildFlow(world: World, glow: THREE.Texture, reducedMotion: boolean): FlowViz {
  const group = new THREE.Group(); group.name = 'energy_flow'; group.visible = false;
  const { lengthM: L, widthM: W, eaveHeightM: H } = world.layout.spec;
  const ry = H + world.layout.ridgeHeightM + 0.55, wx = -L / 2 - 0.55;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // polilinhas (CurvePath de segmentos retos — leitura técnica, sem curvas "orgânicas")
  const path = (pts: THREE.Vector3[]) => { const c = new THREE.CurvePath<THREE.Vector3>(); for (let i = 1; i < pts.length; i++) c.add(new THREE.LineCurve3(pts[i - 1], pts[i])); return c; };
  const routes: Array<{ id: string; kind: 'dc' | 'ac'; curve: THREE.CurvePath<THREE.Vector3>; step: FlowStepId[] }> = [
    { id: 'dc_north', kind: 'dc', step: ['modulo', 'cc'], curve: path([V(L / 2 - 4, ry - 0.4, BZ - 7), V(L / 2 - 4, ry, BZ), V(wx, ry, BZ), V(wx, 3.5, BZ), V(wx, 3.5, BZ + 3.2), V(wx, 2.7, BZ + 3.2)]) },
    { id: 'dc_south', kind: 'dc', step: ['modulo', 'cc'], curve: path([V(4, ry - 0.4, BZ + 7), V(4, ry, BZ), V(wx, ry, BZ), V(wx, 3.5, BZ), V(wx, 3.5, BZ + 9.5), V(wx, 2.7, BZ + 9.5)]) },
    { id: 'ac_load', kind: 'ac', step: ['inversor', 'consumo'], curve: path([V(wx, 1.4, BZ + 6.4), V(wx, 1.0, BZ + 11.6), V(-L / 2 + 0.4, 1.0, BZ + 11.6), V(-L / 2 + 6, 1.0, BZ + 11.6)]) },
    { id: 'ac_grid', kind: 'ac', step: ['consumo'], curve: path([V(wx, 1.0, BZ + 11.6), V(wx - 0.4, 0.15, BZ + 12.2), V(-36, 0.15, BZ + 26), V(-47, 0.15, BZ + 30), V(-49, 3.2, BZ + 31), V(-56, 10.2, BZ + 36), V(-102, 10.2, BZ + 45), V(-148, 10.2, BZ + 45)]) },
  ];

  const lines: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; step: FlowStepId[] }> = [];
  const particles: Array<{ pts: THREE.Points; curve: THREE.CurvePath<THREE.Vector3>; offsets: Float32Array; speed: number; step: FlowStepId[]; mat: THREE.PointsMaterial }> = [];
  for (const r of routes) {
    const color = r.kind === 'dc' ? DC : AC;
    const tube = new THREE.TubeGeometry(r.curve as unknown as THREE.Curve<THREE.Vector3>, 160, 0.07, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
    const mesh = new THREE.Mesh(tube, mat); mesh.name = `flow_${r.id}`; mesh.renderOrder = 3;
    group.add(mesh); lines.push({ mesh, mat, step: r.step });
    const len = r.curve.getLength();
    const n = Math.max(8, Math.round(len / 3.2));
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    const offsets = new Float32Array(n);
    for (let i = 0; i < n; i++) { offsets[i] = i / n; const p = r.curve.getPointAt(offsets[i]); pos.set([p.x, p.y, p.z], i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: glow, color, size: 1.25, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, pm); pts.renderOrder = 4; pts.frustumCulled = false;
    group.add(pts);
    particles.push({ pts, curve: r.curve, offsets, speed: 7 / len, step: r.step, mat: pm });
  }
  void W;

  const api: FlowViz = {
    group, active: false,
    setVisible(v) { group.visible = v; api.active = v && !reducedMotion; },
    setStep(step) {
      for (const l of lines) l.mat.opacity = !step ? 0.55 : l.step.includes(step) ? 0.95 : 0.12;
      for (const p of particles) p.mat.opacity = !step ? 1 : p.step.includes(step) ? 1 : 0.1;
    },
    tick(dt) {
      if (!group.visible || reducedMotion) return;
      const tmp = new THREE.Vector3();
      for (const p of particles) {
        const attr = p.pts.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < p.offsets.length; i++) {
          p.offsets[i] = (p.offsets[i] + dt * p.speed) % 1;
          p.curve.getPointAt(p.offsets[i], tmp);
          attr.setXYZ(i, tmp.x, tmp.y, tmp.z);
        }
        attr.needsUpdate = true;
      }
    },
  };
  return api;
}
