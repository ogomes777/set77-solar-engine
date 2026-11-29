import * as THREE from 'three';
import { createCameraRig, createPose } from '../src/scene/camera-rig.ts';
import { cameraBreath } from '../src/experience/network-effects.ts';
// volume real do galpão (world.ts / industrial-layout.ts): x ±27, z −21..5, beiral 9, cumeeira 10,3 em z=−8; escritório x 27..37, z −15..−1, h 8
const inside = (p: THREE.Vector3) => {
  if (p.x >= -27 && p.x <= 27 && p.z >= -21 && p.z <= 5 && p.y >= 0) return p.y <= 9 + 1.3 * (1 - Math.abs(p.z + 8) / 13);
  return p.x >= 27 && p.x <= 37 && p.z >= -15 && p.z <= -1 && p.y >= 0 && p.y <= 8;
};
const occluded = (eye: THREE.Vector3, q: THREE.Vector3) => { const d = q.clone().sub(eye); const n = Math.ceil(d.length() / 0.15); const s = new THREE.Vector3();
  for (let i = 1; i < n; i++) { s.copy(eye).addScaledVector(d, i / n); if (inside(s)) return true; } return false; };
const cam = new THREE.PerspectiveCamera(30, 1, 0.3, 4000); const rig = createCameraRig(); const pose = createPose();
const [zP, xc, Wt, Hc] = process.argv.slice(2).map(Number); // plano z, centro x, largura do texto, altura de caixa-alta
for (const [label, asp] of [['16:10', 1440 / 900], ['390x844', 390 / 844]] as const) {
  for (const T of [0.74, 0.8, 0.86, 0.9, 0.94, 0.97]) {
    rig.sample(T, asp, pose); const b = cameraBreath(T); pose.eye.x += b[0]; pose.eye.y += b[1]; pose.eye.z += b[2];
    cam.aspect = asp; cam.setFocalLength(pose.lens); cam.position.copy(pose.eye); cam.lookAt(pose.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const px = (v: THREE.Vector3) => { const p = v.clone().project(cam); return [Math.round((p.x * 0.5 + 0.5) * 1000) / 10, Math.round((-p.y * 0.5 + 0.5) * 1000) / 10]; };
    // silhueta do galpão: extremos x na tela
    const corners = [[-27, 0, 5], [27, 0, 5], [-27, 0, -21], [27, 0, -21], [-27, 10.3, -8], [27, 10.3, -8], [-27, 9, -21], [27, 9, -21], [37, 8, -1], [37, 8, -15]].map(([x, y, z]) => px(new THREE.Vector3(x, y, z)));
    const bx0 = Math.min(...corners.map((c) => c[0])), bx1 = Math.max(...corners.map((c) => c[0])), byTop = Math.min(...corners.map((c) => c[1]));
    // linha de beiral/cumeeira: inclinação aparente (graus) da cumeeira
    const r0 = px(new THREE.Vector3(-27, 10.3, -8)), r1 = px(new THREE.Vector3(27, 10.3, -8));
    const ridgeDeg = Math.atan2((r1[1] - r0[1]) * (1 / asp), r1[0] - r0[0]) * 180 / Math.PI;
    // para cada baseline candidata: fração visível da caixa-alta (amostras), extremos do texto na tela
    const rows: string[] = [];
    for (const yb of [-2, 0, 2, 4, 6, 8]) {
      let vis = 0, tot = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 10; j++) { const q = new THREE.Vector3(xc - Wt / 2 + (Wt * i) / 20, yb + (Hc * j) / 10, zP); tot++; if (q.y > 0 && !occluded(pose.eye, q)) vis++; }
      const tl = px(new THREE.Vector3(xc - Wt / 2, yb + Hc, zP)), tr = px(new THREE.Vector3(xc + Wt / 2, yb + Hc, zP));
      rows.push(`yb=${yb}: vis=${Math.round((100 * vis) / tot)}% top=[${tl[0]}..${tr[0]}]@${Math.min(tl[1], tr[1])}`);
    }
    console.log(`${label} T=${T} eye=${pose.eye.toArray().map((v) => v.toFixed(0))} lens=${pose.lens.toFixed(0)} | galpão x[${bx0}..${bx1}] topo ${byTop} | cumeeira ${ridgeDeg.toFixed(1)}° | ${rows.join(' | ')}`);
  }
}
