import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroPanelMotionAt } from '../src/experience/hero-panel-motion.ts';
import { heroPanelFloatAt } from '../src/experience/hero-editorial.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const stage=read('../src/scene/stage.ts');
const film=read('../src/ui/film.ts');
const css=read('../src/styles/main.css');
const html=read('../index.html');
const flow=read('../src/scene/flow.ts');
const field=read('../src/scene/energy-field.ts');
const network=read('../src/scene/cinematic-network.ts');

test('cursor and touch react on the physical floating panel and preserve idle float',()=>{
  const base=heroPanelMotionAt(1,2.5);
  const pointer=heroPanelMotionAt(1,2.5,.85,-.9);
  assert.notEqual(pointer.pitch,base.pitch);
  assert.notEqual(pointer.yaw,base.yaw);
  assert.notEqual(pointer.roll,base.roll);
  assert.notEqual(pointer.x,base.x);
  const rest=heroPanelMotionAt(0,2.5,1,1);
  assert.equal(rest.scale,1);
  assert.equal(rest.pitch,0);
  assert.equal(rest.yaw,0);
  for(const n of Object.values(heroPanelMotionAt(1,3,Infinity,NaN)))assert.ok(Number.isFinite(n));
  assert.ok(heroPanelFloatAt(.4)>0);
  assert.equal(heroPanelFloatAt(.4,true),0);
});
test('interaction hit region follows projected corners and does not steal normal page scrolling',()=>{
  assert.match(stage,/onHeroPanelProject\?:/);
  assert.match(stage,/m\.lifter\.localToWorld\(p\)/);
  assert.match(stage,/setHeroPanelPointer\(x: number, y: number, active = true\)/);
  assert.match(stage,/heroPointerVelocity\.x \+= ax \* dt/);
  assert.match(stage,/heroPanelMotionAt\(v, \(now - t0\) \/ 1000, heroPointerValue\.x, heroPointerValue\.y\)/);
  assert.match(film,/panelHit\.setPointerCapture\(e\.pointerId\)/);
  assert.match(film,/panelHit\.releasePointerCapture\(e\.pointerId\)/);
  assert.match(film,/onHeroPanelProject: updatePanelHit/);
  assert.match(film,/\[data-hero-panel-hit\]/);
  assert.match(css,/\.hero-panel-hit \{/);
  assert.match(css,/touch-action: none/);
  assert.match(css,/\.hero-panel-hit\[hidden\]/);
  assert.match(css,/\.hero-panel-hit:focus-visible/);
  assert.ok(!css.includes('html[data-mode=\'film\'] .world-canvas { pointer-events: auto; }'));
});
test('cinematic glint crosses entire opening phrase and subsequent key words',()=>{
  for(const token of ['A','energia','tem','uma','arquitetura.','superfície.','por módulo.','ao uso.','pela rede.','aos poucos.','ao território.','no mesmo mundo.'])
    assert.ok(html.includes('data-glow="'+token+'"'),token);
  assert.match(film,/paintStoryGlows\(f\)/);
  assert.match(film,/const sweep=ramp\(local,from,to\)/);
  assert.match(css,/\.story-glow::after/);
  assert.match(css,/background-position: var\(--story-glow-x, 100%\)/);
  assert.match(css,/opacity: var\(--story-glow-alpha, 0\)/);
  assert.match(css,/prefers-reduced-motion: reduce/);
});
test('generated DC stays solar yellow; distribution and wires to poles stay blue',()=>{
  assert.match(flow,/const DC = new THREE\.Color\('#ffe032'\)/);
  assert.match(flow,/const AC = new THREE\.Color\('#8fe0ff'\)/);
  assert.match(flow,/c\.kind === 'dc' \? DC : AC/);
  assert.match(field,/#91ddff/);
  assert.match(field,/#9bdfff/);
  assert.ok(!field.includes('#d8f9ad'));
  assert.match(network,/#88d8ff/);
  assert.ok(!network.includes('#c7e5b4'));
});
