import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
test('floating navigation retains valid landing anchors and mobile chapter list',()=>{
 const html=read('../index.html'),ui=read('../src/ui/sections.ts'),css=read('../src/styles/navigation.css');
 const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
 for(const m of ui.matchAll(/href:'#([^']+)'/g))assert.ok(ids.has(m[1]),m[1]);
 assert.match(html,/data-chapter-list/);assert.match(html,/aria-controls="chapters"/);assert.match(ui,/menu.inert=!open/);assert.match(html,/class="nav-cta solar-contact-icon"/);
 assert.match(css,/backdrop-filter:blur\(18px\)/);assert.match(css,/grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);assert.match(css,/max-width:959px/);
});