import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
test('floating navigation retains valid landing anchors and mobile chapter list',()=>{
 const html=read('../index.html'),ui=read('../src/ui/sections.ts'),css=read('../src/styles/navigation.css');
 const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
 for(const m of ui.matchAll(/href:'#([^']+)'/g))assert.ok(ids.has(m[1]),m[1]);
 assert.match(html,/data-chapter-list/);assert.match(html,/aria-controls="solar-nav-panel"/);assert.match(ui,/panel.inert=true/);
 assert.match(css,/backdrop-filter:blur\(18px\)/);assert.match(css,/grid-template-rows:1fr/);assert.match(css,/max-width:959px/);
});