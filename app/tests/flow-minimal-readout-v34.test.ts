import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLOW_CUES } from '../src/experience/shots.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../index.html'), css=read('../src/styles/main.css'), film=read('../src/ui/film.ts');

test('a narrativa Da luz ao uso mostra só uma etapa e mantém quatro indicadores',()=>{
  assert.match(html,/data-flow-readout/);
  assert.match(html,/data-flow-title/);
  assert.match(html,/data-flow-description/);
  assert.match(html,/data-flow-count/);
  assert.match(html,/data-flow-type/);
  assert.match(html,/class="flow-readout-progress"/);
  assert.match(html,/class="flow-readout-details"/);
  assert.equal((html.match(/data-path-step=/g)||[]).length,4);
  assert.ok(!html.includes('<ol class="path" data-path>'));
  assert.match(html,/data-enter-zone="industrial"/);
});
test('as quatro etapas usam textos de CC e CA coerentes com o filme existente',()=>{
  const steps=['modulo','cc','inversor','consumo'];
  assert.deepEqual(FLOW_CUES.map(c=>c.step),steps);
  for(const step of steps)assert.ok(html.includes('data-path-step="'+step+'"'),step);
  assert.match(film,/const pathOrder = \['modulo', 'cc', 'inversor', 'consumo'\] as const/);
  assert.match(film,/const info = step \? pathInfo\[step\] : undefined/);
  assert.match(film,/pathSteps\.forEach/);
  assert.match(film,/li\.dataset\.active = String\(info !== undefined && tick === index\)/);
  assert.match(film,/flowTitle\.textContent = info \? info\.title/);
  assert.match(film,/flowType\.dataset\.phase = info\?\.phase \?\? 'dc'/);
  assert.match(html,/Os módulos convertem luz em corrente contínua/);
  assert.match(html,/Os inversores convertem CC em corrente alternada/);
});
test('mobile: sem quatro linhas técnicas abertas, mas mantém ação e detalhes acessíveis',()=>{
  assert.match(css,/@media \(max-width: 900px\) \{/);
  assert.match(css,/@media \(max-width: 480px\) \{/);
  assert.match(css,/\.flow-readout-active p \{ display: none; \}/);
  assert.match(css,/\.flow-readout-progress \{ display: grid/);
  assert.match(css,/\.flow-readout-details summary:focus-visible/);
  assert.match(css,/\.flow-readout-type\[data-phase='ac'\]/);
  assert.match(css,/\.flow-readout-progress i\[data-active='true'\]:nth-child\(n\+3\)/);
  assert.match(html,/<details class="flow-readout-details">/);
  assert.match(html,/Entenda o percurso/);
  assert.match(html,/Representação conceitual. Não é diagrama unifilar./);
});
