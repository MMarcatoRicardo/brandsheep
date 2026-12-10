import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { TYPE } from '../lib/catalog';
import { artTitle, specOf, upcomingDates } from '../lib/spec';
import { ArtFrame } from '../components/ArtView';
import { Icon, timeAgo } from '../components/ui';

const QUICK = ['certificado', 'aviso', 'culto', 'versiculo', 'aniversariantes', 'musica'];

export default function Home() {
  const { org, me, visibleArts } = useStore();
  if (!org || !me) return null;
  const first = me.name.replace(/^Pr\.\s*/, '').split(' ')[0];
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  const dates = upcomingDates();
  const recent = visibleArts.slice(0, 8);
  const ministries = org.kits.filter(k => k.ministry);

  return (
    <div className="home">
      <section className="hello">
        <p className="muted">{hello}, {first}</p>
        <h1>O que vamos criar hoje?</h1>
      </section>

      <section className="quick" aria-label="Criar rápido">
        {QUICK.map(id => (
          <Link key={id} to={`/app/nova/${id}`} className={`quick-card q-${id}`}>
            <span className="q-emoji" aria-hidden="true">{TYPE[id].emoji}</span>
            <b>{TYPE[id].label}</b>
            <small>{TYPE[id].desc}</small>
          </Link>
        ))}
        <Link to="/app/criar" className="quick-card q-all">
          <span className="q-emoji" aria-hidden="true">＋</span>
          <b>Ver todos</b>
          <small>{Object.keys(TYPE).length} tipos de arte</small>
        </Link>
      </section>

      {dates.length > 0 && (
        <section className="soon">
          <h2>Datas chegando</h2>
          <div className="soon-list">
            {dates.map(d => (
              <Link key={d.preset + d.date.getFullYear()} to={`/app/nova/datas?preset=${d.preset}`} className="soon-item">
                <span className="soon-day"><b>{d.date.getDate()}</b><small>{d.date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</small></span>
                <span><b>{d.label}</b><small>{d.days === 0 ? 'é hoje' : d.days === 1 ? 'amanhã' : `daqui a ${d.days} dias`}</small></span>
                <span className="soon-go">Criar arte <Icon name="plus" size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="recent">
        <div className="row-head">
          <h2>{me.role === 'admin' ? 'Últimas artes da igreja' : 'Suas últimas artes'}</h2>
          <Link to="/app/artes" className="link">Ver todas</Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty card">
            <p><b>Nenhuma arte ainda.</b></p>
            <p className="muted">Comece por um aviso ou um versículo: leva menos de um minuto.</p>
            <Link className="btn btn-primary" to="/app/nova/aviso">Criar o primeiro aviso</Link>
          </div>
        ) : (
          <div className="strip">
            {recent.map(a => (
              <Link key={a.id} to={`/app/arte/${a.id}`} className="strip-item">
                <span className="thumb-stage"><ArtFrame spec={specOf(a, org)} maxW={132} maxH={150} /></span>
                <b>{artTitle(a)}</b>
                <small>{TYPE[a.type]?.label} · {timeAgo(a.updatedAt)}</small>
              </Link>
            ))}
          </div>
        )}
      </section>

      {me.role === 'admin' && (
        <section className="kits-card card">
          <div className="kit-logos">
            {org.kits.slice(0, 5).map(k => k.logo && <img key={k.id} src={k.logo} alt="" />)}
          </div>
          <div>
            <b>Kit da igreja{ministries.length ? ` e ${ministries.length} ministérios` : ''}</b>
            <p className="muted">Logo, cores e combinações de cada um. Toda arte já nasce com a marca certa.</p>
          </div>
          <Link to="/app/ajustes" className="btn btn-ghost btn-sm">Ajustar</Link>
        </section>
      )}
    </div>
  );
}
