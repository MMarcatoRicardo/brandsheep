import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { TYPE } from '../lib/catalog';
import { artTitle, specOf } from '../lib/spec';
import { ArtFrame } from '../components/ArtView';
import { Icon, Sheet, timeAgo, useToast } from '../components/ui';
import type { Art } from '../lib/types';

export default function Gallery() {
  const { org, me, visibleArts, duplicateArt, deleteArt } = useStore();
  const [filter, setFilter] = useState('todas');
  const [kit, setKit] = useState('todos');
  const [menu, setMenu] = useState<Art | null>(null);
  const nav = useNavigate();
  const toast = useToast();
  if (!org || !me) return null;

  const types = Array.from(new Set(visibleArts.map(a => a.type)));
  const list = visibleArts.filter(a => (filter === 'todas' || a.type === filter) && (kit === 'todos' || a.kitId === kit));
  const author = (id: string) => org.members.find(m => m.id === id)?.name || 'Alguém';

  return (
    <div className="gallery">
      <div className="row-head">
        <h1>{me.role === 'admin' ? 'Artes da igreja' : 'Minhas artes'}</h1>
        <Link to="/app/criar" className="btn btn-primary btn-sm"><Icon name="plus" size={18} />Nova</Link>
      </div>
      {me.role === 'admin' && <p className="muted">Como admin, você vê as artes de todo mundo. Voluntários veem só as próprias.</p>}

      <div className="chips" role="group" aria-label="Filtrar por tipo">
        <button type="button" className="chip" aria-pressed={filter === 'todas'} onClick={() => setFilter('todas')}>Todas</button>
        {types.map(t => <button key={t} type="button" className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}>{TYPE[t]?.label}</button>)}
      </div>
      {org.kits.length > 1 && (
        <div className="chips" role="group" aria-label="Filtrar por marca" style={{ marginTop: 8 }}>
          <button type="button" className="chip" aria-pressed={kit === 'todos'} onClick={() => setKit('todos')}>Todas as marcas</button>
          {org.kits.map(k => <button key={k.id} type="button" className="chip" aria-pressed={kit === k.id} onClick={() => setKit(k.id)}>{k.ministry ? k.ministry.area : 'Igreja'}</button>)}
        </div>
      )}

      {list.length === 0 ? (
        <div className="empty card" style={{ marginTop: 18 }}>
          <p><b>Nada por aqui ainda.</b></p>
          <Link className="btn btn-primary" to="/app/criar">Criar uma arte</Link>
        </div>
      ) : (
        <div className="g-grid">
          {list.map(a => (
            <article key={a.id} className="g-item">
              <Link to={`/app/arte/${a.id}`} className="thumb-stage" aria-label={`Abrir ${artTitle(a)}`}>
                <ArtFrame spec={specOf(a, org)} maxW={180} maxH={200} />
              </Link>
              <div className="g-meta">
                <div>
                  <b>{artTitle(a)}</b>
                  <small>{TYPE[a.type]?.label} · {timeAgo(a.updatedAt)}{me.role === 'admin' ? ` · ${author(a.authorId)}` : ''}</small>
                </div>
                <button type="button" className="icon-btn" aria-label={`Opções de ${artTitle(a)}`} onClick={() => setMenu(a)}><Icon name="more" /></button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu ? artTitle(menu) : ''}>
        <div className="sheet-actions">
          <button className="btn btn-primary" type="button" onClick={() => { if (menu) nav(`/app/arte/${menu.id}`); }}><Icon name="pencil" />Abrir e editar</button>
          <button className="btn btn-ghost" type="button" onClick={() => { if (!menu) return; const c = duplicateArt(menu.id); setMenu(null); if (c) nav(`/app/arte/${c.id}`); }}><Icon name="copy" />Duplicar</button>
          <button className="btn btn-danger" type="button" onClick={() => { if (!menu) return; deleteArt(menu.id); setMenu(null); toast.show('Arte apagada.'); }}><Icon name="trash" />Apagar</button>
        </div>
      </Sheet>
      {toast.node}
    </div>
  );
}
