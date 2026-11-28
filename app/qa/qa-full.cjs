// QA funcional + visual V0.4 — uso: node full.cjs <outdir> <baseUrl>
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [OUT, URL] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const report = {};
  for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, acceptDownloads: true });
    const p = await ctx.newPage();
    const errs = [], failed = [], requests = [];
    p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message|GPU stall/.test(t)) errs.push(m.type() + ': ' + t.slice(0, 220)); });
    p.on('pageerror', e => errs.push('pageerror: ' + e.message));
    p.on('requestfailed', r => failed.push(r.url()));
    p.on('request', r => requests.push(r.url()));
    await p.addInitScript(() => { window.__cls = 0; window.__lcp = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver(l => { const es = l.getEntries(); const e = es[es.length - 1]; window.__lcp = e.startTime; window.__lcpEl = (e.element?.tagName || '') + ' ' + (e.url || '').split('/').pop(); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
    const r = {}; const c = {};
    await p.goto(URL, { waitUntil: 'load' });
    await p.waitForTimeout(1200);
    Object.assign(r, await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; const res = performance.getEntriesByType('resource'); return { fcp: Math.round(fcp?.startTime || 0), lcp: Math.round(window.__lcp), lcpEl: window.__lcpEl, cls: +window.__cls.toFixed(4), initialKB: Math.round((res.reduce((a, e) => a + (e.transferSize || e.encodedBodySize || 0), 0) + (n.transferSize || 0)) / 1024), threeLoadedBeforeScroll: res.some(e => /stage|three/i.test(e.name)), overflowX: document.documentElement.scrollWidth > innerWidth }; }));
    await p.screenshot({ path: `${OUT}/${name}_01_hero.png` });
    // explorador
    await p.evaluate(() => document.getElementById('explorar').scrollIntoView());
    const t0 = Date.now();
    await p.waitForFunction(() => ['ready', 'lite'].includes(document.querySelector('[data-stage]').dataset.state), null, { timeout: 90000 });
    r.sceneReadyMs = Date.now() - t0;
    r.sceneState = await p.evaluate(() => document.querySelector('[data-stage]').dataset.state);
    await p.waitForTimeout(4500); // intro de câmera
    await p.evaluate(() => document.querySelector('[data-stage]').scrollIntoView({ block: mobile ? 'start' : 'center' }).valueOf?.() ?? 0, undefined).catch(() => {});
    await p.evaluate((m) => { const el = document.querySelector('[data-stage]'); const y = el.getBoundingClientRect().top + scrollY - (m ? 64 : 90); scrollTo(0, y); }, mobile);
    await p.waitForTimeout(700);
    r.stats = await p.evaluate(() => window.__set77?.stats());
    c.hotspotsVisible = await p.evaluate(() => [...document.querySelectorAll('.hotspot')].filter(h => h.dataset.hidden === 'false').length);
    await p.screenshot({ path: `${OUT}/${name}_02_explorer.png` });
    // inspeção via chip (teclado/mobile-friendly)
    await p.click('[data-hs="inversores"]');
    await p.waitForTimeout(2200);
    c.inspectorOpen = await p.evaluate(() => !document.querySelector('[data-inspector]').hidden);
    c.inspectorTitle = await p.textContent('[data-insp-name]');
    await p.screenshot({ path: `${OUT}/${name}_03_inspect_inversores.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    c.inspectorClosedByEsc = await p.evaluate(() => document.querySelector('[data-inspector]').hidden);
    // hotspot por clique (desktop)
    if (!mobile) { const hs = p.locator('.hotspot[data-hidden="false"]').first(); if (await hs.count()) { await hs.click(); await p.waitForTimeout(1800); c.hotspotClickOpens = await p.evaluate(() => !document.querySelector('[data-inspector]').hidden); await p.click('[data-insp-close]'); } }
    // noite + fluxo
    await p.click('[data-view="overview"]'); await p.waitForTimeout(1900);
    await p.click('[data-preset="19.6"]'); await p.waitForTimeout(2300);
    c.hourOut = await p.textContent('[data-hour-out]');
    await p.click('[data-flow-toggle]'); await p.waitForTimeout(800);
    c.flowPressed = await p.getAttribute('[data-flow-toggle]', 'aria-pressed');
    await p.screenshot({ path: `${OUT}/${name}_04_night_flow.png` });
    // etapa do fluxo: inversor
    await p.click('[data-step="inversor"]'); await p.waitForTimeout(2200);
    c.flowDetail = await p.textContent('[data-flow-title]');
    await p.click('[data-preset="12"]'); await p.waitForTimeout(2200);
    await p.evaluate((m) => { const el = document.querySelector('[data-stage]'); scrollTo(0, el.getBoundingClientRect().top + scrollY - (m ? 64 : 90)); }, mobile); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${name}_05_flow_inverter_noon.png` });
    // potência ligada à cena
    await p.fill('[data-cap]', '8'); await p.dispatchEvent('[data-cap]', 'input'); await p.waitForTimeout(300);
    c.capValue = await p.textContent('[data-cap-value]'); c.capModules = await p.textContent('[data-cap-modules]');
    c.sceneModules = await p.evaluate(() => window.__set77?.stats()?.modules);
    await p.click('[data-view="roof"]'); await p.waitForTimeout(2000);
    await p.evaluate((m) => { const el = document.querySelector('[data-stage]'); scrollTo(0, el.getBoundingClientRect().top + scrollY - (m ? 64 : 90)); }, mobile); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${name}_06_capacity_partial.png` });
    // teclado na viewport
    await p.focus('[data-viewport]'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('r'); await p.waitForTimeout(400);
    c.keyboardNoError = true;
    // modo leve
    await p.click('[data-lite-toggle]'); await p.waitForTimeout(400);
    c.liteState = await p.evaluate(() => document.querySelector('[data-stage]').dataset.state);
    await p.screenshot({ path: `${OUT}/${name}_07_lite.png` });
    await p.click('[data-lite-toggle]'); await p.waitForTimeout(400);
    c.backFromLite = await p.evaluate(() => document.querySelector('[data-stage]').dataset.state);
    // soluções
    await p.evaluate(() => document.getElementById('solucoes').scrollIntoView()); await p.waitForTimeout(500);
    await p.click('[data-filter="future"]'); c.futureCount = await p.locator('.service').count();
    await p.click('[data-filter="all"]'); c.allCount = await p.locator('.service').count();
    await p.screenshot({ path: `${OUT}/${name}_08_solutions.png` });
    // serviço → configurador (estado conectado)
    await p.locator('.service', { hasText: 'Usinas fotovoltaicas' }).locator('.service-action').click(); await p.waitForTimeout(900);
    c.configModeAfterService = await p.evaluate(() => document.querySelector('input[name="cfg-mode"]:checked')?.value);
    c.configStepAfterService = await p.evaluate(() => document.querySelector('[data-goto-step][aria-current="step"]')?.dataset.gotoStep);
    // portfólio
    await p.evaluate(() => document.getElementById('portfolio').scrollIntoView()); await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${name}_09_portfolio.png` });
    await p.locator('.case').first().click(); await p.waitForTimeout(500);
    c.caseDialogOpen = await p.evaluate(() => document.querySelector('[data-case-dialog]').open);
    await p.screenshot({ path: `${OUT}/${name}_10_case_dialog.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    c.caseClosedByEsc = !(await p.evaluate(() => document.querySelector('[data-case-dialog]').open));
    c.focusReturned = await p.evaluate(() => document.activeElement?.classList.contains('case'));
    // configurador: industrial por consumo
    await p.evaluate(() => document.getElementById('configurar').scrollIntoView()); await p.waitForTimeout(400);
    await p.click('[data-goto-step="1"]');
    await p.locator('.mode-card', { hasText: 'Comercial' }).click();
    await p.locator('[data-pane="1"] [data-next]').click();
    await p.locator('.segmented label', { hasText: 'Consumo' }).click();
    await p.fill('[data-cfg-kwh]', '25000'); await p.dispatchEvent('[data-cfg-kwh]', 'input');
    c.kwhHelp = (await p.textContent('[data-cfg-kwh-help]')).slice(0, 120);
    await p.screenshot({ path: `${OUT}/${name}_11_config_step2.png` });
    await p.locator('[data-pane="2"] [data-next]').click(); await p.waitForTimeout(300);
    c.summary = (await p.textContent('[data-summary]')).replace(/\s+/g, ' ').slice(0, 260);
    c.see3dVisible = await p.isVisible('[data-see-3d]');
    await p.evaluate(() => document.querySelector('[data-config]').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${name}_12_config_summary.png` });
    // sincronização configurador → cena 3D
    c.explorerCapAfterConfig = await p.textContent('[data-cap-value]');
    // briefing
    await p.click('[data-to-briefing]'); await p.waitForTimeout(900);
    c.briefingScenario = (await p.textContent('[data-briefing-scenario]')).slice(0, 160);
    await p.fill('#b-name', 'Teste QA'); await p.fill('#b-email', 'qa@example.com');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('[data-briefing-form] button[type=submit]')]);
    if (dl) { const path = `${OUT}/${name}_briefing.json`; await dl.saveAs(path); const j = JSON.parse(fs.readFileSync(path, 'utf8')); c.briefing = { schema: j.schema, mode: j.scenario.mode, kWp: j.scenario.illustrativeCapacityKWp, monthlyKWh: j.scenario.monthlyKWh, inspected: j.engagement.inspectedComponents, noServer: j.noServerTransmission }; }
    await p.screenshot({ path: `${OUT}/${name}_13_briefing.png` });
    if (mobile) { await p.evaluate(() => scrollTo(0, 0)); await p.click('.nav-toggle'); await p.waitForTimeout(300); c.menuExpanded = await p.getAttribute('.nav-toggle', 'aria-expanded'); await p.screenshot({ path: `${OUT}/${name}_14_menu.png` }); await p.keyboard.press('Escape'); c.menuClosedByEsc = await p.evaluate(() => document.getElementById('mobile-nav').hidden); }
    c.brokenAnchors = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.querySelector(h)));
    c.smallTargets = await p.evaluate(() => [...document.querySelectorAll('a,button,input,select,textarea,label.mode-card')].filter(e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.closest('[hidden]') || e.classList.contains('skip') || e.type === 'radio') return false; const bb = e.getBoundingClientRect(); return bb.width > 0 && bb.height > 0 && (bb.height < 44 || bb.width < 44) && !(e.tagName === 'A' && e.closest('p')); }).map(e => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 20));
    c.overflowXEnd = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    c.externalRequests = [...new Set(requests.filter(u => !u.startsWith(URL.replace(/\/$/, '')) && !u.startsWith('blob:') && !u.startsWith('data:')))];
    r.checks = c; r.errors = errs; r.failedRequests = failed;
    await p.screenshot({ path: `${OUT}/${name}_full.png`, fullPage: true });
    report[name] = r; await ctx.close();
  }
  // reduced motion + sem WebGL
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(800);
    report.reducedMotion = { runningAnimations: await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getTiming().duration > 50).length), errs };
    await p.goto(URL + (URL.includes('?') ? '&' : '?') + 'nowebgl=1'); await p.evaluate(() => document.getElementById('explorar').scrollIntoView()); await p.waitForTimeout(1200);
    report.noWebGL = { state: await p.evaluate(() => document.querySelector('[data-stage]').dataset.state), status: await p.textContent('[data-stage-status]'), components: await p.locator('[data-hs]').count(), errs };
    await p.evaluate(() => document.querySelector('[data-stage]').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${OUT}/fallback_nowebgl.png` });
    await ctx.close(); }
  await b.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 1));
})();
