import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('finale has one queued globe render, no hidden world pass and releases scroll listeners',()=>{
 const ui=read('ui/golden-earth.ts'),film=read('ui/film.ts'),stage=read('scene/stage.ts');
 assert.match(ui,/if\(renderRaf\|\|!cinema\|\|!visible\|\|document.hidden\)return/);
 assert.match(ui,/cut=null;unlockInput\(\)/);
 assert.match(ui,/function lockInput\(\)\{addEventListener\('wheel'/);
 assert.match(film,/if\(earthCovered&&world.dataset.state==='live'\)\{earthWorldPaused=true;stage.setActive\(false\);return;\}/);
 assert.match(stage,/if\(active===v\)return/);
});
test('world reflection convolution is deferred and suspended during the pole handoff',()=>{
 const s=read('scene/stage.ts');
 assert.match(s,/if\(active&&!document.hidden&&!finaleBusy\)\{updateEnv\(true\);invalidate\(\);\}/);
 assert.doesNotMatch(s,/if \(worldNeeded && envPending\) updateEnv/);
 assert.match(s,/if\(busy\)clearTimeout\(envTimer\)/);
 assert.match(s,/Math.sqrt\(pixelBudget\//);
 assert.match(s,/texture2D\(cloudMap,cp\*\.25\)/);
});
test('portfolio stops background GPU work; low-end globe has bounded texture and pixel cost',()=>{
 const film=read('ui/film.ts'),portfolio=read('ui/portfolio.ts'),earth=read('scene/golden-earth-cinema.ts');
 assert.match(portfolio,/solar-portfolio-visibility/);
 assert.match(film,/if\(portfolioOpen\)\{miniature\?\.setVisible\(false\);stage\?\.setProjectPreview\(null\);stage\?\.setActive\(false\);\}/);
 assert.match(earth,/renderer.compileAsync\(scene,camera\)/);
 assert.match(earth,/image.width>2048/);
 assert.match(earth,/scaleBudget=Math.max\(\.62,scaleBudget\*\.85\)/);
});
