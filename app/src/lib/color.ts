import type { Combo, Swatch } from './types';

export function hexRgb(h: string): [number, number, number] {
  let x = h.replace('#', '');
  if (x.length === 3) x = x.split('').map(c => c + c).join('');
  const n = parseInt(x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number) {
  const x = hexRgb(a), y = hexRgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export function lum(h: string) {
  return hexRgb(h)
    .map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a: string, b: string) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
export const fmtRatio = (r: number) => r.toFixed(1).replace('.', ',') + ':1';

/** Gera combinações legíveis (contraste ≥ 4,5) a partir da paleta da marca. */
export function autoCombos(p: Swatch[]): Combo[] {
  const out: Combo[] = [];
  for (const bg of p) {
    let best: Swatch | null = null, bestR = 0;
    for (const fg of p) {
      if (fg === bg) continue;
      const r = contrast(bg.h, fg.h);
      if (r > bestR) { bestR = r; best = fg; }
    }
    if (!best || bestR < 4.5) continue;
    const ac = p.filter(s => s !== bg && s !== best)
      .sort((a, b) => contrast(b.h, bg.h) - contrast(a.h, bg.h))[0] || best;
    out.push({ n: `${bg.n} com ${best.n.toLowerCase()}`, bg: bg.h, fg: best.h, ac: ac.h });
  }
  return out.slice(0, 6);
}
