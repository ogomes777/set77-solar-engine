// Renders próprios por ato (poster LCP + modo sem WebGL), a partir da shot table. Requer `npm run dev` em :5173.
// uso: node qa/render-acts.cjs <outdir-png>
const { chromium } = require('playwright');
const HOLDS = [0, 1.62, 2.54, 3.8, 4.88, 5.35, 6.66, 7.5]; // ato 0 usa T=0 (primeiro quadro do filme)
(async () => {
  const out = process.argv[2] || 'qa/.renders';
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [suffix, w, h] of [['1600', 1600, 1000], ['portrait', 720, 1560]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const only = process.env.ACTS ? process.env.ACTS.split(',').map(Number) : null; // ex.: ACTS=4,5,6,7
    for (let i = 0; i < HOLDS.length; i++) {
      if (only && !only.includes(i)) continue;
      await p.goto(`http://127.0.0.1:5173/render.html?T=${HOLDS[i]}`, { waitUntil: 'load' });
      await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
      await p.screenshot({ path: `${out}/act-${i}-${suffix}.png` });
      process.stdout.write(`act-${i}-${suffix} `);
    }
    await p.close();
  }
  await b.close();
})();
