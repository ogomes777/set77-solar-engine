import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cinemaOpticsAt,cinemaBlendAt,CINEMA_OPTICAL_BUDGET,CINEMA_V5_ORANGE} from '../src/experience/industrial-cinema.ts';
test('V5 first camera path, orange palette, separate data shot and bounded draw budget',()=>{
 assert.equal(cinemaOpticsAt(1.6).analytics,false);
 assert.equal(cinemaOpticsAt(1.9).analytics,true);
 assert.equal(cinemaBlendAt(1.75).light,0);
 assert.ok(CINEMA_OPTICAL_BUDGET.high.ribbons*3<44);
 assert.ok(CINEMA_OPTICAL_BUDGET.low.ribbons*3<36);
 assert.equal(CINEMA_V5_ORANGE[0],'#ff741b');
 for(let i=0;i<=1000;i++){const s=cinemaOpticsAt(1+i/1000);assert.ok(s.progress>=0&&s.progress<=1);}
});
test('consistent light color pipeline, local emission and live motion without canvas texture upload',()=>{
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/layers.length===1&&layers\[0\].kind!=='light'/);
 assert.match(s,/mixUniforms.b.value=layers.length===2\?targetB.texture:targetA.texture/);
 assert.match(s,/smoothstep\(\.16,1.25,vDepth\)/);
 assert.match(s,/motion\*\(\.23\*sin\(wave\)/);
 assert.ok(!s.includes('sweep*envelope*gold'));
 assert.ok(!s.includes('paintOptics'));
 const css=readFileSync(new URL('../src/styles/cinematic-v2.css',import.meta.url),'utf8');
 assert.match(css,/backdrop-filter:blur\(9px\)/);
 assert.match(css,/backdrop-filter:none/);
 assert.match(css,/data-cinema-analytics='true'/);
});
