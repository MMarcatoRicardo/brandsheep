import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { autoCombos, contrast, fmtRatio } from '../lib/color';
import { monogram, uid } from '../lib/demo';
import { readImage } from '../lib/image';
import { TYPE } from '../lib/catalog';
import { ArtFrame } from '../components/ArtView';
import { Icon, Sheet, useToast } from '../components/ui';
import type { Kit, Role } from '../lib/types';

const PLAN_LABEL = { semente: 'Semente (grátis)', essencial: 'Essencial', ministerio: 'Ministério', rede: 'Rede' };

export default function Settings() {
  const { org, me, updateOrg, resetDemo, logout, session } = useStore();
  const [editing, setEditing] = useState<Kit | null>(null);
  const [person, setPerson] = useState(false);
  const toast = useToast();
  const nav = useNavigate();
  if (!org || !me) return null;
  const admin = me.role === 'admin';

  const saveKit = (k: Kit) => {
    updateOrg(o => {
      const exists = o.kits.some(x => x.id === k.id);
      const kits = exists ? o.kits.map(x => (x.id === k.id ? k : x)) : [...o.kits, k];
      return { ...o, kits, name: k.ministry ? o.name : k.name };
    });
    setEditing(null);
    toast.show('Marca salva. As artes já usam o kit novo.');
  };
  const removeKit = (id: string) => {
    updateOrg(o => ({ ...o, kits: o.kits.filter(k => k.id !== id) }));
    setEditing(null);
    toast.show('Ministério removido.');
  };
  const newMinistry = (): Kit => {
    const base = org.kits[0];
    return { id: uid(), name: 'Novo ministério', ministry: { area: 'Ministério' }, logo: monogram('M', base.palette[0]?.h || '#1F3B4D', '#FFFFFF', base.palette[2]?.h || '#C8963E'), palette: base.palette.map(p => ({ ...p })), combos: base.combos.map(c => ({ ...c })) };
  };

  return (
    <div className="settings">
      <h1>Ajustes</h1>
      {!admin && <p className="card note">Você está como <b>voluntário</b>. Só o admin muda a marca e as pessoas. Troque de pessoa no menu para ver como admin.</p>}

      <section className="set-sec">
        <h2>Marcas</h2>
        <p className="muted">A marca da igreja e a de cada ministério: logo, cores e combinações aprovadas. Ao criar uma arte, a pessoa escolhe para quem ela é.</p>
        <div className="kit-list">
          {org.kits.map(k => (
            <button key={k.id} type="button" className="kit-item" onClick={() => admin && setEditing(structuredClone(k))} disabled={!admin}>
              {k.logo ? <img src={k.logo} alt="" /> : <span className="kit-nologo">?</span>}
              <span className="kit-txt"><b>{k.name}</b><small>{k.ministry ? `Ministério · ${k.ministry.area}` : 'Kit da igreja'}</small></span>
              <span className="kit-sw">{k.palette.slice(0, 5).map(p => <i key={p.h + p.n} style={{ background: p.h }} />)}</span>
            </button>
          ))}
        </div>
        {admin && <button className="btn btn-ghost" type="button" onClick={() => setEditing(newMinistry())}><Icon name="plus" size={18} />Adicionar ministério</button>}
      </section>

      <section className="set-sec">
        <h2>Pessoas</h2>
        <ul className="people">
          {org.members.map(m => (
            <li key={m.id}>
              <span className="avatar">{m.name.replace(/^Pr\.\s*/, '').slice(0, 1)}</span>
              <span className="p-txt"><b>{m.name}</b><small>{m.email}</small></span>
              {admin && m.id !== me.id ? (
                <select aria-label={`Papel de ${m.name}`} value={m.role} onChange={e => updateOrg(o => ({ ...o, members: o.members.map(x => (x.id === m.id ? { ...x, role: e.target.value as Role } : x)) }))}>
                  <option value="admin">Admin</option>
                  <option value="voluntario">Voluntário</option>
                </select>
              ) : <span className="role-tag">{m.role === 'admin' ? 'Admin' : 'Voluntário'}</span>}
            </li>
          ))}
        </ul>
        {admin && <button className="btn btn-ghost" type="button" onClick={() => setPerson(true)}><Icon name="plus" size={18} />Convidar pessoa</button>}
      </section>

      <section className="set-sec">
        <h2>Plano</h2>
        <div className="card plan-now">
          <div><b>{PLAN_LABEL[org.plan]}</b><p className="muted">Na demonstração todos os recursos estão liberados. Cobrança chega na próxima fase.</p></div>
          <a className="btn btn-ghost btn-sm" href={`${import.meta.env.BASE_URL}#planos`}>Ver planos</a>
        </div>
      </section>

      <section className="set-sec">
        <h2>Conta</h2>
        <div className="sheet-actions" style={{ marginTop: 0 }}>
          {session?.demo && <button className="btn btn-ghost" type="button" onClick={async () => { await resetDemo(); toast.show('Demonstração reiniciada.'); }}><Icon name="reset" size={18} />Recomeçar a demonstração</button>}
          <button className="btn btn-ghost" type="button" onClick={async () => { await logout(); nav('/'); }}>Sair</button>
        </div>
      </section>

      {editing && <KitEditor kit={editing} onClose={() => setEditing(null)} onSave={saveKit} onRemove={editing.ministry && org.kits.some(k => k.id === editing.id) ? () => removeKit(editing.id) : undefined} />}

      <InvitePerson open={person} onClose={() => setPerson(false)} onAdd={(name, email, role) => {
        updateOrg(o => ({ ...o, members: [...o.members, { id: uid(), name, email, role }] }));
        setPerson(false);
        toast.show(`${name} entrou na equipe. Na versão com login, recebe um convite por e-mail.`);
      }} />
      {toast.node}
    </div>
  );
}

