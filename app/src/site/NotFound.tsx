import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheep } from '../components/ui';

/*
 * 404 "Ovelha perdida": as ovelhas fugiram do aprisco. Toque nelas para levá-las de volta.
 * Mecânica própria (tocar em alvos que andam), diferente das 404 dos outros projetos.
 */
interface S { id: number; x: number; y: number; vx: number; vy: number; home: boolean; hx: number; hy: number; flip: boolean }
const GAME = 30;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
let nextId = 1;
const spawn = (): S => {
  const a = rand(0, Math.PI * 2), sp = rand(6, 12);
  return { id: nextId++, x: rand(4, 62), y: rand(18, 82), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, home: false, hx: 0, hy: 0, flip: false };
};

export default function NotFound() {
  const [flock, setFlock] = useState<S[]>(() => Array.from({ length: 5 }, spawn));
  const [state, setState] = useState<'idle' | 'play' | 'end'>('idle');
  const [left, setLeft] = useState(GAME);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('bs-404-best') || 0));
  const raf = useRef(0);
  const lastT = useRef(0);

  useEffect(() => { document.title = 'Página não encontrada | BrandSheep'; }, []);

  // ovelhas andando (também no repouso, para a cena viver)
  useEffect(() => {
    const speed = state === 'play' ? 1 + (GAME - left) / 18 : 0.45;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (lastT.current || t)) / 1000);
      lastT.current = t;
      setFlock(fl => fl.map(s => {
        if (s.home) return s;
        let { x, y, vx, vy } = s;
        if (Math.random() < 0.01) { const a = rand(0, Math.PI * 2), sp = rand(6, 14); vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
        x += vx * dt * speed; y += vy * dt * speed;
        if (x < 2 || x > 66) { vx = -vx; x = Math.max(2, Math.min(66, x)); }
        if (y < 16 || y > 84) { vy = -vy; y = Math.max(16, Math.min(84, y)); }
        return { ...s, x, y, vx, vy, flip: vx < 0 };
      }));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf.current); lastT.current = 0; };
  }, [state, left]);

  useEffect(() => {
    if (state !== 'play') return;
    const t = setInterval(() => setLeft(l => {
      if (l <= 1) { clearInterval(t); setState('end'); return 0; }
      return l - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [state]);

  useEffect(() => {
    if (state === 'end' && score > best) { setBest(score); localStorage.setItem('bs-404-best', String(score)); }
  }, [state, score, best]);

  const begin = useCallback(() => { setScore(0); setLeft(GAME); setFlock(Array.from({ length: 5 }, spawn)); setState('play'); }, []);

  const catchSheep = (id: number) => {
    if (state === 'end') return;
    if (state === 'idle') setState('play');
    setFlock(fl => {
      const inPen = fl.filter(s => s.home).length;
      const out = fl.map(s => (s.id === id && !s.home ? { ...s, home: true, hx: 80 + (inPen % 3) * 6, hy: 34 + Math.floor(inPen / 3) % 4 * 11 } : s));
      // tira as que já estão no aprisco há muito tempo e solta outras
      const home = out.filter(s => s.home);
      const keep = home.length > 9 ? out.filter(s => s !== home[0]) : out;
      return keep.filter(s => !s.home).length < 4 ? [...keep, spawn(), spawn()] : keep;
    });
    setScore(s => s + 1);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === 'Space' && state !== 'play') { e.preventDefault(); begin(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [state, begin]);

  return (
    <div className="nf">
      <header className="nf-top">
        <Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b></span></Link>
        <div className="nf-hud" aria-live="polite">
          <span>🐑 <b>{score}</b></span>
          <span>⏱ <b>{state === 'play' ? left : GAME}s</b></span>
          {best > 0 && <span>recorde <b>{best}</b></span>}
        </div>
      </header>
      <div className="nf-title">
        <h1>404 · Página não encontrada</h1>
        <p>Essa página fugiu do aprisco, igual às ovelhas. {state === 'idle' ? 'Toque nelas para trazê-las de volta.' : state === 'play' ? 'Rápido, antes que o tempo acabe!' : ''}</p>
      </div>
      <div className="field-scene" role="application" aria-label="Jogo: toque nas ovelhas para levá-las ao aprisco">
        <div className="hill h1" /><div className="hill h2" />
        <div className="pen" aria-hidden="true"><span>Aprisco</span></div>
        {flock.map(s => (
          <button
            key={s.id}
            type="button"
            className={`lost${s.home ? ' home' : ''}${s.flip ? ' flip' : ''}`}
            style={{ left: `${s.home ? s.hx : s.x}%`, top: `${s.home ? s.hy : s.y}%` }}
            onPointerDown={() => !s.home && catchSheep(s.id)}
            aria-label={s.home ? 'Ovelha no aprisco' : 'Ovelha perdida: toque para levar ao aprisco'}
            tabIndex={s.home ? -1 : 0}
            onKeyDown={e => { if (e.key === 'Enter' && !s.home) catchSheep(s.id); }}
          >
            <Sheep />
          </button>
        ))}
        {state === 'end' && (
          <div className="nf-end">
            <p><b>{score}</b> {score === 1 ? 'ovelha voltou' : 'ovelhas voltaram'} para casa{score >= best && score > 0 ? ' · novo recorde!' : ''}</p>
            <div className="nf-actions">
              <button type="button" className="btn btn-hay" onClick={begin}>Jogar de novo</button>
              <Link className="btn btn-primary" to="/">Voltar ao início</Link>
            </div>
          </div>
        )}
      </div>
      <nav className="nf-links"><Link to="/">Início</Link><Link to="/app">Portal</Link><Link to="/entrar">Entrar</Link></nav>
    </div>
  );
}
