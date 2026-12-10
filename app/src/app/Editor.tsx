import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { DEFAULT_CUSTOM, LAYOUTS, TYPE, getFormat, musicSlides } from '../lib/catalog';
import { newArt } from '../lib/demo';
import { specOf } from '../lib/spec';
import { contrast, fmtRatio } from '../lib/color';
import { qualityChecks, readImage } from '../lib/image';
import { reviewFields, tidy, type Suggestion } from '../lib/spell';
import { SAMPLE_PHOTOS, samplePath } from '../lib/samples';
import { baseName, download, musicSpecs, shareOrDownload, slug, toPDFFile, toPNGFile, toPPTXFile, toZipFile } from '../lib/export';
import { ArtFrame } from '../components/ArtView';
import { FieldInput, FieldList } from '../components/Fields';
import { Icon, Sheet, useToast } from '../components/ui';
import { ServiceHint } from '../components/ServiceHint';
import type { Adjust, Art, CustomSize, FormatId, LayoutId } from '../lib/types';

type Tab = 'textos' | 'estilo' | 'formato' | 'cores' | 'fotos' | 'marca';

/** Campos que cada bloco da arte edita quando a pessoa toca nele com o lápis. */
function fieldsForBlock(id: string, type: string): string[] {
  const keys = TYPE[type].fields.map(f => f.k);
  if (id === 'info') return ['data', 'hora', 'local', 'pix'].filter(k => keys.includes(k));
  if (id === 'sigs') return ['ass1', 'cargo1', 'ass2', 'cargo2'].filter(k => keys.includes(k));
  if (id === 'data') return ['local', 'data'].filter(k => keys.includes(k));
  if (id.startsWith('lyric-')) return ['letra'];
  if (id === 'k-dest') return ['destaques'];
  if (id === 'k-agenda') return ['agenda'];
  return keys.includes(id) ? [id] : [];
}

