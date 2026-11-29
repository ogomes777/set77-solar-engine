/**
 * SET77 SOLAR | LETREIRO ARQUITETÔNICO V1.3
 *
 * Geometria fixa no mundo e alinhada ao eixo longitudinal X do galpão.
 * O lettering fica ancorado no volume do galpão, não nas árvores do horizonte.
 * Camada editorial exibida à frente da mata; uma clip-plane na altura da
 * cobertura esconde a parte inferior durante a descida. Sem PNG externo.
 */
import * as THREE from 'three';

type BacktypeStage = {
  alpha: number;
  growth: number;
  sink: number;
  outline: number;
};
function makeTexture(outline: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2560; c.height = 640;
  const g = c.getContext('2d');
  if (g) {
    g.clearRect(0, 0, c.width, c.height);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 348px "Manrope Variable", Manrope, Arial, sans-serif';
    g.lineJoin = 'round';
    const gradient = g.createLinearGradient(0, 0, c.width, 0);
    gradient.addColorStop(0, '#fef5d8');
    gradient.addColorStop(0.48, '#ebf8d1');
    gradient.addColorStop(1, '#c6e99b');
    if (outline) {
      g.strokeStyle = gradient;
      g.lineWidth = 12;
      g.strokeText('SOLAR ENERGY', 1280, 318, 2450);
    } else {
      g.fillStyle = gradient;
      g.fillText('SOLAR ENERGY', 1280, 318, 2450);
    }
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function createHeroBacktype() {
  const group = new THREE.Group();
  group.name = 'set77_solar_architectural_lettering';
  const geo = new THREE.PlaneGeometry(76, 20.5);
  const texFill = makeTexture(false);
  const texOutline = makeTexture(true);
  const createMat = (texture: THREE.Texture) => new THREE.MeshBasicMaterial({
    map: texture, transparent: true, opacity: 0,
    depthWrite: false, depthTest: false, alphaTest: .012,
    clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -10.75)],
    side: THREE.DoubleSide, toneMapped: false, fog: false,
  });
  const fillMat = createMat(texFill);
  const outlineMat = createMat(texOutline);
  const fill = new THREE.Mesh(geo, fillMat);
  const stroke = new THREE.Mesh(geo, outlineMat);
  fill.name = 'solar_energy_fill';
  stroke.name = 'solar_energy_outline';
  // X do galpão é a direção longa. O lettering obedece à mesma diagonal
  // perspectivada do galpão e fica à frente da mata, mas atrás do telhado.
  group.position.set(5, 14.6, .2);
  group.rotation.y = -.035;
  group.rotation.z = -.07;
  stroke.position.z = .035;
  group.renderOrder = 1000;
  fill.renderOrder = 1000; stroke.renderOrder = 1001;
  group.add(fill, stroke);
  group.visible = false;
  let last: BacktypeStage = {alpha:0,growth:0,sink:0,outline:0};

  function setProgress(frame: BacktypeStage, mode: 'film' | 'inspect') {
    last = frame;
    const alpha = Math.max(0, Math.min(1, frame.alpha));
    group.visible = mode === 'film' && alpha > .002;
    if (!group.visible) return;
    const grow = Math.max(0, Math.min(1, frame.growth));
    const descend = Math.max(0, Math.min(1, frame.sink));
    const ghost = Math.max(0, Math.min(1, frame.outline));
    // Entra robusto, cresce em profundidade e é absorvido pelo próprio edifício.
    const s = .87 + .49 * grow;
    group.scale.set(s, s, 1);
    group.position.set(5 + 1.5 * grow, 14.6 - 7.7 * descend, .2 - 1.2 * descend);
    fillMat.opacity = alpha * (1 - ghost);
    outlineMat.opacity = alpha * ghost;
  }
  return {
    group,
    setProgress,
    setMode(mode: 'film'|'inspect') { setProgress(last, mode); },
    dispose() { geo.dispose(); fillMat.dispose(); outlineMat.dispose(); texFill.dispose(); texOutline.dispose(); },
  };
}
