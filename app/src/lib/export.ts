import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { getFontEmbedCSS, toBlob } from 'html-to-image';
import ArtView, { type ArtSpec } from '../components/ArtView';
import { TYPE, getFormat, musicSlides } from './catalog';

/*
 * Exportação 100% no navegador: a arte é montada fora da tela em tamanho real,
 * fotografada com html-to-image e empacotada (PDF, ZIP, PPTX) sem servidor.
 */

function preload(srcs: string[]) {
  return Promise.all(srcs.filter(Boolean).map(src => new Promise<void>(res => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = src;
  })));
}

let fontCSS: string | null = null;

async function withOffscreen<T>(spec: ArtSpec, fn: (el: HTMLElement) => Promise<T>): Promise<T> {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-100000px;top:0;pointer-events:none;';
  document.body.appendChild(host);
  const root = createRoot(host);
  let el: HTMLDivElement | null = null;
  try {
    flushSync(() => root.render(createElement(ArtView, { spec, artRef: (e: HTMLDivElement | null) => { el = e; } })));
    await document.fonts.ready;
    await preload([spec.kit.logo || '', spec.churchLogo || '', ...spec.photos]);
    // um quadro para o ajuste automático de fonte rodar com as fontes carregadas
    flushSync(() => root.render(createElement(ArtView, { spec: { ...spec }, artRef: (e: HTMLDivElement | null) => { el = e; } })));
    await new Promise(r => requestAnimationFrame(() => r(null)));
    if (!el) throw new Error('arte não montada');
    return await fn(el);
  } finally {
    root.unmount();
    host.remove();
  }
}

export async function renderBlob(spec: ArtSpec, kind: 'png' | 'jpeg' = 'png', ratio?: number): Promise<Blob> {
  const fmt = getFormat(spec.format, spec.custom);
  return withOffscreen(spec, async el => {
    if (fontCSS === null) {
      try { fontCSS = await getFontEmbedCSS(el); } catch { fontCSS = ''; }
    }
    const blob = await toBlob(el, {
      pixelRatio: ratio || fmt.scale, width: fmt.w, height: fmt.h, cacheBust: false,
      fontEmbedCSS: fontCSS || undefined, type: kind === 'jpeg' ? 'image/jpeg' : 'image/png', quality: 0.92,
      backgroundColor: spec.combo.bg,
    });
    if (!blob) throw new Error('falha ao gerar a imagem');
    return blob;
  });
}

const blobToDataURL = (b: Blob) => new Promise<string>((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result as string);
  r.onerror = rej;
  r.readAsDataURL(b);
});

export function slug(s: string) {
  return (s || 'arte').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'arte';
}
export function baseName(spec: ArtSpec) {
  const f = spec.fields;
  return slug(`${TYPE[spec.type].label} ${f.titulo || f.referencia || ''}`);
}

export async function toPNGFile(spec: ArtSpec) {
  const blob = await renderBlob(spec, 'png');
  return new File([blob], `${baseName(spec)}.png`, { type: 'image/png' });
}

/** PDF: uma página por arte. Para A4, página A4 de verdade (300 dpi). */
export async function toPDFFile(specs: ArtSpec[], name: string, onProgress?: (i: number, n: number) => void) {
  const { jsPDF } = await import('jspdf');
  const fmt = getFormat(specs[0].format, specs[0].custom);
  const unit = fmt.mm ? 'mm' : 'px';
  const size: [number, number] = fmt.mm ? fmt.mm : [fmt.w * fmt.scale, fmt.h * fmt.scale];
  const doc = new jsPDF({ orientation: fmt.w > fmt.h ? 'landscape' : 'portrait', unit, format: size, compress: true });
  for (let i = 0; i < specs.length; i++) {
    onProgress?.(i, specs.length);
    if (i > 0) doc.addPage(size, fmt.w > fmt.h ? 'landscape' : 'portrait');
    const blob = await renderBlob(specs[i], 'jpeg');
    doc.addImage(await blobToDataURL(blob), 'JPEG', 0, 0, size[0], size[1], undefined, 'FAST');
  }
  onProgress?.(specs.length, specs.length);
  return new File([doc.output('blob')], `${name}.pdf`, { type: 'application/pdf' });
}

export async function toZipFile(specs: ArtSpec[], names: string[], zipName: string, onProgress?: (i: number, n: number) => void) {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  for (let i = 0; i < specs.length; i++) {
    onProgress?.(i, specs.length);
    zip.file(`${String(i + 1).padStart(2, '0')}-${names[i]}.png`, await renderBlob(specs[i], 'png'));
  }
  onProgress?.(specs.length, specs.length);
  const blob = await zip.generateAsync({ type: 'blob' });
  return new File([blob], `${zipName}.zip`, { type: 'application/zip' });
}

export function musicSpecs(spec: ArtSpec): ArtSpec[] {
  const n = musicSlides(spec.fields.letra).length;
  return Array.from({ length: n + 1 }, (_, i) => ({ ...spec, slide: i }));
}

/** PPTX com texto de verdade (editável no PowerPoint/Holyrics), fundo na cor da marca. */
export async function toPPTXFile(spec: ArtSpec) {
  const PptxGenJS = (await import('pptxgenjs')).default;
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  const bg = spec.combo.bg.replace('#', ''), fg = spec.combo.fg.replace('#', ''), ac = spec.combo.ac.replace('#', '');
  const font = spec.layout === 'classico' ? 'Georgia' : 'Arial';
  const first = pptx.addSlide();
  first.background = { color: bg };
  if (spec.kit.logo && !spec.kit.logo.startsWith('data:image/svg')) first.addImage({ data: spec.kit.logo, x: 0.5, y: 0.4, w: 1, h: 1 });
  first.addText(spec.fields.titulo || '', { x: 0.6, y: 2, w: 8.8, h: 1.2, fontFace: font, fontSize: 44, bold: true, color: fg });
  if (spec.fields.autor) first.addText(spec.fields.autor, { x: 0.6, y: 3.2, w: 8.8, h: 0.6, fontFace: font, fontSize: 20, color: ac });
  for (const ls of musicSlides(spec.fields.letra)) {
    const s = pptx.addSlide();
    s.background = { color: bg };
    s.addText(ls.join('\n'), { x: 0.5, y: 0.4, w: 9, h: 4.8, align: 'center', valign: 'middle', fontFace: font, fontSize: 36, bold: true, color: fg, lineSpacingMultiple: 1.1 });
  }
  const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
  return new File([blob], `${slug(spec.fields.titulo)}.pptx`, { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}

/** Abre o menu de compartilhar do celular (WhatsApp etc.). Sem suporte: baixa o arquivo. */
export async function shareOrDownload(files: File[], text?: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files })) {
    try {
      // título vazio: o WhatsApp no iPhone falha com título preenchido
      await nav.share({ files, title: '', text });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  files.forEach(download);
  return 'downloaded';
}

export function download(f: File) {
  const url = URL.createObjectURL(f);
  const a = document.createElement('a');
  a.href = url;
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const canShareFiles = () => {
  try {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    return !!nav.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  } catch { return false; }
};
