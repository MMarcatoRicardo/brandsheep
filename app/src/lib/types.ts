export type FormatId = 'feed' | 'feed45' | 'story' | 'telao' | 'youtube' | 'a4r' | 'a4p' | 'custom';
export type LayoutId =
  | 'classico' | 'moderno' | 'essencial' | 'tipografico'
  | 'fundo' | 'destaque' | 'duas' | 'tres'
  | 'cor' | 'circulo' | 'polaroid' | 'quatro';
export type Role = 'admin' | 'voluntario';

export interface Format {
  id: FormatId;
  label: string;
  hint: string;
  /** tamanho de desenho (px CSS) */
  w: number;
  h: number;
  /** multiplicador na exportação */
  scale: number;
  print: boolean;
  /** tamanho da página do PDF, em mm (formatos de impressão) */
  mm?: [number, number];
}

/** Tamanho livre escolhido pela pessoa */
export interface CustomSize { w: number; h: number; unit: 'px' | 'cm' }

export interface Field {
  k: string;
  label: string;
  max: number;
  req?: boolean;
  area?: boolean;
  lines?: boolean;
  tall?: boolean;
  hint?: string;
  half?: boolean;
  placeholder?: string;
}

export interface Combo { n: string; bg: string; fg: string; ac: string }
export interface Swatch { n: string; h: string }

export interface Kit {
  id: string;
  /** nome exibido na arte, ex.: "Igreja Batista Monte Sião" ou "Ministério Raízes" */
  name: string;
  /** null = kit da igreja; senão, é um ministério */
  ministry: null | { area: string };
  logo: string | null;
  palette: Swatch[];
  combos: Combo[];
}

export interface Member { id: string; name: string; role: Role; email: string }

export interface Org {
  id: string;
  name: string;
  city: string;
  plan: 'semente' | 'essencial' | 'ministerio' | 'rede';
  kits: Kit[];
  members: Member[];
}

export interface Adjust { dx: number; dy: number; s: number; hidden?: boolean }

export interface Art {
  id: string;
  orgId: string;
  authorId: string;
  kitId: string;
  type: string;
  format: FormatId;
  layout: LayoutId;
  combo: number;
  fields: Record<string, string>;
  photos: string[];
  adjust: Record<string, Adjust>;
  custom?: CustomSize;
  createdAt: number;
  updatedAt: number;
}

/** Bloco de conteúdo que a arte desenha, em unidades u (1u = 1% do menor lado). */
export type Block =
  | { id: string; kind: 'title' | 'sub' | 'body' | 'lead' | 'meta' | 'kicker' | 'name' | 'quote' | 'ref' | 'lyric'; text: string; size: number; field?: string }
  | { id: string; kind: 'info'; items: [string, string][]; size: number; field?: string }
  | { id: string; kind: 'rows'; rows: string[][]; size: number; field?: string }
  | { id: string; kind: 'list'; items: string[]; size: number; field?: string }
  | { id: string; kind: 'sigs'; items: [string, string][]; size: number; field?: string }
  | { id: string; kind: 'rule' };
