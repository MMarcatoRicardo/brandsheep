import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { autoCombos, contrast, fmtRatio } from '../lib/color';
import { readImage } from '../lib/image';
import { kitFromPalette, provisionalLogo } from '../lib/palette';
import { TYPE } from '../lib/catalog';
import { samplePath } from '../lib/samples';
import { ArtFrame } from '../components/ArtView';
import PalettePicker from '../components/PalettePicker';
import { ServiceHint } from '../components/ServiceHint';
import { Icon, useToast } from '../components/ui';
import type { Kit } from '../lib/types';

/** Prévia grande da marca: três artes de verdade com o kit. */
export function BrandPreview({ kit, churchLogo }: { kit: Kit; churchLogo?: string | null }) {
  const c = kit.combos;
  const base = { kit, adjust: {}, churchLogo };
  return (
    <div className="brand-preview">
      <div className="bp-a"><ArtFrame spec={{ ...base, type: 'aviso', format: 'feed45', layout: 'moderno', combo: c[0], fields: TYPE.aviso.defaults, photos: [] }} maxW={210} maxH={262} /></div>
      <div className="bp-b"><ArtFrame spec={{ ...base, type: 'versiculo', format: 'story', layout: 'fundo', combo: c[1] || c[0], fields: TYPE.versiculo.defaults, photos: [samplePath('campo.webp')] }} maxW={150} maxH={266} /></div>
      <div className="bp-c"><ArtFrame spec={{ ...base, type: 'evento', format: 'feed', layout: 'cor', combo: c[2] || c[0], fields: { ...TYPE.evento.defaults, detalhes: '' }, photos: [] }} maxW={190} maxH={190} /></div>
    </div>
  );
}

