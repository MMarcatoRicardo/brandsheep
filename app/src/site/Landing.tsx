import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArtFrame, AutoFrame, type ArtSpec } from '../components/ArtView';
import { SheepArt } from '../components/SheepArt';
import { Icon, Sheep } from '../components/ui';
import { TYPE } from '../lib/catalog';
import { demoOrg } from '../lib/demo';
import { samplePath } from '../lib/samples';
import { SERVICES } from '../lib/services';
import { useStore } from '../lib/store';
import type { FormatId, Kit, LayoutId } from '../lib/types';

const ORG = demoOrg();
const CHURCH = ORG.kits[0];

function spec(type: string, kit: Kit, patch: Partial<ArtSpec> = {}): ArtSpec {
  return { type, format: TYPE[type].formats[0], layout: TYPE[type].layouts[0], combo: kit.combos[0], kit, fields: { ...TYPE[type].defaults }, photos: [], adjust: {}, churchLogo: CHURCH.logo, ...patch };
}

/** Liga quando o elemento entra na tela (uma vez). */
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

const SECTIONS: [string, string][] = [['como', 'Como funciona'], ['padrao', 'Padrão'], ['ministerios', 'Ministérios'], ['servicos', 'Serviços'], ['planos', 'Planos']];

export default function Landing() {
  const { enterDemo, session } = useStore();
  const nav = useNavigate();
  const [active, setActive] = useState('');
  const start = async () => { if (!session) await enterDemo(); nav('/app'); };

  useEffect(() => {
    document.title = 'BrandSheep | Artes da igreja no padrão, feitas no celular';
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 50);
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
        <BlackSheep />
        <BeforeAfter />
        <Ministries />
        <Batch />
        <Formats />
        <Services />
        <Plans onStart={start} />
        <Fold onStart={start} />
      </main>

      <footer className="s-foot">
        <div className="wrap s-foot-in">
          <div><Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b><small>Comunicação criativa para igrejas</small></span></Link><p>Curitiba, PR · <a href="mailto:contato@brandsheep.com.br">contato@brandsheep.com.br</a></p></div>
          <div><b>Portal</b><Link to="/entrar">Entrar</Link><Link to="/comecar">Configurar minha igreja</Link><button type="button" className="linklike" onClick={start}>Demonstração</button><a href="#planos">Planos</a></div>
          <div><b>Serviços</b>{SERVICES.map(s => <Link key={s.slug} to={`/servicos/${s.slug}`}>{s.name}</Link>)}</div>
          <div><b>Créditos</b><p>Fotos: Wikimedia Commons, licenças livres. Revisão de texto: LanguageTool.</p></div>
        </div>
      </footer>
      <div className="s-sticky-cta"><button type="button" className="btn btn-wa btn-lg" onClick={start}>Fazer uma arte agora</button></div>
    </div>
  );
}

/* ---------- Capa: foto de igreja, celular com a arte e o certificado que se escreve ---------- */
function Hero({ onStart }: { onStart: () => void }) {
  const [name, setName] = useState('');
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (name) return;
    const sample = 'Ana Clara de Souza';
    let i = 0;
    const t = setInterval(() => { i = i > sample.length + 14 ? 0 : i + 1; setTyped(sample.slice(0, Math.min(i, sample.length))); }, 110);
    return () => clearInterval(t);
  }, [name]);
  const cert = spec('certificado', CHURCH, { fields: { ...TYPE.certificado.defaults, nome: name || typed || ' ' } });
  const post = spec('culto', CHURCH, { format: 'story', layout: 'fundo', combo: CHURCH.combos[1], photos: [samplePath('pregador.webp')] });
  return (
    <section className="s-hero" style={{ backgroundImage: `url("${samplePath('louvor.webp')}")` }}>
      <div className="wrap s-hero-in">
        <div className="s-hero-txt">
          <p className="s-kicker">Portal de criativos para igrejas</p>
          <h1>Toda arte da igreja no <em>mesmo padrão</em>. Feita no celular, em um minuto.</h1>
          <p className="s-lead">Certificado, aviso do culto, aniversariantes, slides de louvor. Escolha, preencha e mande no WhatsApp: a logo, as cores e as letras da igreja já vêm certas, em todas as artes.</p>
          <div className="s-ctas">
            <button type="button" className="btn btn-lg btn-hay" onClick={onStart}>Testar a demonstração</button>
            <Link className="btn btn-lg btn-glass" to="/comecar">Configurar minha igreja</Link>
          </div>
        </div>
        <div className="s-hero-demo">
          <div className="hero-phone"><div className="hp-screen"><ArtFrame spec={post} maxW={220} maxH={392} /></div></div>
          <div className="hero-cert">
            <AutoFrame spec={cert} maxW={380} maxH={270} />
            <label className="type-name">
              <span>Experimente: digite um nome</span>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={48} placeholder="Nome de quem foi batizado" autoComplete="off" />
            </label>
          </div>
        </div>
      </div>
      <Pasture />
    </section>
  );
}

