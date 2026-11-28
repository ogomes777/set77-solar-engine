// QA funcional + visual V0.6 (filme contínuo: telhado → rede → cidade → campo → decisão). uso: node qa/qa-film.cjs <outdir> <baseUrl>
// Requer Playwright/Chromium. WebGL via SwiftShader (software) — FPS não representa GPU real.
const { chromium } = require('playwright');
const fs = require('fs');
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

async function scrollToT(p, T) {
  await p.evaluate((T) => {
    const secs = [...document.querySelectorAll('section[data-act]')].sort((a, b) => a.dataset.act - b.dataset.act);
    const i = Math.min(7, Math.floor(T)); const s = secs[i]; const top = s.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + (T - i) * s.offsetHeight);
  }, T);
  // aguarda o amortecimento convergir (ts → T)
  // espera o diretor ler o novo scroll (T ≈ alvo) E o amortecimento convergir (ts → T) — evita medir antes do scroll ser processado
  await p.waitForFunction((T) => { const f = window.__set77?.frame?.(); return !f || (Math.abs(f.T - T) < 0.02 && Math.abs(f.ts - f.T) < 0.002); }, T, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(350);
}
const camPos = (p) => p.evaluate(() => window.__set77?.camera?.());
const dist = (a, b) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : null);

(async () => {
  const [OUT, URL] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ARGS });
  const report = {};
  for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, acceptDownloads: true });
    const p = await ctx.newPage(); p.setDefaultTimeout(180000); // SwiftShader: ~1 qps com o território inteiro
    const errs = [], failed = [], requests = [];
    p.on('console', (m) => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message|GPU stall/.test(t)) errs.push(m.type() + ': ' + t.slice(0, 220)); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('requestfailed', (r) => failed.push(r.url()));
    p.on('request', (r) => requests.push(r.url()));
    await p.addInitScript(() => { window.__cls = 0; window.__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver((l) => { const es = l.getEntries(); const e = es[es.length - 1]; window.__lcp = e.startTime; window.__lcpEl = (e.element?.tagName || '') + ' ' + (e.url || '').split('/').pop(); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
    const r = {}, c = {};
    await p.goto(URL, { waitUntil: 'load' });
    await p.waitForTimeout(1000);
    Object.assign(r, await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; const res = performance.getEntriesByType('resource'); const three = res.find((e) => /three|stage|camera-rig/.test(e.name)); return { fcp: Math.round(fcp?.startTime || 0), lcp: Math.round(window.__lcp), lcpEl: window.__lcpEl, cls: +window.__cls.toFixed(4), initialKB: Math.round((res.filter((e) => !/three|stage|camera-rig/.test(e.name)).reduce((a, e) => a + (e.transferSize || e.encodedBodySize || 0), 0) + (n.transferSize || 0)) / 1024), threeStartMs: three ? Math.round(three.startTime) : null, overflowX: document.documentElement.scrollWidth > (window.visualViewport ? visualViewport.width : innerWidth) + 1 }; }));
    r.threeAfterLcp = r.threeStartMs === null || r.threeStartMs >= r.lcp;
    await p.screenshot({ path: `${OUT}/${name}_00_lugar_poster.png` });
    await p.waitForFunction(() => ['live', 'lite'].includes(document.querySelector('[data-world]').dataset.state), null, { timeout: 120000 });
    r.worldState = await p.evaluate(() => document.querySelector('[data-world]').dataset.state);
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${name}_01_lugar_live.png` });
    const shots = mobile
      ? [[2.54, '03_celula'], [3.8, '05_caminho_inversor'], [4.88, '06_rede'], [5.35, '07_cidade_casa'], [5.6, '08_estadio'], [6.38, '10_usina'], [6.66, '11_curral']]
      : [[1.62, '02_superficie'], [2.54, '03_celula'], [3.45, '04_caminho_cc'], [3.8, '05_caminho_inversor'], [4.88, '06_rede'], [5.35, '07_cidade_casa'], [5.6, '08_estadio'], [5.78, '09_carport'], [6.38, '10_usina'], [6.66, '11_curral']];
    for (const [T, label] of shots) {
      await scrollToT(p, T); await p.screenshot({ path: `${OUT}/${name}_${label}.png` });
      // V0.6: fluxo automático (sem clique), pulsos presos ao condutor, módulo-herói de volta à matriz exata
      const st = await p.evaluate(() => window.__set77?.stats());
      if (st) (c.v06 ||= {})[label] = { flowVisible: st.flowVisible, flowProducing: st.flowProducing, flowMaxDeviation: st.flowMaxDeviation, heroDeviation: st.heroDeviation, cityWave: +st.cityWave.toFixed(3), calls: st.calls, triangles: st.triangles };
    }
    r.stats = await p.evaluate(() => window.__set77?.stats());
    // reversibilidade: mesma pose ao voltar ao mesmo T
    await scrollToT(p, 1.3); const fwd = await camPos(p);
    await scrollToT(p, 3.6); await scrollToT(p, 1.3); const back = await camPos(p);
    c.reversibleDelta = dist(fwd, back);
    // cidade: em repouso na chegada, ponteiro antecipa a luz (sem mover a cidade), onda volta ao rolar para trás
    await scrollToT(p, 4.9); c.cityAtRest = await p.evaluate(() => window.__set77.stats().cityWave);
    if (!mobile) { await p.mouse.move(vp.width * 0.62, vp.height * 0.55); await p.waitForTimeout(300); c.cityPointer = await p.evaluate(() => window.__set77.stats().cityPtr); }
    await scrollToT(p, 5.9); c.cityLit = await p.evaluate(() => window.__set77.stats().cityWave);
    await scrollToT(p, 4.9); c.cityReversed = await p.evaluate(() => window.__set77.stats().cityWave);
    // modo explorar: pausa, interage, retorna exatamente à pose do filme
    await scrollToT(p, 3.8); const film4 = await camPos(p);
    await p.click('[data-enter-zone="industrial"]'); await p.waitForTimeout(600);
    c.inspectMode = await p.evaluate(() => document.documentElement.dataset.mode);
    c.flowAutoInInspect = await p.evaluate(() => window.__set77?.stats()?.flowVisible); // BUG-08: sem clicar no botão
    c.hotspotsVisible = await p.evaluate(() => [...document.querySelectorAll('.hotspot')].filter((h) => h.dataset.hidden === 'false').length);
    await p.screenshot({ path: `${OUT}/${name}_07_inspect.png` });
    await p.click('[data-hs="inversores"]'); await p.waitForTimeout(2000);
    c.inspectorTitle = await p.textContent('[data-insp-name]');
    await p.screenshot({ path: `${OUT}/${name}_08_inspect_inversores.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    c.inspectorClosedByEsc = await p.evaluate(() => document.querySelector('[data-inspector]').hidden);
    await p.click('[data-preset="19.6"]'); await p.waitForTimeout(2600);
    c.nightFlow = await p.evaluate(() => { const s = window.__set77?.stats(); return { visible: s?.flowVisible, producing: s?.flowProducing }; }); // sem geração FV à noite
    await p.click('[data-flow-toggle]'); await p.waitForTimeout(300); c.flowToggleOff = await p.evaluate(() => window.__set77?.stats()?.flowVisible === false);
    await p.click('[data-flow-toggle]'); await p.waitForTimeout(500);
    c.hourOut = await p.textContent('[data-hour-out]');
    await p.screenshot({ path: `${OUT}/${name}_09_inspect_noite_fluxo.png` });
    await p.fill('[data-cap]', '8'); await p.dispatchEvent('[data-cap]', 'input'); await p.waitForTimeout(300);
    c.capModules = await p.textContent('[data-cap-modules]'); c.sceneModules = await p.evaluate(() => window.__set77?.stats()?.modules);
    await p.click('[data-lite-toggle]'); await p.waitForTimeout(300);
    c.liteInInspect = await p.evaluate(() => document.querySelector('[data-world]').dataset.state);
    await p.screenshot({ path: `${OUT}/${name}_10_inspect_lite.png` });
    await p.click('[data-lite-toggle]'); await p.waitForTimeout(300);
    await p.keyboard.press('Escape'); await p.waitForTimeout(1700);
    c.backToFilm = await p.evaluate(() => document.documentElement.dataset.mode);
    c.returnDelta = dist(film4, await camPos(p));
    // zonas exploráveis da cidade e do campo: mesmo contrato (entrar → hotspots da zona → Esc volta à pose exata)
    c.zones = {};
    for (const [T, z, hs] of [[5.35, 'casa', 'casa_inversor'], [5.6, 'estadio', 'estadio_pv'], [6.38, 'usina', 'usina_skid'], [6.66, 'curral', 'curral_pv']]) {
      if (mobile && (z === 'estadio' || z === 'usina')) continue;
      await scrollToT(p, T); const before = await camPos(p);
      await p.click(`[data-enter-zone="${z}"]`); await p.waitForTimeout(2400);
      const info = await p.evaluate(() => ({ zone: window.__set77.zone(), mode: window.__set77.mode(), chips: [...document.querySelectorAll('.chip[data-hs]')].filter((e) => !e.hidden).length, flow: window.__set77.stats().flowVisible, wave: window.__set77.stats().cityWave, industrialToolsHidden: [...document.querySelectorAll('[data-industrial-only]')].every((e) => e.hidden) }));
      await p.click(`.chip[data-hs="${hs}"]`); await p.waitForTimeout(2200); info.inspector = await p.textContent('[data-insp-name]');
      await p.screenshot({ path: `${OUT}/${name}_zone_${z}.png` });
      await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(1900);
      info.back = await p.evaluate(() => window.__set77.mode()); info.returnDelta = dist(before, await camPos(p)); c.zones[z] = info;
    }
    // estação de decisão: configurador industrial por consumo → cena ao fundo; briefing local
    await p.evaluate(() => document.getElementById('decidir').scrollIntoView()); await p.waitForTimeout(1500);
    await p.click('[data-goto-step="1"]');
    await p.locator('.mode-card', { hasText: 'Comercial' }).click();
    await p.locator('[data-pane="1"] [data-next]').click();
    await p.locator('.segmented label', { hasText: 'Consumo' }).click();
    await p.fill('[data-cfg-kwh]', '25000'); await p.dispatchEvent('[data-cfg-kwh]', 'input');
    await p.locator('[data-pane="2"] [data-next]').click(); await p.waitForTimeout(400);
    c.summary = (await p.textContent('[data-summary]')).replace(/\s+/g, ' ').slice(0, 240);
    c.worldLink = await p.textContent('[data-world-link]');
    c.capSynced = await p.textContent('[data-cap-value]');
    await p.waitForTimeout(800); c.sceneModulesConfig = await p.evaluate(() => window.__set77?.stats()?.modules);
    await p.screenshot({ path: `${OUT}/${name}_14_decidir_config.png` });
    await p.click('[data-goto-step="1"]'); await p.locator('.mode-card', { hasText: 'Usina' }).click(); c.worldLinkUsina = await p.textContent('[data-world-link]');
    await p.locator('.mode-card', { hasText: 'Comercial' }).click(); await p.click('[data-goto-step="3"]');
    await p.evaluate(() => document.getElementById('briefing').scrollIntoView({ block: 'center' })); await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${name}_15_decidir_briefing.png` });
    c.briefingScenario = (await p.textContent('[data-briefing-scenario]')).slice(0, 150);
    await p.fill('#b-name', 'Teste QA'); await p.fill('#b-email', 'qa@example.com');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('[data-briefing-form] button[type=submit]')]);
    if (dl) { const path = `${OUT}/${name}_briefing.json`; await dl.saveAs(path); const j = JSON.parse(fs.readFileSync(path, 'utf8')); c.briefing = { schema: j.schema, mode: j.scenario.mode, kWp: j.scenario.illustrativeCapacityKWp, monthlyKWh: j.scenario.monthlyKWh, inspected: j.engagement.inspectedComponents, noServer: j.noServerTransmission }; }
    if (mobile) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('.nav-toggle'); await p.waitForTimeout(300); c.chaptersOpen = await p.evaluate(() => !document.getElementById('chapters').hidden); await p.screenshot({ path: `${OUT}/${name}_16_capitulos.png` }); await p.keyboard.press('Escape'); c.chaptersClosedByEsc = await p.evaluate(() => document.getElementById('chapters').hidden); }
    c.brokenAnchors = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.querySelector(h)));
    c.smallTargets = await p.evaluate(() => [...document.querySelectorAll('a,button,input,textarea,label.mode-card')].filter((e) => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.closest('[hidden]') || e.classList.contains('skip') || e.type === 'radio') return false; const bb = e.getBoundingClientRect(); return bb.width > 0 && bb.height > 0 && (bb.height < 44 || bb.width < 44); }).map((e) => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 20));
    c.overflowXEnd = await p.evaluate(() => document.documentElement.scrollWidth > (window.visualViewport ? visualViewport.width : innerWidth) + 1);
    c.externalRequests = [...new Set(requests.filter((u) => !u.startsWith(URL.replace(/\/$/, '')) && !u.startsWith('blob:') && !u.startsWith('data:')))];
    r.checks = c; r.errors = errs; r.failedRequests = failed;
    report[name] = r; await ctx.close();
  }
  // 360×800 (gate Q6)
  { const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.setDefaultTimeout(180000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/m360_00_lugar.png` });
    await p.waitForFunction(() => ['live', 'lite'].includes(document.querySelector('[data-world]').dataset.state), null, { timeout: 120000 });
    await scrollToT(p, 2.54); await p.screenshot({ path: `${OUT}/m360_03_celula.png` });
    await scrollToT(p, 5.35); await p.screenshot({ path: `${OUT}/m360_07_cidade.png` });
    await p.evaluate(() => document.getElementById('decidir').scrollIntoView()); await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/m360_14_decidir.png` });
    report.m360 = { overflowX: await p.evaluate(() => document.documentElement.scrollWidth > (window.visualViewport ? visualViewport.width : innerWidth) + 1), errs }; await ctx.close(); }
  // reduced motion + sem WebGL
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); p.setDefaultTimeout(180000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(800);
    await p.waitForFunction(() => ['live', 'lite'].includes(document.querySelector('[data-world]').dataset.state), null, { timeout: 120000 });
    await scrollToT(p, 2.3);
    report.reducedMotion = { runningAnimations: await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().duration > 50).length), tsSnappedToHold: await p.evaluate(() => window.__set77?.frame?.().ts), errs };
    await p.screenshot({ path: `${OUT}/reduced_celula.png` });
    await scrollToT(p, 5.2); report.reducedMotion.cityHold = await p.evaluate(() => ({ ts: window.__set77.frame().ts, wave: window.__set77.stats().cityWave }));
    await p.screenshot({ path: `${OUT}/reduced_cidade.png` });
    await p.goto(URL + (URL.includes('?') ? '&' : '?') + 'nowebgl=1'); await p.waitForTimeout(800);
    await scrollToT(p, 3.6); await p.waitForTimeout(900);
    const posterSrc = await p.evaluate(() => document.querySelector('[data-poster-img]').getAttribute('src'));
    await p.screenshot({ path: `${OUT}/nowebgl_caminho.png` });
    await scrollToT(p, 6.6); const posterCampo = await p.evaluate(() => document.querySelector('[data-poster-img]').getAttribute('src'));
    await scrollToT(p, 5.35); await p.click('[data-enter-zone="casa"]'); await p.waitForTimeout(500); await p.click('.chip[data-hs="casa_pv"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/nowebgl_inspect_casa.png` });
    report.noWebGL = { state: await p.evaluate(() => document.querySelector('[data-world]').dataset.state), posterSrc, posterCampo, inspector: await p.textContent('[data-insp-name]'), liteCanvasVisible: await p.evaluate(() => !document.querySelector('[data-lite-canvas]').hidden), errs };
    await ctx.close(); }
  await b.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 1));
})();
