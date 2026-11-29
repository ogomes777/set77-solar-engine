/**
 * SET77 SOLAR | Letreiro arquitetônico 3D
 *
 * O galpão EXISTENTE mascara a tipografia pelo teste de profundidade da própria
 * cena. Aparência de recorte transparente como no Aura, sem PNG achatado e sem
 * segunda cena/renderização. Um único plano billboard de custo constante.
 */
import * as THREE from 'three';

export function createHeroBacktype() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 260px "Manrope Variable", Manrope, Arial, sans-serif';
    // Deliberadamente enorme e discreto: a arquitetura permanece legível na frente.
    const title = 'SOLAR ENERGY';
    ctx.fillStyle = '#eef5e6';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 10, 1980);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, opacity: 0, depthWrite: false,
    depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide,
    alphaTest: .012,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(154, 38.5), material);
  plane.name = 'solar_energy_architectural_backtype';
  plane.frustumCulled = false;
  plane.renderOrder = 0;
  const origin = new THREE.Vector3(-2, 11, -8);
  const forward = new THREE.Vector3(), up = new THREE.Vector3();

  function align(camera: THREE.PerspectiveCamera, target: THREE.Vector3) {
    // O letreiro fica fisicamente ATRÁS do galpão; suas letras são ocultadas pelo
    // depth buffer real do telhado/fachadas. Não é um overlay em cima do modelo.
    forward.copy(target).sub(camera.position).normalize();
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    plane.position.copy(origin).addScaledVector(forward, 74).addScaledVector(up, 25);
    plane.quaternion.copy(camera.quaternion);
  }
  return {
    group: plane,
    align,
    setProgress(alpha: number, mode: 'film'|'inspect') {
      material.opacity = Math.min(.48, Math.max(0, alpha * .49));
      plane.visible = mode === 'film' && material.opacity > .002;
    },
    dispose() { plane.geometry.dispose(); material.dispose(); texture.dispose(); },
  };
}
