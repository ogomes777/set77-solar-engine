import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {cinemaBlendAt} from '../src/experience/industrial-cinema.ts';
test('room transition starts early and dissolves continuously into a fully visible room',()=>{
 assert.ok(cinemaBlendAt(1.62).room>0);assert.ok(cinemaBlendAt(1.65).light>0);assert.equal(cinemaBlendAt(1.71).light,0);
 let prev=cinemaBlendAt(1.615);for(let i=1;i<=180;i++){const next=cinemaBlendAt(1.615+i*.0005);assert.ok(Math.abs(next.room-prev.room)<.01);prev=next;}
});
test('live room uses moving historical traces and large metrics, without replacing optical geometry',()=>{
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/history=phase-\(1-u\)\*12/);assert.match(s,/800 42px system-ui/);assert.match(s,/Math.floor\(elapsed\*3\)\/3/);
 assert.match(s,/tex.generateMipmaps=false/);assert.match(s,/quality==='high'\?1\/20:1\/12/);assert.match(s,/roomHandoff/);
 assert.match(s,/angle=i\*2.399/);assert.match(s,/const layers=\[\[.085,.98,1\],\[.18,.39,0\],\[.34,.065,0\]\]/);
});