/** O pasto no pé da capa: ovelhas pastando. Toque numa e ela responde. */
function Pasture() {
  const [baa, setBaa] = useState<number | null>(null);
  const flock = [{ x: 6, s: 0.9 }, { x: 18, s: 0.7, f: true }, { x: 64, s: 0.8 }, { x: 76, s: 1, f: true }, { x: 90, s: 0.75 }];
  return (
    <div className="pasture" aria-hidden="true">
      <svg className="hill" viewBox="0 0 1440 140" preserveAspectRatio="none"><path d="M0 80 C 240 20, 420 20, 640 70 S 1080 130, 1440 50 V140 H0 Z" fill="var(--bg)" /></svg>
      {flock.map((f, i) => (
        <button key={i} type="button" tabIndex={-1} className={`graze${baa === i ? ' baa' : ''}${f.f ? ' flip' : ''}`} style={{ left: `${f.x}%`, ['--s' as string]: f.s, animationDelay: `${i * 0.7}s` }} onClick={() => { setBaa(i); setTimeout(() => setBaa(null), 1300); }}>
          <SheepArt />
          {baa === i && <span className="bubble">béé!</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Conversa de WhatsApp, com fotos da igreja presas ao lado ---------- */
function Chat() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const aviso = spec('aviso', CHURCH, { format: 'feed45', layout: 'fundo', combo: CHURCH.combos[1], photos: [samplePath('coral.webp')] });
  const msgs: { who: 'in' | 'out'; text?: string; art?: boolean; time: string }[] = [
    { who: 'in', text: 'Pastor, o aviso da Santa Ceia sai hoje? O pessoal tá perguntando no grupo 🙏', time: '17:42' },
    { who: 'out', text: 'Sai sim! Faço agora pelo celular.', time: '17:43' },
    { who: 'out', art: true, time: '17:44' },
    { who: 'in', text: 'Ficou lindo, igual aos outros! Já mandei no grupo da igreja 🙌', time: '17:45' },
  ];
  return (
    <section className="s-chat" id="como">
      <div className="wrap s-chat-in">
        <div className="s-chat-txt">
          <p className="s-kicker">Fácil de verdade</p>
          <h2>Do pedido no grupo à arte pronta em dois minutos</h2>
          <ol className="s-steps">
            <li><b>Escolha o que precisa</b><span>Aviso, certificado, versículo, escala… cada um já vem com os campos certos.</span></li>
            <li><b>Preencha o essencial</b><span>Título, data, local. A arte se ajusta sozinha e avisa se o texto não couber.</span></li>
            <li><b>Toque em Enviar</b><span>Abre o WhatsApp com a arte e a legenda prontas.</span></li>
          </ol>
          <div className="pins" aria-hidden="true">
            <figure className="pin p1"><img src={samplePath('jovens.webp')} alt="" loading="lazy" /><figcaption>culto de jovens</figcaption></figure>
            <figure className="pin p2"><img src={samplePath('batismo.webp')} alt="" loading="lazy" /><figcaption>batismo no lago</figcaption></figure>
          </div>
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

/* ---------- A ovelha negra do feed: o perfil da igreja com uma arte fora do padrão ---------- */
function BlackSheep() {
  const [fixed, setFixed] = useState(false);
  const C = CHURCH.combos;
  const grid: ArtSpec[] = useMemo(() => [
    spec('versiculo', CHURCH, { format: 'feed', layout: 'tipografico', combo: C[1] }),
    spec('aniversariantes', CHURCH, { format: 'feed', layout: 'moderno', combo: C[2] }),
    spec('culto', CHURCH, { format: 'feed', layout: 'fundo', combo: C[1], photos: [samplePath('pregador.webp')] }),
    spec('evento', CHURCH, { format: 'feed', layout: 'cor', combo: C[0], fields: { ...TYPE.evento.defaults, detalhes: '' } }),
    spec('aviso', CHURCH, { format: 'feed', layout: 'moderno', combo: C[1] }),
    spec('oracao', CHURCH, { format: 'feed', layout: 'tipografico', combo: C[3], fields: { ...TYPE.oracao.defaults, detalhes: '' } }),
    spec('frase', CHURCH, { format: 'feed', layout: 'circulo', combo: C[0], photos: [samplePath('pregador.webp')] }),
    spec('agenda', CHURCH, { format: 'feed', layout: 'essencial', combo: C[2] }),
    spec('boasvindas', CHURCH, { format: 'feed', layout: 'fundo', combo: C[3], photos: [samplePath('coral.webp')], fields: { ...TYPE.boasvindas.defaults, detalhes: '' } }),
  ], [C]);
  const BAD = 4;
  return (
    <section className="s-black" id="padrao">
      <svg className="wool-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V30 Q 30 0 60 30 T 120 30 T 180 30 T 240 30 T 300 30 T 360 30 T 420 30 T 480 30 T 540 30 T 600 30 T 660 30 T 720 30 T 780 30 T 840 30 T 900 30 T 960 30 T 1020 30 T 1080 30 T 1140 30 T 1200 30 T 1260 30 T 1320 30 T 1380 30 T 1440 30 V60Z" fill="var(--brand)" /></svg>
      <div className="wrap s-black-in">
        <div className="s-black-txt">
          <p className="s-kicker">Padrão</p>
          <h2>Todo feed de igreja tem uma ovelha negra</h2>
          <p>Aquele aviso feito às pressas, com outra letra e outra cor. Com os modelos da sua marca, cada arte entra no rebanho: mesma logo, mesmas cores, mesmo cuidado.</p>
          <button type="button" className="btn btn-hay btn-lg" onClick={() => setFixed(f => !f)}>
            {fixed ? 'Ver a ovelha negra de novo' : 'Trazer para o rebanho'}
          </button>
        </div>
        <div className="ig">
          <div className="ig-head">
            <img src={CHURCH.logo || ''} alt="" />
            <div><b>ibmontesiao</b><small>Igreja Batista Monte Sião · Curitiba</small></div>
          </div>
          <div className="ig-grid">
            {grid.map((g, i) => (
              <div key={i} className={`ig-cell${i === BAD ? (fixed ? ' fixed' : ' bad') : ''}`} onClick={i === BAD ? () => setFixed(true) : undefined}>
                {i === BAD && !fixed ? (
                  <div className="ugly-post">
                    <p className="u1">CULTO DE SANTA CEIA!!!</p>
                    <p className="u3">domingo 7/3 as 19:00hs</p>
                    <SheepArt black className="black-tag" />
                  </div>
                ) : <AutoFrame spec={g} maxW={200} maxH={200} />}
                {i === BAD && fixed && <SheepArt className="white-tag" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Antes e depois: grande, e a barra anda sozinha até a pessoa mexer ---------- */
function BeforeAfter() {
  const [v, setV] = useState(50);
  const [auto, setAuto] = useState(true);
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  useEffect(() => {
    if (!auto || !seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => { setV(50 + Math.sin((t - t0) / 1100) * 38); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, seen]);
  const after = spec('aviso', CHURCH, { format: 'feed', layout: 'fundo', combo: CHURCH.combos[1], photos: [samplePath('louvor.webp')] });
  return (
    <section className="s-ba">
      <div className="wrap s-ba-in">
        <div className="s-head"><h2>O mesmo aviso, antes e depois</h2><p>Mesmo texto. À esquerda, feito às pressas; à direita, no modelo da igreja.</p></div>
        <div className="ba" ref={ref}>
          <div className="ba-frame" onPointerDown={() => setAuto(false)}>
            <div className="ba-after"><AutoFrame spec={after} maxW={620} maxH={620} /></div>
            <div className="ba-before" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} aria-hidden="true">
              <div className="ugly">
                <p className="u1">CULTO DE SANTA CEIA!!!</p>
                <p className="u2">venha celebrar com a gente</p>
                <p className="u3">Domingo 7/3 as 19:00hs</p>
                <p className="u4">Templo principal ✝✝✝</p>
                <img src={CHURCH.logo || ''} alt="" />
              </div>
            </div>
            <span className="ba-line" style={{ left: `${v}%` }}><i><Icon name="back" size={14} /><Icon name="back" size={14} /></i></span>
            <span className="ba-tag l">Antes</span><span className="ba-tag r">Depois</span>
          </div>
          <input type="range" min={0} max={100} value={Math.round(v)} onChange={e => { setAuto(false); setV(+e.target.value); }} aria-label="Comparar antes e depois" className="ba-range" />
        </div>
      </div>
    </section>
  );
}

/* ---------- A mesma arte vestindo a marca de cada ministério ---------- */
function Ministries() {
  const [i, setI] = useState(1);
  const kit = ORG.kits[i];
  const fields = useMemo(() => ({ ...TYPE.evento.defaults, titulo: ['Culto de Família', 'Noite de Jovens', 'Acampa Faísca', 'Café com Elas', 'Café dos Homens'][i], subtitulo: 'Sábado, 19h30 · venha e traga alguém', detalhes: '' }), [i]);
  const photo = [samplePath('louvor.webp'), samplePath('jovens.webp'), samplePath('palco.webp'), samplePath('coral.webp'), samplePath('campo.webp')][i];
  const s = spec('evento', kit, { format: 'story', layout: 'fundo', fields, photos: [photo] });
  const s2 = spec('evento', kit, { format: 'feed', layout: 'cor', combo: kit.combos[1] || kit.combos[0], fields });
  return (
    <section className="s-min" id="ministerios">
      <div className="wrap s-min-in">
        <div className="s-min-txt">
          <p className="s-kicker">Um rebanho, várias marcas</p>
          <h2>Cada ministério com a sua cara, todos com a da igreja</h2>
          <p>Jovens, adolescentes, mulheres, homens: logo e cores próprias, e a logo da igreja sempre no cantinho. Toque em um deles.</p>
          <div className="min-picker" role="radiogroup" aria-label="Escolha um ministério">
            {ORG.kits.map((k, j) => (
              <button key={k.id} type="button" role="radio" aria-checked={i === j} className={`min-btn${i === j ? ' on' : ''}`} onClick={() => setI(j)} style={{ ['--k' as string]: k.combos[0].bg }}>
                {k.logo && <img src={k.logo} alt="" />}<span>{k.ministry ? k.ministry.area : 'Igreja'}</span>
              </button>
            ))}
          </div>
          <div className="min-sw">{kit.palette.map(p => <span key={p.h + p.n}><i style={{ background: p.h }} />{p.n}</span>)}</div>
        </div>
        <div className="min-stage" key={kit.id} style={{ background: `radial-gradient(circle at 30% 20%, ${kit.palette[kit.palette.length - 1].h}, ${kit.palette[0].h}33)` }}>
          <div className="min-art a1"><ArtFrame spec={s} maxW={210} maxH={374} /></div>
          <div className="min-art a2"><ArtFrame spec={s2} maxW={230} maxH={230} /></div>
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
          <p className="s-kicker">Em lote</p>
          <h2>Batismo de domingo? Os certificados de todos de uma vez.</h2>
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

/* ---------- Formatos ---------- */
function Formats() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.25);
  const base = { ...TYPE.versiculo.defaults };
  const items: [FormatId, LayoutId, string, number, string][] = [['story', 'fundo', 'Story e status', 1, 'campo.webp'], ['feed', 'tipografico', 'Post', 1, ''], ['telao', 'cor', 'Telão do culto', 0, ''], ['feed45', 'polaroid', 'Post 4:5', 2, 'ovelhas.webp']];
  return (
    <section className="s-fmt" id="formatos">
      <div className="wrap">
        <div className="s-head"><h2>Do status do WhatsApp ao telão do culto</h2><p>Os tamanhos certos já vêm prontos (story, post, telão, capa de live, A4) e ainda dá para escolher um tamanho livre, como uma faixa de 3 metros.</p></div>
        <div className={`fmt-row${seen ? ' go' : ''}`} ref={ref}>
          {items.map(([f, l, label, c, ph], n) => (
            <figure key={f} style={{ animationDelay: `${n * 0.15}s` }}>
              <ArtFrame spec={spec('versiculo', CHURCH, { format: f, layout: l, combo: CHURCH.combos[c], fields: base, photos: ph ? [samplePath(ph)] : [] })} maxW={f === 'telao' ? 300 : 170} maxH={300} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Serviços da agência (com página própria) ---------- */
function Services() {
  return (
    <section className="s-svc" id="servicos">
      <div className="wrap">
        <div className="s-head"><h2>Quando precisar de mais, a nossa equipe faz com você</h2><p>O portal resolve o dia a dia. Para a marca, o site, os eventos e as redes, a equipe BrandSheep cuida de tudo e já deixa no padrão.</p></div>
        <div className="svc-mag">
          {SERVICES.map((s, i) => (
            <Link key={s.slug} to={`/servicos/${s.slug}`} className={`svc-tile t${i}`} style={{ backgroundImage: `url("${samplePath(s.photo)}")` }}>
              <span className="svc-tile-in">
                <small>{s.short}</small>
                <b>{s.name}</b>
                <span className="svc-go">Ver serviço <Icon name="back" size={14} /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Planos: cada cercado mostra quantas ovelhas (pessoas) cabem ---------- */
const PLANS: [string, number, number, string[], boolean, number][] = [
  ['Semente', 0, 0, ['3 artes por mês', 'Marca da igreja', 'Imagem para WhatsApp e redes', '1 pessoa'], false, 1],
  ['Essencial', 49, 39, ['Artes ilimitadas', 'Todos os estilos e tamanhos', 'PDF para imprimir', 'Certificados em lote (até 30)', '2 pessoas'], false, 2],
  ['Ministério', 99, 79, ['Tudo do Essencial', 'Marca para cada ministério', 'Lote ilimitado', 'Slides em PowerPoint', '6 pessoas'], true, 6],
  ['Rede', 25, 20, ['Por congregação', 'Modelos oficiais da sede', 'Painel por unidade', 'A partir de 10 congregações'], false, 10],
];
function Plans({ onStart }: { onStart: () => void }) {
  const [anual, setAnual] = useState(true);
  return (
    <section className="s-plans" id="planos">
      <div className="wrap">
        <div className="s-head"><h2>Comece grátis. Cresça quando o rebanho crescer.</h2>
          <div className="billing" role="radiogroup" aria-label="Forma de cobrança">
            <button type="button" role="radio" aria-checked={!anual} onClick={() => setAnual(false)}>Mensal</button>
            <button type="button" role="radio" aria-checked={anual} onClick={() => setAnual(true)}>Anual <small>−20%</small></button>
          </div>
        </div>
        <div className="plans">
          {PLANS.map(([n, m, a, items, rec, sheep]) => {
            const v = anual ? a : m;
            return (
              <div key={n} className={`plan${rec ? ' rec' : ''}`}>
                <div className="pen-row" aria-hidden="true">
                  {Array.from({ length: Math.min(sheep, 6) }, (_, i) => <SheepArt key={i} className="pen-sheep" />)}
                  {sheep > 6 && <span className="pen-more">+</span>}
                </div>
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

/* ---------- Fim: o rebanho entra no aprisco ---------- */
function Fold({ onStart }: { onStart: () => void }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);
  return (
    <section className={`s-final${seen ? ' go' : ''}`} ref={ref}>
      <div className="wrap s-final-in">
        <h2>Padrão em cada arte. Fácil para qualquer pessoa da equipe.</h2>
        <p>Configure a marca uma vez; depois, o aviso de domingo, o certificado e o slide da música saem sempre do mesmo jeito.</p>
        <div className="s-ctas center">
          <button type="button" className="btn btn-lg btn-primary" onClick={onStart}>Abrir a demonstração</button>
          <Link className="btn btn-lg btn-ghost" to="/comecar">Configurar minha igreja</Link>
        </div>
      </div>
      <div className="fold-scene" aria-hidden="true">
        <div className="fold-pen" />
        {[0, 1, 2, 3, 4].map(i => <SheepArt key={i} className="fold-sheep" style={{ ['--i' as string]: i } as CSSProperties} />)}
      </div>
    </section>
  );
}
