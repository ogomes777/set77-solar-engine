/**
 * Ilustração isométrica 2.5D — PORTADA de prototype/src/app.mjs (drawScene, V0.3), agora função pura e estática.
 * Usada como fallback sem WebGL, preview do configurador e arte dos cases sem cena 3D.
 */
import type { ModeId } from '../core/solar-engine.ts';

export interface IsoOptions { mode: ModeId; hour?: number; t?: number; fillRatio?: number }

export function drawIso(canvas: HTMLCanvasElement, o: IsoOptions): void {
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(320, box.width || 640), h = Math.max(220, box.height || 400);
  canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const hour = o.hour ?? 12, t = o.t ?? 0, mode = o.mode;
  const fill = Math.max(0.08, Math.min(1, o.fillRatio ?? 1));
  const polygon = (pts: number[][], f: string, stroke: string | null = null, lw = 1) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } };
  const line = (x1: number, y1: number, x2: number, y2: number, c: string, lw = 1) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  ctx.clearRect(0, 0, w, h);
  const daylight = Math.max(0.12, Math.sin(((hour - 6) / 12) * Math.PI));
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, daylight > 0.55 ? '#1b3740' : '#111b34'); sky.addColorStop(0.5, daylight > 0.55 ? '#2c5249' : '#343a47'); sky.addColorStop(1, '#122323');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  const sunX = w * (0.08 + ((hour - 6) / 12) * 0.84), sunY = h * (0.48 - Math.sin(((hour - 6) / 12) * Math.PI) * 0.35);
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.3);
  glow.addColorStop(0, `rgba(240,230,155,${daylight * 0.22})`); glow.addColorStop(1, 'rgba(240,230,155,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = `rgba(243,239,178,${0.3 + daylight * 0.65})`; ctx.beginPath(); ctx.arc(sunX, sunY, Math.max(11, w * 0.018), 0, Math.PI * 2); ctx.fill();
  const sx = Math.min(w * 0.041, h * 0.065), sy = sx * 0.48, ox = w * 0.49, oy = h * 0.52;
  const iso = (x: number, y: number, z = 0): [number, number] => [ox + (x - y) * sx, oy + (x + y) * sy - z * sx * 1.3];
  polygon([iso(-7, -5), iso(7, -5), iso(7, 5), iso(-7, 5)], '#213d34', '#668576', 1);
  polygon([iso(-7, -5), iso(-7, 5), iso(-7, 5, -0.45), iso(-7, -5, -0.45)], '#152921');
  polygon([iso(-7, 5), iso(7, 5), iso(7, 5, -0.45), iso(-7, 5, -0.45)], '#152a28');
  for (let i = -6; i < 7; i++) line(...iso(i, -5), ...iso(i, 5), 'rgba(156,191,166,.12)');
  for (let j = -4; j < 5; j++) line(...iso(-7, j), ...iso(7, j), 'rgba(156,191,166,.12)');
  polygon([iso(-7, 3.7), iso(7, 3.7), iso(7, 5), iso(-7, 5)], '#3b4944');
  for (let n = -6; n < 7; n += 2) { const a = iso(n, 4.35), b = iso(n + 0.7, 4.35); line(...a, ...b, 'rgba(210,231,211,.36)', 2); }
  let panelBudget = Infinity;
  const drawPanel = (x: number, y: number, width = 1.05, depth = 1.25, z = 0.8) => {
    if (panelBudget-- <= 0) return;
    const a = iso(x, y, z), b = iso(x + width, y, z), c = iso(x + width, y + depth, z + 0.13), d = iso(x, y + depth, z + 0.13), foot = iso(x, y + depth, 0);
    line(...d, ...foot, 'rgba(224,230,219,.31)', 1.7);
    polygon([a, b, c, d], daylight > 0.33 ? '#184653' : '#111f39', 'rgba(142,209,204,.65)', 0.8);
    for (let i = 1; i < 5; i++) { const fx = i / 5; line(a[0] + (b[0] - a[0]) * fx, a[1] + (b[1] - a[1]) * fx, d[0] + (c[0] - d[0]) * fx, d[1] + (c[1] - d[1]) * fx, 'rgba(128,190,193,.35)', 0.6); }
    for (let i = 1; i < 3; i++) { const fy = i / 3; line(a[0] + (d[0] - a[0]) * fy, a[1] + (d[1] - a[1]) * fy, b[0] + (c[0] - b[0]) * fy, b[1] + (c[1] - b[1]) * fy, 'rgba(128,190,193,.35)', 0.6); }
    if (daylight > 0.4) polygon([a, b, c, d], `rgba(202,237,150,${daylight * 0.065 + Math.sin(t / 30 + x) * 0.015})`);
  };
  const drawBuilding = (x: number, y: number, wide: number, deep: number, level = 1.8) => {
    const A = iso(x, y), B = iso(x + wide, y), C = iso(x + wide, y + deep), D = iso(x, y + deep), a = iso(x, y, level), b = iso(x + wide, y, level), c = iso(x + wide, y + deep, level), d = iso(x, y + deep, level);
    void A;
    polygon([D, C, c, d], '#7c8b84', '#b6c4ac', 1); polygon([B, C, c, b], '#6d8079', '#b4c8ad', 1); polygon([iso(x, y), B, b, a], '#afbeb0', '#cad6c5', 1); polygon([a, b, c, d], '#d2dacc', '#eef2db', 1);
    for (let k = 0; k < wide; k += 1.2) { const p = iso(x + k, y + deep, 0.62); line(p[0], p[1], p[0] + 8, p[1] + 3, 'rgba(56,84,80,.5)', 4); }
  };
  const total: Record<ModeId, number> = { residencial: 5, industrial: 27, usina: 66, carport: 12 };
  panelBudget = Math.max(1, Math.round(total[mode] * fill));
  if (mode === 'residencial') {
    drawBuilding(-3, -2, 5, 3.8, 2.2); for (let i = 0; i < 5; i++) drawPanel(-3 + i * 0.91, -1.6, 0.83, 1.6, 2.4);
    polygon([iso(3, 1.7), iso(5, 1.7), iso(5, 3), iso(3, 3)], '#607168'); drawBuilding(3.4, 1.95, 0.8, 0.9, 0.62);
  } else if (mode === 'industrial') {
    drawBuilding(-5, -3, 10, 5, 1.6);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 9; col++) drawPanel(-4.8 + col * 0.99, -2.7 + row * 1.26, 0.9, 1.07, 1.8);
    panelBudget = Infinity; drawBuilding(3.1, 2.4, 1.5, 1.2, 1.2);
  } else if (mode === 'usina') {
    for (let row = 0; row < 6; row++) for (let col = 0; col < 11; col++) drawPanel(-5.8 + col * 1.05, -4.6 + row * 1.42, 0.96, 1.1, 0.65);
    panelBudget = Infinity; drawBuilding(4.7, 3.2, 1.1, 1, 1);
  } else {
    for (let row = 0; row < 2; row++) for (let col = 0; col < 6; col++) drawPanel(-5.5 + col * 1.82, -3 + row * 3, 1.66, 1.5, 2.2);
    for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
      const x = -4.8 + col * 2.4, y = -2.2 + row * 3, z = 0.15;
      polygon([iso(x, y, z), iso(x + 1.3, y, z), iso(x + 1.3, y + 0.68, z), iso(x, y + 0.68, z)], '#a8b5ae', '#dce7df', 1);
      const p = iso(x + 0.2, y + 0.3, 0.5); ctx.fillStyle = '#dfebc4'; ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, Math.PI * 2); ctx.fill();
    }
    panelBudget = Infinity; drawBuilding(3.8, 2.8, 0.55, 0.75, 1.2);
  }
  const start = iso(-1, 0.4, 1), end = iso(5.3, 4.3, 0.8); line(...start, ...end, 'rgba(196,233,130,.38)', 1.2);
  const shade = ctx.createLinearGradient(0, 0, 0, h); shade.addColorStop(0, 'rgba(3,13,13,0)'); shade.addColorStop(1, 'rgba(3,13,13,.5)'); ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  if (hour <= 8 || hour >= 17) { ctx.fillStyle = 'rgba(6,12,22,.17)'; ctx.fillRect(0, 0, w, h); }
}
