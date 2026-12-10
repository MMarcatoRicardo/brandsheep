import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { Icon, Sheep, Sheet } from '../components/ui';

export default function Shell() {
  const { org, me, session, switchUser, logout } = useStore();
  const [who, setWho] = useState(false);
  const nav = useNavigate();
  if (!org || !me) return null;
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/app" className="brand" aria-label="BrandSheep, início do portal">
          <Sheep />
          <span><b>BrandSheep</b><small>{org.name}</small></span>
        </NavLink>
        <nav className="side-nav" aria-label="Portal">
          <NavLink to="/app" end><Icon name="home" />Início</NavLink>
          <NavLink to="/app/criar"><Icon name="plus" />Criar</NavLink>
          <NavLink to="/app/artes"><Icon name="grid" />Minhas artes</NavLink>
          <NavLink to="/app/ajustes"><Icon name="gear" />Ajustes</NavLink>
          <Link to="/" className="to-site"><Icon name="site" />Site</Link>
        </nav>
        <Link to="/" className="icon-btn site-btn" aria-label="Voltar ao site da BrandSheep"><Icon name="site" /></Link>
        <button className="who" type="button" onClick={() => setWho(true)} aria-label={`Você está como ${me.name}. Trocar de pessoa`}>
          <span className="avatar">{me.name.replace(/^Pr\.\s*/, '').slice(0, 1)}</span>
          <span className="who-txt"><b>{me.name}</b><small>{me.role === 'admin' ? 'Admin' : 'Voluntário'}</small></span>
        </button>
      </header>
      {session?.demo && (
        <p className="demo-band">{org.id === 'org-demo' ? 'Modo demonstração: igreja fictícia.' : 'Versão de teste.'} Tudo fica salvo só neste aparelho. <Link to="/">Voltar ao site</Link></p>
      )}
      <main className="page">
        <Outlet />
      </main>
      <nav className="bottom-nav" aria-label="Portal">
        <NavLink to="/app" end><Icon name="home" /><span>Início</span></NavLink>
        <NavLink to="/app/artes"><Icon name="grid" /><span>Artes</span></NavLink>
        <NavLink to="/app/criar" className="fab" aria-label="Criar arte"><Icon name="plus" size={28} /></NavLink>
        <NavLink to="/app/ajustes"><Icon name="gear" /><span>Ajustes</span></NavLink>
        <button type="button" onClick={() => setWho(true)}><Icon name="users" /><span>Pessoa</span></button>
      </nav>

      <Sheet open={who} onClose={() => setWho(false)} title="Quem está usando?">
        <p className="note">Na demonstração você pode ver o portal como cada pessoa. O admin vê todas as artes e cuida da marca; o voluntário vê só as próprias artes.</p>
        <div className="who-list">
          {org.members.map(m => (
            <button key={m.id} type="button" className={`who-item${m.id === me.id ? ' on' : ''}`} onClick={() => { switchUser(m.id); setWho(false); }}>
              <span className="avatar">{m.name.replace(/^Pr\.\s*/, '').slice(0, 1)}</span>
              <span><b>{m.name}</b><small>{m.role === 'admin' ? 'Admin: marca, pessoas e todas as artes' : 'Voluntário: cria e vê as próprias artes'}</small></span>
              {m.id === me.id && <Icon name="check" />}
            </button>
          ))}
        </div>
        <div className="sheet-actions">
          <Link className="btn btn-ghost" to="/"><Icon name="site" size={18} />Ir para o site</Link>
          <button className="btn btn-ghost" type="button" onClick={async () => { await logout(); nav('/'); }}>Sair</button>
        </div>
      </Sheet>
    </div>
  );
}
