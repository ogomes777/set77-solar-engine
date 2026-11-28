/** Horários visuais da cena (sem dependência de three — vai no bundle crítico). */
export const TIME_PRESETS = [
  { id: 'dawn', label: 'Amanhecer', hour: 6.4 },
  { id: 'noon', label: 'Meio-dia', hour: 12 },
  { id: 'dusk', label: 'Pôr do sol', hour: 17.6 },
  { id: 'night', label: 'Noite', hour: 19.6 },
] as const;
export const HOUR_MIN = 5.5, HOUR_MAX = 20.5;
export function formatHour(h: number): string {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  const m2 = mm === 60 ? 0 : mm, h2 = mm === 60 ? hh + 1 : hh;
  return `${String(h2).padStart(2, '0')}:${String(m2).padStart(2, '0')}`;
}