export default function Brand() {
  const { kitId } = useParams();
  const { org, me, updateOrg } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const original = org?.kits.find(k => k.id === kitId) || null;
  const [k, setK] = useState<Kit | null>(original ? structuredClone(original) : null);
  const [err, setErr] = useState('');
  if (!org || !me || !k) return <div className="page"><p>Marca não encontrada. <Link to="/app/ajustes">Voltar aos ajustes</Link></p></div>;
  if (me.role !== 'admin') return <div className="page"><p>Só o admin muda a marca. <Link to="/app/ajustes">Voltar</Link></p></div>;

  const set = (patch: Partial<Kit>) => setK(x => (x ? { ...x, ...patch } : x));
  const churchLogo = org.kits[0]?.logo;

  const save = () => {
    if (!k.name.trim()) return setErr('Dê um nome para a marca.');
    if (k.combos.every(c => contrast(c.fg, c.bg) < 4.5)) return setErr('As combinações estão com leitura ruim. Escolha uma das paletas sugeridas.');
    updateOrg(o => ({ ...o, name: k.ministry ? o.name : k.name, kits: o.kits.map(x => (x.id === k.id ? k : x)) }));
    toast.show('Marca salva. As próximas artes já saem com ela.');
    setTimeout(() => nav('/app/ajustes'), 700);
  };
  const remove = () => { updateOrg(o => ({ ...o, kits: o.kits.filter(x => x.id !== k.id) })); nav('/app/ajustes'); };

  return (
    <div className="brand-page">
      <div className="row-head">
        <Link to="/app/ajustes" className="back-link"><Icon name="back" size={18} />Ajustes</Link>
      </div>
      <h1>{k.ministry ? 'Marca do ministério' : 'Marca da igreja'}</h1>
      <p className="muted lead">Toda arte nasce com esta marca: logo, nome e as cores aprovadas. Escolha uma sugestão; dá para ajustar depois.</p>

      <div className="brand-grid">
        <div className="brand-form">
          <section className="b-step">
            <span className="b-num">1</span>
            <div>
              <h2>Nome e logo</h2>
              {k.ministry && (
                <div className="field"><label htmlFor="b-area">Área</label><input id="b-area" value={k.ministry.area} maxLength={30} onChange={e => set({ ministry: { area: e.target.value } })} placeholder="Jovens, Mulheres, Kids…" /></div>
              )}
              <div className="field"><label htmlFor="b-name">Nome que aparece na arte</label><input id="b-name" value={k.name} maxLength={48} onChange={e => set({ name: e.target.value })} /></div>
              <div className="logo-drop">
                <span className="logo-big">{k.logo ? <img src={k.logo} alt="Logo atual" /> : <Icon name="photo" />}</span>
                <div>
                  <label className="btn btn-primary btn-sm">Enviar logo
                    <input className="sr-only" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={async e => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = await readImage(f, 900, true);
                      set({ logo: r.url });
                      setErr(r.w < 300 && f.type !== 'image/svg+xml' ? 'Essa logo é pequena. Se tiver uma maior (ou em SVG), ela sai mais nítida.' : '');
                    }} />
                  </label>
                  <button type="button" className="link-btn" onClick={() => set({ logo: provisionalLogo(k.ministry ? k.ministry.area : k.name, k.palette) })}>Não tenho logo: usar uma provisória</button>
                  <p className="fhint">PNG com fundo transparente ou SVG dá o melhor resultado.</p>
                </div>
              </div>
              {k.ministry && <p className="note">A logo da igreja continua aparecendo no cantinho das artes do ministério.</p>}
            </div>
          </section>

          <section className="b-step">
            <span className="b-num">2</span>
            <div>
              <h2>Cores</h2>
              <p className="muted">Escolha a paleta que tem mais a cara {k.ministry ? 'do ministério' : 'da igreja'}. As combinações de texto e fundo já vêm conferidas para leitura.</p>
              <PalettePicker kit={k} onPick={p => setK(x => (x ? kitFromPalette(x, p) : x))} />
              <details className="fine">
                <summary>Ajuste fino: escolher cor por cor</summary>
                <div className="palette-edit">
                  {k.palette.map((p, i) => (
                    <div key={i} className="sw-edit">
                      <label className="sw-color" style={{ background: p.h }}>
                        <span className="sr-only">Cor {p.n}</span>
                        <input type="color" value={p.h} onChange={e => set({ palette: k.palette.map((x, j) => (j === i ? { ...x, h: e.target.value.toUpperCase() } : x)) })} />
                      </label>
                      <input aria-label="Nome da cor" value={p.n} maxLength={20} onChange={e => set({ palette: k.palette.map((x, j) => (j === i ? { ...x, n: e.target.value } : x)) })} />
                      <button type="button" className="icon-btn" aria-label={`Remover ${p.n}`} onClick={() => set({ palette: k.palette.filter((_, j) => j !== i) })} disabled={k.palette.length <= 2}><Icon name="minus" size={16} /></button>
                    </div>
                  ))}
                </div>
                <div className="fine-actions">
                  {k.palette.length < 8 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set({ palette: [...k.palette, { n: 'Cor nova', h: '#888888' }] })}><Icon name="plus" size={16} />Cor</button>}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const c = autoCombos(k.palette); if (c.length) set({ combos: c }); else setErr('Com essas cores não há leitura boa. Inclua uma cor bem clara e uma bem escura.'); }}>Refazer as combinações</button>
                </div>
                <div className="combo-edit">
                  {k.combos.map((c, i) => {
                    const r = contrast(c.fg, c.bg);
                    return (
                      <div key={i} className="combo-row">
                        <span className="chipaa" style={{ background: c.bg, color: c.fg }}>Aa<i style={{ background: c.ac }} /></span>
                        <span className="combo-name">{c.n}</span>
                        <small className={r >= 4.5 ? 'ok' : 'bad'}>{fmtRatio(r)}{r < 4.5 ? ' · baixo' : ''}</small>
                        <button type="button" className="icon-btn" aria-label="Remover combinação" onClick={() => set({ combos: k.combos.filter((_, j) => j !== i) })} disabled={k.combos.length <= 1}><Icon name="minus" size={16} /></button>
                      </div>
                    );
                  })}
                </div>
              </details>
              <ServiceHint kind={k.ministry ? 'ministerio' : 'paleta'} />
            </div>
          </section>
        </div>

        <aside className="brand-side">
          <span className="lbl">Assim fica</span>
          <BrandPreview kit={k} churchLogo={k.ministry ? churchLogo : null} />
        </aside>
      </div>

      <div className="brand-save">
        {err && <p className="error">{err}</p>}
        {k.ministry && <button type="button" className="btn btn-danger" onClick={remove}>Remover ministério</button>}
        <button type="button" className="btn btn-primary btn-lg" onClick={save}>Salvar marca</button>
      </div>
      {toast.node}
    </div>
  );
}
