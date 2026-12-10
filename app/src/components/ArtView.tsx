import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from 'react';
import { LAYOUTS, TYPE, getFormat, musicSlides } from '../lib/catalog';
import { mix } from '../lib/color';
import type { Adjust, Block, Combo, CustomSize, FormatId, Kit, LayoutId } from '../lib/types';

export interface ArtSpec {
  type: string;
  format: FormatId;
  layout: LayoutId;
  combo: Combo;
  kit: Kit;
  fields: Record<string, string>;
  photos: string[];
  adjust: Record<string, Adjust>;
  /** só para slides de música: 0 = abertura */
  slide?: number;
  custom?: CustomSize;
  /** logo da igreja: aparece no cantinho quando a arte é de um ministério */
  churchLogo?: string | null;
}

interface Props {
  spec: ArtSpec;
  /** escala visual (só para arrastar no modo edição) */
  scale?: number;
  editable?: boolean;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  onAdjust?: (id: string, a: Adjust, done?: boolean) => void;
  onPhotoTap?: (index: number) => void;
  guides?: boolean;
  /** devolve o fator de redução de fonte e se o texto ainda transborda */
  onFit?: (k: number, overflow: boolean) => void;
  artRef?: (el: HTMLDivElement | null) => void;
}

const F = (n: number) => `calc(var(--u) * ${n.toFixed(2)} * var(--k))`;
const NO_ADJ: Adjust = { dx: 0, dy: 0, s: 1 };

