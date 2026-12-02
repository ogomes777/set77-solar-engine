import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
test('project visual stack and controls stack have independent flow and compact gaps',()=>{
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../src/styles/main.css',import.meta.url),'utf8');
const left=html.indexOf('class="project-visual-column"'),right=html.indexOf('class="project-control-column"'),brief=html.indexOf('id="briefing" class="briefing" hidden');
assert.ok(left>=0&&left<html.indexOf('class="project-sector-carousel"',left)&&html.indexOf('class="project-sector-carousel"',left)<html.indexOf('class="live-project-preview"',left)&&html.indexOf('class="live-project-preview"',left)<right);
assert.ok(right<html.indexOf('id="configurar"',right)&&html.indexOf('id="configurar"',right)<html.indexOf('class="project-quote-card"',right)&&html.indexOf('class="project-quote-card"',right)<brief);
assert.doesNotMatch(html.slice(left,right),/class="project-intro"|data-project-earth|Seu cenário,/);
assert.match(css,/\.project-luxury \.project-visual-column\{grid-column:1;gap:12px/);
assert.match(css,/\.project-luxury \.project-control-column\{grid-column:2;gap:16px/);
assert.match(html,/id="decidir" aria-label="Configure seu projeto solar"/);
});