function KitEditor({ kit, onClose, onSave, onRemove }: { kit: Kit; onClose: () => void; onSave: (k: Kit) => void; onRemove?: () => void }) {
  const [k, setK] = useState<Kit>(kit);
  const [err, setErr] = useState('');
  const set = (patch: Partial<Kit>) => setK(x => ({ ...x, ...patch }));
  const sample = { type: 'aviso', format: 'feed' as const, layout: 'moderno' as const, combo: k.combos[0] || { n: '', bg: '#fff', fg: '#000', ac: '#888' }, kit: k, fields: TYPE.aviso.defaults, photos: [], adjust: {} };

  return (
    <Sheet open onClose={onClose} title={k.ministry ? 'Marca do ministério' : 'Marca da igreja'}>
      <div className="kit-editor">
        <div className="kit-preview">
          {k.combos.slice(0, 3).map((c, i) => <ArtFrame key={i} spec={{ ...sample, combo: c }} maxW={104} maxH={104} />)}
        </div>
        {k.ministry && (
          <div className="field">
            <label htmlFor="k-area">Área do ministério</label>
            <input id="k-area" value={k.ministry.area} maxLength={30} onChange={e => set({ ministry: { area: e.target.value } })} placeholder="Jovens, Mulheres, Kids…" />
          </div>
        )}
        <div className="field">
          <label htmlFor="k-name">Nome que aparece na arte</label>
          <input id="k-name" value={k.name} maxLength={48} onChange={e => set({ name: e.target.value })} />
        </div>
        <div className="field">
          <span className="lbl">Logo</span>
          <div className="logo-row">
            <span className="logo-thumb">{k.logo ? <img src={k.logo} alt="Logo atual" /> : '—'}</span>
            <label className="btn btn-ghost btn-sm">Enviar logo
              <input className="sr-only" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={async e => {
                const f = e.target.files?.[0];
                if (!f) return;
                const r = await readImage(f, 900, true);
                set({ logo: r.url });
                setErr(r.w < 300 && f.type !== 'image/svg+xml' ? 'Essa logo é pequena (menos de 300 px). Se tiver, envie uma maior ou em SVG.' : '');
              }} />
            </label>
          </div>
          <span className="fhint">PNG com fundo transparente ou SVG dá o melhor resultado.</span>
          {err && <span className="error">{err}</span>}
        </div>

        <div className="field">
          <span className="lbl">Paleta</span>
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
          {k.palette.length < 8 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set({ palette: [...k.palette, { n: 'Cor nova', h: '#888888' }] })}><Icon name="plus" size={16} />Cor</button>}
        </div>

        <div className="field">
          <span className="lbl">Combinações aprovadas <button type="button" className="link-btn" onClick={() => { const c = autoCombos(k.palette); if (c.length) set({ combos: c }); else setErr('Nenhuma combinação legível com essa paleta. Inclua uma cor bem clara e uma bem escura.'); }}>Gerar a partir da paleta</button></span>
          <span className="fhint">Fundo, texto e destaque. Só aparecem para quem cria as combinações com leitura boa (contraste 4,5:1 ou mais).</span>
          <div className="combo-edit">
            {k.combos.map((c, i) => {
              const r = contrast(c.fg, c.bg);
              const pick = (key: 'bg' | 'fg' | 'ac', label: string) => (
                <label>{label}
                  <select value={c[key]} onChange={e => set({ combos: k.combos.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)) })}>
                    {k.palette.map(p => <option key={p.h + p.n} value={p.h}>{p.n}</option>)}
                    {!k.palette.some(p => p.h === c[key]) && <option value={c[key]}>{c[key]}</option>}
                  </select>
                </label>
              );
              return (
                <div key={i} className="combo-row">
                  <span className="chipaa" style={{ background: c.bg, color: c.fg }}>Aa<i style={{ background: c.ac }} /></span>
                  <div className="combo-picks">{pick('bg', 'Fundo')}{pick('fg', 'Texto')}{pick('ac', 'Destaque')}</div>
                  <small className={r >= 4.5 ? 'ok' : 'bad'}>{fmtRatio(r)}{r < 4.5 ? ' · baixo' : ''}</small>
                  <button type="button" className="icon-btn" aria-label="Remover combinação" onClick={() => set({ combos: k.combos.filter((_, j) => j !== i) })} disabled={k.combos.length <= 1}><Icon name="minus" size={16} /></button>
                </div>
              );
            })}
          </div>
          {k.combos.length < 6 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set({ combos: [...k.combos, { n: 'Nova', bg: k.palette[0].h, fg: k.palette[1]?.h || '#000000', ac: k.palette[2]?.h || k.palette[0].h }] })}><Icon name="plus" size={16} />Combinação</button>}
        </div>

        <div className="sheet-actions">
          <button className="btn btn-primary" type="button" onClick={() => {
            const bad = k.combos.filter(c => contrast(c.fg, c.bg) < 4.5);
            if (!k.name.trim()) return setErr('Dê um nome para a marca.');
            if (bad.length === k.combos.length) return setErr('Todas as combinações estão com leitura ruim. Ajuste o texto ou o fundo.');
            onSave({ ...k, combos: k.combos.map((c, i) => ({ ...c, n: c.n === 'Nova' ? `Combinação ${i + 1}` : c.n })) });
          }}>Salvar marca</button>
          {onRemove && <button className="btn btn-danger" type="button" onClick={onRemove}>Remover ministério</button>}
        </div>
      </div>
    </Sheet>
  );
}

