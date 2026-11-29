import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');
const film = readFileSync(new URL('../src/ui/film.ts', import.meta.url), 'utf8');
const asset = readFileSync(new URL('../public/renders/solar-hero-reference.jpg', import.meta.url));

test('referência visual aprovada está no próprio projeto e mantém assinatura JPEG válida', () => {
  assert.ok(asset.byteLength > 30_000);
  assert.equal(asset[0], 0xff);
  assert.equal(asset[1], 0xd8);
  assert.ok(html.includes('data-reference-climax'));
  assert.ok(html.includes('./renders/solar-hero-reference.jpg'));
});

test('clímax fotográfico segue scroll reversível e NÃO substitui WebGL interativo', () => {
  assert.match(film, /ramp\(f\.T, \.805, \.867\) \* \(1 - ramp\(f\.T, \.94, \.973\)\)/);
  assert.match(film, /!opts\.reducedMotion && !inspecting && f\.act === 0/);
  assert.ok(html.includes('data-canvas'));
  assert.ok(css.includes('pointer-events: none;'));
  assert.match(css, /html\[data-mode='inspect'\] \.reference-climax \{ opacity: 0 !important;/);
});

test('mobile e redução de movimento não exibem poster horizontal recortado', () => {
  assert.match(css, /max-width: 900px\), \(max-aspect-ratio: 10\/9\)/);
  assert.match(css, /prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.reference-climax \{ display: none; \}/);
});
