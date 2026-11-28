/**
 * SET77 SOLAR ENGINE™ V0.4 — bootstrap. JS crítico mínimo; o motor 3D é importado sob demanda pelo explorador.
 */
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/main.css';
import { createStore } from './core/store.ts';
import { SET77_TENANT, validateTenant } from './tenant/set77.ts';
import { initExplorer } from './ui/explorer.ts';
import { initNav, initHero, initServices, initPortfolio, initConfigurator, initBriefing } from './ui/sections.ts';

validateTenant(SET77_TENANT);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = createStore();

initNav();
initHero(reducedMotion);
const explorer = initExplorer(store, { reducedMotion });
initServices(store, explorer, reducedMotion);
initPortfolio(store, explorer, reducedMotion);
initConfigurator(store, explorer, reducedMotion);
initBriefing(store, explorer);
document.documentElement.dataset.ready = 'true';
