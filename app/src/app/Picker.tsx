import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GROUPS, TYPES } from '../lib/catalog';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Picker() {
  const [q, setQ] = useState('');
  const list = TYPES.filter(t => !q || norm(t.label + ' ' + t.desc).includes(norm(q)));
  return (
    <div className="picker">
      <h1>Que arte você quer fazer?</h1>
      <div className="field search">
        <label htmlFor="busca" className="sr-only">Buscar tipo de arte</label>
        <input id="busca" type="search" placeholder="Buscar: batismo, Natal, escala…" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      {GROUPS.map(([g, label]) => {
        const items = list.filter(t => t.group === g);
        if (!items.length) return null;
        return (
          <section key={g} className="pick-group">
            <h2>{label}</h2>
            <div className="pick-grid">
              {items.map(t => (
                <Link key={t.id} to={`/app/nova/${t.id}`} className="pick-card">
                  <span className="q-emoji" aria-hidden="true">{t.emoji}</span>
                  <span><b>{t.label}</b><small>{t.desc}</small></span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!list.length && <p className="muted">Nada com “{q}”. Tente “aviso” ou “certificado”.</p>}
    </div>
  );
}
