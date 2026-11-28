const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(() => { window.__ls = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__ls.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), src: (e.sources || []).map(s => (s.node?.className || s.node?.nodeName || '?') + ' ' + JSON.stringify(s.previousRect) + '→' + JSON.stringify(s.currentRect)) }); }).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => window.__ls), null, 1)); await b.close(); })();
