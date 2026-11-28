// Ferramenta isolada de QA, não integra build do usuário. Instalar Playwright no ambiente se faltar.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const url = process.argv[2] || 'http://127.0.0.1:5173';
const mode = process.argv[3] === 'mobile' ? 'mobile' : 'desktop';
const dim = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const context = await browser.newContext({ viewport: dim, deviceScaleFactor: 1, hasTouch: mode === 'mobile' });
const page = await context.newPage();
const logs = []; page.on('console', m => { if (m.type() === 'error') logs.push({type:'console', message:m.text()}); });
page.on('pageerror', e => logs.push({ type:'pageerror', message:e.message }));
const out = path.resolve('qa-solar-frames', mode); await mkdir(out, {recursive:true});
try {
 await page.goto(url, {waitUntil:'domcontentloaded', timeout:45000});
 await page.waitForTimeout(2200);
 const max = await page.evaluate(() => Math.max(0, document.documentElement.scrollHeight-innerHeight));
 for(let i=0;i<=24;i++) {
   const target=Math.round(max*i/24);
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),target);
   await page.waitForTimeout(350);
   await page.screenshot({path:path.join(out,`${String(i).padStart(2,'0')}.png`)});
 }
 await writeFile(path.join(out,'report.json'), JSON.stringify({url,mode,dim,max,logs},null,2));
 console.log('capturas:',out,'erros:',logs.length);
} finally {await browser.close();}
