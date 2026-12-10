import type { ArtSpec } from '../components/ArtView';
import { TYPE } from './catalog';
import type { Art, Org } from './types';

export function specOf(art: Art, org: Org, slide?: number): ArtSpec {
  const kit = org.kits.find(k => k.id === art.kitId) || org.kits[0];
  const combo = kit.combos[art.combo] || kit.combos[0] || { n: 'Padrão', bg: '#FFFFFF', fg: '#1C2A33', ac: '#A8743A' };
  return { type: art.type, format: art.format, layout: art.layout, combo, kit, fields: art.fields, photos: art.photos, adjust: art.adjust, slide, custom: art.custom, churchLogo: org.kits[0]?.logo };
}

export function artTitle(art: Art) {
  const f = art.fields;
  return f.titulo || f.nome || f.referencia || TYPE[art.type]?.label || 'Arte';
}

/** Próximas datas da igreja (para sugerir artes na tela inicial). */
export function upcomingDates(now = new Date()) {
  const y = now.getFullYear();
  const easter = (yr: number) => {
    const a = yr % 19, b = Math.floor(yr / 100), c = yr % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(yr, month - 1, day);
  };
  const nthSunday = (yr: number, month: number, n: number) => {
    const d = new Date(yr, month, 1);
    const first = (7 - d.getDay()) % 7;
    return new Date(yr, month, 1 + first + 7 * (n - 1));
  };
  const list: { preset: string; label: string; date: Date }[] = [];
  for (const yr of [y, y + 1]) {
    list.push(
      { preset: 'natal', label: 'Natal', date: new Date(yr, 11, 25) },
      { preset: 'anonovo', label: 'Ano Novo', date: new Date(yr, 0, 1) },
      { preset: 'pascoa', label: 'Páscoa', date: easter(yr) },
      { preset: 'maes', label: 'Dia das Mães', date: nthSunday(yr, 4, 2) },
      { preset: 'pais', label: 'Dia dos Pais', date: nthSunday(yr, 7, 2) },
      { preset: 'reforma', label: 'Dia da Reforma', date: new Date(yr, 9, 31) },
    );
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return list
    .filter(d => d.date.getTime() >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 3)
    .map(d => ({ ...d, days: Math.round((d.date.getTime() - today) / 864e5) }));
}