export default function Editor() {
  const { id, type: typeParam } = useParams();
  const [qs] = useSearchParams();
  const { org, me, arts, saveArt, deleteArt, duplicateArt } = useStore();
  const nav = useNavigate();
  const toast = useToast();

  // ---------- carregar ou criar ----------
  const initial = useMemo<Art | null>(() => {
    if (!org || !me) return null;
    if (id) return arts.find(a => a.id === id) || null;
    if (typeParam && TYPE[typeParam]) {
      const a = newArt(typeParam, org, me.id, qs.get('kit') || undefined);
      const preset = TYPE[typeParam].presets?.find(p => p.id === qs.get('preset'));
      if (preset) a.fields = { ...a.fields, ...preset.values };
      return a;
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, typeParam]);

  const [art, setArt] = useState<Art | null>(initial);
  const [past, setPast] = useState<Art[]>([]);
  const [future, setFuture] = useState<Art[]>([]);
  const last = useRef<{ key: string; t: number }>({ key: '', t: 0 });
  const persisted = useRef<boolean>(!!id);

  useEffect(() => { setArt(initial); setPast([]); setFuture([]); persisted.current = !!id; }, [initial, id]);

  /** Toda mudança passa por aqui: guarda o histórico (desfazer) e salva sozinha. */
  const commit = useCallback((fn: (a: Art) => Art, key = '') => {
    setArt(prev => {
      if (!prev) return prev;
      const next = fn(prev);
      const now = Date.now();
      const coalesce = key && last.current.key === key && now - last.current.t < 1200;
      if (!coalesce) { setPast(p => [...p.slice(-40), prev]); setFuture([]); }
      last.current = { key, t: now };
      return next;
    });
  }, []);

  // salvar sozinho (com uma pequena pausa enquanto a pessoa digita)
  useEffect(() => {
    if (!art || art === initial) return;
    const t = setTimeout(() => {
      saveArt(art);
      if (!persisted.current) {
        persisted.current = true;
        nav(`/app/arte/${art.id}`, { replace: true });
      }
    }, 450);
    return () => clearTimeout(t);
  }, [art, initial, saveArt, nav]);

  const undo = () => { if (!past.length || !art) return; setFuture(f => [art, ...f]); setArt(past[past.length - 1]); setPast(p => p.slice(0, -1)); last.current = { key: '', t: 0 }; };
  const redo = () => { if (!future.length || !art) return; setPast(p => [...p, art]); setArt(future[0]); setFuture(f => f.slice(1)); last.current = { key: '', t: 0 }; };

  // ---------- estado da tela ----------
  const [tab, setTab] = useState<Tab>('textos');
  const [editMode, setEditMode] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [textSheet, setTextSheet] = useState(false);
  const [slide, setSlide] = useState(0);
  const [fitInfo, setFitInfo] = useState({ k: 1, overflow: false });
  const [showChecks, setShowChecks] = useState(false);
  const [more, setMore] = useState(false);
  const [sendSheet, setSendSheet] = useState(false);
  const [batch, setBatch] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [guides, setGuides] = useState(false);
  const [sugg, setSugg] = useState<Suggestion[] | null>(null);
  const [spellState, setSpellState] = useState<string>('');
  const [photoAsk, setPhotoAsk] = useState(0);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoSlot = useRef(0);

  // tamanho do palco
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 340, h: 420 });
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const calc = () => {
      const wide = window.innerWidth >= 980;
      const w = el.clientWidth - (window.innerWidth >= 980 ? 64 : 24);
      const h = wide ? Math.min(window.innerHeight - 200, 980) : Math.min(window.innerHeight * 0.5, 520);
      setBox({ w: Math.max(200, w), h: Math.max(220, h) });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    window.addEventListener('resize', calc);
    return () => { ro.disconnect(); window.removeEventListener('resize', calc); };
  }, [art?.id]);

  if (!org || !me) return null;
  if (!art) {
    return (
      <div className="editor-missing">
        <h1>Arte não encontrada</h1>
        <p className="muted">Ela pode ter sido apagada, ou pertence a outra pessoa.</p>
        <Link className="btn btn-primary" to="/app/artes">Ver minhas artes</Link>
      </div>
    );
  }
  if (me.role !== 'admin' && art.authorId !== me.id) {
    return (
      <div className="editor-missing">
        <h1>Essa arte é de outra pessoa</h1>
        <p className="muted">Voluntários veem só as próprias artes. Peça ao admin para duplicar para você.</p>
        <Link className="btn btn-primary" to="/app/artes">Ver minhas artes</Link>
      </div>
    );
  }

  const T = TYPE[art.type];
  const kit = org.kits.find(k => k.id === art.kitId) || org.kits[0];
  const isMusic = art.type === 'musica';
  const nSlides = isMusic ? musicSlides(art.fields.letra).length + 1 : 0;
  const curSlide = Math.min(slide, Math.max(0, nSlides - 1));
  const spec = specOf(art, org, isMusic ? curSlide : undefined);
  const fmt = getFormat(art.format, art.custom);
  const checks = qualityChecks(spec, fitInfo.k, fitInfo.overflow);
  const problems = checks.filter(c => !c.ok).length;
  const photoLayouts = T.layouts.filter(l => LAYOUTS[l].photos > 0);
  const slots = LAYOUTS[art.layout].photos;

  const setField = (k: string, v: string) => commit(a => ({ ...a, fields: { ...a.fields, [k]: v } }), `f-${k}`);
  const setAdjust = (bid: string, adj: Adjust) => commit(a => ({ ...a, adjust: { ...a.adjust, [bid]: adj } }), `adj-${bid}`);
  const curAdj = (bid: string): Adjust => art.adjust[bid] || { dx: 0, dy: 0, s: 1 };
  const selFields = sel ? fieldsForBlock(sel, art.type) : [];

  const chooseLayout = (l: LayoutId) => {
    commit(a => ({ ...a, layout: l }));
    if (LAYOUTS[l].photos > 0 && !art.photos.slice(0, LAYOUTS[l].photos).some(Boolean)) {
      setPhotoAsk(LAYOUTS[l].photos);
      setTab('fotos');
    }
  };
  const pickPhoto = (slot: number) => { photoSlot.current = slot; photoInput.current?.click(); };
  const setPhoto = (slot: number, url: string) => commit(a => {
    const photos = a.photos.slice();
    photos[slot] = url;
    let layout = a.layout;
    if (LAYOUTS[layout].photos === 0 && photoLayouts.length) layout = photoLayouts[0];
    return { ...a, photos, layout };
  });

  // ---------- exportar e enviar ----------
  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    try { await fn(); } catch (e) {
      console.error(e);
      toast.show('Não deu para gerar o arquivo. Tente de novo.');
    } finally { setBusy(null); }
  };
  const caption = T.caption(art.fields, kit.name);
  const afterShare = (r: string) => toast.show(r === 'shared' ? 'Pronto! Enviado.' : r === 'downloaded' ? 'Arquivo salvo no aparelho.' : 'Envio cancelado.');

  const sendImage = () => run('Preparando a imagem…', async () => {
    saveArt(art);
    if (isMusic) {
      const files: File[] = [];
      for (const s of musicSpecs(specOf(art, org))) files.push(await toPNGFile(s).then(f => new File([f], `${slug(art.fields.titulo)}-${String((s.slide || 0) + 1).padStart(2, '0')}.png`, { type: 'image/png' })));
      afterShare(await shareOrDownload(files, caption));
    } else {
      afterShare(await shareOrDownload([await toPNGFile(spec)], caption));
    }
  });
  const sendPDF = () => run('Montando o PDF…', async () => {
    saveArt(art);
    afterShare(await shareOrDownload([await toPDFFile([specOf(art, org)], baseName(spec))], caption));
  });
  const onSend = () => {
    const missing = T.fields.filter(f => f.req && !(art.fields[f.k] || '').trim());
    if (missing.length) { setTab('textos'); toast.show(`Falta preencher: ${missing.map(f => f.label).join(', ')}.`); return; }
    if (fmt.print) setSendSheet(true); else sendImage();
  };

  const runSpell = async () => {
    setTab('textos');
    const values = T.fields.map(f => ({ k: f.k, v: art.fields[f.k] || '' }));
    // ajustes locais primeiro (espaços, horários)
    const tidied = Object.fromEntries(T.fields.map(f => [f.k, tidy(art.fields[f.k] || '', !!f.lines)]));
    const changed = T.fields.filter(f => tidied[f.k] !== (art.fields[f.k] || ''));
    if (changed.length) commit(a => ({ ...a, fields: { ...a.fields, ...tidied } }));
    setSpellState('Revisando…');
    try {
      const s = await reviewFields(values.map(v => ({ ...v, v: tidied[v.k] })));
      setSugg(s);
      setSpellState(s.length ? `${s.length} ${s.length === 1 ? 'sugestão' : 'sugestões'}` : changed.length ? 'Ajustei espaços e horários. Nenhum erro de português.' : 'Nenhum erro encontrado.');
    } catch (e) {
      setSugg(null);
      setSpellState((e as Error).message === 'limite' ? 'Muitas revisões seguidas. Espere um minuto.' : 'Sem conexão com o revisor agora. O corretor do teclado continua ajudando.');
    }
  };
  const applySugg = (s: Suggestion, rep: string) => {
    const v = art.fields[s.field] || '';
    if (v.slice(s.offset, s.offset + s.length) !== s.bad) { setSugg(x => x?.filter(y => y !== s) || null); return; }
    setField(s.field, v.slice(0, s.offset) + rep + v.slice(s.offset + s.length));
    const delta = rep.length - s.length;
    setSugg(list => list?.filter(y => y !== s).map(y => (y.field === s.field && y.offset > s.offset ? { ...y, offset: y.offset + delta } : y)) || null);
  };

  const TABS: [Tab, string, string][] = [
    ['textos', 'Textos', 'text'], ['estilo', 'Estilos', 'layers'], ['formato', 'Tamanho', 'resize'],
    ['cores', 'Cores', 'palette'],
    ...(photoLayouts.length ? [['fotos', 'Fotos', 'photo']] as [Tab, string, string][] : []),
    ...(org.kits.length > 1 ? [['marca', 'Marca', 'tag']] as [Tab, string, string][] : []),
  ];
  const TAB_TITLE: Record<Tab, string> = { textos: 'Textos da arte', estilo: 'Estilos', formato: 'Tamanho', cores: 'Cores da marca', fotos: 'Fotos', marca: 'Para quem é a arte' };
  const formats: FormatId[] = [...T.formats, 'custom'];
  const setCustom = (c: CustomSize) => commit(a => ({ ...a, format: 'custom', custom: c }), 'custom');
  const custom = art.custom || DEFAULT_CUSTOM;

  return (
    <div className={`editor${editMode ? ' is-editing' : ''}`}>
      <header className="ed-head">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/app'))}><Icon name="back" /></button>
        <div className="ed-title">
          <b>{T.label}</b>
          <small>{kit.ministry ? kit.name : 'Igreja'} · {fmt.label}</small>
        </div>
        <button type="button" className="icon-btn" aria-label="Desfazer" onClick={undo} disabled={!past.length}><Icon name="undo" /></button>
        <button type="button" className="icon-btn" aria-label="Refazer" onClick={redo} disabled={!future.length}><Icon name="redo" /></button>
        <div className="ed-head-actions">
          <button type="button" className={`btn btn-ghost${editMode ? ' on' : ''}`} onClick={() => { setEditMode(m => !m); setSel(null); }} aria-pressed={editMode}><Icon name={editMode ? 'check' : 'pencil'} size={18} />{editMode ? 'Concluir edição' : 'Editar na arte'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => setMore(true)}><Icon name="download" size={18} />Baixar</button>
          <button type="button" className="btn btn-wa" onClick={onSend} disabled={!!busy}><Icon name="wa" fill size={18} />{isMusic ? 'Enviar slides' : 'Enviar'}</button>
        </div>
      </header>

      <div className="ed-body">
        <div className="ed-stage-col">
          <div className="ed-stage" ref={stageRef}>
            <button type="button" className={`q-pill${problems ? ' warn' : ''}`} onClick={() => setShowChecks(s => !s)} aria-expanded={showChecks}>
              <Icon name={problems ? 'warn' : 'check'} size={16} />{problems ? `${problems} ${problems === 1 ? 'ajuste sugerido' : 'ajustes sugeridos'}` : 'Pronta para enviar'}
            </button>
            {showChecks && (
              <ul className="q-list">
                {checks.map((c, i) => <li key={i} className={c.ok ? 'ok' : 'warn'}><Icon name={c.ok ? 'check' : 'warn'} size={16} />{c.text}</li>)}
              </ul>
            )}
            <ArtFrame
              spec={spec} maxW={box.w} maxH={box.h} className="ed-art"
              editable={editMode} selected={sel} onSelect={setSel}
              onAdjust={(bid, a) => setAdjust(bid, a)}
              onPhotoTap={pickPhoto}
              guides={guides}
              onFit={(k, overflow) => { if (k !== fitInfo.k || overflow !== fitInfo.overflow) setFitInfo({ k, overflow }); }}
            />
            {isMusic && (
              <div className="pager">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSlide(Math.max(0, curSlide - 1))} disabled={curSlide <= 0}>Anterior</button>
                <span>Slide {curSlide + 1} de {nSlides}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSlide(Math.min(nSlides - 1, curSlide + 1))} disabled={curSlide >= nSlides - 1}>Próximo</button>
              </div>
            )}
            {editMode && (
              <div className="edit-bar" role="toolbar" aria-label="Editar o item selecionado">
                {!sel ? <p className="edit-tip">Toque num texto, na logo ou numa foto da arte. Arraste para mover; puxe a bolinha azul para aumentar.</p> : (
                  <>
                    {selFields.length > 0 && <button type="button" onClick={() => setTextSheet(true)}><Icon name="text" /><span>Texto</span></button>}
                    <button type="button" onClick={() => setAdjust(sel, { ...curAdj(sel), s: Math.max(0.3, +(curAdj(sel).s - 0.1).toFixed(2)) })}><Icon name="minus" /><span>Menor</span></button>
                    <button type="button" onClick={() => setAdjust(sel, { ...curAdj(sel), s: Math.min(3, +(curAdj(sel).s + 0.1).toFixed(2)) })}><Icon name="plus" /><span>Maior</span></button>
                    <button type="button" onClick={() => setAdjust(sel, { ...curAdj(sel), hidden: !curAdj(sel).hidden })}><Icon name={curAdj(sel).hidden ? 'eye' : 'eyeOff'} /><span>{curAdj(sel).hidden ? 'Mostrar' : 'Esconder'}</span></button>
                    <button type="button" onClick={() => commit(a => { const adjust = { ...a.adjust }; delete adjust[sel]; return { ...a, adjust }; })}><Icon name="reset" /><span>Original</span></button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <nav className="ed-rail" role="tablist" aria-label="Ajustar a arte">
          {TABS.map(([k, l, ic]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              <Icon name={ic} /><span>{l}</span>
            </button>
          ))}
        </nav>

        <div className="ed-panel">
          <h2 className="panel-title">{TAB_TITLE[tab]}</h2>
          <div className="tab-body" role="tabpanel">
            {tab === 'textos' && (
              <>
                {T.presets && (
                  <div className="presets">
                    <span className="lbl">Modelo de texto</span>
                    <div className="chips">
                      {T.presets.map(p => <button key={p.id} type="button" className="chip" aria-pressed={Object.entries(p.values).every(([k, v]) => art.fields[k] === v)} onClick={() => commit(a => ({ ...a, fields: { ...a.fields, ...p.values } }))}>{p.label}</button>)}
                    </div>
                  </div>
                )}
                <FieldList fields={T.fields} values={art.fields} onChange={setField} uid="ed" />
                <div className="spell">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={runSpell}><Icon name="spell" size={18} />Revisar português</button>
                  <span className="note" aria-live="polite">{spellState}</span>
                </div>
                {sugg && sugg.length > 0 && (
                  <ul className="sugg">
                    {sugg.map((s, i) => (
                      <li key={i}>
                        <small>{T.fields.find(f => f.k === s.field)?.label}: {s.message}</small>
                        <div><s>{s.bad}</s> → {s.replacements.map(r => <button key={r} type="button" className="chip" onClick={() => applySugg(s, r)}>{r || '(apagar)'}</button>)}
                          <button type="button" className="link-btn" onClick={() => setSugg(x => x?.filter(y => y !== s) || null)}>Ignorar</button></div>
                      </li>
                    ))}
                  </ul>
                )}
                {sugg && <p className="note credit">Revisão por <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a>.</p>}
                {T.batchField && (
                  <button type="button" className="batch-cta" onClick={() => setBatch(true)}>
                    <span className="q-emoji" aria-hidden="true">📚</span>
                    <span><b>Precisa de vários?</b><small>Cole a lista de nomes e saem todos os certificados de uma vez.</small></span>
                  </button>
                )}
              </>
            )}

            {tab === 'estilo' && (
              <div className="layout-grid">
                {T.layouts.map(l => (
                  <button key={l} type="button" className={`layout-opt${art.layout === l ? ' on' : ''}`} aria-pressed={art.layout === l} onClick={() => chooseLayout(l as LayoutId)}>
                    {LAYOUTS[l].photos > 0 && <span className="needs-photo"><Icon name="photo" size={14} />{LAYOUTS[l].photos > 1 ? `${LAYOUTS[l].photos} fotos` : 'com foto'}</span>}
                    <span className="thumb-stage mini"><ArtFrame spec={{ ...specOf(art, org, isMusic ? curSlide : undefined), layout: l, adjust: {}, photos: art.photos.some(Boolean) ? art.photos : SAMPLE_PHOTOS.slice(0, 3).map(s => samplePath(s.file)) }} maxW={104} maxH={110} /></span>
                    <b>{LAYOUTS[l].label}</b>
                    <small>{LAYOUTS[l].note}</small>
                  </button>
                ))}
              </div>
            )}

            {tab === 'formato' && (
              <div className="fmt-list">
                {formats.map(f => {
                  const F = getFormat(f, f === 'custom' ? custom : undefined);
                  const r = F.w / F.h;
                  return (
                    <button key={f} type="button" className={`fmt-opt${art.format === f ? ' on' : ''}`} aria-pressed={art.format === f} onClick={() => commit(a => ({ ...a, format: f as FormatId }))}>
                      <span className="fmt-shape"><i style={{ width: r >= 1 ? 40 : 40 * r, height: r >= 1 ? 40 / r : 40 }} /></span>
                      <span><b>{F.label}</b><small>{F.hint}</small></span>
                    </button>
                  );
                })}
                {art.format === 'custom' && (
                  <div className="custom-size card">
                    <div className="grid2">
                      <div className="field"><label htmlFor="cw">Largura</label><input id="cw" type="number" inputMode="decimal" min={1} value={custom.w} onChange={e => setCustom({ ...custom, w: Math.max(1, Math.min(custom.unit === 'cm' ? 500 : 6000, +e.target.value || 1)) })} /></div>
                      <div className="field"><label htmlFor="ch">Altura</label><input id="ch" type="number" inputMode="decimal" min={1} value={custom.h} onChange={e => setCustom({ ...custom, h: Math.max(1, Math.min(custom.unit === 'cm' ? 500 : 6000, +e.target.value || 1)) })} /></div>
                    </div>
                    <div className="chips" role="group" aria-label="Unidade">
                      <button type="button" className="chip" aria-pressed={custom.unit === 'px'} onClick={() => setCustom({ w: 1080, h: 1080, unit: 'px' })}>Pixels (tela)</button>
                      <button type="button" className="chip" aria-pressed={custom.unit === 'cm'} onClick={() => setCustom({ w: 100, h: 50, unit: 'cm' })}>Centímetros (impressão)</button>
                    </div>
                    <span className="lbl" style={{ marginTop: 12 }}>Sugestões</span>
                    <div className="chips">
                      {([['Faixa 3 × 1 m', { w: 300, h: 100, unit: 'cm' }], ['Banner 60 × 90 cm', { w: 60, h: 90, unit: 'cm' }], ['Panfleto A5', { w: 14.8, h: 21, unit: 'cm' }], ['Cartão 9 × 5 cm', { w: 9, h: 5, unit: 'cm' }], ['Capa do Facebook', { w: 1640, h: 624, unit: 'px' }], ['WhatsApp quadrado', { w: 1080, h: 1080, unit: 'px' }]] as [string, CustomSize][]).map(([l, c]) => (
                        <button key={l} type="button" className="chip" onClick={() => setCustom(c)}>{l}</button>
                      ))}
                    </div>
                  </div>
                )}
                {fmt.print && (
                  <label className="toggle"><input type="checkbox" checked={guides} onChange={e => setGuides(e.target.checked)} />Mostrar a margem segura de impressão</label>
                )}
              </div>
            )}

            {tab === 'cores' && (
              <div className="combo-list">
                {kit.combos.map((c, i) => {
                  const r = contrast(c.fg, c.bg);
                  return (
                    <button key={i} type="button" className={`combo-opt${art.combo === i ? ' on' : ''}`} aria-pressed={art.combo === i} onClick={() => commit(a => ({ ...a, combo: i }))}>
                      <span className="chipaa" style={{ background: c.bg, color: c.fg }}>Aa<i style={{ background: c.ac }} /></span>
                      <span><b>{c.n}</b><small>Leitura {fmtRatio(r)}</small></span>
                    </button>
                  );
                })}
                <p className="note">Só aparecem as combinações aprovadas na marca {kit.ministry ? `do ${kit.name}` : 'da igreja'}.</p>
                <ServiceHint kind="paleta" />
              </div>
            )}

            {tab === 'fotos' && (
              <div className="photos-tab">
                {photoAsk > 0 && slots > 0 && !Array.from({ length: slots }, (_, i) => art.photos[i]).every(Boolean) && (
                  <div className="photo-ask">
                    <Icon name="photo" />
                    <p><b>Esse estilo usa {slots > 1 ? `${slots} fotos` : 'uma foto'}.</b> Escolha do celular ou use uma das fotos de exemplo abaixo. Na arte, o espaço listrado mostra onde a foto entra.</p>
                  </div>
                )}
                {slots === 0 ? (
                  <>
                    <p className="muted">Este estilo é só com texto. Escolha um estilo com foto:</p>
                    <div className="chips">
                      {photoLayouts.map(l => <button key={l} type="button" className="chip" onClick={() => chooseLayout(l)}>{LAYOUTS[l].label}</button>)}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="slots">
                      {Array.from({ length: slots }, (_, i) => (
                        <div key={i} className="slot">
                          <span className="slot-img" style={art.photos[i] ? { backgroundImage: `url("${art.photos[i]}")` } : undefined}>{!art.photos[i] && <Icon name="photo" />}</span>
                          <div className="slot-actions">
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => pickPhoto(i)}>{art.photos[i] ? 'Trocar foto' : `Escolher foto${slots > 1 ? ` ${i + 1}` : ''}`}</button>
                            {art.photos[i] && <button type="button" className="btn btn-ghost btn-sm" onClick={() => commit(a => { const p = a.photos.slice(); p[i] = ''; return { ...a, photos: p }; })}>Tirar</button>}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="note">Fotos do celular são reduzidas para caber. Para impressão, prefira fotos com pelo menos 1800 px.</p>
                  </>
                )}
                <h3 className="lbl" style={{ marginTop: 16 }}>Fotos de exemplo</h3>
                <div className="samples">
                  {SAMPLE_PHOTOS.map(s => (
                    <button key={s.file} type="button" className="sample" style={{ backgroundImage: `url("${samplePath(s.file)}")` }} aria-label={`Usar a foto: ${s.alt}`}
                      onClick={() => { const empty = Math.max(0, Array.from({ length: Math.max(1, slots) }, (_, i) => i).find(i => !art.photos[i]) ?? 0); setPhoto(slots ? empty : 0, samplePath(s.file)); }} />
                  ))}
                </div>
              </div>
            )}

            {tab === 'marca' && (
              <div className="kit-pick">
                {org.kits.map(k => (
                  <button key={k.id} type="button" className={`kit-item${art.kitId === k.id ? ' on' : ''}`} aria-pressed={art.kitId === k.id} onClick={() => commit(a => ({ ...a, kitId: k.id, combo: Math.min(a.combo, k.combos.length - 1) }))}>
                    {k.logo ? <img src={k.logo} alt="" /> : <span className="kit-nologo">?</span>}
                    <span className="kit-txt"><b>{k.name}</b><small>{k.ministry ? `Ministério · ${k.ministry.area}` : 'Igreja'}</small></span>
                    <span className="kit-sw">{k.palette.slice(0, 4).map(p => <i key={p.h + p.n} style={{ background: p.h }} />)}</span>
                  </button>
                ))}
                <p className="note">A logo da igreja aparece sempre: nas artes de ministério, ela fica no cantinho.</p>
                <ServiceHint kind="ministerio" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ed-actions">
        <button type="button" className={`act${editMode ? ' on' : ''}`} onClick={() => { setEditMode(m => !m); setSel(null); }} aria-pressed={editMode}>
          <Icon name={editMode ? 'check' : 'pencil'} /><span>{editMode ? 'Concluir' : 'Editar'}</span>
        </button>
        <button type="button" className="btn btn-wa btn-lg send" onClick={onSend} disabled={!!busy}>
          <Icon name="wa" fill />{isMusic ? 'Enviar slides' : 'Enviar'}
        </button>
        <button type="button" className="act" onClick={() => setMore(true)}><Icon name="more" /><span>Mais</span></button>
      </div>

      <input ref={photoInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={async e => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        try { const r = await readImage(f, 1800); setPhoto(photoSlot.current, r.url); } catch { toast.show('Não consegui abrir essa foto.'); }
      }} />

      {/* Editar o texto do bloco tocado */}
      <Sheet open={textSheet && selFields.length > 0} onClose={() => setTextSheet(false)} title="Editar texto">
        {selFields.map((k, i) => {
          const f = T.fields.find(x => x.k === k)!;
          return <FieldInput key={k} f={f} uid="sheet" value={art.fields[k] || ''} onChange={v => setField(k, v)} autoFocus={i === 0} />;
        })}
        <div className="sheet-actions"><button className="btn btn-primary" type="button" onClick={() => setTextSheet(false)}>Pronto</button></div>
      </Sheet>

      {/* Enviar arte de impressão: imagem ou PDF */}
      <Sheet open={sendSheet} onClose={() => setSendSheet(false)} title="Enviar como?">
        <div className="sheet-actions">
          <button className="btn btn-wa btn-lg" type="button" onClick={() => { setSendSheet(false); sendImage(); }}><Icon name="wa" fill />Imagem (WhatsApp, redes)</button>
          <button className="btn btn-primary btn-lg" type="button" onClick={() => { setSendSheet(false); sendPDF(); }}>PDF para imprimir (A4)</button>
        </div>
      </Sheet>

      {/* Mais opções */}
      <Sheet open={more} onClose={() => setMore(false)} title="Mais opções">
        <div className="sheet-actions">
          <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); run('Gerando PNG…', async () => download(await toPNGFile(spec))); }}><Icon name="download" />Baixar imagem (PNG)</button>
          {!isMusic && <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); run('Montando o PDF…', async () => download(await toPDFFile([specOf(art, org)], baseName(spec)))); }}><Icon name="download" />Baixar PDF</button>}
          {isMusic && <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); const specs = musicSpecs(specOf(art, org)); run('Gerando os slides…', async () => download(await toZipFile(specs, specs.map((_, i) => `slide-${i + 1}`), slug(art.fields.titulo), (i, n) => setBusy(`Slide ${Math.min(i + 1, n)} de ${n}…`)))); }}><Icon name="download" />Todos os slides (ZIP de imagens)</button>}
          {isMusic && <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); run('Gerando o PowerPoint…', async () => download(await toPPTXFile(specOf(art, org)))); }}><Icon name="download" />Apresentação (PPTX)</button>}
          {T.batchField && <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); setBatch(true); }}><Icon name="copy" />Vários nomes de uma vez</button>}
          <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); runSpell(); }}><Icon name="spell" />Revisar português</button>
          <button className="btn btn-ghost" type="button" onClick={() => { setMore(false); saveArt(art); const c = duplicateArt(art.id); if (c) nav(`/app/arte/${c.id}`); }}><Icon name="copy" />Duplicar</button>
          <button className="btn btn-danger" type="button" onClick={() => { deleteArt(art.id); nav('/app/artes', { replace: true }); }}><Icon name="trash" />Apagar arte</button>
        </div>
      </Sheet>

      {batch && T.batchField && (
        <BatchSheet
          onClose={() => setBatch(false)}
          fieldLabel={T.fields.find(f => f.k === T.batchField)!.label}
          onRun={(names, kind) => {
            const base = specOf(art, org);
            const specs = names.map(n => ({ ...base, fields: { ...base.fields, [T.batchField!]: n } }));
            const progress = (i: number, n: number) => setBusy(`Gerando ${Math.min(i + 1, n)} de ${n}…`);
            setBatch(false);
            run('Começando…', async () => {
              const file = kind === 'pdf'
                ? await toPDFFile(specs, `${baseName(base)}-${names.length}-nomes`, progress)
                : await toZipFile(specs, names.map(slug), `${baseName(base)}-${names.length}-nomes`, progress);
              afterShare(await shareOrDownload([file], caption));
            });
          }}
        />
      )}

      {busy && <div className="busy" role="status"><span className="spin" />{busy}</div>}
      {toast.node}
    </div>
  );
}

