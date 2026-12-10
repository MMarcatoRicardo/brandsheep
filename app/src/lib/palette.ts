import { autoCombos, contrast, hexRgb, lum } from './color';
import { monogram } from './demo';
import type { Kit, Swatch } from './types';

/** Paletas prontas, pensadas para igrejas. A pessoa só escolhe; nada de montar cor por cor. */
export const PRESETS: { id: string; name: string; mood: string; palette: Swatch[] }[] = [
  { id: 'tradicional', name: 'Azul e dourado', mood: 'Tradicional e sóbrio', palette: [{ n: 'Azul profundo', h: '#1D3557' }, { n: 'Dourado', h: '#C8963E' }, { n: 'Areia', h: '#F1E4CF' }, { n: 'Branco', h: '#FFFFFF' }] },
  { id: 'vinho', name: 'Vinho e creme', mood: 'Acolhedor e solene', palette: [{ n: 'Vinho', h: '#6B1F2E' }, { n: 'Creme', h: '#F6EEDF' }, { n: 'Ouro velho', h: '#B98B4E' }, { n: 'Grafite', h: '#2B2A2A' }] },
  { id: 'oliva', name: 'Oliveira', mood: 'Natural e sereno', palette: [{ n: 'Oliva', h: '#3D4A2A' }, { n: 'Folha', h: '#8A9A5B' }, { n: 'Linho', h: '#F3EFE4' }, { n: 'Terra', h: '#A0603C' }] },
  { id: 'terracota', name: 'Terracota', mood: 'Quente e próximo', palette: [{ n: 'Terracota', h: '#B5532F' }, { n: 'Barro', h: '#3B2620' }, { n: 'Pêssego', h: '#F7E3D4' }, { n: 'Mostarda', h: '#D9A23B' }] },
  { id: 'petroleo', name: 'Petróleo e laranja', mood: 'Jovem e confiante', palette: [{ n: 'Petróleo', h: '#0F4C5C' }, { n: 'Laranja', h: '#E36414' }, { n: 'Âmbar', h: '#FB8B24' }, { n: 'Creme', h: '#F6F1E9' }] },
  { id: 'vibrante', name: 'Roxo e lima', mood: 'Vibrante, para adolescentes', palette: [{ n: 'Roxo', h: '#3A0CA3' }, { n: 'Lima', h: '#B8F35A' }, { n: 'Pink', h: '#F72585' }, { n: 'Branco', h: '#FFFFFF' }] },
  { id: 'ceu', name: 'Céu e areia', mood: 'Leve e luminoso', palette: [{ n: 'Céu', h: '#2F6690' }, { n: 'Azul claro', h: '#9CC5E3' }, { n: 'Areia', h: '#F4EBDC' }, { n: 'Marinho', h: '#16324F' }] },
  { id: 'grafite', name: 'Grafite e couro', mood: 'Firme e masculino', palette: [{ n: 'Carvão', h: '#1B1B1B' }, { n: 'Couro', h: '#D4A373' }, { n: 'Musgo', h: '#3A5A40' }, { n: 'Linho', h: '#F5F1E8' }] },
  { id: 'rosa', name: 'Ameixa e rosa chá', mood: 'Delicado e elegante', palette: [{ n: 'Ameixa', h: '#6D2E46' }, { n: 'Rosa chá', h: '#F4D6CC' }, { n: 'Malva', h: '#A26769' }, { n: 'Pérola', h: '#FFF8F3' }] },
  { id: 'kids', name: 'Céu e sol', mood: 'Alegre, para crianças', palette: [{ n: 'Azul', h: '#1E6FD9' }, { n: 'Sol', h: '#FFC93C' }, { n: 'Coral', h: '#FF6B6B' }, { n: 'Branco', h: '#FFFFFF' }] },
];

/** Ministérios mais comuns, com uma paleta sugerida para cada um. */
export const MINISTRY_PRESETS: { area: string; preset: string }[] = [
  { area: 'Jovens', preset: 'petroleo' }, { area: 'Adolescentes', preset: 'vibrante' }, { area: 'Mulheres', preset: 'rosa' },
  { area: 'Homens', preset: 'grafite' }, { area: 'Kids', preset: 'kids' }, { area: 'Louvor', preset: 'vinho' },
  { area: 'Casais', preset: 'terracota' }, { area: 'Missões', preset: 'oliva' },
];

const dist = (a: string, b: string) => { const x = hexRgb(a), y = hexRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Lê as cores principais da logo (para sugerir a paleta "da sua logo"). */
export function colorsFromLogo(src: string): Promise<string[]> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const n = 64;
      const c = document.createElement('canvas');
      c.width = n; c.height = n;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return resolve([]);
      ctx.drawImage(img, 0, 0, n, n);
      let data: Uint8ClampedArray;
      try { data = ctx.getImageData(0, 0, n, n).data; } catch { return resolve([]); }
      const buckets = new Map<string, { r: number; g: number; b: number; c: number }>();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 160) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const key = `${r >> 5},${g >> 5},${b >> 5}`;
        const e = buckets.get(key) || { r: 0, g: 0, b: 0, c: 0 };
        e.r += r; e.g += g; e.b += b; e.c++;
        buckets.set(key, e);
      }
      const sorted = [...buckets.values()].sort((a, b) => b.c - a.c).map(e => toHex(e.r / e.c, e.g / e.c, e.b / e.c));
      const out: string[] = [];
      for (const h of sorted) {
        if (out.every(o => dist(o, h) > 70)) out.push(h);
        if (out.length === 4) break;
      }
      resolve(out);
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}

/** Monta uma paleta usável a partir das cores da logo: garante um tom bem claro e um bem escuro. */
export function paletteFromColors(cols: string[]): Swatch[] {
  const p: Swatch[] = cols.map((h, i) => ({ n: `Cor da logo ${i + 1}`, h }));
  if (!p.some(s => lum(s.h) > 0.8)) p.push({ n: 'Branco', h: '#FFFFFF' });
  if (!p.some(s => lum(s.h) < 0.06)) p.push({ n: 'Grafite', h: '#1C2A33' });
  return p.slice(0, 6);
}

export function kitFromPalette(base: Kit, palette: Swatch[]): Kit {
  const combos = autoCombos(palette);
  return { ...base, palette, combos: combos.length ? combos : base.combos };
}

export function initials(name: string) {
  const words = name.replace(/^(igreja|ministério|ministerio|comunidade)\s+/i, '').split(/\s+/).filter(w => w.length > 2);
  return (words[0]?.[0] || name[0] || 'I').toUpperCase() + (words[1]?.[0] || '').toUpperCase();
}

/** Logo provisória (monograma) para quem ainda não tem logo. */
export function provisionalLogo(name: string, palette: Swatch[]) {
  const dark = [...palette].sort((a, b) => lum(a.h) - lum(b.h))[0]?.h || '#1F3B4D';
  const accent = palette.find(s => s.h !== dark && contrast(s.h, dark) > 2.5)?.h || '#C8963E';
  return monogram(initials(name), dark, '#FFFFFF', accent);
}

export function presetById(id: string) { return PRESETS.find(p => p.id === id) || PRESETS[0]; }
