import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
test('minimal header retains valid landing anchors and original visual menu',()=>{
 const html=read('../index.html'),ui=read('../src/ui/sections.ts'),css=read('../src/styles/navigation.css');
 const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
 for(const m of ui.matchAll(/href:'#([^']+)'/g))assert.ok(ids.has(m[1]),m[1]);
 assert.match(html,/aria-controls="chapters"/);assert.match(ui,/menu.inert=!open/);assert.match(html,/data-chapter-list/);assert.match(html,/data-nav-content/);assert.match(ui,/group.items.map\(x=>link\(x,true\)\)/);assert.match(css,/grid-template-columns:\.8fr repeat\(4,1fr\)/);assert.match(css,/scroll-snap-type:x proximity/);
 assert.match(css,/backdrop-filter:blur\(18px\)/);assert.match(css,/grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);
});
test('three animated lines, unboxed envelope, searchable categories and chapters',()=>{
 const html=read('../index.html'),ui=read('../src/ui/sections.ts'),css=read('../src/styles/navigation.css');const header=html.slice(html.indexOf('class="solar-nav-bar"'),html.indexOf('<nav id="chapters"'));
 assert.equal((header.match(/class="menu-line-/g)||[]).length,3);assert.ok(!header.includes('>Capítulos<'));assert.match(header,/class="nav-cta solar-contact-icon"/);assert.match(header,/M4\.5 8\.5h23/);
 assert.match(css,/\.solar-chapters-toggle:hover .solar-menu-glyph g\{transform:rotate\(90deg\)/);assert.match(css,/\.solar-chapters-toggle:active/);assert.match(css,/background:transparent;color:inherit;border:0/);
 assert.match(ui,/\[data-chapter-list\] a/);assert.match(ui,/const matching=all.filter/);assert.match(ui,/query.addEventListener\('input',renderSearch\)/);
});
test('close glyph uses two centered strokes; search is image-led and hides the chapter selector',()=>{const html=read('../index.html'),ui=read('../src/ui/sections.ts'),css=read('../src/styles/navigation.css');assert.equal((html.match(/class="menu-line-(?:top|middle|bottom)" d="M5 16h22"/g)||[]).length,3);assert.match(css,/menu-line-top\{transform:rotate\(45deg\)/);assert.match(css,/menu-line-bottom\{transform:rotate\(-45deg\)/);assert.match(ui,/chapterPanel.hidden=key==='search'/);assert.match(css,/solar-mega-chapters\[hidden\]\{display:none!important/);assert.match(ui,/shown.map\(x=>link\(x,true\)\)/);assert.match(ui,/media\/services\/aeroporto.jpg/);assert.match(ui,/media\/services\/porto.jpg/);assert.match(css,/font-size:clamp\(30px,4.5vw,58px\)/);});
