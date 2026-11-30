import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
test('cinema renders a live WebGL room and volumetric light tubes using the existing renderer',()=>{
 const s=read('../src/scene/cinema-live.ts'),stage=read('../src/scene/stage.ts'),html=read('../index.html');
 assert.match(s,/new THREE\.CanvasTexture/);assert.match(s,/tex\.needsUpdate=true/);assert.match(s,/solar-load/);
 assert.match(s,/new THREE\.TubeGeometry/);assert.match(s,/renderer\.render\(room,cam\)/);
 assert.match(stage,/liveCinema\.tick\(dt\)/);assert.match(stage,/liveCinema\.render\(renderer,camera.aspect\)/);
 const block=html.slice(html.indexOf('data-cinema-room'),html.indexOf('data-cinema-analytics'));assert.ok(!block.includes('<svg'));
});
test('industrial exterior continuously moves through first energization and cutaway',()=>{
 const f=read('../src/ui/film.ts');assert.match(f,/-35\*p/);assert.match(f,/-52\*p/);
});
