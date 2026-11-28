/**
 * SET77 SOLAR ENGINE™ V0.5 — bootstrap. Um mundo, uma câmera, um progresso (FilmDirector).
 * JS crítico mínimo; o motor 3D é importado depois do LCP (poster próprio do mesmo plano).
 */
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/main.css';
import { createStore } from './core/store.ts';
import { SET77_TENANT, validateTenant } from './tenant/set77.ts';
import { initFilm } from './ui/film.ts';
import { initNav, initServices, initPortfolio, initConfigurator, initBriefing } from './ui/sections.ts';

validateTenant(SET77_TENANT);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = createStore();

initNav();
const film = initFilm(store, { reducedMotion });
initServices(store, film, reducedMotion);
initPortfolio(store, film, reducedMotion);
initConfigurator(store, film);
initBriefing(store, film);
document.documentElement.dataset.ready = 'true';
