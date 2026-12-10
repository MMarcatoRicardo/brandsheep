import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { readImage } from '../lib/image';
import { uid, monogram } from '../lib/demo';
import { autoCombos } from '../lib/color';
import { MINISTRY_PRESETS, PRESETS, kitFromPalette, presetById, provisionalLogo } from '../lib/palette';
import { BrandPreview } from '../app/Brand';
import PalettePicker from '../components/PalettePicker';
import { ServiceHint } from '../components/ServiceHint';
import { Icon, Sheep } from '../components/ui';
import type { Kit, Org } from '../lib/types';

const STEPS = ['Igreja', 'Logo', 'Cores', 'Ministérios', 'Pronto'];

/*
 * Jornada guiada: a igreja configura a marca em 5 passos curtos.
 * A ovelha anda pela cerca a cada passo e chega no aprisco no fim.
 */
export default function Onboarding() {
  const { createOrg } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [you, setYou] = useState('');
  const [kit, setKit] = useState<Kit>(() => kitFromPalette({ id: uid(), name: '', ministry: null, logo: null, palette: PRESETS[0].palette, combos: [] }, PRESETS[0].palette));
  const [mins, setMins] = useState<string[]>([]);
  const [other, setOther] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { document.title = 'Configurar a igreja | BrandSheep'; }, []);

  const k: Kit = { ...kit, name: name || 'Sua igreja', logo: kit.logo || (name ? provisionalLogo(name, kit.palette) : null) };

  const next = () => {
    setErr('');
    if (step === 0 && name.trim().length < 3) return setErr('Escreva o nome da igreja.');
    setStep(s => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo(0, 0);
  };
  const finish = async () => {
    const church: Kit = { ...k, name: name.trim() };
    const ministries: Kit[] = mins.map(area => {
      const p = presetById(MINISTRY_PRESETS.find(m => m.area === area)?.preset || 'tradicional').palette;
      return { id: uid(), name: `Ministério de ${area}`, ministry: { area }, logo: monogram(area[0].toUpperCase(), p[0].h, '#FFFFFF', p[1]?.h || '#FFFFFF', 'drop'), palette: p, combos: autoCombos(p) };
    });
    const org: Org = {
      id: uid(), name: name.trim(), city: city.trim(), plan: 'semente',
      kits: [church, ...ministries],
      members: [{ id: uid(), name: you.trim() || 'Você', role: 'admin', email: '' }],
    };
    await createOrg(org);
    nav('/app', { replace: true });
  };

  const pct = (step / (STEPS.length - 1)) * 100;

  return (
    <div className="onb">
      <header className="onb-top">
        <Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b><small>Configurar a igreja</small></span></Link>
        <Link to="/entrar" className="link">Já tenho conta</Link>
      </header>

      <div className="fence" aria-label={`Passo ${step + 1} de ${STEPS.length}: ${STEPS[step]}`}>
        <div className="fence-line"><i style={{ width: `${pct}%` }} /></div>
        {STEPS.map((s, i) => <span key={s} className={`post${i <= step ? ' done' : ''}`} style={{ left: `${(i / (STEPS.length - 1)) * 100}%` }}><small>{s}</small></span>)}
        <span className="fence-sheep" style={{ left: `${pct}%` }}><Sheep /></span>
      </div>

      <main className="onb-body">
        <div className="onb-form">
          {step === 0 && (
            <>
              <h1>Vamos montar a marca da sua igreja</h1>
              <p className="muted lead">Leva uns três minutos. Depois disso, qualquer pessoa da equipe faz artes no padrão da igreja.</p>
              <div className="field"><label htmlFor="o-name">Nome da igreja</label><input id="o-name" value={name} onChange={e => setName(e.target.value)} maxLength={48} placeholder="Ex.: Igreja Batista Esperança" autoFocus autoComplete="organization" /></div>
              <div className="field"><label htmlFor="o-city">Cidade <span className="muted">(opcional)</span></label><input id="o-city" value={city} onChange={e => setCity(e.target.value)} maxLength={40} placeholder="Ex.: Curitiba, PR" autoComplete="address-level2" /></div>
              <div className="field"><label htmlFor="o-you">Seu nome <span className="muted">(opcional)</span></label><input id="o-you" value={you} onChange={e => setYou(e.target.value)} maxLength={40} placeholder="Ex.: Pr. Carlos" autoComplete="name" /></div>
            </>
          )}
          {step === 1 && (
            <>
              <h1>Agora, a logo</h1>
              <p className="muted lead">Ela vai em toda arte. Se ainda não tiver, criamos uma provisória com as iniciais.</p>
              <div className="logo-drop big">
                <span className="logo-big">{k.logo ? <img src={k.logo} alt="Logo" /> : <Icon name="photo" />}</span>
                <div>
                  <label className="btn btn-primary btn-lg">Enviar a logo
                    <input className="sr-only" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={async e => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = await readImage(f, 900, true);
                      setKit(x => ({ ...x, logo: r.url }));
                    }} />
                  </label>
                  <p className="fhint">Do celular ou do computador. PNG sem fundo ou SVG fica melhor.</p>
                  {kit.logo && <button type="button" className="link-btn" onClick={() => setKit(x => ({ ...x, logo: null }))}>Usar a provisória</button>}
                </div>
              </div>
              <ServiceHint kind="logo" />
            </>
          )}
          {step === 2 && (
            <>
              <h1>Escolha as cores</h1>
              <p className="muted lead">{kit.logo ? 'A primeira opção vem das cores da sua logo.' : 'Escolha a que tem mais a cara da igreja.'} Todas já têm boa leitura.</p>
              <PalettePicker kit={k} onPick={p => setKit(x => kitFromPalette(x, p))} />
              <ServiceHint kind="paleta" />
            </>
          )}
          {step === 3 && (
            <>
              <h1>A igreja tem ministérios?</h1>
              <p className="muted lead">Cada ministério ganha a própria marca (logo e cores), e a logo da igreja vai junto no cantinho. Pode pular e fazer depois.</p>
              <div className="min-chips">
                {[...MINISTRY_PRESETS.map(m => m.area), ...mins.filter(m => !MINISTRY_PRESETS.some(p => p.area === m))].map(a => {
                  const on = mins.includes(a);
                  const p = presetById(MINISTRY_PRESETS.find(m => m.area === a)?.preset || 'tradicional').palette;
                  return (
                    <button key={a} type="button" className={`min-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setMins(l => (on ? l.filter(x => x !== a) : [...l, a]))}>
                      <span className="mc-sw">{p.slice(0, 3).map(s => <i key={s.h} style={{ background: s.h }} />)}</span>{a}{on && <Icon name="check" size={16} />}
                    </button>
                  );
                })}
              </div>
              <form className="other-min" onSubmit={e => { e.preventDefault(); const v = other.trim(); if (v && !mins.includes(v)) setMins(l => [...l, v]); setOther(''); }}>
                <input value={other} onChange={e => setOther(e.target.value)} placeholder="Outro: ex. Terceira Idade" maxLength={30} aria-label="Outro ministério" />
                <button type="submit" className="btn btn-ghost btn-sm">Adicionar</button>
              </form>
            </>
          )}
          {step === 4 && (
            <>
              <h1>Tudo pronto, {you.trim().split(' ')[0] || 'pastor'}!</h1>
              <p className="muted lead">A marca da {name || 'igreja'} está configurada{mins.length ? ` com ${mins.length} ${mins.length === 1 ? 'ministério' : 'ministérios'}` : ''}. Agora é só escolher o que criar.</p>
              <ul className="done-list">
                <li><Icon name="check" />Logo e nome em todas as artes</li>
                <li><Icon name="check" />{k.combos.length} combinações de cores aprovadas</li>
                <li><Icon name="check" />Dá para mudar tudo depois em Ajustes</li>
              </ul>
              <p className="note">Nesta versão de teste, os dados ficam salvos só neste aparelho.</p>
            </>
          )}
          {err && <p className="error" role="alert">{err}</p>}
          <div className="onb-actions">
            {step > 0 && <button type="button" className="btn btn-ghost btn-lg" onClick={() => setStep(s => s - 1)}>Voltar</button>}
            {step < STEPS.length - 1
              ? <button type="button" className="btn btn-primary btn-lg" onClick={next}>{step === 3 && !mins.length ? 'Pular por agora' : 'Continuar'}</button>
              : <button type="button" className="btn btn-hay btn-lg" onClick={finish}>Criar a primeira arte</button>}
          </div>
        </div>
        <aside className="onb-preview">
          <span className="lbl">Prévia ao vivo</span>
          <BrandPreview kit={k} />
        </aside>
      </main>
    </div>
  );
}