function BatchSheet({ onClose, onRun, fieldLabel }: { onClose: () => void; onRun: (names: string[], kind: 'pdf' | 'zip') => void; fieldLabel: string }) {
  const [txt, setTxt] = useState('');
  const names = txt.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 200);
  return (
    <Sheet open onClose={onClose} title="Vários certificados de uma vez">
      <p className="muted">O texto, as assinaturas e a marca ficam iguais; só muda o campo <b>{fieldLabel.toLowerCase()}</b>.</p>
      <div className="field">
        <label htmlFor="batch-names"><span>Um nome por linha</span><span className="count">{names.length} {names.length === 1 ? 'nome' : 'nomes'}</span></label>
        <textarea id="batch-names" className="tall" value={txt} onChange={e => setTxt(e.target.value)} placeholder={'Ana Clara de Souza\nPedro Henrique Lima\nJúlia Martins'} spellCheck lang="pt-BR" />
        <span className="fhint">Dá para colar a lista direto do WhatsApp ou de uma planilha.</span>
      </div>
      <div className="sheet-actions">
        <button className="btn btn-primary btn-lg" type="button" disabled={!names.length} onClick={() => onRun(names, 'pdf')}>Um PDF com todos (para imprimir)</button>
        <button className="btn btn-ghost" type="button" disabled={!names.length} onClick={() => onRun(names, 'zip')}>Imagens separadas (ZIP)</button>
      </div>
    </Sheet>
  );
}
