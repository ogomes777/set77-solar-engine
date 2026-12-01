import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cinemaOpticsAt,cinemaBlendAt,CINEMA_OPTICAL_BUDGET,CINEMA_V5_ORANGE,cinemaClimax,dataLightReveal} from '../src/experience/industrial-cinema.ts';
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
 assert.match(s,/dataUniforms.time.value=elapsed/);
 assert.ok(!s.includes('sweep*envelope*gold'));
 assert.ok(!s.includes('paintOptics'));
 const css=readFileSync(new URL('../src/styles/cinematic-v2.css',import.meta.url),'utf8');
 assert.match(css,/backdrop-filter:blur\(4px\)/);
 assert.match(css,/backdrop-filter:none/);
 assert.match(css,/data-cinema-analytics='true'/);
});

test('climax accelerates without jumps and diagonal reveals from top right to bottom left',()=>{
 assert.equal(cinemaClimax(0).travel,0);assert.equal(cinemaClimax(1).travel,1);
 assert.ok(cinemaClimax(.95).travel-cinemaClimax(.85).travel>cinemaClimax(.15).travel-cinemaClimax(.05).travel);
 assert.equal(dataLightReveal(0),0);assert.equal(dataLightReveal(.6),1);
 assert.ok(cinemaClimax(.9).energy>cinemaClimax(.5).energy);
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/float along=\(1.-uv.x\+uv.y\)\*\.5/);
 assert.match(s,/renderer.render\(dataScene,dataCamera\)/);
 assert.match(s,/dataUniforms.reveal.value=dataLightReveal\(q\)/);
 assert.ok(!s.includes('dataRoot'));
});

import { cinemaScrollProgress, cinemaScrollPosition } from '../src/experience/industrial-cinema.ts';
test('extended immersive scroll retains every narrative event and remains reversible',()=>{
 assert.equal(cinemaScrollProgress(0),0);assert.equal(cinemaScrollProgress(1),1);
 assert.equal(cinemaScrollProgress(.33),.505);assert.equal(cinemaScrollProgress(.72),.70);
 assert.ok((cinemaScrollPosition(.70)-cinemaScrollPosition(.505))*1320> ( .70-.505)*980*1.8);
 for(let i=0;i<=1000;i++){const p=i/1000;assert.ok(Math.abs(cinemaScrollPosition(cinemaScrollProgress(p))-p)<1e-9);}
 assert.ok(cinemaClimax(1).travel-cinemaClimax(.9).travel>4*(cinemaClimax(.1).travel-cinemaClimax(0).travel));
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/19-122\*travel/);assert.match(s,/-120\+t\*150/);
 const stage=readFileSync(new URL('../src/scene/stage.ts',import.meta.url),'utf8');assert.match(stage,/worldNeeded=mode!=='film'\|\|liveCinema.worldNeeded/);
});
