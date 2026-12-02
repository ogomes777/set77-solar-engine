/**
 * SET77 SOLAR ENGINE™ V0.6 — bootstrap. Um mundo, uma câmera, um progresso (FilmDirector).
 * JS crítico mínimo; o motor 3D é importado depois do LCP (poster próprio do mesmo plano).
 */
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/main.css';
import './styles/navigation.css';
import './styles/finale-footer.css';
import './styles/project-reel.css';
import './styles/project-reel-v117.css';
import './styles/infinite-portfolio.css';
import { initPortfolio } from './ui/portfolio.ts';
import { initLanguage } from './ui/language.ts';
import { initProjectReel } from './ui/project-reel.ts';
import { createStore } from './core/store.ts';
import { SET77_TENANT, validateTenant } from './tenant/set77.ts';
import { initFilm } from './ui/film.ts';
import { initNav, initConfigurator, initBriefing } from './ui/sections.ts';

validateTenant(SET77_TENANT);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = createStore();

initNav();
const film = initFilm(store, { reducedMotion });
initConfigurator(store, film);
initBriefing(store, film);
initProjectReel(reducedMotion);
initPortfolio(reducedMotion);
initLanguage();
document.documentElement.dataset.ready = 'true';
