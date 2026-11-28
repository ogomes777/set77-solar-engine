/**
 * Texturas procedurais geradas em runtime (CanvasTexture). 100 % autorais — nenhum asset de terceiros.
 */
import * as THREE from 'three';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw Error('2D context indisponível');
  return [c, ctx];
}
function tex(c: HTMLCanvasElement, srgb = true, repeat = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.needsUpdate = true;
  return t;
}

/** Face superior do módulo: 6 × 24 meias-células (half-cut, ~144 células), moldura e barramentos. */
export function moduleTexture(): THREE.CanvasTexture {
  const W = 192, H = 384;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#c9ced1'; g.fillRect(0, 0, W, H); // moldura alumínio
  const fx = 6, fy = 6;
  g.fillStyle = '#0d1522'; g.fillRect(fx, fy, W - 2 * fx, H - 2 * fy); // backsheet entre células
  const cols = 6, rows = 24, gap = 1.6;
  const cw = (W - 2 * fx - gap * (cols + 1)) / cols;
  const ch = (H - 2 * fy - gap * (rows + 1) - 4) / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = fx + gap + k * (cw + gap);
      const y = fy + gap + r * (ch + gap) + (r >= rows / 2 ? 4 : 0); // faixa central (half-cut)
      const grad = g.createLinearGradient(x, y, x + cw, y + ch);
      grad.addColorStop(0, '#16233a'); grad.addColorStop(1, '#0f1a2d');
      g.fillStyle = grad; g.fillRect(x, y, cw, ch);
      g.fillStyle = 'rgba(170,185,205,.22)'; // barramentos finos
      for (let b = 1; b <= 3; b++) g.fillRect(x + (cw * b) / 4 - 0.4, y, 0.8, ch);
    }
  }
  return tex(c);
}

/** Telha metálica trapezoidal (galvalume). Ondas ao longo de U. */
export function roofTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 64);
  const grad = g.createLinearGradient(0, 0, 256, 0);
  const stops = 8;
  for (let i = 0; i <= stops; i++) {
    const p = i / stops;
    grad.addColorStop(Math.min(1, p), i % 2 ? '#a7adaf' : '#d9dddb');
  }
  g.fillStyle = grad; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < stops; i += 2) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect((i / stops) * 256, 0, 3, 64); }
  return tex(c, true, true);
}

/** Fachada com chapas verticais nervuradas + faixa de base em concreto. */
export function claddingTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 256);
  g.fillStyle = '#e4e6e1'; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 16) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x, 0, 2, 256); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 3, 0, 1, 256); }
  g.fillStyle = '#9fa49d'; g.fillRect(0, 226, 512, 30); // base concreto
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 225, 512, 2);
  return tex(c, true, true);
}

/** Faixa de janelas (clerestório) — mapa de cor e mapa emissivo para a noite. */
export function windowBandTextures(): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const [c, g] = canvas(512, 64);
  const [e, ge] = canvas(512, 64);
  g.fillStyle = '#6f7b7c'; g.fillRect(0, 0, 512, 64);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 64);
  for (let x = 4; x < 512; x += 32) {
    const grad = g.createLinearGradient(0, 8, 0, 56);
    grad.addColorStop(0, '#9fb3b8'); grad.addColorStop(1, '#3d4b52');
    g.fillStyle = grad; g.fillRect(x, 8, 26, 48);
    const lit = Math.sin(x * 12.9898) * 43758.5453 % 1;
    ge.fillStyle = Math.abs(lit) > 0.18 ? '#ffd9a0' : '#5a4a32';
    ge.fillRect(x, 8, 26, 48);
  }
  return { map: tex(c, true, true), emissive: tex(e, true, true) };
}

/** Fachada envidraçada do bloco administrativo. */
export function officeTextures(): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const [c, g] = canvas(256, 256);
  const [e, ge] = canvas(256, 256);
  g.fillStyle = '#2b3a40'; g.fillRect(0, 0, 256, 256);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 2; r++) {
    for (let k = 0; k < 8; k++) {
      const x = 4 + k * 32, y = 10 + r * 128;
      const grad = g.createLinearGradient(x, y, x + 26, y + 100);
      grad.addColorStop(0, '#8aa4ab'); grad.addColorStop(0.6, '#4b636b'); grad.addColorStop(1, '#33454c');
      g.fillStyle = grad; g.fillRect(x, y, 28, 104);
      ge.fillStyle = (k + r) % 3 === 0 ? '#3b3022' : '#ffdcaa';
      ge.fillRect(x, y, 28, 104);
    }
    g.fillStyle = '#d6d9d4'; g.fillRect(0, 118 + r * 128, 256, 10); // laje
  }
  return { map: tex(c), emissive: tex(e) };
}

/** Portão de doca (porta de enrolar). */
export function dockDoorTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#7d8584'; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 64, 1); }
  return tex(c);
}

/** Terreno: grama com variação suave, pátio asfaltado e vias desenhados no mesmo mapa. */
export function siteTexture(draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, W = 2048, H = 1536): THREE.CanvasTexture {
  const [c, g] = canvas(W, H);
  draw(g, W, H);
  const t = tex(c);
  t.anisotropy = 8;
  return t;
}

/** Laterais do diorama (camadas de solo). */
export function soilTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#4a5a3a'); grad.addColorStop(0.06, '#5b4632'); grad.addColorStop(0.4, '#463626');
  grad.addColorStop(0.7, '#3a2d22'); grad.addColorStop(1, '#2a221c');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${150 + (i % 60)},${120 + (i % 40)},90,${0.08 + (i % 7) / 60})`; g.fillRect((i * 37) % 64, 18 + ((i * 91) % 238), 2, 1.5); }
  return tex(c, true, true);
}

/** Sprite radial para poças de luz / brilho (aditivo). */
export function glowTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.45)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return tex(c);
}
