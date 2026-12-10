import type { Block, CustomSize, Field, Format, FormatId, LayoutId } from './types';

export const FORMATS: Record<FormatId, Format> = {
  feed45: { id: 'feed45', label: 'Post retrato', hint: 'Instagram 4:5 · 1080 × 1350', w: 540, h: 675, scale: 2, print: false },
  feed: { id: 'feed', label: 'Post quadrado', hint: 'Instagram e Facebook · 1080 × 1080', w: 540, h: 540, scale: 2, print: false },
  story: { id: 'story', label: 'Story / Status', hint: 'Stories e Status do WhatsApp · 1080 × 1920', w: 540, h: 960, scale: 2, print: false },
  telao: { id: 'telao', label: 'Telão', hint: 'Projeção 16:9 · 1920 × 1080', w: 960, h: 540, scale: 2, print: false },
  youtube: { id: 'youtube', label: 'Capa do YouTube', hint: 'Miniatura da live · 1280 × 720', w: 640, h: 360, scale: 2, print: false },
  a4r: { id: 'a4r', label: 'A4 em pé', hint: 'Impressão · 210 × 297 mm', w: 595, h: 842, scale: 4.17, print: true, mm: [210, 297] },
  a4p: { id: 'a4p', label: 'A4 deitado', hint: 'Impressão · 297 × 210 mm', w: 842, h: 595, scale: 4.17, print: true, mm: [297, 210] },
  custom: { id: 'custom', label: 'Tamanho livre', hint: 'Você escolhe largura e altura', w: 540, h: 540, scale: 2, print: false },
};

export const DEFAULT_CUSTOM: CustomSize = { w: 1080, h: 1080, unit: 'px' };

/** Formato da arte; no tamanho livre, calcula o desenho a partir do que a pessoa digitou. */
export function getFormat(id: FormatId, custom?: CustomSize): Format {
  if (id !== 'custom') return FORMATS[id];
  const c = custom || DEFAULT_CUSTOM;
  // em cm, a arte sai a 150 dpi (bom para faixa e banner sem pesar no celular)
  const outW = c.unit === 'cm' ? Math.round((c.w / 2.54) * 150) : c.w;
  const outH = c.unit === 'cm' ? Math.round((c.h / 2.54) * 150) : c.h;
  const d = Math.max(1, Math.max(outW, outH) / 1000);
  return {
    id: 'custom', label: 'Tamanho livre',
    hint: c.unit === 'cm' ? `${c.w} × ${c.h} cm` : `${c.w} × ${c.h} px`,
    w: Math.round(outW / d), h: Math.round(outH / d), scale: d,
    print: c.unit === 'cm', mm: c.unit === 'cm' ? [c.w * 10, c.h * 10] : undefined,
  };
}

export const LAYOUTS: Record<LayoutId, { label: string; note: string; photos: number }> = {
  moderno: { label: 'Moderno', note: 'Faixa de cor e título forte', photos: 0 },
  classico: { label: 'Clássico', note: 'Moldura e letra serifada', photos: 0 },
  essencial: { label: 'Essencial', note: 'Muito respiro, linha de destaque', photos: 0 },
  tipografico: { label: 'Letra grande', note: 'Só o texto, bem grande', photos: 0 },
  fundo: { label: 'Foto de fundo', note: 'A foto ocupa a arte inteira', photos: 1 },
  destaque: { label: 'Foto em destaque', note: 'Foto grande e texto ao lado', photos: 1 },
  duas: { label: 'Duas fotos', note: 'Par de fotos lado a lado', photos: 2 },
  tres: { label: 'Três fotos', note: 'Mosaico com três fotos', photos: 3 },
  cor: { label: 'Bloco de cor', note: 'Um bloco forte com a logo', photos: 0 },
  circulo: { label: 'Foto redonda', note: 'Rosto em destaque num círculo', photos: 1 },
  polaroid: { label: 'Foto de revelação', note: 'Foto com moldura branca, descontraída', photos: 1 },
  quatro: { label: 'Quatro fotos', note: 'Grade de fotos do evento', photos: 4 },
};

export interface ArtType {
  id: string;
  group: 'doc' | 'avisos' | 'redes' | 'culto';
  label: string;
  desc: string;
  emoji: string;
  formats: FormatId[];
  layouts: LayoutId[];
  fields: Field[];
  defaults: Record<string, string>;
  /** subtipos com textos prontos (ex.: certificado de batismo) */
  presets?: { id: string; label: string; values: Record<string, string> }[];
  /** campo que muda na criação em lote */
  batchField?: string;
  compose: (f: Record<string, string>) => Block[];
  caption: (f: Record<string, string>, kit: string) => string;
}

export const GROUPS: [ArtType['group'], string][] = [
  ['doc', 'Documentos'],
  ['avisos', 'Avisos e agenda'],
  ['redes', 'Redes sociais'],
  ['culto', 'Culto e telão'],
];

