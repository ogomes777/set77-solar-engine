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

// ───────────────────────── V0.5 — materialidade ─────────────────────────

/** Ruído de valor 2D determinístico e periódico (tileable), base para texturas de detalhe. */
function makeNoise(seed: number) {
  const P = 64; const g = new Float32Array(P * P);
  let s = seed;
  for (let i = 0; i < P * P; i++) { s = (s * 16807) % 2147483647; g[i] = s / 2147483647; }
  const at = (x: number, y: number) => g[((y % P) + P) % P * P + (((x % P) + P) % P)];
  return (x: number, y: number, period: number) => {
    const fx = (x / period) * P, fy = (y / period) * P;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
/** fBm periódico em um canvas size×size. */
function fbm(size: number, seed: number, octaves = 5, base = 1): Float32Array {
  const n = makeNoise(seed); const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, amp = 0.5, per = size / base, tot = 0;
    for (let o = 0; o < octaves; o++) { v += amp * n(x, y, per); tot += amp; amp *= 0.5; per /= 2; }
    out[y * size + x] = v / tot;
  }
  return out;
}
/** Converte um campo de altura em normal map (tangent space). */
function normalCanvas(h: Float32Array, size: number, strength: number): HTMLCanvasElement {
  const [c, g] = canvas(size, size); const img = g.createImageData(size, size);
  const H = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const inv = 1 / Math.hypot(dx, dy, 1); const i = (y * size + x) * 4;
    img.data[i] = (-dx * inv * 0.5 + 0.5) * 255; img.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255; img.data[i + 2] = (inv * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
function grayCanvas(h: Float32Array, size: number, map: (v: number) => [number, number, number]): HTMLCanvasElement {
  const [c, g] = canvas(size, size); const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const [r, gg, b] = map(h[i]); img.data[i * 4] = r; img.data[i * 4 + 1] = gg; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}
export interface Surface { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; rough?: THREE.CanvasTexture }

/** Grama de detalhe (tile ~6 m): cor com micro variação e normal suave. */
export function grassSurface(): Surface {
  const S = 256; const h = fbm(S, 11, 6, 2);
  const map = tex(grayCanvas(h, S, (v) => { const k = 0.78 + v * 0.44; return [92 * k, 104 * k, 62 * k]; }), true, true);
  return { map, normal: tex(normalCanvas(h, S, 3.2), false, true) };
}
/** Asfalto: agregado fino, manchas e normal granulado. */
export function asphaltSurface(): Surface {
  const S = 256; const h = fbm(S, 23, 6, 8); const stains = fbm(S, 5, 3, 1);
  const map = tex(grayCanvas(h, S, (v) => { const i = (v * 0.5 + 0.5); const st = 0.88 + stains[0] * 0; void st; const k = 40 + i * 22; return [k, k + 1, k + 3]; }), true, true);
  const rough = tex(grayCanvas(stains, S, (v) => { const k = 190 + v * 50; return [k, k, k]; }), false, true);
  return { map, normal: tex(normalCanvas(h, S, 5), false, true), rough };
}
/** Concreto: placas com juntas e variação de tom. */
export function concreteSurface(): Surface {
  const S = 256; const h = fbm(S, 41, 5, 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x % 128 < 2 || y % 128 < 2) h[y * S + x] -= 0.5;
  const map = tex(grayCanvas(h, S, (v) => { const k = 150 + v * 40; return [k, k - 2, k - 6]; }), true, true);
  return { map, normal: tex(normalCanvas(h, S, 2), false, true) };
}
/** Painel de fachada nervurado (normal map vertical) — usado com cor grafite. */
export function ribNormal(ribs = 16, size = 256): THREE.CanvasTexture {
  const h = new Float32Array(size * size); const n = fbm(size, 77, 3, 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * ribs; const f = u - Math.floor(u);
    const prof = f < 0.12 ? f / 0.12 : f < 0.3 ? 1 : f < 0.42 ? 1 - (f - 0.3) / 0.12 : 0;
    h[y * size + x] = prof + n[y * size + x] * 0.015;
  }
  return tex(normalCanvas(h, size, 6), false, true);
}
/** Telha trapezoidal (ondas ao longo de U) como normal map. */
export function roofNormal(size = 256): THREE.CanvasTexture { return ribNormal(16, size); } // 16 ondas por tile de 4 m = passo 0,25 m

/** Face do módulo em alta resolução (macro): células half-cut monocristalinas, multi-busbar e moldura. */
export function moduleTextureHi(): { map: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const W = 512, H = 1024;
  const [c, g] = canvas(W, H);
  const hgt = new Float32Array(W * H);
  g.fillStyle = '#0a0f17'; g.fillRect(0, 0, W, H);
  const cols = 6, rows = 24, gap = 3, mid = 10, fx = 10;
  const cw = (W - 2 * fx - gap * (cols - 1)) / cols;
  const ch = (H - 2 * fx - gap * (rows - 1) - mid) / rows;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const x = fx + k * (cw + gap), y = fx + r * (ch + gap) + (r >= rows / 2 ? mid : 0);
    const grad = g.createLinearGradient(x, y, x + cw, y + ch);
    grad.addColorStop(0, '#111c2e'); grad.addColorStop(0.5, '#0c1524'); grad.addColorStop(1, '#0a111d');
    g.fillStyle = grad; g.fillRect(x, y, cw, ch);
    // cantos chanfrados de célula monocristalina
    g.fillStyle = '#0a0f17'; const cc = 5;
    for (const [px, py, sx, sy] of [[x, y, 1, 1], [x + cw, y, -1, 1], [x, y + ch, 1, -1], [x + cw, y + ch, -1, -1]] as number[][]) { g.beginPath(); g.moveTo(px, py); g.lineTo(px + sx * cc, py); g.lineTo(px, py + sy * cc); g.fill(); }
    // multi-busbar (9 barramentos verticais) + dedos horizontais finos
    g.fillStyle = 'rgba(196,204,214,.55)';
    for (let b = 1; b <= 9; b++) g.fillRect(x + (cw * b) / 10 - 0.5, y, 1, ch);
    g.fillStyle = 'rgba(160,172,190,.10)';
    for (let f = 2; f < ch; f += 3) g.fillRect(x, y + f, cw, 0.5);
    for (let yy = Math.floor(y); yy < y + ch; yy++) for (let xx = Math.floor(x); xx < x + cw; xx++) hgt[yy * W + xx] = 0.6;
  }
  // fitas de interconexão entre metades
  g.fillStyle = 'rgba(205,210,216,.65)'; g.fillRect(fx, H / 2 - 2, W - 2 * fx, 4);
  const [nc, ng] = canvas(W, H); const img = ng.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; const dx = (hgt[i + 1] ?? 0) - (hgt[i - 1] ?? 0), dy = (hgt[i + W] ?? 0) - (hgt[i - W] ?? 0);
    const inv = 1 / Math.hypot(dx * 1.5, dy * 1.5, 1); const o = i * 4;
    img.data[o] = (-dx * 1.5 * inv * 0.5 + 0.5) * 255; img.data[o + 1] = (dy * 1.5 * inv * 0.5 + 0.5) * 255; img.data[o + 2] = (inv * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
  }
  ng.putImageData(img, 0, 0);
  const map = tex(c); map.anisotropy = 8;
  return { map, normal: tex(nc, false) };
}

/** Sombra de contato (ambient occlusion fake) — retângulo de bordas suaves, alfa. */
export function contactShadowTexture(): THREE.CanvasTexture {
  const S = 128; const [c, g] = canvas(S, S); const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const ux = Math.abs(x / (S - 1) - 0.5) * 2, uy = Math.abs(y / (S - 1) - 0.5) * 2;
    const d = Math.max(0, Math.max(ux, uy) - 0.55) / 0.45;
    const a = Math.pow(1 - Math.min(1, d), 2.2);
    const o = (y * S + x) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 0; img.data[o + 3] = a * 255;
  }
  g.putImageData(img, 0, 0); return tex(c, false);
}
