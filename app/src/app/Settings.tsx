import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { autoCombos } from '../lib/color';
import { monogram, uid } from '../lib/demo';
import { MINISTRY_PRESETS, presetById } from '../lib/palette';
import { ServiceHint } from '../components/ServiceHint';
import { Icon, Sheet, useToast } from '../components/ui';
import type { Kit, Role } from '../lib/types';

const PLAN_LABEL = { semente: 'Semente (grátis)', essencial: 'Essencial', ministerio: 'Ministério', rede: 'Rede' };

export default function Settings() {
  const { org, me, updateOrg, resetDemo, logout, session } = useStore();
  const [person, setPerson] = useState(false);
  const toast = useToast();
  const nav = useNavigate();
  if (!org || !me) return null;
  const admin = me.role === 'admin';

  const addMinistry = () => {
    const used = org.kits.map(k => k.ministry?.area);
    const m = MINISTRY_PRESETS.find(x => !used.includes(x.area)) || { area: 'Ministério', preset: 'tradicional' };
    const p = presetById(m.preset).palette;
    const kit: Kit = { id: uid(), name: `Ministério de ${m.area}`, ministry: { area: m.area }, logo: monogram(m.area[0], p[0].h, '#FFFFFF', p[1]?.h || '#FFFFFF', 'drop'), palette: p, combos: autoCombos(p) };
    updateOrg(o => ({ ...o, kits: [...o.kits, kit] }));
    nav(`/app/marca/${kit.id}`);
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
            <button key={k.id} type="button" className="kit-item" onClick={() => admin && nav(`/app/marca/${k.id}`)} disabled={!admin}>
              {k.logo ? <img src={k.logo} alt="" /> : <span className="kit-nologo">?</span>}
              <span className="kit-txt"><b>{k.name}</b><small>{k.ministry ? `Ministério · ${k.ministry.area}` : 'Kit da igreja'}</small></span>
              <span className="kit-sw">{k.palette.slice(0, 5).map(p => <i key={p.h + p.n} style={{ background: p.h }} />)}</span>
            </button>
          ))}
        </div>
        {admin && (
          <div className="set-row">
            <button className="btn btn-ghost" type="button" onClick={addMinistry}><Icon name="plus" size={18} />Adicionar ministério</button>
            <button className="btn btn-ghost" type="button" onClick={() => nav('/comecar')}><Icon name="reset" size={18} />Configuração guiada</button>
          </div>
        )}
        <ServiceHint kind="paleta" />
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


      <InvitePerson open={person} onClose={() => setPerson(false)} onAdd={(name, email, role) => {
        updateOrg(o => ({ ...o, members: [...o.members, { id: uid(), name, email, role }] }));
        setPerson(false);
        toast.show(`${name} entrou na equipe. Na versão com login, recebe um convite por e-mail.`);
      }} />
      {toast.node}
    </div>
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
