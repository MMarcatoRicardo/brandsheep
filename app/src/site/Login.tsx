import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { Icon, Sheep } from '../components/ui';

export default function Login() {
  const { enterDemo, session } = useStore();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [mode, setMode] = useState<'entrar' | 'criar'>('entrar');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { document.title = 'Entrar | BrandSheep'; }, []);

  const demo = async () => { await enterDemo(); nav(loc.state?.from || '/app', { replace: true }); };

  return (
    <div className="login">
      <Link to="/" className="back-link"><Icon name="back" size={18} />Voltar ao site</Link>
      <div className="login-card">
        <Sheep className="login-sheep" />
        <h1>{mode === 'entrar' ? 'Entrar no portal' : 'Criar conta da igreja'}</h1>
        {session && <p className="note">Você já está na demonstração. <Link to="/app">Continuar</Link></p>}

        <button type="button" className="btn btn-hay btn-lg wide" onClick={demo}>Entrar na demonstração</button>
        <p className="note center">Igreja fictícia, sem cadastro. Tudo fica salvo só neste aparelho.</p>

        <div className="or"><span>ou com e-mail</span></div>
        <form onSubmit={e => {
          e.preventDefault();
          if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg('Digite um e-mail válido.');
          if (pass.length < 8) return setMsg('A senha precisa de pelo menos 8 caracteres.');
          setMsg('As contas de verdade chegam na próxima versão (com banco de dados e recuperação de senha). Por enquanto, use a demonstração acima.');
        }} noValidate>
          <div className="field"><label htmlFor="l-email">E-mail</label><input id="l-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div className="field"><label htmlFor="l-pass">Senha</label><input id="l-pass" type="password" autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'} value={pass} onChange={e => setPass(e.target.value)} /></div>
          {msg && <p className="note login-msg" role="alert">{msg}</p>}
          <button type="submit" className="btn btn-primary btn-lg wide">{mode === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
        </form>
        <button type="button" className="link-btn" onClick={() => { setMode(m => (m === 'entrar' ? 'criar' : 'entrar')); setMsg(''); }}>
          {mode === 'entrar' ? 'Primeira vez? Criar conta da igreja' : 'Já tenho conta'}
        </button>
      </div>
    </div>
  );
}
