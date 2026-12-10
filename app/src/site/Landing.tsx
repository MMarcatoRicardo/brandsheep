import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArtFrame, AutoFrame, type ArtSpec } from '../components/ArtView';
import { Icon, Sheep } from '../components/ui';
import { TYPE } from '../lib/catalog';
import { demoOrg } from '../lib/demo';
import { samplePath } from '../lib/samples';
import { useStore } from '../lib/store';
import type { FormatId, Kit, LayoutId } from '../lib/types';

const ORG = demoOrg();
const CHURCH = ORG.kits[0];

function spec(type: string, kit: Kit, patch: Partial<ArtSpec> = {}): ArtSpec {
  return { type, format: TYPE[type].formats[0], layout: TYPE[type].layouts[0], combo: kit.combos[0], kit, fields: { ...TYPE[type].defaults }, photos: [], adjust: {}, ...patch };
}

/** Mostra um elemento quando ele entra na tela (uma vez). */
function useSeen<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

const SECTIONS: [string, string][] = [['como', 'Como funciona'], ['ministerios', 'Ministérios'], ['lote', 'Em lote'], ['formatos', 'Formatos'], ['planos', 'Planos']];

export default function Landing() {
  const { enterDemo, session } = useStore();
  const nav = useNavigate();
  const [active, setActive] = useState('');
  const start = async () => { if (!session) await enterDemo(); nav('/app'); };

  useEffect(() => {
    document.title = 'BrandSheep | Artes da igreja prontas no celular';
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <div className="site">
      <header className="s-top">
        <div className="wrap s-top-in">
          <Link to="/" className="brand" aria-label="BrandSheep, início"><Sheep /><span><b>BrandSheep</b><small>Comunicação para igrejas</small></span></Link>
          <nav className="s-nav" aria-label="Seções">
            {SECTIONS.map(([id, l]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>{l}</a>)}
          </nav>
          <div className="s-top-cta">
            <Link to="/entrar" className="btn btn-ghost btn-sm">Entrar</Link>
            <button type="button" className="btn btn-primary btn-sm" onClick={start}>Testar grátis</button>
          </div>
        </div>
      </header>

      <main>
        <Hero onStart={start} />
        <Chat />
        <Ministries />
        <Batch />
        <BeforeAfter />
        <Formats />
        <Plans onStart={start} />
        <section className="s-final">
          <div className="wrap s-final-in">
            <Sheep className="s-final-sheep" />
            <h2>O pastor não precisa virar designer.</h2>
            <p>Monte a marca da igreja uma vez. Depois, qualquer pessoa da equipe faz a arte do domingo em um minuto.</p>
            <button type="button" className="btn btn-lg btn-primary" onClick={start}>Abrir a demonstração</button>
            <small>Sem cadastro. A demonstração usa uma igreja fictícia e guarda tudo só no seu aparelho.</small>
          </div>
        </section>
      </main>

      <footer className="s-foot">
        <div className="wrap s-foot-in">
          <div><Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b><small>Comunicação criativa para igrejas</small></span></Link><p>Curitiba, PR</p></div>
          <div><b>Portal</b><Link to="/entrar">Entrar</Link><button type="button" className="linklike" onClick={start}>Demonstração</button><a href="#planos">Planos</a></div>
          <div><b>Sobre</b><p>Fotos de exemplo: Wikimedia Commons, licenças livres (créditos no repositório). Revisão de texto por LanguageTool.</p></div>
        </div>
      </footer>
      <div className="s-sticky-cta"><button type="button" className="btn btn-wa btn-lg" onClick={start}>Fazer uma arte agora</button></div>
    </div>
  );
}

/* ---------- Capa: o certificado se escreve com o nome que a pessoa digita ---------- */
function Hero({ onStart }: { onStart: () => void }) {
  const [name, setName] = useState('');
  const [typed, setTyped] = useState('');
  // digita sozinho um nome de exemplo até a pessoa mexer
  useEffect(() => {
    if (name) return;
    const sample = 'Ana Clara de Souza';
    let i = 0;
    const t = setInterval(() => { i = i > sample.length + 12 ? 0 : i + 1; setTyped(sample.slice(0, Math.min(i, sample.length))); }, 110);
    return () => clearInterval(t);
  }, [name]);
  const shown = name || typed || ' ';
  const s = spec('certificado', CHURCH, { fields: { ...TYPE.certificado.defaults, nome: shown } });
  return (
    <section className="s-hero">
      <div className="wrap s-hero-in">
        <div className="s-hero-txt">
          <p className="s-kicker">Portal de criativos para igrejas</p>
          <h1>A arte da igreja pronta <em>no celular</em>, com a marca certa.</h1>
          <p className="s-lead">Certificado de batismo, aviso do culto, aniversariantes, slides de louvor. Escolha, preencha e mande no WhatsApp. Sem designer e sem esperar ninguém.</p>
          <div className="s-ctas">
            <button type="button" className="btn btn-lg btn-primary" onClick={onStart}>Testar a demonstração</button>
            <a className="btn btn-lg btn-ghost" href="#como">Ver como funciona</a>
          </div>
        </div>
        <div className="s-hero-demo">
          <div className="paper">
            <AutoFrame spec={s} maxW={520} maxH={370} />
          </div>
          <label className="type-name">
            <span>Experimente: digite um nome</span>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={48} placeholder="Nome de quem foi batizado" autoComplete="off" />
          </label>
        </div>
      </div>
    </section>
  );
}

/* ---------- Conversa de WhatsApp: o problema e a solução ---------- */
function Chat() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const aviso = spec('aviso', CHURCH, { format: 'feed45', layout: 'fundo', combo: CHURCH.combos[1], photos: [samplePath('louvor.webp')] });
  const msgs: { who: 'in' | 'out'; text?: string; art?: boolean; time: string }[] = [
    { who: 'in', text: 'Pastor, o aviso da Santa Ceia sai hoje? O pessoal tá perguntando no grupo 🙏', time: '17:42' },
    { who: 'out', text: 'Sai sim! Faço agora pelo celular.', time: '17:43' },
    { who: 'out', art: true, time: '17:44' },
    { who: 'in', text: 'Ficou lindo!! Com a logo e tudo. Já mandei no grupo da igreja 🙌', time: '17:45' },
  ];
  return (
    <section className="s-chat" id="como">
      <div className="wrap s-chat-in">
        <div className="s-chat-txt">
          <h2>Do pedido no grupo à arte pronta em dois minutos</h2>
          <ol className="s-steps">
            <li><b>Escolha o que precisa</b><span>Aviso, certificado, versículo, escala… cada um já vem com os campos certos.</span></li>
            <li><b>Preencha o essencial</b><span>Título, data, local. A arte se ajusta sozinha e avisa se o texto não couber.</span></li>
            <li><b>Toque em Enviar</b><span>Abre o WhatsApp do celular com a arte e a legenda prontas.</span></li>
          </ol>
        </div>
        <div className={`phone${seen ? ' go' : ''}`} ref={ref}>
          <div className="wa-head"><span className="wa-av"><Sheep /></span><span><b>Ana · Secretaria</b><small>online</small></span></div>
          <div className="wa-body">
            {msgs.map((m, i) => (
              <div key={i} className={`wa-msg ${m.who}${m.art ? ' art' : ''}`} style={{ animationDelay: `${0.25 + i * 0.9}s` }}>
                {m.art ? <ArtFrame spec={aviso} maxW={210} maxH={262} /> : <p>{m.text}</p>}
                <small>{m.time}{m.who === 'out' && ' ✓✓'}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- A mesma arte vestindo a marca de cada ministério ---------- */
function Ministries() {
  const [i, setI] = useState(1);
  const kit = ORG.kits[i];
  const fields = useMemo(() => ({ ...TYPE.evento.defaults, titulo: ['Culto de Família', 'Noite de Jovens', 'Acampa Faísca', 'Café com Elas', 'Café dos Homens'][i], subtitulo: 'Sábado, 19h30 · venha e traga alguém' }), [i]);
  const s = spec('evento', kit, { format: 'story', layout: 'moderno', fields: { ...fields, detalhes: '' } });
  const s2 = spec('evento', kit, { format: 'feed', layout: 'essencial', combo: kit.combos[1] || kit.combos[0], fields: { ...fields, detalhes: '' } });
  return (
    <section className="s-min" id="ministerios">
      <div className="wrap">
        <div className="s-head">
          <h2>Um rebanho, várias marcas</h2>
          <p>Jovens, adolescentes, mulheres, homens: cada ministério com a própria logo e as próprias cores, sem perder a cara da igreja. Toque em um deles.</p>
        </div>
        <div className="min-picker" role="radiogroup" aria-label="Escolha um ministério">
          {ORG.kits.map((k, j) => (
            <button key={k.id} type="button" role="radio" aria-checked={i === j} className={`min-btn${i === j ? ' on' : ''}`} onClick={() => setI(j)} style={{ ['--k' as string]: k.combos[0].bg }}>
              {k.logo && <img src={k.logo} alt="" />}<span>{k.ministry ? k.ministry.area : 'Igreja'}</span>
            </button>
          ))}
        </div>
        <div className="min-stage" key={kit.id} style={{ background: `linear-gradient(135deg, ${kit.palette[0].h}22, ${kit.palette[kit.palette.length - 1].h}44)` }}>
          <div className="min-art a1"><ArtFrame spec={s} maxW={200} maxH={356} /></div>
          <div className="min-art a2"><ArtFrame spec={s2} maxW={260} maxH={260} /></div>
          <div className="min-sw">{kit.palette.map(p => <span key={p.h + p.n}><i style={{ background: p.h }} />{p.n}</span>)}</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Lote: cole os nomes, saem os certificados ---------- */
function Batch() {
  const [txt, setTxt] = useState('Ana Clara de Souza\nPedro Henrique Lima\nJúlia Martins\nDavi Rocha\nBeatriz Nunes');
  const names = txt.split('\n').map(s => s.trim()).filter(Boolean);
  const shown = names.slice(0, 6);
  return (
    <section className="s-batch" id="lote">
      <div className="wrap s-batch-in">
        <div>
          <h2>Batismo com vinte pessoas? Vinte certificados de uma vez.</h2>
          <p>Cole a lista de nomes (do WhatsApp ou da planilha). O texto, as assinaturas e a marca ficam iguais; sai um PDF pronto para imprimir.</p>
          <label className="field batch-field">
            <span className="lbl">Um nome por linha</span>
            <textarea value={txt} onChange={e => setTxt(e.target.value)} rows={6} spellCheck lang="pt-BR" />
          </label>
        </div>
        <div className="fan" aria-label={`${names.length} certificados`}>
          {shown.map((n, j) => (
            <div key={j + n} className="fan-card" style={{ ['--i' as string]: j, ['--n' as string]: shown.length }}>
              <ArtFrame spec={spec('certificado', CHURCH, { fields: { ...TYPE.certificado.defaults, nome: n } })} maxW={300} maxH={212} />
            </div>
          ))}
          <p className="fan-count"><b>{names.length}</b> {names.length === 1 ? 'certificado' : 'certificados'} · 1 PDF</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Antes e depois (arraste) ---------- */
function BeforeAfter() {
  const [v, setV] = useState(50);
  const after = spec('aviso', CHURCH, { format: 'feed', layout: 'moderno', combo: CHURCH.combos[1] });
  return (
    <section className="s-ba">
      <div className="wrap">
        <div className="s-head"><h2>O mesmo aviso, antes e depois</h2><p>Arraste a barra. À esquerda, o aviso feito às pressas; à direita, o mesmo texto no modelo da igreja.</p></div>
        <div className="ba">
          <div className="ba-frame">
            <div className="ba-after"><AutoFrame spec={after} maxW={460} maxH={460} /></div>
            <div className="ba-before" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} aria-hidden="true">
              <div className="ugly">
                <p className="u1">CULTO DE SANTA CEIA!!!</p>
                <p className="u2">venha celebrar com a gente</p>
                <p className="u3">Domingo 7/3 as 19:00hs</p>
                <p className="u4">Templo principal ✝✝✝</p>
                <img src={CHURCH.logo || ''} alt="" />
              </div>
            </div>
            <span className="ba-line" style={{ left: `${v}%` }} />
          </div>
          <input type="range" min={0} max={100} value={v} onChange={e => setV(+e.target.value)} aria-label="Comparar antes e depois" className="ba-range" />
        </div>
      </div>
    </section>
  );
}

/* ---------- Formatos: a mesma arte do story ao A4 ---------- */
function Formats() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.25);
  const base = { ...TYPE.versiculo.defaults };
  const items: [FormatId, LayoutId, string, number][] = [['story', 'fundo', 'Story / Status', 0], ['feed', 'tipografico', 'Feed', 1], ['telao', 'classico', 'Telão', 2], ['feed45', 'essencial', 'Feed 4:5', 3]];
  return (
    <section className="s-fmt" id="formatos">
      <div className="wrap">
        <div className="s-head"><h2>Do status do WhatsApp ao telão do culto</h2><p>Os tamanhos certos já vêm prontos: story, feed, telão 16:9 e A4 para imprimir com margem segura.</p></div>
        <div className={`fmt-row${seen ? ' go' : ''}`} ref={ref}>
          {items.map(([f, l, label, n]) => (
            <figure key={f} style={{ animationDelay: `${n * 0.15}s` }}>
              <ArtFrame spec={spec('versiculo', CHURCH, { format: f, layout: l, combo: CHURCH.combos[n % 4], fields: base, photos: [samplePath('campo.webp')] })} maxW={f === 'telao' ? 300 : 170} maxH={300} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Planos ---------- */
const PLANS: [string, number, number, string[], boolean][] = [
  ['Semente', 0, 0, ['3 artes por mês', 'Marca da igreja', 'Imagem para WhatsApp e redes', '1 pessoa'], false],
  ['Essencial', 49, 39, ['Artes ilimitadas', 'Todos os estilos e formatos', 'PDF para imprimir', 'Certificados em lote (até 30)', '2 pessoas'], false],
  ['Ministério', 99, 79, ['Tudo do Essencial', 'Marca para cada ministério', 'Lote ilimitado', 'Slides em PowerPoint', '6 pessoas'], true],
  ['Rede', 25, 20, ['Por congregação', 'Modelos oficiais da sede', 'Painel por unidade', 'A partir de 10 congregações'], false],
];
function Plans({ onStart }: { onStart: () => void }) {
  const [anual, setAnual] = useState(true);
  return (
    <section className="s-plans" id="planos">
      <div className="wrap">
        <div className="s-head"><h2>Comece grátis. Cresça quando a rotina pedir.</h2>
          <div className="billing" role="radiogroup" aria-label="Forma de cobrança">
            <button type="button" role="radio" aria-checked={!anual} onClick={() => setAnual(false)}>Mensal</button>
            <button type="button" role="radio" aria-checked={anual} onClick={() => setAnual(true)}>Anual <small>−20%</small></button>
          </div>
        </div>
        <div className="plans">
          {PLANS.map(([n, m, a, items, rec]) => {
            const v = anual ? a : m;
            return (
              <div key={n} className={`plan${rec ? ' rec' : ''}`}>
                {rec && <span className="badge">Mais escolhido</span>}
                <h3>{n}</h3>
                <p className="amount">{v === 0 ? 'Grátis' : <>R$ {v}<small>{n === 'Rede' ? ' por congregação/mês' : ' por mês'}</small></>}</p>
                <ul>{items.map(i => <li key={i}><Icon name="check" size={16} />{i}</li>)}</ul>
                <button type="button" className={`btn ${rec ? 'btn-primary' : 'btn-ghost'}`} onClick={onStart}>{v === 0 ? 'Começar grátis' : 'Testar na demonstração'}</button>
              </div>
            );
          })}
        </div>
        <p className="note" style={{ marginTop: 14 }}>Pagamento por Pix ou cartão. Os planos pagos chegam junto com as contas de verdade; por enquanto, a demonstração libera tudo.</p>
      </div>
    </section>
  );
}
