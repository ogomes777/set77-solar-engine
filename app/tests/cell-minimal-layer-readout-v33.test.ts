import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explodeAt, LAYERS } from '../src/experience/exploded.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../index.html');
const css=read('../src/styles/main.css');
const film=read('../src/ui/film.ts');

test('sete linhas técnicas viraram readout minimalista com só uma camada ativa',()=>{
 assert.match(html,/data-layer-readout/);
 assert.match(html,/data-layer-count/);
 assert.match(html,/data-layer-title/);
 assert.match(html,/data-layer-description/);
 assert.ok(!html.includes('<ol class="layers" data-layers>'));
 assert.match(html,/class="layer-readout-progress"/);
 assert.match(html,/class="layer-readout-details"/);
 assert.match(html,/2,278 × 1,134 m · classe 580 Wp/);
 assert.equal((html.match(/data-layer-step=/g)||[]).length,7);
 assert.match(css,/\.layer-callout \{ display: none !important; \}/);
});
test('readout é sincronizado com foco real da animação, sem inventar camadas',()=>{
 for(const f of ['glass','eva_top','cells','eva_bottom','backsheet','frame','junction']) {
  assert.ok(LAYERS.some(l=>l.key===f));
  assert.ok(html.includes('data-layer-step="'+f+'"'));
 }
 assert.match(film,/const layerOrder = \['glass', 'eva_top', 'cells', 'eva_bottom', 'backsheet', 'frame', 'junction'\]/);
 assert.match(film,/const info = ex\.focus \? \(LAYERS\.find/);
 assert.match(film,/layerTitle\.textContent = info \? info\.title/);
 assert.match(film,/layerDescription\.textContent = info \? info\.purpose/);
 assert.match(film,/layerProgress\.forEach/);
 assert.equal(explodeAt(.12).focus,null);
 assert.equal(explodeAt(.5).focus,'eva_top');
});
test('mobile conserva leitura 1 de 7 com detalhes colapsados, sem lista invasiva',()=>{
 assert.match(css,/@media \(max-width: 900px\) \{/);
 assert.match(css,/@media \(max-width: 480px\) \{/);
 assert.match(css,/\.layer-readout-info p \{ display: none; \}/);
 assert.match(css,/\.layer-readout-progress \{ display: grid/);
 assert.match(css,/\.layer-readout-details summary:focus-visible/);
 assert.match(css,/\.layer-callout \{ display: none !important; \}/);
});