/**
 * FilmDirector — fonte ÚNICA do progresso do filme (sem DOM re-render por quadro, sem three).
 * Scroll nativo → T contínuo em unidades de ato (cada [data-act] ocupa sua própria altura, sem zonas mortas)
 * → ts amortecido (exponencial) → assinantes (câmera, luz, véu, legendas). Modos: film | inspect.
 */
import { ACTS, actAt, clamp } from './shots.ts';
import { cinemaScrollProgress } from './industrial-cinema.ts';

export type FilmMode = 'film' | 'inspect';
export interface FilmFrame { T: number; ts: number; act: number; local: number; mode: FilmMode; jump: number }
type Listener = (f: FilmFrame) => void;

export function createFilmDirector(opts: { reducedMotion: boolean; lambda?: number }) {
  const sections = [...document.querySelectorAll<HTMLElement>('section[data-act]')].sort((a, b) => Number(a.dataset.act) - Number(b.dataset.act));
  if (sections.length !== ACTS.length) console.warn('[SET77] esperado', ACTS.length, 'atos, encontrado', sections.length);
  const lambda = opts.lambda ?? 5.5;
  const frame: FilmFrame = { T: 0, ts: 0, act: 0, local: 0, mode: 'film', jump: 0 };
  const listeners = new Set<Listener>();
  let tops: number[] = [], heights: number[] = [];
  let raf = 0, last = performance.now(), dirtyLayout = true, frozenT: number | null = null;

  function measure() {
    const y = scrollY;
    tops = sections.map((s) => s.getBoundingClientRect().top + y);
    heights = sections.map((s) => Math.max(1, s.offsetHeight));
    dirtyLayout = false;
  }
  /** T a partir do scroll: ato i com topo em 0 → T=i; topo em −altura → T=i+1. */
  function readT(): number {
    if (dirtyLayout) measure();
    const y = scrollY;
    let i = 0; while (i < sections.length - 1 && y >= tops[i + 1]) i++;
    const local=(y-tops[i])/heights[i];
    return clamp(i + (i===1&&!opts.reducedMotion?cinemaScrollProgress(local):local), 0, ACTS.length - 0.001);
  }
  function emit() { listeners.forEach((l) => l(frame)); }
  function tick() {
    raf = 0;
    const now = performance.now(); const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const target = frozenT ?? readT();
    frame.T = target;
    if (opts.reducedMotion) {
      // sem travelling: cada ato assume seu plano representativo (mesmos dados, sem movimento contínuo)
      frame.ts = ACTS[actAt(target).index].hold;
    } else {
      frame.ts += (target - frame.ts) * (1 - Math.exp(-lambda * dt));
      if (Math.abs(target - frame.ts) < 1e-4) frame.ts = target;
    }
    frame.jump = clamp((Math.abs(target - frame.ts) - 0.9) / 1.4);
    frame.act = actAt(target).index; frame.local = target - frame.act;
    emit();
    if (!opts.reducedMotion && Math.abs(target - frame.ts) > 1e-4) request();
  }
  function request() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => { dirtyLayout = true; request(); }, { passive: true });
  new ResizeObserver(() => { dirtyLayout = true; request(); }).observe(document.body);
  measure(); frame.T = frame.ts = readT(); if (opts.reducedMotion) frame.ts = ACTS[actAt(frame.T).index].hold;
  frame.act = actAt(frame.T).index; frame.local = frame.T - frame.act;

  return {
    frame,
    subscribe(l: Listener) { listeners.add(l); l(frame); return () => listeners.delete(l); },
    /** Congela o filme (modo explorar). O T guardado é o ponto exato de retorno. */
    pause() { frozenT = frame.T; frame.mode = 'inspect'; emit(); },
    resume() { frozenT = null; frame.mode = 'film'; request(); emit(); },
    refresh() { dirtyLayout = true; request(); },
    /** Scroll para o início de um ato (navegação); a câmera interpola com véu em saltos longos. */
    goTo(index: number, behavior: ScrollBehavior = opts.reducedMotion ? 'auto' : 'smooth') {
      if (dirtyLayout) measure();
      scrollTo({ top: tops[clamp(index, 0, sections.length - 1)] + 2, behavior });
    },
  };
}
export type FilmDirector = ReturnType<typeof createFilmDirector>;
