import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { ArtFrame } from '../components/ArtView';
import { SheepArt } from '../components/SheepArt';
import { Icon, Sheep } from '../components/ui';
import { TYPE } from '../lib/catalog';
import { demoOrg } from '../lib/demo';
import { samplePath } from '../lib/samples';

const ORG = demoOrg();
const K = ORG.kits[0];

export default function Login() {
  const { enterDemo, session } = useStore();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { document.title = 'Entrar | BrandSheep'; }, []);

  const demo = async () => { await enterDemo(); nav(loc.state?.from || '/app', { replace: true }); };
  const art = (type: string, layout: string, format: string, combo: number, photo?: string) => ({
    type, layout: layout as never, format: format as never, combo: K.combos[combo], kit: K, fields: TYPE[type].defaults, photos: photo ? [samplePath(photo)] : [], adjust: {},
  });

  return (
    <div className="login">
      <aside className="login-side" style={{ backgroundImage: `url("${samplePath('templo.webp')}")` }}>
        <Link to="/" className="brand on-dark"><Sheep /><span><b>BrandSheep</b><small>Voltar ao site</small></span></Link>
        <div className="ls-copy">
          <h2>Que bom ter você de volta ao rebanho.</h2>
          <p>A marca da igreja já está aqui. Escolha a arte, preencha e envie.</p>
        </div>
        <div className="ls-arts" aria-hidden="true">
          <div className="la a1"><ArtFrame spec={art('versiculo', 'tipografico', 'feed45', 1)} maxW={170} maxH={212} /></div>
          <div className="la a2"><ArtFrame spec={art('culto', 'fundo', 'story', 1, 'pregador.webp')} maxW={140} maxH={250} /></div>
          <div className="la a3"><ArtFrame spec={art('aniversariantes', 'moderno', 'feed', 2)} maxW={160} maxH={160} /></div>
        </div>
        <SheepArt className="ls-sheep" />
      </aside>

      <main className="login-main">
        <Link to="/" className="back-link mobile-only"><Icon name="back" size={18} />Voltar ao site</Link>
        <div className="login-box">
          <h1>Entrar</h1>
          <p className="muted">Use o e-mail da sua conta na igreja.</p>
          {session && <p className="login-msg">Você já está dentro. <Link to="/app">Continuar para o portal</Link></p>}
          <form onSubmit={e => {
            e.preventDefault();
            if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg('Digite um e-mail válido.');
            if (pass.length < 8) return setMsg('A senha tem pelo menos 8 caracteres.');
            setMsg('As contas com e-mail chegam na próxima versão. Para testar agora, entre na demonstração ou configure a sua igreja neste aparelho.');
          }} noValidate>
            <div className="field"><label htmlFor="l-email">E-mail</label><input id="l-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@suaigreja.com.br" /></div>
            <div className="field">
              <label htmlFor="l-pass"><span>Senha</span><button type="button" className="link-btn" onClick={() => setShow(s => !s)}>{show ? 'Esconder' : 'Mostrar'}</button></label>
              <input id="l-pass" type={show ? 'text' : 'password'} autoComplete="current-password" value={pass} onChange={e => setPass(e.target.value)} />
            </div>
            {msg && <p className="login-msg" role="alert">{msg}</p>}
            <button type="submit" className="btn btn-primary btn-lg wide">Entrar</button>
            <button type="button" className="link-btn forgot" onClick={() => setMsg('A recuperação de senha por e-mail chega junto com as contas de verdade.')}>Esqueci a senha</button>
          </form>

          <div className="or"><span>ou</span></div>
          <button type="button" className="btn btn-hay btn-lg wide" onClick={demo}><SheepArt className="btn-sheep" />Entrar na demonstração</button>
          <p className="note center">Igreja fictícia, sem cadastro.</p>

          <div className="login-new">
            <b>Primeira vez?</b>
            <p>Configure a marca da sua igreja em três minutos.</p>
            <Link to="/comecar" className="btn btn-ghost wide">Configurar minha igreja</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