const SOCIAL: FormatId[] = ['feed45', 'feed', 'story', 'telao', 'a4r'];
const LISTS: FormatId[] = ['feed45', 'story', 'feed', 'a4r'];
const PHOTO_LAYOUTS: LayoutId[] = ['fundo', 'moderno', 'destaque', 'cor', 'polaroid', 'circulo', 'classico', 'essencial', 'duas', 'tres', 'quatro'];

export const fit = (text: string | undefined, soft: number, max: number) => {
  const n = (text || '').length;
  if (n <= soft) return 1;
  return Math.max(0.6, 1 - ((n - soft) / Math.max(1, max - soft)) * 0.4);
};
export const lines = (v?: string) => (v || '').split('\n').map(l => l.trim()).filter(Boolean);
const rowsOf = (v?: string) => lines(v).map(l => l.split('|').map(p => p.trim()));

const T = (id: string, text: string, size: number, field?: string, kind: 'title' = 'title'): Block => ({ id, kind, text, size, field });
const P = (kind: 'sub' | 'body' | 'lead' | 'meta' | 'kicker' | 'name' | 'quote' | 'ref', id: string, text: string | undefined, size: number, field?: string): Block | null =>
  text && text.trim() ? { id, kind, text: text.trim(), size, field } : null;
const info = (items: [string, string | undefined][], field?: string): Block | null => {
  const l = items.filter(i => i[1] && i[1].trim()) as [string, string][];
  return l.length ? { id: 'info', kind: 'info', items: l, size: 3.3, field } : null;
};
const clean = (b: (Block | null | false | undefined)[]) => b.filter(Boolean) as Block[];
const joinLine = (...p: (string | undefined)[]) => p.filter(x => x && x.trim()).join(' · ');

