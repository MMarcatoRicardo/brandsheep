import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SERVICE, SERVICES } from '../lib/services';
import { samplePath } from '../lib/samples';
import { SheepArt } from '../components/SheepArt';
import { Icon, Sheep } from '../components/ui';
import NotFound from './NotFound';

export default function Service() {
  const { slug } = useParams();
  const s = slug ? SERVICE[slug] : undefined;
  useEffect(() => { if (s) document.title = `${s.name} | BrandSheep`; }, [s]);
  if (!s) return <NotFound />;
  const mail = `mailto:contato@brandsheep.com.br?subject=${encodeURIComponent(`Proposta: ${s.name}`)}&body=${encodeURIComponent('Olá! Sou da igreja ____ (cidade ____) e quero saber mais sobre ' + s.name.toLowerCase() + '.')}`;
  return (
    <div className="site svc-page">
      <header className="s-top">
        <div className="wrap s-top-in">
          <Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b><small>Serviços</small></span></Link>
          <Link to="/#servicos" className="back-link"><Icon name="back" size={18} />Voltar ao site</Link>
          <div className="s-top-cta"><a className="btn btn-primary btn-sm" href={mail}>Pedir proposta</a></div>
        </div>
      </header>

      <section className="sv-hero">
        <div className="wrap sv-hero-in">
          <div>
            <p className="s-kicker">{s.name}</p>
            <h1>{s.title}</h1>
            <p className="s-lead">{s.lead}</p>
            <p className="sv-price">{s.price}</p>
            <div className="s-ctas">
              <a className="btn btn-lg btn-primary" href={mail}>Pedir proposta</a>
              <Link className="btn btn-lg btn-ghost" to="/entrar">Conhecer o portal</Link>
            </div>
          </div>
          <figure className="sv-photo"><img src={samplePath(s.photo)} alt={s.photoAlt} /><SheepArt className="sv-peek" /></figure>
        </div>
      </section>

      <section className="sv-items">
        <div className="wrap">
          <h2>O que entra</h2>
          <ul className="sheep-list">
            {s.items.map(i => <li key={i}><SheepArt className="sl-sheep" />{i}</li>)}
          </ul>
        </div>
      </section>

      <section className="sv-steps">
        <div className="wrap">
          <h2>Como funciona</h2>
          <ol className="fence-steps">
            {s.steps.map(([t, d], i) => (
              <li key={t}><span className="fs-post">{i + 1}</span><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sv-more">
        <div className="wrap">
          <h2>Outros serviços</h2>
          <div className="svc-mag small">
            {SERVICES.filter(x => x.slug !== s.slug).map((x, i) => (
              <Link key={x.slug} to={`/servicos/${x.slug}`} className={`svc-tile t${i + 1}`} style={{ backgroundImage: `url("${samplePath(x.photo)}")` }}>
                <span className="svc-tile-in"><small>{x.short}</small><b>{x.name}</b><span className="svc-go">Ver serviço <Icon name="back" size={14} /></span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="s-foot">
        <div className="wrap s-foot-in">
          <div><Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b><small>Comunicação criativa para igrejas</small></span></Link><p>Curitiba, PR · <a href="mailto:contato@brandsheep.com.br">contato@brandsheep.com.br</a></p></div>
          <div><b>Portal</b><Link to="/entrar">Entrar</Link><Link to="/comecar">Configurar minha igreja</Link></div>
          <div><b>Serviços</b>{SERVICES.map(x => <Link key={x.slug} to={`/servicos/${x.slug}`}>{x.name}</Link>)}</div>
        </div>
      </footer>
    </div>
  );
}