export default function ArtView({ spec, scale = 1, editable, selected, onSelect, onAdjust, onPhotoTap, guides, onFit, artRef }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const fmt = getFormat(spec.format, spec.custom);
  const type = TYPE[spec.type];
  const C = spec.combo;
  const u = Math.min(fmt.w, fmt.h) / 100;
  const orient = fmt.w > fmt.h ? 'o-land' : fmt.w === fmt.h ? 'o-sq' : fmt.h / fmt.w > 1.6 ? 'o-tall' : 'o-port';
  const photoSlots = LAYOUTS[spec.layout].photos;
  const isMusic = spec.type === 'musica';
  const slides = isMusic ? musicSlides(spec.fields.letra) : [];
  const slide = Math.max(0, Math.min(spec.slide || 0, slides.length));
  const lyric = isMusic && slide > 0 ? slides[slide - 1] : null;

  // Reduz a fonte até o conteúdo caber (como o protótipo fazia), sem novo render do React.
  useLayoutEffect(() => {
    const art = ref.current;
    if (!art) return;
    const box = art.querySelector<HTMLElement>('.content');
    if (!box) return;
    let k = 1;
    art.style.setProperty('--k', '1');
    // offsetHeight ignora o arraste (transform), então mover um bloco não encolhe a letra
    const over = () => {
      const kids = Array.from(box.children) as HTMLElement[];
      if (!kids.length) return false;
      const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
      const total = kids.reduce((s, c) => s + c.offsetHeight, 0) + gap * (kids.length - 1);
      return total > box.clientHeight + 1;
    };
    while (over() && k > 0.55) { k -= 0.04; art.style.setProperty('--k', k.toFixed(2)); }
    const overflow = over();
    art.dataset.k = k.toFixed(2);
    art.dataset.overflow = overflow ? '1' : '0';
    onFit?.(k, overflow);
  });

  const adj = (id: string) => spec.adjust[id] || NO_ADJ;

  // ---- arrastar e redimensionar com o dedo (modo edição) ----
  const drag = useRef<{ id: string; x: number; y: number; a: Adjust; mode: 'move' | 'size'; moved: boolean } | null>(null);
  const down = (id: string, mode: 'move' | 'size') => (e: RPE) => {
    if (!editable) return;
    e.stopPropagation();
    onSelect?.(id);
    drag.current = { id, x: e.clientX, y: e.clientY, a: adj(id), mode, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: RPE) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) / scale, dy = (e.clientY - d.y) / scale;
    if (!d.moved && Math.hypot(dx, dy) < 3) return;
    d.moved = true;
    if (d.mode === 'move') onAdjust?.(d.id, { ...d.a, dx: d.a.dx + dx, dy: d.a.dy + dy });
    else onAdjust?.(d.id, { ...d.a, s: Math.max(0.3, Math.min(3, d.a.s * (1 + (dx + dy) / 250))) });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) onAdjust?.(d.id, adj(d.id), true);
  };

  const wrap = (id: string, cls: string, children: ReactNode, style?: CSSProperties) => {
    const a = adj(id);
    if (a.hidden && !editable) return null;
    return (
      <div
        key={id}
        data-bid={id}
        className={`blk ${cls}${selected === id ? ' sel' : ''}${a.hidden ? ' is-hidden' : ''}`}
        style={{ ...style, transform: a.dx || a.dy || a.s !== 1 ? `translate(${a.dx}px, ${a.dy}px) scale(${a.s})` : undefined }}
        onPointerDown={down(id, 'move')}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {children}
        {editable && selected === id && (
          <span className="handle" aria-hidden="true" onPointerDown={down(id, 'size')} onPointerMove={move} onPointerUp={up} />
        )}
      </div>
    );
  };

  const renderBlock = (b: Block) => {
    switch (b.kind) {
      case 'rule':
        return wrap(b.id, 'b-rule', <i />);
      case 'info':
        return wrap(b.id, 'b-info', b.items.map(([l, v]) => (
          <div key={l}><small style={{ fontSize: F(2.2) }}>{l}</small><b style={{ fontSize: F(b.size) }}>{v}</b></div>
        )));
      case 'rows':
        return wrap(b.id, 'b-rows', b.rows.map((r, i) => (
          <div className="r" key={i} style={{ fontSize: F(b.size) }}>
            <b>{r[0]}</b><span>{r[1] || ''}</span>{r[2] ? <em>{r[2]}</em> : null}
          </div>
        )));
      case 'list':
        return wrap(b.id, 'b-list', b.items.map((x, i) => (
          <div className="li" key={i} style={{ fontSize: F(b.size) }}><i />{x}</div>
        )));
      case 'sigs':
        return wrap(b.id, 'b-sigs', b.items.map(([n, c], i) => (
          <div className="sig" key={i}><b style={{ fontSize: F(b.size) }}>{n}</b>{c ? <span style={{ fontSize: F(b.size * 0.82) }}>{c}</span> : null}</div>
        )));
      default:
        return wrap(b.id, `b-${b.kind}`, b.kind === 'title' ? <h1 style={{ fontSize: F(b.size) }}>{b.text}</h1> : <p style={{ fontSize: F(b.size) }}>{b.text}</p>);
    }
  };

  let blocks: Block[] = [];
  if (lyric) {
    const longest = lyric.reduce((m, l) => Math.max(m, l.length), 0);
    const size = 7.4 * Math.max(0.6, longest <= 24 ? 1 : 1 - ((longest - 24) / 40) * 0.4);
    blocks = lyric.map((l, i) => ({ id: `lyric-${i}`, kind: 'lyric', text: l, size }) as Block);
  } else {
    blocks = type.compose(spec.fields);
    if (spec.layout === 'essencial') blocks = [{ id: 'rule', kind: 'rule' }, ...blocks];
  }

  const photo = (i: number) => {
    const src = spec.photos[i];
    return (
      <div
        key={`ph${i}`}
        className={`photo p${i}${src ? '' : ' empty'}`}
        style={src ? { backgroundImage: `url("${src}")` } : undefined}
        onClick={onPhotoTap ? (e) => { e.stopPropagation(); onPhotoTap(i); } : undefined}
      >
        {!src && <span>{onPhotoTap ? 'Toque para pôr uma foto' : ''}</span>}
      </div>
    );
  };

  const style = {
    width: fmt.w, height: fmt.h,
    '--u': `${u}px`, '--k': 1,
    '--a-bg': C.bg, '--a-fg': C.fg, '--a-ac': C.ac,
    '--a-soft': mix(C.bg, C.ac, 0.16), '--a-line': mix(C.fg, C.bg, 0.75),
  } as CSSProperties;

  const showLogo = !lyric;
  const kitName = spec.kit.name;
  // a igreja sempre assina: no cantinho quando a arte é de ministério (e nos slides de letra)
  const cornerLogo = spec.kit.ministry ? spec.churchLogo : lyric ? spec.kit.logo : null;

  return (
    <div
      ref={el => { ref.current = el; artRef?.(el); }}
      className={`art l-${spec.layout} k-${spec.type} ${orient}${photoSlots ? ' has-photo' : ''}${editable ? ' editing' : ''}${lyric ? ' lyrics' : ''}`}
      style={style}
      onPointerDown={editable ? () => onSelect?.(null) : undefined}
    >
      {spec.layout === 'classico' && <><div className="frame" /><div className="frame2" /></>}
      {spec.layout === 'moderno' && <div className="bar" />}
      {spec.layout === 'tipografico' && <><div className="orb" /><div className="orb o2" /></>}
      {spec.layout === 'cor' && <div className="slab" />}
      {photoSlots > 0 && <div className="photos">{Array.from({ length: photoSlots }, (_, i) => photo(i))}</div>}
      {spec.layout === 'fundo' && <div className="veil" />}
      {showLogo && spec.kit.logo && wrap('logo', 'b-logo', <img src={spec.kit.logo} alt="" draggable={false} />)}
      {cornerLogo && wrap('logo2', 'b-logo2', <img src={cornerLogo} alt="" draggable={false} />)}
      {showLogo && kitName && wrap('marca', 'b-marca', <p style={{ fontSize: `calc(var(--u) * 2.4)` }}>{kitName}</p>)}
      <div className="content">{blocks.map(renderBlock)}</div>
      {guides && fmt.print && <div className="guide"><span>Margem segura 5 mm</span></div>}
    </div>
  );
}

/** Igual ao ArtFrame, mas nunca passa da largura do elemento pai (telas estreitas). */
export function AutoFrame(props: Omit<Props, 'scale'> & { maxW: number; maxH: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(props.maxW);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || props.maxW));
    ro.observe(el);
    return () => ro.disconnect();
  }, [props.maxW]);
  return <div ref={ref} className="auto-frame"><ArtFrame {...props} maxW={Math.min(props.maxW, w)} /></div>;
}

/** Caixa que encaixa a arte num espaço (largura x altura máximos) mantendo a proporção. */
export function ArtFrame({ spec, maxW, maxH, className, ...rest }: Omit<Props, 'scale'> & { maxW: number; maxH: number; className?: string }) {
  const fmt = getFormat(spec.format, spec.custom);
  const s = Math.min(maxW / fmt.w, maxH / fmt.h);
  return (
    <div className={`art-box ${className || ''}`} style={{ width: Math.round(fmt.w * s), height: Math.round(fmt.h * s) }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: '0 0', width: fmt.w, height: fmt.h }}>
        <ArtView spec={spec} scale={s} {...rest} />
      </div>
    </div>
  );
}
