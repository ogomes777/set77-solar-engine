import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {paintOptics} from '../src/scene/optical-field.ts';
test('optical field supports both directions, endpoints and portrait without invalid coordinates',()=>{
 for(const [w,h] of [[1280,720],[390,844]])for(const kind of ['convergence','analytics'] as const)for(const p of [0,.25,.5,.75,1]){
  let draws=0;const noop=()=>{};const check=(...v:number[])=>assert.ok(v.every(Number.isFinite));
  const ctx={setTransform:check,fillRect:check,createRadialGradient:()=>({addColorStop:noop}),beginPath:noop,moveTo:check,lineTo:check,closePath:noop,fill:()=>draws++} as unknown as CanvasRenderingContext2D;
  paintOptics(ctx,w,h,kind,p,4);assert.ok(draws>0);
  assert.equal(ctx.globalAlpha,1);assert.equal(ctx.globalCompositeOperation,'source-over');assert.equal(ctx.filter,'none');
 }
});
test('optical texture resolution and refresh are budgeted and only used by existing light layer',()=>{
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');assert.match(s,/limit=quality==='high'\?1920:1024/);assert.match(s,/elapsed-lastOpticsTime>=1\/30/);assert.match(s,/renderer.render\(light,opticsCamera\)/);assert.match(s,/opticsTex.dispose/);
});
