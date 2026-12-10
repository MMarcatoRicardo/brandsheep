import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheep } from '../components/ui';

/*
 * 404 "A ovelha fujona": corrida infinita. A ovelha foge do pastor pulando troncos, cercas e lobos.
 * Toque (ou espaço / seta para cima) para pular; segurar pula mais alto. Ao bater, o pastor alcança
 * e pega a ovelha no colo. Tudo desenhado no canvas, em unidades do mundo (u), para valer em qualquer tela.
 */

type Phase = 'idle' | 'run' | 'caught' | 'end';
type Kind = 'log' | 'fence' | 'wolf';
interface Ob { kind: Kind; x: number; w: number; h: number; flee: boolean }

const BEST_KEY = 'bs-404-corrida';
const COL = {
  grass: '#86B475', grassLine: '#6A9A5A', tuft: '#5F8F4F', hillFar: '#B5D1A6', hillNear: '#9EC48E',
  wood: '#9A6A43', woodDark: '#5E3E26', woodLight: '#C9A074', wool: '#F8F5EE', brand: '#1F3B4D',
  wolf: '#767C84', wolfDark: '#4A5057', wolfBelly: '#B9BEC4', robe: '#8A5D3B', robeDark: '#6F4A2E',
  scarf: '#EDE3CC', band: '#A8743A', skin: '#C68E5E', beard: '#4E3524', staff: '#6B4A2E', heart: '#D9534F',
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

interface World {
  phase: Phase; t: number; u: number; WW: number; WH: number; GY: number;
  sx: number; h: number; vy: number; holding: boolean; holdT: number; buffer: number;
  speed: number; dist: number; scroll: number; obs: Ob[]; gap: number; legs: number;
  px: number; px0: number; rot: number; slide: number;
}

const freshWorld = (): World => ({
  phase: 'idle', t: 0, u: 1, WW: 520, WH: 300, GY: 240,
  sx: 110, h: 0, vy: 0, holding: false, holdT: 0, buffer: 0,
  speed: 330, dist: 0, scroll: 0, obs: [], gap: 420, legs: 0,
  px: 25, px0: 25, rot: 0, slide: 0,
});

/* ---------- desenho ---------- */

function puff(ctx: CanvasRenderingContext2D, circles: number[][], fill: string, stroke: string, lw: number) {
  ctx.fillStyle = stroke;
  for (const [x, y, r] of circles) { ctx.beginPath(); ctx.arc(x, y, r + lw, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = fill;
  for (const [x, y, r] of circles) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

/** Ovelha virada para a direita; (x, y) = canto esquerdo embaixo da caixa de 46 × 40. */
function drawSheep(ctx: CanvasRenderingContext2D, x: number, y: number, legs: number, rot: number, air: boolean) {
  ctx.save();
  ctx.translate(x + 23, y - 20);
  ctx.rotate(rot);
  ctx.strokeStyle = COL.brand; ctx.lineCap = 'round'; ctx.lineWidth = 3.4;
  const leg = (lx: number, swing: number) => {
    ctx.beginPath(); ctx.moveTo(lx, 8);
    if (air) ctx.lineTo(lx - 5, 15); else ctx.lineTo(lx + swing, 19);
    ctx.stroke();
  };
  const s = Math.sin(legs) * 4.5;
  leg(-9, s); leg(-4, -s); leg(6, -s); leg(11, s);
  puff(ctx, [[-10, -2, 9], [-1, -7, 9.5], [9, -3, 9], [4, 5, 9], [-7, 5, 9], [-15, 3, 6]], COL.wool, COL.brand, 1.7);
  ctx.fillStyle = COL.brand;
  ctx.beginPath(); ctx.ellipse(18, -5, 6.5, 8.5, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12.5, -11, 2.4, 4.6, -0.9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(20, -7, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Pastor virado para a direita; cx = centro do corpo, y = chão. */
function drawShepherd(ctx: CanvasRenderingContext2D, cx: number, y: number, mode: 'stand' | 'run' | 'hold', t: number) {
  const bob = mode === 'run' ? Math.abs(Math.sin(t * 11)) * -3 : mode === 'hold' ? Math.sin(t * 2.4) * 1 : 0;
  const top = y - 92 + bob;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // cajado (atrás quando segura a ovelha)
  const staff = () => {
    ctx.strokeStyle = COL.staff; ctx.lineWidth = 3.2;
    const bx = mode === 'hold' ? cx - 15 : cx + 18, tx = mode === 'hold' ? cx - 17 : cx + (mode === 'run' ? 30 : 21);
    const ty = top - 4;
    ctx.beginPath(); ctx.moveTo(bx, y - 1); ctx.lineTo(tx, ty + 8);
    ctx.arc(tx + 6, ty + 8, 6, Math.PI, Math.PI * 1.9, false);
    ctx.stroke();
  };
  if (mode === 'hold') staff();
  // pés
  ctx.fillStyle = COL.woodDark;
  const f = mode === 'run' ? Math.sin(t * 11) * 7 : 0;
  ctx.beginPath(); ctx.ellipse(cx - 5 + f, y - 2, 6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 6 - f, y - 2, 6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  // túnica
  ctx.fillStyle = COL.robe;
  ctx.beginPath();
  ctx.moveTo(cx - 11, top + 30); ctx.lineTo(cx + 11, top + 30);
  ctx.lineTo(cx + 18, y - 5); ctx.quadraticCurveTo(cx, y - 1, cx - 18, y - 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COL.robeDark;
  ctx.fillRect(cx - 14, top + 52, 28, 5);
  ctx.fillStyle = COL.band;
  ctx.fillRect(cx - 14, top + 52, 28, 2);
  // cabeça, barba e lenço
  ctx.fillStyle = COL.skin;
  ctx.beginPath(); ctx.arc(cx + 2, top + 18, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COL.beard;
  ctx.beginPath(); ctx.arc(cx + 3, top + 21, 7.5, 0.1, Math.PI - 0.4); ctx.fill();
  ctx.fillStyle = COL.scarf;
  ctx.beginPath();
  ctx.moveTo(cx + 9, top + 14);
  ctx.quadraticCurveTo(cx + 4, top + 3, cx - 5, top + 7);
  ctx.quadraticCurveTo(cx - 13, top + 14, cx - 14, top + 34);
  ctx.lineTo(cx - 4, top + 32);
  ctx.quadraticCurveTo(cx - 6, top + 20, cx - 2, top + 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = COL.band; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 7, top + 9); ctx.quadraticCurveTo(cx + 2, top + 5, cx + 9, top + 11); ctx.stroke();
  ctx.fillStyle = COL.beard;
  ctx.beginPath(); ctx.arc(cx + 7, top + 16, 1.2, 0, Math.PI * 2); ctx.fill();
  if (mode !== 'hold') {
    staff();
    // braço até o cajado
    ctx.strokeStyle = COL.robeDark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx + 4, top + 34);
    ctx.lineTo(cx + (mode === 'run' ? 22 : 17), top + (mode === 'run' ? 44 : 50)); ctx.stroke();
  }
  ctx.restore();
}

/** Braços do pastor por cima da ovelha no colo. */
function drawArms(ctx: CanvasRenderingContext2D, cx: number, y: number, t: number) {
  const top = y - 92 + Math.sin(t * 2.4);
  ctx.save();
  ctx.strokeStyle = COL.robeDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 4, top + 34); ctx.quadraticCurveTo(cx + 6, top + 58, cx + 24, top + 50); ctx.stroke();
  ctx.fillStyle = COL.skin;
  ctx.beginPath(); ctx.arc(cx + 25, top + 49, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLog(ctx: CanvasRenderingContext2D, o: Ob, gy: number) {
  const r = o.h / 2, y = gy - o.h;
  ctx.fillStyle = COL.wood;
  ctx.beginPath(); ctx.roundRect(o.x + r, y, o.w - r, o.h, [0, 6, 6, 0]); ctx.fill();
  ctx.strokeStyle = COL.woodDark; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(o.x + r + 6, y + 7); ctx.lineTo(o.x + o.w - 8, y + 7);
  ctx.moveTo(o.x + r + 12, y + o.h - 6); ctx.lineTo(o.x + o.w - 4, y + o.h - 6); ctx.stroke();
  ctx.fillStyle = COL.woodLight;
  ctx.beginPath(); ctx.ellipse(o.x + r, y + r, r * 0.8, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COL.wood;
  ctx.beginPath(); ctx.ellipse(o.x + r, y + r, r * 0.45, r * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(o.x + r, y + r, r * 0.15, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawFence(ctx: CanvasRenderingContext2D, o: Ob, gy: number) {
  ctx.fillStyle = COL.wood;
  const post = (px: number) => {
    ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy - o.h + 5); ctx.lineTo(px + 3.5, gy - o.h);
    ctx.lineTo(px + 7, gy - o.h + 5); ctx.lineTo(px + 7, gy); ctx.closePath(); ctx.fill();
  };
  ctx.fillRect(o.x - 2, gy - o.h * 0.78, o.w + 4, 6);
  ctx.fillRect(o.x - 2, gy - o.h * 0.4, o.w + 4, 6);
  ctx.fillStyle = COL.woodDark;
  ctx.fillRect(o.x - 2, gy - o.h * 0.78 + 4, o.w + 4, 2);
  ctx.fillRect(o.x - 2, gy - o.h * 0.4 + 4, o.w + 4, 2);
  post(o.x); post(o.x + o.w - 7);
}

/** Lobo virado para a esquerda (vem na direção da ovelha); foge para a direita quando o pastor chega. */
function drawWolf(ctx: CanvasRenderingContext2D, o: Ob, gy: number, legs: number) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, gy);
  if (o.flee) ctx.scale(-1, 1);
  ctx.translate(-o.w / 2, 0);
  ctx.lineCap = 'round';
  ctx.strokeStyle = COL.wolfDark; ctx.lineWidth = 4;
  const s = Math.sin(legs * 1.3) * 6;
  for (const [lx, d] of [[14, s], [20, -s], [38, -s], [44, s]]) {
    ctx.beginPath(); ctx.moveTo(lx, -16); ctx.lineTo(lx + d, -2); ctx.stroke();
  }
  // rabo
  ctx.strokeStyle = COL.wolf; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(48, -24); ctx.quadraticCurveTo(58, -26, 60, -36 + Math.sin(legs) * 2); ctx.stroke();
  // corpo
  ctx.fillStyle = COL.wolf;
  ctx.beginPath(); ctx.ellipse(30, -24, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COL.wolfBelly;
  ctx.beginPath(); ctx.ellipse(30, -18, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
  // cabeça com focinho e orelhas
  ctx.fillStyle = COL.wolf;
  ctx.beginPath(); ctx.arc(12, -32, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, -36); ctx.lineTo(-4, -29); ctx.lineTo(9, -26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -39); ctx.lineTo(13, -48); ctx.lineTo(17, -38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COL.wolfDark;
  ctx.beginPath(); ctx.arc(-3.5, -29.5, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F2C94C';
  ctx.beginPath(); ctx.arc(9, -34, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function hills(ctx: CanvasRenderingContext2D, w: World, base: number, amp: number, f: number, k: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, w.GY);
  const off = w.scroll * k;
  for (let x = 0; x <= w.WW + 10; x += 10) {
    const X = x + off;
    ctx.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(X * f)) * (0.7 + 0.3 * Math.sin(X * f * 0.41 + 1.3)));
  }
  ctx.lineTo(w.WW + 10, w.GY); ctx.closePath(); ctx.fill();
}

function drawScene(ctx: CanvasRenderingContext2D, w: World) {
  const { WW, WH, GY } = w;
  ctx.clearRect(0, 0, WW, WH);
  // nuvens
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx0, cy, s] of [[60, 0.18, 1], [330, 0.1, 0.8], [620, 0.22, 1.2], [900, 0.14, 0.9]]) {
    const loop = Math.max(WW + 160, 1000);
    const cx = ((cx0 - w.scroll * 0.06) % loop + loop) % loop - 80;
    const cyy = GY * cy;
    for (const [dx, dy, r] of [[0, 0, 13], [14, -6, 15], [30, 0, 12], [15, 4, 12]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cyy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  hills(ctx, w, GY - 30, 70, 0.006, 0.12, COL.hillFar);
  hills(ctx, w, GY + 2, 38, 0.011, 0.35, COL.hillNear);
  // chão
  ctx.fillStyle = COL.grass; ctx.fillRect(0, GY, WW, WH - GY);
  ctx.fillStyle = COL.grassLine; ctx.fillRect(0, GY, WW, 2.5);
  ctx.strokeStyle = COL.tuft; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const step = 37, off = w.scroll % step;
  for (let x = -off; x < WW + step; x += step) {
    const k = Math.floor((x + w.scroll) / step);
    const y = GY + 10 + ((k * 53) % 5) * 7;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 5); ctx.moveTo(x, y); ctx.lineTo(x + 2.5, y - 5); ctx.stroke();
  }
  for (const o of w.obs) {
    if (o.kind === 'log') drawLog(ctx, o, GY);
    else if (o.kind === 'fence') drawFence(ctx, o, GY);
    else drawWolf(ctx, o, GY, w.legs);
  }
  // pastor e ovelha
  const pcx = w.px + 18;
  if (w.phase === 'end' || (w.phase === 'caught' && w.t >= 1.25)) {
    const k = w.phase === 'end' ? 1 : ease((w.t - 1.25) / 0.5);
    drawShepherd(ctx, pcx, GY, 'hold', w.t);
    const hx = pcx - 6, hy = GY - 92 + 66 + Math.sin(w.t * 2.4);
    const sx = w.sx + (hx - w.sx) * k, sy = GY + (hy - GY) * k - Math.sin(k * Math.PI) * 18;
    drawSheep(ctx, sx, sy, 0, w.rot * (1 - k), true);
    if (k >= 1) drawArms(ctx, pcx, GY, w.t);
    // coração subindo
    const ht = w.phase === 'end' ? Math.min(w.t, 3) : 0;
    if (ht > 0 && ht < 2.2) {
      ctx.globalAlpha = 1 - ht / 2.2;
      heart(ctx, pcx + 10, GY - 112 - ht * 22, 7);
      ctx.globalAlpha = 1;
    }
  } else {
    const mode = w.phase === 'idle' ? 'stand' : 'run';
    drawShepherd(ctx, pcx, GY, mode, w.t);
    drawSheep(ctx, w.sx, GY - w.h, w.legs, w.rot, w.h > 1);
  }
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = COL.heart;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
  ctx.fill();
}

/* ---------- regras ---------- */

function spawn(w: World) {
  const late = w.dist > 900;
  const r = Math.random();
  let kind: Kind = r < 0.5 ? 'log' : 'fence';
  if (late && r > 0.68) kind = 'wolf';
  const size = kind === 'log' ? { w: rand(40, 58), h: 22 } : kind === 'fence' ? { w: rand(30, 44), h: rand(40, 50) } : { w: 52, h: 36 };
  w.obs.push({ kind, x: w.WW + 30, ...size, flee: false });
  // espaço até o próximo: dá tempo de cair e pular de novo, e aperta com a velocidade
  w.gap = w.speed * rand(0.95, 1.75) + 50;
}

function hitTest(w: World) {
  const sl = w.sx + 9, sr = w.sx + 40, sb = w.h + 3, st = w.h + 34;
  return w.obs.find(o => {
    const ol = o.x + 4, or = o.x + o.w - 4, ot = o.h - 4;
    return sr > ol && sl < or && sb < ot && st > 0;
  }) ?? null;
}

export default function NotFound() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLElement>(null);
  const world = useRef<World>(freshWorld());

  useEffect(() => { document.title = 'Página não encontrada | BrandSheep'; }, []);

  const layout = useCallback(() => {
    const cv = canvas.current, box = scene.current;
    if (!cv || !box) return;
    const W = box.clientWidth, H = box.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const w = world.current;
    w.u = clamp(Math.min(H / 280, W / 520), 0.62, 1.6);
    w.WW = W / w.u; w.WH = H / w.u;
    w.GY = w.WH - Math.max(64, w.WH * 0.2);
    w.sx = clamp(w.WW * 0.24, 100, 210);
    if (w.phase === 'idle' || w.phase === 'run') w.px = w.sx - 88;
    const ctx = cv.getContext('2d')!;
    ctx.setTransform(dpr * w.u, 0, 0, dpr * w.u, 0, 0);
    drawScene(ctx, w); // trocar o tamanho apaga o canvas: redesenha já, sem esperar o próximo quadro
  }, []);

  const start = useCallback(() => {
    const w = world.current, keep = { u: w.u, WW: w.WW, WH: w.WH, GY: w.GY, sx: w.sx };
    world.current = { ...freshWorld(), ...keep, px: keep.sx - 88, phase: 'run' };
    setScore(0); setPhase('run');
  }, []);

  const press = useCallback(() => {
    const w = world.current;
    if (w.phase === 'idle') { start(); world.current.vy = 780; world.current.holding = true; return; }
    if (w.phase === 'end' && w.t > 0.6) { start(); return; }
    if (w.phase !== 'run') return;
    w.holding = true;
    if (w.h < 2) { w.vy = 780; w.holdT = 0; } else w.buffer = 0.13;
  }, [start]);
  const release = useCallback(() => { world.current.holding = false; }, []);

  // laço do jogo
  useEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (scene.current) ro.observe(scene.current);
    let raf = 0, last = 0, shown = -1;
    const frame = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      const w = world.current;
      w.t += dt;
      if (w.phase === 'run') {
        w.speed = Math.min(720, w.speed + 9 * dt);
        const dx = w.speed * dt;
        w.dist += dx; w.scroll += dx; w.legs += dt * w.speed / 26;
        // pulo: segurar deixa a subida mais leve por um instante
        const G = w.holding && w.vy > 0 && w.holdT < 0.24 ? 1150 : 2600;
        if (w.vy > 0) w.holdT += dt;
        w.h += w.vy * dt; w.vy -= G * dt;
        if (w.h <= 0) {
          w.h = 0; w.vy = 0;
          if (w.buffer > 0) { w.vy = 780; w.holdT = 0; w.buffer = 0; }
        }
        w.buffer = Math.max(0, w.buffer - dt);
        for (const o of w.obs) o.x -= dx + (o.kind === 'wolf' ? 110 * dt : 0);
        w.obs = w.obs.filter(o => o.x + o.w > -60);
        w.gap -= dx;
        if (w.gap <= 0) spawn(w);
        // o pastor chega um pouco mais perto e se afasta, sem nunca alcançar enquanto a ovelha corre
        w.px = w.sx - 88 + Math.sin(w.t * 1.1) * 7;
        const m = Math.floor(w.dist / 25);
        if (m !== shown && hud.current) { shown = m; hud.current.textContent = String(m); }
        if (hitTest(w)) {
          w.phase = 'caught'; w.t = 0; w.px0 = w.px; w.holding = false;
          for (const o of w.obs) if (o.kind === 'wolf') o.flee = true;
          setScore(m);
        }
      } else if (w.phase === 'caught') {
        // a ovelha tropeça, o pastor vem buscar e pega no colo
        if (w.t < 0.45) { w.rot = -ease(w.t / 0.45) * 0.55; w.sx -= 50 * dt; }
        w.h = Math.max(0, w.h + w.vy * dt); w.vy -= 2600 * dt;
        if (w.t > 0.25) w.px = w.px0 + (w.sx - 30 - w.px0) * ease((w.t - 0.25) / 1);
        for (const o of w.obs) if (o.flee) { o.x += 420 * dt; }
        w.legs += dt * 10;
        if (w.t > 1.8) {
          w.phase = 'end'; w.t = 0;
          const final = Math.floor(w.dist / 25);
          setBest(b => { if (final > b) { localStorage.setItem(BEST_KEY, String(final)); return final; } return b; });
          setPhase('end');
        }
      } else if (w.phase === 'end') {
        for (const o of w.obs) if (o.flee) o.x += 420 * dt;
      }
      const ctx = canvas.current?.getContext('2d');
      if (ctx) drawScene(ctx, w);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [layout]);

  // teclado: espaço, seta para cima ou W pulam (sem roubar o espaço de botões e links)
  useEffect(() => {
    const isJump = (e: KeyboardEvent) => e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
    const down = (e: KeyboardEvent) => {
      if (!isJump(e) || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    const up = (e: KeyboardEvent) => { if (isJump(e)) release(); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [press, release]);

  const record = phase === 'end' && score > 0 && score >= best;

  return (
    <div className="nf">
      <header className="nf-top">
        <Link to="/" className="brand"><Sheep /><span><b>BrandSheep</b></span></Link>
        <div className="nf-hud">
          <span><b ref={hud}>0</b> m</span>
          {best > 0 && <span>recorde <b>{best}</b> m</span>}
        </div>
      </header>
      <div className="nf-title">
        <h1>404 · Página não encontrada</h1>
        <p>{phase === 'run' || phase === 'caught'
          ? 'Toque para pular. Segure para pular mais alto.'
          : 'Essa página fugiu, e a ovelha também quer fugir do pastor. Pule troncos, cercas e lobos.'}</p>
      </div>
      <div
        ref={scene}
        className="nf-run"
        role="application"
        aria-label="Jogo: a ovelha corre do pastor. Toque, ou aperte espaço, para pular troncos, cercas e lobos"
        onPointerDown={e => { if (e.button === 0) { e.preventDefault(); press(); } }}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {phase === 'idle' && <p className="nf-hint">Toque aqui ou aperte espaço para correr</p>}
        {phase === 'end' && (
          <div className="nf-end" aria-live="polite" onPointerDown={e => e.stopPropagation()}>
            <p className="nf-end-k">O pastor te alcançou</p>
            <p><b>{score} m</b> de fuga{record ? ' · novo recorde!' : ''}</p>
            <p className="nf-end-sub">Ele deixa as 99 e vai atrás da que se perdeu. Você também achou o caminho de volta.</p>
            <div className="nf-actions">
              <button type="button" className="btn btn-hay" onClick={start}>Correr de novo</button>
              <Link className="btn btn-primary" to="/">Voltar ao início</Link>
            </div>
          </div>
        )}
      </div>
      <nav className="nf-links"><Link to="/">Início</Link><Link to="/app">Portal</Link><Link to="/entrar">Entrar</Link></nav>
    </div>
  );
}
