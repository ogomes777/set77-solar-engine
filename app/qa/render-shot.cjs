// uso: node shot.cjs <out.png> <query> [w] [h]
const { chromium } = require('playwright');
(async () => {
  const [out, query, w = 1600, h = 900] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type()==='warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
  const t0 = Date.now();
  await p.goto('http://127.0.0.1:5173/render.html?' + (query || ''), { waitUntil: 'load' });
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  await p.waitForTimeout(300);
  await p.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 92 : undefined });
  console.log(JSON.stringify({ ms: Date.now() - t0, stats: await p.evaluate(() => window.__stats), errs }));
  await b.close();
})();
