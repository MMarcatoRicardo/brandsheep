import { TYPE } from './catalog';
import { contrast, fmtRatio } from './color';
import type { ArtSpec } from '../components/ArtView';

/** Lê uma imagem do aparelho e reduz para caber no armazenamento (fotos do celular têm 4000 px+). */
export function readImage(file: File, maxSide = 1800, keepPNG = false): Promise<{ url: string; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const src = r.result as string;
      if (file.type === 'image/svg+xml') return resolve({ url: src, w: 1000, h: 1000 });
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d')!.drawImage(img, 0, 0, w, h);
        const png = keepPNG || file.type === 'image/png';
        resolve({ url: c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86), w: img.naturalWidth, h: img.naturalHeight });
      };
      img.src = src;
    };
    r.readAsDataURL(file);
  });
}

export interface Check { ok: boolean; text: string }

/** A "checagem de qualidade" do protótipo, em versão curta. */
export function qualityChecks(spec: ArtSpec, fitK: number, overflow: boolean): Check[] {
  const t = TYPE[spec.type];
  const out: Check[] = [];
  const missing = t.fields.filter(f => f.req && !(spec.fields[f.k] || '').trim()).map(f => f.label);
  out.push(missing.length ? { ok: false, text: `Falta preencher: ${missing.join(', ')}.` } : { ok: true, text: 'Campos obrigatórios preenchidos.' });
  const r = contrast(spec.combo.fg, spec.combo.bg);
  out.push(r >= 4.5 ? { ok: true, text: `Texto legível (contraste ${fmtRatio(r)}).` } : { ok: false, text: `Contraste baixo (${fmtRatio(r)}). Escolha outra combinação de cores.` });
  if (overflow) out.push({ ok: false, text: 'O texto não cabe. Encurte um pouco ou troque para um formato maior.' });
  else if (fitK < 0.85) out.push({ ok: false, text: `A letra diminuiu para ${Math.round(fitK * 100)}% para caber. Textos curtos deixam a arte mais forte.` });
  else out.push({ ok: true, text: 'Tudo cabe sem apertar.' });
  if (!spec.kit.logo) out.push({ ok: false, text: 'Sem logo. Envie a logo em Ajustes.' });
  return out;
}