export const TYPES: ArtType[] = [
  {
    id: 'certificado', group: 'doc', label: 'Certificado', desc: 'Batismo, EBD, apresentação, casamento', emoji: '📜',
    formats: ['a4p', 'a4r'], layouts: ['classico', 'essencial', 'moderno', 'cor'], batchField: 'nome',
    fields: [
      { k: 'titulo', label: 'Título', max: 42, req: true },
      { k: 'nome', label: 'Nome de quem recebe', max: 48, req: true },
      { k: 'texto', label: 'Texto do certificado', max: 240, req: true, area: true },
      { k: 'local', label: 'Cidade', max: 40, half: true },
      { k: 'data', label: 'Data', max: 32, req: true, half: true },
      { k: 'ass1', label: 'Assinatura 1', max: 32, req: true, half: true },
      { k: 'cargo1', label: 'Cargo 1', max: 32, half: true },
      { k: 'ass2', label: 'Assinatura 2', max: 32, half: true },
      { k: 'cargo2', label: 'Cargo 2', max: 32, half: true },
    ],
    presets: [
      { id: 'batismo', label: 'Batismo', values: { titulo: 'Certificado de Batismo', texto: 'foi batizada nas águas, em obediência à Palavra de Deus e por profissão pública de fé, sendo recebida como membro desta igreja.' } },
      { id: 'ebd', label: 'Escola Bíblica', values: { titulo: 'Certificado de Conclusão', texto: 'concluiu o curso Fundamentos da Fé na Escola Bíblica Dominical, com carga horária de 24 horas.' } },
      { id: 'apresentacao', label: 'Apresentação de criança', values: { titulo: 'Certificado de Apresentação', nome: 'Miguel Ferreira Lima', texto: 'foi apresentado ao Senhor por seus pais em culto público, seguindo o exemplo de Lucas 2:22.' } },
      { id: 'casamento', label: 'Casamento', values: { titulo: 'Certificado de Casamento', nome: 'Ana Clara e Pedro Henrique', texto: 'uniram-se em matrimônio diante de Deus e desta igreja, prometendo amor e fidelidade por toda a vida.' } },
      { id: 'participacao', label: 'Participação', values: { titulo: 'Certificado de Participação', texto: 'participou do Retiro de Jovens 2027 com dedicação e alegria.' } },
      { id: 'membresia', label: 'Membresia', values: { titulo: 'Certificado de Membresia', texto: 'foi recebida como membro desta igreja, comprometendo-se a caminhar em comunhão, serviço e fidelidade.' } },
    ],
    defaults: { titulo: 'Certificado de Batismo', nome: 'Ana Clara de Souza', texto: 'foi batizada nas águas, em obediência à Palavra de Deus e por profissão pública de fé, sendo recebida como membro desta igreja.', local: 'Curitiba, PR', data: '15 de março de 2027', ass1: 'Pr. João Mendes', cargo1: 'Pastor titular', ass2: 'Marta Lima', cargo2: 'Secretária' },
    compose: f => clean([
      T('titulo', f.titulo, 7.4 * fit(f.titulo, 24, 42), 'titulo'),
      P('lead', 'lead', 'Certificamos que', 3.1),
      P('name', 'nome', f.nome, 8 * fit(f.nome, 22, 48), 'nome'),
      P('body', 'texto', f.texto, 3.1, 'texto'),
      P('meta', 'data', [f.local, f.data].filter(Boolean).join(', '), 2.8, 'data'),
      (f.ass1 || f.ass2) ? { id: 'sigs', kind: 'sigs', size: 2.8, field: 'ass1', items: ([[f.ass1, f.cargo1], [f.ass2, f.cargo2]] as [string, string][]).filter(p => p[0]) } : null,
    ]),
    caption: f => `${f.titulo} de ${f.nome}. Que Deus abençoe!`,
  },
  {
    id: 'aviso', group: 'avisos', label: 'Aviso', desc: 'Cultos, reuniões, comunicados', emoji: '📣',
    formats: SOCIAL, layouts: PHOTO_LAYOUTS,
    fields: [
      { k: 'titulo', label: 'Título', max: 36, req: true },
      { k: 'subtitulo', label: 'Subtítulo', max: 70 },
      { k: 'data', label: 'Data', max: 30, req: true, half: true },
      { k: 'hora', label: 'Horário', max: 12, half: true },
      { k: 'local', label: 'Local', max: 40 },
      { k: 'detalhes', label: 'Detalhes', max: 140, area: true },
    ],
    defaults: { titulo: 'Culto de Santa Ceia', subtitulo: 'Venha celebrar com a gente', data: 'Domingo, 7 de março', hora: '19h', local: 'Templo principal', detalhes: 'Traga sua família. Teremos berçário e estacionamento no local.' },
    compose: f => clean([
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 36), 'titulo'),
      P('sub', 'subtitulo', f.subtitulo, 3.6, 'subtitulo'),
      info([['Data', f.data], ['Horário', f.hora], ['Local', f.local]], 'data'),
      P('body', 'detalhes', f.detalhes, 3.1, 'detalhes'),
    ]),
    caption: f => `${f.titulo}. ${joinLine(f.data, f.hora, f.local)}. ${f.detalhes || ''}`.trim(),
  },
  {
    id: 'culto', group: 'redes', label: 'Culto e pregação', desc: 'Foto do pregador e tema da mensagem', emoji: '🎤',
    formats: [...SOCIAL, 'youtube'], layouts: ['fundo', 'destaque', 'circulo', 'moderno', 'cor', 'polaroid', 'tres', 'classico'],
    fields: [
      { k: 'chamada', label: 'Chamada', max: 30, placeholder: 'Ex.: Culto de celebração' },
      { k: 'titulo', label: 'Tema da mensagem', max: 44, req: true },
      { k: 'pregador', label: 'Quem prega', max: 40, req: true },
      { k: 'data', label: 'Dia', max: 30, req: true, half: true },
      { k: 'hora', label: 'Horário', max: 12, half: true },
    ],
    defaults: { chamada: 'Culto de celebração', titulo: 'Raízes que sustentam', pregador: 'Pr. João Mendes', data: 'Domingo', hora: '19h' },
    compose: f => clean([
      P('kicker', 'chamada', f.chamada, 2.6, 'chamada'),
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 44), 'titulo'),
      P('sub', 'pregador', f.pregador, 3.8, 'pregador'),
      info([['Quando', f.data], ['Horário', f.hora]], 'data'),
    ]),
    caption: f => `${f.chamada || 'Culto'}: "${f.titulo}", com ${f.pregador}. ${joinLine(f.data, f.hora)}. Te esperamos!`,
  },
  {
    id: 'versiculo', group: 'redes', label: 'Versículo', desc: 'Post ou status devocional', emoji: '📖',
    formats: ['feed', 'feed45', 'story', 'telao'], layouts: ['tipografico', 'fundo', 'cor', 'classico', 'essencial', 'moderno', 'polaroid'],
    fields: [
      { k: 'texto', label: 'Texto do versículo', max: 240, req: true, area: true },
      { k: 'referencia', label: 'Referência', max: 30, req: true, half: true },
      { k: 'versao', label: 'Versão', max: 30, half: true, hint: 'Use versões em domínio público ou com licença de uso.' },
    ],
    defaults: { texto: 'O Senhor é o meu pastor; nada me faltará.', referencia: 'Salmos 23:1', versao: 'Almeida' },
    compose: f => clean([
      P('quote', 'texto', `“${f.texto}”`, 6.6 * fit(f.texto, 60, 240), 'texto'),
      P('ref', 'referencia', [f.referencia, f.versao].filter(Boolean).join(' · '), 3.2, 'referencia'),
    ]),
    caption: f => `“${f.texto}” (${f.referencia})`,
  },
  {
    id: 'aniversariantes', group: 'redes', label: 'Aniversariantes', desc: 'Do mês ou da semana', emoji: '🎂',
    formats: LISTS, layouts: ['moderno', 'cor', 'destaque', 'polaroid', 'quatro', 'essencial', 'classico', 'fundo'],
    fields: [
      { k: 'titulo', label: 'Título', max: 40, req: true },
      { k: 'subtitulo', label: 'Subtítulo', max: 60 },
      { k: 'itens', label: 'Aniversariantes', max: 500, req: true, area: true, lines: true, hint: 'Uma linha por pessoa: Dia | Nome' },
    ],
    defaults: { titulo: 'Aniversariantes de março', subtitulo: 'Celebramos a vida de cada um de vocês', itens: '03 | Marta Lima\n08 | João Mendes\n15 | Ana Clara Souza\n22 | Pedro Henrique\n29 | Raquel Souza' },
    compose: f => clean([
      T('titulo', f.titulo, 8.6 * fit(f.titulo, 18, 40), 'titulo'),
      P('sub', 'subtitulo', f.subtitulo, 3.4, 'subtitulo'),
      rowsOf(f.itens).length ? { id: 'itens', kind: 'rows', rows: rowsOf(f.itens), size: rowsOf(f.itens).length > 8 ? 2.7 : 3.4, field: 'itens' } : null,
    ]),
    caption: f => `${f.titulo}! ${f.subtitulo || ''} 🎉`.trim(),
  },
  {
    id: 'agenda', group: 'avisos', label: 'Agenda da semana', desc: 'Programação dos cultos e encontros', emoji: '🗓️',
    formats: LISTS, layouts: ['moderno', 'cor', 'essencial', 'classico', 'destaque', 'fundo'],
    fields: [
      { k: 'titulo', label: 'Título', max: 40, req: true },
      { k: 'periodo', label: 'Período', max: 40, req: true },
      { k: 'itens', label: 'Programação', max: 500, req: true, area: true, lines: true, hint: 'Uma linha por item: Dia | Atividade | Hora' },
    ],
    defaults: { titulo: 'Agenda da semana', periodo: '9 a 15 de março', itens: 'Dom | Culto da família | 10h\nDom | Culto de celebração | 19h\nQua | Estudo bíblico | 20h\nSex | Culto de jovens | 20h\nSáb | Ensaio do louvor | 15h' },
    compose: f => clean([
      T('titulo', f.titulo, 9 * fit(f.titulo, 16, 40), 'titulo'),
      P('sub', 'periodo', f.periodo, 3.6, 'periodo'),
      rowsOf(f.itens).length ? { id: 'itens', kind: 'rows', rows: rowsOf(f.itens), size: rowsOf(f.itens).length > 7 ? 2.7 : 3.3, field: 'itens' } : null,
    ]),
    caption: f => `${f.titulo} (${f.periodo}). Participe!`,
  },
  {
    id: 'escala', group: 'avisos', label: 'Escala de ministério', desc: 'Louvor, recepção, mídia, kids', emoji: '🧑‍🤝‍🧑',
    formats: LISTS, layouts: ['essencial', 'moderno', 'cor', 'classico'],
    fields: [
      { k: 'titulo', label: 'Título', max: 40, req: true },
      { k: 'periodo', label: 'Mês ou período', max: 30, req: true },
      { k: 'itens', label: 'Escala', max: 500, req: true, area: true, lines: true, hint: 'Uma linha por data: Data | Equipe' },
    ],
    defaults: { titulo: 'Escala do louvor', periodo: 'Março de 2027', itens: '07/03 | Ana, Pedro e Marcos\n14/03 | Júlia, Tiago e Rafa\n21/03 | Ana, Davi e Bia\n28/03 | Júlia, Pedro e Davi' },
    compose: f => clean([
      T('titulo', f.titulo, 8.6 * fit(f.titulo, 16, 40), 'titulo'),
      P('sub', 'periodo', f.periodo, 3.6, 'periodo'),
      rowsOf(f.itens).length ? { id: 'itens', kind: 'rows', rows: rowsOf(f.itens), size: 3.2, field: 'itens' } : null,
    ]),
    caption: f => `${f.titulo} (${f.periodo}). Confira sua data!`,
  },
  {
    id: 'evento', group: 'redes', label: 'Evento', desc: 'Retiros, conferências, congressos', emoji: '⛺',
    formats: SOCIAL, layouts: PHOTO_LAYOUTS,
    fields: [
      { k: 'titulo', label: 'Nome do evento', max: 40, req: true },
      { k: 'subtitulo', label: 'Tema ou versículo', max: 60 },
      { k: 'data', label: 'Data', max: 40, req: true, half: true },
      { k: 'local', label: 'Local', max: 50, half: true },
      { k: 'detalhes', label: 'Detalhes', max: 140, area: true },
    ],
    defaults: { titulo: 'Retiro de Carnaval 2027', subtitulo: 'Raízes, Colossenses 2:7', data: '6 a 9 de fevereiro', local: 'Chácara Recanto Verde', detalhes: 'Inscrições até 20 de janeiro com a secretaria. Vagas limitadas.' },
    compose: f => clean([
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 40), 'titulo'),
      P('sub', 'subtitulo', f.subtitulo, 3.6, 'subtitulo'),
      info([['Data', f.data], ['Local', f.local]], 'data'),
      P('body', 'detalhes', f.detalhes, 3.1, 'detalhes'),
    ]),
    caption: f => `${f.titulo}: ${joinLine(f.data, f.local)}. ${f.detalhes || ''}`.trim(),
  },
  {
    id: 'boasvindas', group: 'redes', label: 'Boas-vindas', desc: 'Visitantes e novos membros', emoji: '🤝',
    formats: SOCIAL, layouts: PHOTO_LAYOUTS,
    fields: [
      { k: 'titulo', label: 'Título', max: 32, req: true },
      { k: 'subtitulo', label: 'Subtítulo', max: 80 },
      { k: 'detalhes', label: 'Mensagem', max: 160, area: true },
      { k: 'contato', label: 'Contato ou rede social', max: 40 },
    ],
    defaults: { titulo: 'Que bom ter você aqui', subtitulo: 'Você faz parte desta família', detalhes: 'Cultos aos domingos, às 10h e às 19h. Células durante a semana em vários bairros da cidade.', contato: '@ibmontesiao' },
    compose: f => clean([
      T('titulo', f.titulo, 9.6 * fit(f.titulo, 16, 32), 'titulo'),
      P('sub', 'subtitulo', f.subtitulo, 3.6, 'subtitulo'),
      P('body', 'detalhes', f.detalhes, 3.2, 'detalhes'),
      P('meta', 'contato', f.contato, 3, 'contato'),
    ]),
    caption: f => `${f.titulo}! ${f.detalhes || ''}`.trim(),
  },
  {
    id: 'datas', group: 'redes', label: 'Data especial', desc: 'Natal, Páscoa, Dia das Mães, aniversário da igreja', emoji: '🎄',
    formats: SOCIAL, layouts: ['tipografico', 'fundo', 'cor', 'classico', 'moderno', 'destaque', 'polaroid'],
    fields: [
      { k: 'titulo', label: 'Título', max: 32, req: true },
      { k: 'mensagem', label: 'Mensagem', max: 160, area: true },
      { k: 'referencia', label: 'Versículo (referência)', max: 30 },
    ],
    presets: [
      { id: 'natal', label: 'Natal', values: { titulo: 'Feliz Natal', mensagem: 'Porque um menino nos nasceu, um filho se nos deu.', referencia: 'Isaías 9:6' } },
      { id: 'anonovo', label: 'Ano Novo', values: { titulo: 'Feliz Ano Novo', mensagem: 'As misericórdias do Senhor se renovam a cada manhã.', referencia: 'Lamentações 3:22-23' } },
      { id: 'pascoa', label: 'Páscoa', values: { titulo: 'Ele vive', mensagem: 'Ele não está aqui; ressuscitou, como tinha dito.', referencia: 'Mateus 28:6' } },
      { id: 'maes', label: 'Dia das Mães', values: { titulo: 'Feliz Dia das Mães', mensagem: 'Seus filhos se levantam e a chamam bem-aventurada.', referencia: 'Provérbios 31:28' } },
      { id: 'pais', label: 'Dia dos Pais', values: { titulo: 'Feliz Dia dos Pais', mensagem: 'Como um pai se compadece dos filhos, assim o Senhor se compadece dos que o temem.', referencia: 'Salmos 103:13' } },
      { id: 'reforma', label: 'Reforma Protestante', values: { titulo: 'Dia da Reforma', mensagem: 'O justo viverá pela fé.', referencia: 'Romanos 1:17' } },
      { id: 'aniversario', label: 'Aniversário da igreja', values: { titulo: '25 anos de história', mensagem: 'Até aqui nos ajudou o Senhor. Obrigado a cada um que fez parte desta caminhada.', referencia: '1 Samuel 7:12' } },
    ],
    defaults: { titulo: 'Feliz Natal', mensagem: 'Porque um menino nos nasceu, um filho se nos deu.', referencia: 'Isaías 9:6' },
    compose: f => clean([
      T('titulo', f.titulo, 11 * fit(f.titulo, 14, 32), 'titulo'),
      P('body', 'mensagem', f.mensagem, 3.8, 'mensagem'),
      P('ref', 'referencia', f.referencia, 3, 'referencia'),
    ]),
    caption: f => `${f.titulo}! ${f.mensagem || ''}`.trim(),
  },
  {
    id: 'boletim', group: 'avisos', label: 'Boletim semanal', desc: 'Palavra, destaques e agenda', emoji: '📰',
    formats: ['a4r', 'feed45', 'story'], layouts: ['essencial', 'moderno', 'cor', 'classico'],
    fields: [
      { k: 'titulo', label: 'Título', max: 30, req: true, half: true },
      { k: 'edicao', label: 'Data ou edição', max: 30, req: true, half: true },
      { k: 'mensagem', label: 'Palavra pastoral', max: 280, area: true },
      { k: 'destaques', label: 'Destaques', max: 240, area: true, lines: true, hint: 'Um destaque por linha.' },
      { k: 'agenda', label: 'Agenda', max: 300, area: true, lines: true, hint: 'Uma linha por item: Dia | Atividade | Hora' },
    ],
    defaults: { titulo: 'Boletim semanal', edicao: 'Domingo, 14 de março', mensagem: 'Que esta semana seja marcada por gratidão. Cada encontro é uma oportunidade de servir e de cuidar uns dos outros.', destaques: 'Santa Ceia no próximo domingo\nInscrições abertas para o retiro de jovens\nNovo horário da EBD: 9h', agenda: 'Qua | Estudo bíblico | 20h\nSex | Culto de jovens | 20h\nDom | Culto de celebração | 19h' },
    compose: f => clean([
      T('titulo', f.titulo, 7.6 * fit(f.titulo, 16, 30), 'titulo'),
      P('sub', 'edicao', f.edicao, 3.4, 'edicao'),
      P('body', 'mensagem', f.mensagem, 2.9, 'mensagem'),
      lines(f.destaques).length ? P('kicker', 'k-dest', 'Destaques', 2.3) : null,
      lines(f.destaques).length ? { id: 'destaques', kind: 'list', items: lines(f.destaques), size: 2.9, field: 'destaques' } : null,
      rowsOf(f.agenda).length ? P('kicker', 'k-agenda', 'Agenda', 2.3) : null,
      rowsOf(f.agenda).length ? { id: 'agenda', kind: 'rows', rows: rowsOf(f.agenda), size: 2.8, field: 'agenda' } : null,
    ]),
    caption: f => `${f.titulo} · ${f.edicao}`,
  },
  {
    id: 'convocacao', group: 'doc', label: 'Convocação', desc: 'Assembleias e reuniões oficiais', emoji: '🏛️',
    formats: ['a4r'], layouts: ['essencial', 'classico'],
    fields: [
      { k: 'titulo', label: 'Título', max: 60, req: true },
      { k: 'corpo', label: 'Texto da convocação', max: 560, req: true, area: true, tall: true },
      { k: 'data', label: 'Data', max: 30, req: true, half: true },
      { k: 'hora', label: 'Horário', max: 12, req: true, half: true },
      { k: 'local', label: 'Local', max: 60, req: true },
      { k: 'ass1', label: 'Quem assina', max: 32, req: true, half: true },
      { k: 'cargo1', label: 'Cargo', max: 32, half: true },
    ],
    defaults: { titulo: 'Convocação para Assembleia Geral Ordinária', corpo: 'Ficam convocados os membros em plena comunhão desta igreja para a Assembleia Geral Ordinária, em primeira convocação com o quórum previsto no estatuto ou, trinta minutos depois, em segunda convocação, para deliberar sobre a seguinte pauta: aprovação das contas do exercício de 2026, eleição da diretoria para o biênio 2027 e 2028 e assuntos gerais.', data: '14 de março de 2027', hora: '9h', local: 'Templo principal, Rua das Oliveiras, 120', ass1: 'Pr. João Mendes', cargo1: 'Presidente' },
    compose: f => clean([
      T('titulo', f.titulo, 5.6 * fit(f.titulo, 34, 60), 'titulo'),
      P('body', 'corpo', f.corpo, 2.8 * fit(f.corpo, 300, 560), 'corpo'),
      info([['Data', f.data], ['Horário', f.hora], ['Local', f.local]], 'data'),
      f.ass1 ? { id: 'sigs', kind: 'sigs', size: 2.8, field: 'ass1', items: [[f.ass1, f.cargo1 || '']] } : null,
    ]),
    caption: f => `${f.titulo}: ${joinLine(f.data, f.hora, f.local)}.`,
  },
  {
    id: 'oracao', group: 'avisos', label: 'Oração', desc: 'Culto, vigília e campanha de oração', emoji: '🙏',
    formats: SOCIAL, layouts: ['fundo', 'tipografico', 'cor', 'moderno', 'essencial', 'destaque'],
    fields: [
      { k: 'chamada', label: 'Chamada', max: 30, placeholder: 'Ex.: Campanha' },
      { k: 'titulo', label: 'Título', max: 36, req: true },
      { k: 'subtitulo', label: 'Subtítulo', max: 70 },
      { k: 'data', label: 'Quando', max: 40, req: true, half: true },
      { k: 'hora', label: 'Horário', max: 12, half: true },
      { k: 'detalhes', label: 'Detalhes', max: 140, area: true },
    ],
    defaults: { chamada: 'Campanha', titulo: '21 dias de oração', subtitulo: 'Orai sem cessar · 1 Tessalonicenses 5:17', data: '3 a 23 de março', hora: '6h', detalhes: 'Todas as manhãs no templo e pelo grupo de oração. Traga seus pedidos.' },
    compose: f => clean([
      P('kicker', 'chamada', f.chamada, 2.6, 'chamada'),
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 36), 'titulo'),
      P('sub', 'subtitulo', f.subtitulo, 3.4, 'subtitulo'),
      info([['Quando', f.data], ['Horário', f.hora]], 'data'),
      P('body', 'detalhes', f.detalhes, 3.1, 'detalhes'),
    ]),
    caption: f => `${f.titulo}: ${joinLine(f.data, f.hora)}. ${f.detalhes || ''}`.trim(),
  },
  {
    id: 'live', group: 'culto', label: 'Culto ao vivo', desc: 'Capa da live e aviso da transmissão', emoji: '📺',
    formats: ['youtube', 'feed45', 'story', 'feed'], layouts: ['fundo', 'destaque', 'circulo', 'moderno', 'cor'],
    fields: [
      { k: 'titulo', label: 'Título da mensagem', max: 44, req: true },
      { k: 'pregador', label: 'Quem prega', max: 40, half: true },
      { k: 'data', label: 'Dia e horário', max: 30, half: true },
      { k: 'canal', label: 'Onde assistir', max: 40, placeholder: 'YouTube · @suaigreja' },
    ],
    defaults: { titulo: 'Raízes que sustentam', pregador: 'Pr. João Mendes', data: 'Domingo, 19h', canal: 'YouTube · @ibmontesiao' },
    compose: f => clean([
      P('kicker', 'aovivo', '● Ao vivo', 2.8),
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 44), 'titulo'),
      P('sub', 'pregador', joinLine(f.pregador, f.data), 3.6, 'pregador'),
      P('meta', 'canal', f.canal, 3, 'canal'),
    ]),
    caption: f => `Ao vivo: ${f.titulo}${f.pregador ? `, com ${f.pregador}` : ''}. ${joinLine(f.data, f.canal)}`,
  },
  {
    id: 'frase', group: 'redes', label: 'Frase da pregação', desc: 'O trecho marcante do sermão', emoji: '💬',
    formats: ['feed', 'feed45', 'story'], layouts: ['circulo', 'fundo', 'tipografico', 'destaque', 'cor', 'classico'],
    fields: [
      { k: 'frase', label: 'Frase', max: 180, req: true, area: true },
      { k: 'autor', label: 'Quem disse', max: 40, req: true, half: true },
      { k: 'referencia', label: 'Mensagem ou versículo', max: 40, half: true },
    ],
    defaults: { frase: 'Raízes profundas não têm medo do vento.', autor: 'Pr. João Mendes', referencia: 'Série Raízes · Colossenses 2:7' },
    compose: f => clean([
      P('quote', 'frase', `“${f.frase}”`, 6.4 * fit(f.frase, 50, 180), 'frase'),
      P('sub', 'autor', f.autor, 3.4, 'autor'),
      P('ref', 'referencia', f.referencia, 2.8, 'referencia'),
    ]),
    caption: f => `“${f.frase}” (${f.autor})`,
  },
  {
    id: 'convite', group: 'redes', label: 'Convite', desc: 'Casamento, culto especial, aniversário', emoji: '💌',
    formats: ['feed45', 'story', 'a4r', 'feed'], layouts: ['classico', 'polaroid', 'circulo', 'fundo', 'essencial', 'cor'],
    fields: [
      { k: 'chamada', label: 'Chamada', max: 40, placeholder: 'Ex.: Com alegria convidamos para' },
      { k: 'titulo', label: 'O quê', max: 40, req: true },
      { k: 'nomes', label: 'Nomes', max: 60 },
      { k: 'data', label: 'Data', max: 40, req: true, half: true },
      { k: 'hora', label: 'Horário', max: 12, half: true },
      { k: 'local', label: 'Local', max: 60 },
    ],
    defaults: { chamada: 'Com alegria convidamos para o', titulo: 'Casamento', nomes: 'Ana Clara & Pedro Henrique', data: 'Sábado, 12 de junho', hora: '16h', local: 'Templo principal' },
    compose: f => clean([
      P('lead', 'chamada', f.chamada, 3.2, 'chamada'),
      T('titulo', f.titulo, 8.4 * fit(f.titulo, 16, 40), 'titulo'),
      P('name', 'nomes', f.nomes, 6 * fit(f.nomes, 24, 60), 'nomes'),
      info([['Data', f.data], ['Horário', f.hora], ['Local', f.local]], 'data'),
    ]),
    caption: f => `${f.chamada || ''} ${f.titulo}${f.nomes ? ` de ${f.nomes}` : ''}: ${joinLine(f.data, f.hora, f.local)}.`.trim(),
  },
  {
    id: 'dizimo', group: 'culto', label: 'Dízimos e ofertas', desc: 'Chave Pix e dados para contribuir', emoji: '💝',
    formats: ['feed45', 'story', 'telao', 'a4r'], layouts: ['moderno', 'cor', 'essencial', 'classico', 'fundo'],
    fields: [
      { k: 'titulo', label: 'Título', max: 32, req: true },
      { k: 'versiculo', label: 'Versículo', max: 120, area: true },
      { k: 'pix', label: 'Chave Pix', max: 60, req: true },
      { k: 'titular', label: 'Titular / banco', max: 60 },
    ],
    defaults: { titulo: 'Dízimos e ofertas', versiculo: 'Cada um contribua segundo propôs no seu coração; Deus ama quem dá com alegria. (2 Coríntios 9:7)', pix: 'CNPJ 00.000.000/0001-00', titular: 'Igreja Batista Monte Sião · Banco Exemplo' },
    compose: f => clean([
      T('titulo', f.titulo, 9 * fit(f.titulo, 16, 32), 'titulo'),
      P('body', 'versiculo', f.versiculo, 3.2, 'versiculo'),
      info([['Chave Pix', f.pix]], 'pix'),
      P('meta', 'titular', f.titular, 2.8, 'titular'),
    ]),
    caption: f => `${f.titulo}. Pix: ${f.pix}`,
  },
  {
    id: 'agradecimento', group: 'redes', label: 'Agradecimento', desc: 'Voluntários, equipes e parceiros', emoji: '🌾',
    formats: SOCIAL, layouts: ['quatro', 'polaroid', 'fundo', 'cor', 'tipografico', 'classico'],
    fields: [
      { k: 'titulo', label: 'Título', max: 30, req: true },
      { k: 'mensagem', label: 'Mensagem', max: 180, area: true },
      { k: 'assinatura', label: 'Assinatura', max: 40 },
    ],
    defaults: { titulo: 'Muito obrigado!', mensagem: 'A cada voluntário que serviu no retiro: vocês fizeram tudo acontecer com amor e excelência.', assinatura: 'Liderança da igreja' },
    compose: f => clean([
      T('titulo', f.titulo, 10 * fit(f.titulo, 14, 30), 'titulo'),
      P('body', 'mensagem', f.mensagem, 3.6, 'mensagem'),
      P('meta', 'assinatura', f.assinatura, 3, 'assinatura'),
    ]),
    caption: f => `${f.titulo} ${f.mensagem || ''}`.trim(),
  },
  {
    id: 'luto', group: 'doc', label: 'Nota de pesar', desc: 'Falecimento e condolências', emoji: '🕊️',
    formats: ['feed', 'feed45', 'story', 'a4r'], layouts: ['classico', 'essencial', 'circulo', 'fundo'],
    fields: [
      { k: 'titulo', label: 'Título', max: 30, req: true },
      { k: 'nome', label: 'Nome', max: 48, req: true },
      { k: 'datas', label: 'Datas', max: 30, placeholder: '1950 – 2027' },
      { k: 'mensagem', label: 'Mensagem', max: 220, area: true },
    ],
    defaults: { titulo: 'Nota de pesar', nome: 'Irmã Maria das Graças', datas: '1941 – 2027', mensagem: 'Com tristeza, mas com a esperança da ressurreição, comunicamos a partida da nossa irmã. Nossas orações estão com a família.' },
    compose: f => clean([
      P('kicker', 'titulo', f.titulo, 2.6, 'titulo'),
      P('name', 'nome', f.nome, 7 * fit(f.nome, 22, 48), 'nome'),
      P('meta', 'datas', f.datas, 3, 'datas'),
      P('body', 'mensagem', f.mensagem, 3.2, 'mensagem'),
    ]),
    caption: f => `${f.titulo}: ${f.nome}. ${f.mensagem || ''}`.trim(),
  },
  {
    id: 'musica', group: 'culto', label: 'Slides de música', desc: 'Cole a letra, saem os slides', emoji: '🎵',
    formats: ['telao'], layouts: ['moderno', 'classico', 'essencial', 'fundo', 'cor'],
    fields: [
      { k: 'titulo', label: 'Nome da música', max: 40, req: true, half: true },
      { k: 'autor', label: 'Autoria ou ministério', max: 40, half: true },
      { k: 'letra', label: 'Letra', max: 4000, req: true, area: true, lines: true, tall: true, hint: 'Deixe uma linha em branco entre as estrofes. Cada slide leva até 4 linhas.' },
    ],
    defaults: { titulo: 'Guia-me, Pastor', autor: 'Letra de exemplo', letra: 'Quando a manhã desperta\nEu ouço a Tua voz\nTeu cuidado me cerca\nJá não estou a sós\n\nGuia-me, Pastor\nPelos campos de paz\nContigo eu vou\nE nada me faltará\n\nNo vale mais escuro\nTua luz me conduz\nMeu passo está seguro\nNo caminho da cruz' },
    compose: f => clean([
      T('titulo', f.titulo, 10 * fit(f.titulo, 16, 40), 'titulo'),
      P('sub', 'autor', f.autor, 3.6, 'autor'),
    ]),
    caption: f => `Slides: ${f.titulo}`,
  },
];

export const TYPE = Object.fromEntries(TYPES.map(t => [t.id, t])) as Record<string, ArtType>;

/** Slides da música: 0 = abertura, depois estrofes em blocos de até 4 linhas. */
export function musicSlides(letra: string): string[][] {
  const out: string[][] = [];
  (letra || '').split(/\n\s*\n/).forEach(st => {
    const ls = lines(st);
    for (let i = 0; i < ls.length; i += 4) out.push(ls.slice(i, i + 4));
  });
  return out;
}
