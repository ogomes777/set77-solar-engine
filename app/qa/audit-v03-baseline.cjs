const { chromium } = require('playwright');
const OUT = process.argv[2]; const URL = process.argv[3] || 'http://localhost:4173/';
(async () => {
  const browser = await chromium.launch();
  const report = {};
  for (const [name, vp, mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]) {
    const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [], failed = [];
    page.on('console', m => { if (m.type()==='error' || m.type()==='warning') errors.push(m.type()+': '+m.text()); });
    page.on('pageerror', e => errors.push('pageerror: '+e.message));
    page.on('requestfailed', r => failed.push(r.url()));
    await page.addInitScript(() => { window.__cls=0; window.__lcp=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true}); new PerformanceObserver(l=>{const es=l.getEntries(); window.__lcp=es[es.length-1].startTime; window.__lcpEl=es[es.length-1].element?.tagName+'.'+(es[es.length-1].element?.className||'')}).observe({type:'largest-contentful-paint',buffered:true}); });
    const t0 = Date.now();
    await page.goto(URL, { waitUntil: 'load' });
    const r = { loadMs: Date.now()-t0 };
    await page.waitForTimeout(800);
    Object.assign(r, await page.evaluate(() => { const n=performance.getEntriesByType('navigation')[0]; const fcp=performance.getEntriesByName('first-contentful-paint')[0]; return { domContentLoaded: Math.round(n.domContentLoadedEventEnd), fcp: fcp?Math.round(fcp.startTime):null, lcp: Math.round(window.__lcp), lcpEl: window.__lcpEl, transferKB: Math.round(performance.getEntriesByType('resource').reduce((a,e)=>a+(e.transferSize||0),0)/1024 + (n.transferSize||0)/1024), overflowX: document.documentElement.scrollWidth > innerWidth, heapMB: performance.memory? +(performance.memory.usedJSHeapSize/1048576).toFixed(1):null }; }));
    await page.screenshot({ path: `${OUT}/${name}_hero.png` });
    await page.screenshot({ path: `${OUT}/${name}_full.png`, fullPage: true });
    // FPS while explorer visible
    await page.locator('#experiencia').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
    r.fpsExplorer = await page.evaluate(() => new Promise(res => { let f=0; const s=performance.now(); function tick(){ f++; if(performance.now()-s<2000) requestAnimationFrame(tick); else res(+(f/((performance.now()-s)/1000)).toFixed(1)); } requestAnimationFrame(tick); }));
    r.longTasksNote = 'headless/SwiftShader — não representa hardware real';
    // interactions
    const checks = {};
    await page.click('[data-mode="industrial"]'); checks.modeIndustrial = await page.textContent('#scene-name');
    await page.fill('#sun-range', '18'); await page.dispatchEvent('#sun-range','input'); checks.sunTime = await page.textContent('#sun-time');
    await page.fill('#power-range', '80'); await page.dispatchEvent('#power-range','input'); checks.capacity = await page.textContent('#capacity-text');
    await page.click('[data-service-filter="future"]'); checks.futureCount = await page.locator('.atlas-item').count();
    await page.click('[data-service-filter="all"]');
    await page.locator('.concept-case').first().click(); checks.dialogOpen = await page.evaluate(()=>document.querySelector('#case-dialog').open);
    await page.keyboard.press('Escape'); checks.dialogClosedByEsc = !(await page.evaluate(()=>document.querySelector('#case-dialog').open));
    checks.focusReturnedAfterDialog = await page.evaluate(()=>document.activeElement?.className||document.activeElement?.tagName);
    if (mobile) { await page.click('.menu-toggle'); checks.menuExpanded = await page.getAttribute('.menu-toggle','aria-expanded'); await page.screenshot({path:`${OUT}/${name}_menu.png`}); await page.click('#mobile-nav a[href="#projeto"]'); }
    const [dl] = await Promise.all([page.waitForEvent('download',{timeout:5000}).catch(()=>null), page.click('#briefing-form button[type=submit]')]);
    checks.briefingDownload = dl ? dl.suggestedFilename() : null;
    // anchors resolve
    checks.brokenAnchors = await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1 && !document.querySelector(h)));
    checks.smallTapTargets = await page.evaluate(()=>[...document.querySelectorAll('a,button,input')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.height<44||b.width<44)}).map(e=>(e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,25));
    checks.imgWithoutAlt = await page.evaluate(()=>document.querySelectorAll('img:not([alt])').length);
    checks.headings = await page.evaluate(()=>[...document.querySelectorAll('h1,h2')].map(h=>h.tagName+': '+h.textContent.trim().slice(0,40)));
    r.checks = checks; r.errors = errors; r.failedRequests = failed;
    report[name] = r; await ctx.close();
  }
  // reduced motion
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, reducedMotion:'reduce' }); const p = await ctx.newPage();
  await p.goto(URL); report.reducedMotion = { animations: await p.evaluate(()=>document.getAnimations().length), note:'animações CSS ativas com prefers-reduced-motion' };
  await browser.close();
  require('fs').writeFileSync(`${OUT}/audit.json`, JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
})();
