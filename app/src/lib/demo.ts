import { LAYOUTS, TYPE } from './catalog';
import { samplePath } from './samples';
import type { Art, Kit, Org } from './types';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Logo vetorial simples para os kits da demonstração (nenhuma marca real). */
export function monogram(letters: string, bg: string, fg: string, ac: string, shape: 'circle' | 'shield' | 'drop' = 'circle') {
  const outer = shape === 'circle'
    ? `<circle cx="50" cy="50" r="47" fill="${bg}"/><circle cx="50" cy="50" r="40" fill="none" stroke="${ac}" stroke-width="2.5"/>`
    : shape === 'shield'
      ? `<path d="M50 3 92 18v30c0 25-18 41-42 49C26 89 8 73 8 48V18z" fill="${bg}"/><path d="M50 11 84 23v25c0 20-14 33-34 40-20-7-34-20-34-40V23z" fill="none" stroke="${ac}" stroke-width="2.5"/>`
      : `<path d="M50 3C72 30 90 46 90 64a40 40 0 0 1-80 0C10 46 28 30 50 3z" fill="${bg}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${outer}<text x="50" y="${shape === 'drop' ? 74 : 62}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${letters.length > 2 ? 24 : 32}" fill="${fg}">${letters}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export const CHURCH_LOGO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#1D3557"/><circle cx="50" cy="50" r="41" fill="none" stroke="#C8963E" stroke-width="2"/><path d="M50 22v50M36 38h28" stroke="#F1E4CF" stroke-width="7" stroke-linecap="round"/><path d="M24 74q26-16 52 0" stroke="#C8963E" stroke-width="5" fill="none" stroke-linecap="round"/></svg>');

function kits(): Kit[] {
  return [
    {
      id: 'k-igreja', name: 'Igreja Batista Monte Sião', ministry: null, logo: CHURCH_LOGO,
      palette: [{ n: 'Azul Monte Sião', h: '#1D3557' }, { n: 'Areia', h: '#F1E4CF' }, { n: 'Dourado', h: '#C8963E' }, { n: 'Vinho', h: '#7A2E39' }, { n: 'Branco', h: '#FFFFFF' }],
      combos: [
        { n: 'Claro institucional', bg: '#FFFFFF', fg: '#1D3557', ac: '#C8963E' },
        { n: 'Azul noturno', bg: '#1D3557', fg: '#FFFFFF', ac: '#C8963E' },
        { n: 'Areia e vinho', bg: '#F1E4CF', fg: '#7A2E39', ac: '#1D3557' },
        { n: 'Vinho solene', bg: '#7A2E39', fg: '#F1E4CF', ac: '#C8963E' },
      ],
    },
    {
      id: 'k-jovens', name: 'Raízes · Jovens', ministry: { area: 'Jovens' }, logo: monogram('R', '#0F4C5C', '#FB8B24', '#FB8B24', 'drop'),
      palette: [{ n: 'Petróleo', h: '#0F4C5C' }, { n: 'Laranja', h: '#E36414' }, { n: 'Âmbar', h: '#FB8B24' }, { n: 'Creme', h: '#F6F1E9' }],
      combos: [
        { n: 'Petróleo e âmbar', bg: '#0F4C5C', fg: '#F6F1E9', ac: '#FB8B24' },
        { n: 'Creme e petróleo', bg: '#F6F1E9', fg: '#0F4C5C', ac: '#E36414' },
        { n: 'Laranja vivo', bg: '#E36414', fg: '#FFFFFF', ac: '#0F4C5C' },
      ],
    },
    {
      id: 'k-adolescentes', name: 'Faísca · Adolescentes', ministry: { area: 'Adolescentes' }, logo: monogram('FA', '#3A0CA3', '#B8F35A', '#F72585', 'shield'),
      palette: [{ n: 'Roxo', h: '#3A0CA3' }, { n: 'Pink', h: '#F72585' }, { n: 'Lima', h: '#B8F35A' }, { n: 'Branco', h: '#FFFFFF' }],
      combos: [
        { n: 'Roxo e lima', bg: '#3A0CA3', fg: '#FFFFFF', ac: '#B8F35A' },
        { n: 'Lima e roxo', bg: '#B8F35A', fg: '#3A0CA3', ac: '#F72585' },
        { n: 'Branco e pink', bg: '#FFFFFF', fg: '#3A0CA3', ac: '#F72585' },
      ],
    },
    {
      id: 'k-mulheres', name: 'Florescer · Mulheres', ministry: { area: 'Mulheres' }, logo: monogram('F', '#6D2E46', '#F4D6CC', '#A26769'),
      palette: [{ n: 'Ameixa', h: '#6D2E46' }, { n: 'Rosa chá', h: '#F4D6CC' }, { n: 'Malva', h: '#A26769' }, { n: 'Pérola', h: '#FFF8F3' }],
      combos: [
        { n: 'Pérola e ameixa', bg: '#FFF8F3', fg: '#6D2E46', ac: '#A26769' },
        { n: 'Ameixa e rosa', bg: '#6D2E46', fg: '#F4D6CC', ac: '#F4D6CC' },
        { n: 'Rosa chá', bg: '#F4D6CC', fg: '#6D2E46', ac: '#A26769' },
      ],
    },
    {
      id: 'k-homens', name: 'Alicerce · Homens', ministry: { area: 'Homens' }, logo: monogram('A', '#1B1B1B', '#D4A373', '#D4A373', 'shield'),
      palette: [{ n: 'Carvão', h: '#1B1B1B' }, { n: 'Couro', h: '#D4A373' }, { n: 'Musgo', h: '#3A5A40' }, { n: 'Linho', h: '#F5F1E8' }],
      combos: [
        { n: 'Carvão e couro', bg: '#1B1B1B', fg: '#F5F1E8', ac: '#D4A373' },
        { n: 'Linho e musgo', bg: '#F5F1E8', fg: '#1B1B1B', ac: '#3A5A40' },
        { n: 'Musgo', bg: '#3A5A40', fg: '#F5F1E8', ac: '#D4A373' },
      ],
    },
  ];
}

export function demoOrg(): Org {
  return {
    id: 'org-demo', name: 'Igreja Batista Monte Sião', city: 'Curitiba, PR', plan: 'ministerio',
    kits: kits(),
    members: [
      { id: 'u-joao', name: 'Pr. João Mendes', role: 'admin', email: 'pastor@exemplo.com' },
      { id: 'u-ana', name: 'Ana Souza', role: 'voluntario', email: 'ana@exemplo.com' },
      { id: 'u-marcos', name: 'Marcos Lima', role: 'voluntario', email: 'marcos@exemplo.com' },
    ],
  };
}

export function newArt(type: string, org: Org, authorId: string, kitId?: string): Art {
  const t = TYPE[type];
  const now = Date.now();
  return {
    id: uid(), orgId: org.id, authorId, kitId: kitId || org.kits[0].id,
    type, format: t.formats[0], layout: t.layouts.find(l => LAYOUTS[l].photos === 0) || t.layouts[0], combo: type === 'musica' ? 1 : 0,
    fields: { ...t.defaults }, photos: [], adjust: {}, createdAt: now, updatedAt: now,
    // culto e pregação nasce com a foto do pregador ao fundo (a pessoa troca pela dela)
    ...(['culto', 'live', 'frase'].includes(type) ? { layout: t.layouts[0], combo: 1, photos: [samplePath('pregador.webp')] } : {}),
  };
}

export function demoArts(org: Org): Art[] {
  const a = (type: string, author: string, kit: string, patch: Partial<Art>, ago: number): Art => {
    const x = newArt(type, org, author, kit);
    return { ...x, ...patch, createdAt: Date.now() - ago, updatedAt: Date.now() - ago };
  };
  const H = 3600e3;
  return [
    a('aviso', 'u-ana', 'k-igreja', { layout: 'moderno', combo: 1 }, 2 * H),
    a('versiculo', 'u-ana', 'k-jovens', { layout: 'tipografico', format: 'story' }, 20 * H),
    a('certificado', 'u-joao', 'k-igreja', {}, 30 * H),
    a('aniversariantes', 'u-marcos', 'k-igreja', { combo: 2 }, 50 * H),
    a('evento', 'u-joao', 'k-mulheres', { layout: 'moderno', fields: { ...TYPE.evento.defaults, titulo: 'Café com Elas', subtitulo: 'Um sábado para respirar', data: '20 de março, 9h', local: 'Salão social', detalhes: 'Traga uma amiga. Inscrições com a liderança do Florescer.' } }, 70 * H),
  ];
}
