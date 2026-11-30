/**
 * SET77 SOLAR | Rede Viva — costura luminosa ORIGINAL.
 * Referência de linguagem: percurso em primeira pessoa e onda urbana, sem reutilizar assets/código Giallo.
 * Metáfora visual didática: circuitos reais são modelados em flow.ts / territory.ts.
 *
 * Camadas:
 * 1) Passagem espectral de 190m pela linha ao lado da estrada.
 * 2) Pulsos discretos que perseguem a câmera em sentido reversível.
 * 3) Onda de luz em ruas/bairros + clímax radial sem flash de tela.
 * 4) Halo local na cidade, seguindo cursor e toque.
 */
import * as THREE from 'three';
import { CITY, CITY_STREETS_X, CITY_STREETS_Z } from '../experience/territory-plan.ts';
import { conduitEnvelope, urbanBurstEnvelope, districtActivation, clamp01 } from '../experience/network-effects.ts';
import { createEnergyField } from './energy-field.ts';
import { createWireRoute, type WireWorld } from './wire-route.ts';

type Quality = 'high' | 'low';

export function createCinematicNetwork(quality: Quality, reducedMotion: boolean, world: WireWorld) {
  const root = new THREE.Group();
  root.name = 'cinematic_network_original_set77';
  const tunnel = new THREE.Group();
  tunnel.name = 'energia_viva';
  root.add(tunnel);

  const energyField = createEnergyField(quality, reducedMotion, createWireRoute(world));
  tunnel.add(energyField.group);
  let T = 0, tunnelK = 0, burstK = 0;
  const rootCity = new THREE.Group(); rootCity.name = 'urban_wave'; root.add(rootCity);
  const roads: Array<{ mat: THREE.MeshBasicMaterial; order: number }> = [];
  // A onda acende a malha sem pintar tudo de uma vez.
  const roadMat = (a: THREE.Vector3, b: THREE.Vector3, order: number) => {
    const g = new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, 0.13, 4, false);
    const mat = new THREE.MeshBasicMaterial({ color: '#88d8ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const obj = new THREE.Mesh(g, mat); obj.renderOrder = 5; rootCity.add(obj); roads.push({ mat, order });
  };
  CITY_STREETS_X.forEach((x, i) => roadMat(new THREE.Vector3(x, 0.35, CITY.z0), new THREE.Vector3(x, 0.35, CITY.z1), i / Math.max(1, CITY_STREETS_X.length - 1)));
  CITY_STREETS_Z.forEach((z, i) => roadMat(new THREE.Vector3(CITY.x0, 0.35, z), new THREE.Vector3(CITY.x1, 0.35, z), i / Math.max(1, CITY_STREETS_Z.length - 1)));

  // Onda radial de luz no chão: metáfora artística, não arco elétrico físico.
  const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; order: number }> = [];
  const haloGeometry = new THREE.RingGeometry(0.995, 1.005, quality === 'high' ? 96 : 48);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: '#c6f0ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(haloGeometry, mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(-540, 0.38 + i * 0.008, 26); mesh.renderOrder = 5;
    rootCity.add(mesh); rings.push({ mesh, mat, order: i / 4 });
  }
  const ptrMat = new THREE.MeshBasicMaterial({ color: '#b5eaff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const ptrHalo = new THREE.Mesh(haloGeometry, ptrMat);
  ptrHalo.rotation.x = -Math.PI / 2; ptrHalo.position.y = 0.42; ptrHalo.scale.setScalar(22);
  ptrHalo.visible = false; ptrHalo.renderOrder = 6; rootCity.add(ptrHalo);

  const update = () => {
    tunnelK = reducedMotion ? 0 : conduitEnvelope(T);
    burstK = reducedMotion ? 0 : urbanBurstEnvelope(T);
    tunnel.visible = tunnelK > 0.002;
    energyField.setProgress(T, tunnelK);
    // Várias frentes que crescem em sequência. Limite de brilho para evitar clip e flashes.
    roads.forEach(({mat, order}) => {
      mat.opacity = clamp01(districtActivation(T, order) * (0.10 + burstK * 0.16));
    });
    for (const r of rings) {
      const phase = clamp01((T - (5.22 + r.order * 0.18)) / 0.62);
      const radius = 12 + phase * 370;
      r.mesh.scale.setScalar(radius);
      r.mat.opacity = burstK * (1 - phase) * 0.24;
    }
    ptrMat.opacity = reducedMotion ? 0 : (T >= 4.95 && T <= 6.08 ? 0.26 : 0);
    rootCity.visible = T > 5.10 || ptrHalo.visible;

  };
  update();
  return {
    root,
    get active() { return tunnelK > 0.002 && !reducedMotion; },
    setProgress(value: number) {
      if (Math.abs(value - T) < 0.0001) return false;
      T = value; update(); return true;
    },
    setPointer(p: THREE.Vector3 | null) {
      // Input is an accent only. Without pointer/scroll the cables stay alive.
      if (p && tunnelK > 0.002 && !reducedMotion) energyField.nudge(0.055);
      ptrHalo.visible = !!p && T >= 4.95 && T <= 6.08 && !reducedMotion;
      if (p) ptrHalo.position.set(p.x, 0.42, p.z);
      ptrMat.opacity = ptrHalo.visible ? 0.26 : 0;
      rootCity.visible = T > 5.10 || ptrHalo.visible;
    },
    tick(dt: number) {
      if (!this.active) return;
      energyField.tick(dt);
    },
  };
}
