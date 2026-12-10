/*
 * Revisão de texto com o LanguageTool (API pública e gratuita, pt-BR).
 * Só roda quando a pessoa toca em "Revisar" (a API proíbe uso automático) e todos os campos
 * vão num pedido só, para respeitar o limite de 20 pedidos por minuto.
 */
export interface Suggestion {
  field: string;
  offset: number;
  length: number;
  bad: string;
  message: string;
  replacements: string[];
}

const SEP = '\n\n';

export async function reviewFields(fields: { k: string; v: string }[]): Promise<Suggestion[]> {
  const parts: { k: string; start: number; v: string }[] = [];
  let text = '';
  for (const f of fields) {
    if (!f.v.trim()) continue;
    parts.push({ k: f.k, start: text.length, v: f.v });
    text += f.v + SEP;
  }
  if (!text.trim()) return [];
  const body = new URLSearchParams({ text: text.slice(0, 18000), language: 'pt-BR', level: 'default' });
  const res = await fetch('https://api.languagetool.org/v2/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  });
  if (!res.ok) throw new Error(res.status === 429 ? 'limite' : 'falha');
  const data = await res.json() as { matches: { offset: number; length: number; message: string; replacements: { value: string }[]; rule?: { issueType?: string } }[] };
  const out: Suggestion[] = [];
  for (const m of data.matches) {
    const p = parts.find(x => m.offset >= x.start && m.offset < x.start + x.v.length);
    if (!p || !m.replacements.length) continue;
    const offset = m.offset - p.start;
    out.push({ field: p.k, offset, length: m.length, bad: p.v.slice(offset, offset + m.length), message: m.message, replacements: m.replacements.slice(0, 3).map(r => r.value) });
  }
  return out;
}

/** Ajustes locais e instantâneos (sem internet): espaços, horários "19:00" → "19h". */
export function tidy(v: string, multiline: boolean) {
  const fix = (s: string) => s
    .replace(/[ \t]+/g, ' ').trim()
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\b(\d{1,2}):00\b/g, '$1h')
    .replace(/\b(\d{1,2}):(\d{2})\b/g, '$1h$2')
    .replace(/\b(\d{1,2})\s?hs\b/gi, '$1h');
  return multiline ? v.split('\n').map(fix).join('\n').replace(/\n{3,}/g, '\n\n').trim() : fix(v);
}