function InvitePerson({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (n: string, e: string, r: Role) => void }) {
  const [n, setN] = useState('');
  const [e, setE] = useState('');
  const [r, setR] = useState<Role>('voluntario');
  const [err, setErr] = useState('');
  return (
    <Sheet open={open} onClose={onClose} title="Convidar pessoa">
      <div className="field"><label htmlFor="i-n">Nome</label><input id="i-n" value={n} onChange={x => setN(x.target.value)} autoComplete="name" /></div>
      <div className="field"><label htmlFor="i-e">E-mail</label><input id="i-e" type="email" value={e} onChange={x => setE(x.target.value)} autoComplete="email" inputMode="email" /></div>
      <div className="field">
        <label htmlFor="i-r">Papel</label>
        <select id="i-r" value={r} onChange={x => setR(x.target.value as Role)}>
          <option value="voluntario">Voluntário: cria artes e vê as próprias</option>
          <option value="admin">Admin: cuida da marca, das pessoas e vê todas as artes</option>
        </select>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="sheet-actions">
        <button className="btn btn-primary" type="button" onClick={() => {
          if (!n.trim() || !/^\S+@\S+\.\S+$/.test(e)) return setErr('Preencha o nome e um e-mail válido.');
          onAdd(n.trim(), e.trim(), r); setN(''); setE(''); setErr('');
        }}>Adicionar</button>
      </div>
    </Sheet>
  );
}
