// 물속 그리기: 어둠 속의 등불, 물에 잠긴 마을, 물고기와 손님의 그림자
import { DIVE as V } from './rules.js';
import { cover } from './art.js';
import { box, circ, fade, fish, glow, guest, oval, put, seedy, slab, text } from './shapes.js';
import { pier } from './stage.js';
import { hand, limb } from './scare.js';
import { earth } from './scene.js';

let dark = null;
const SIZE = 1.3;   // 물고기 그림의 크기
export function drawDive(g, S, w, h, time, fx) {
  const M = S.M, k = Math.max(0.8, Math.min(1.35, Math.min(w, h * 1.2) / 560)), half = w / 2 / k, tall = h / k;
  const cx = w / k >= V.width ? V.width / 2 : Math.max(half, Math.min(V.width - half, M.x)), cy = Math.max(tall * 0.32,
    Math.min(V.depth + 70 - tall * 0.5, M.y)) - tall * 0.42;
  const X = (x) => (x - cx) * k + w / 2, Y = (y) => (y - cy) * k, deep = Math.min(1, M.y / V.depth), px = X(M.x), py = Y(M.y);
  const sink = Math.max(0, cy) / V.depth;
  cover(g, 'deepbg', -20, -4, w + 40, h + 8, 0.2 + cx / V.width * 0.6, Math.min(1, sink * 1.1), 1.25);
  fade(g, -20, -4, w + 40, h + 8, `rgba(3,10,22,${sink * 0.72})`, `rgba(2,6,16,${0.25 + sink * 0.6})`);
  if (Y(0) > -10) {
    fade(g, -20, -10, w + 40, Y(0) + 10, '#aeb79a', '#d9d9b4');
    for (let i = 0; i < 24; i++) oval(g, ((i * 90 + Math.sin(time + i) * 20) * k) % (w + 80) - 20, Y(0) + Math.sin(time * 2 + i) * 2, 50 * k, 3.4 * k,
      i % 2 ? 'rgba(226,240,220,.55)' : 'rgba(60,110,110,.6)');
    pier(g, w, h, Y(-16), k, X(V.width / 2 + 60), X(V.width / 2 - 130));
  }
  g.globalAlpha = Math.max(0, 0.34 - deep * 0.5);   // 위에서 내려오는 빛줄기
  const beam = g.createLinearGradient(0, Y(0), 0, Y(620)); beam.addColorStop(0, 'rgba(200,240,215,.4)'); beam.addColorStop(1, 'rgba(190,235,215,0)');
  for (let i = 0; i < 6; i++) {
    const a = X(i * 260 + 60 + Math.sin(time * 0.3 + i) * 40); g.fillStyle = beam;
    g.beginPath(); g.moveTo(a, Y(0)); g.lineTo(a + 46 * k, Y(0)); g.lineTo(a - 40 * k, Y(620)); g.lineTo(a - 150 * k, Y(620)); g.fill();
  }
  g.globalAlpha = 1;
  village(g, X, Y, k, time);
  weeds(g, X, Y, k, time);
  events(S, fx);
  for (const o of M.ones) shape(g, M, o, X(o.x), Y(o.y), k, time);
  for (let i = 0; i < 40; i++) circ(g, X((seedy(i) * V.width + time * 6) % V.width), Y((seedy(i + 60) * V.depth + time * (4 + i % 5)) % V.depth),
    1.3 * k, 'rgba(200,230,240,.35)');
  diver(g, M, px, py, k, time);
  fx.draw(g, X, Y, k);
  night(g, w, h, px + M.dir * 26 * k, py, V.lamp * k, Math.min(0.95, 0.3 + deep * 0.75), time, M);
  for (const o of M.ones) if (o.f.id === 'agwi' && !(o.guest && o.wait > 0.7)) {   // 아귀의 등불은 어둠 속에서도 보인다. 손님도 흉내 낸다
    const r = o.f.size * SIZE * k, lx = X(o.x) + o.dir * r * 0.72, ly = Y(o.y) - r * 0.85;
    glow(g, lx, ly, r * 2, '170,255,225', 0.45); circ(g, lx, ly, r * 0.18, '#e4fff4');
  }
  for (const o of M.ones) if (o.guest && !o.gone && o.wait > 0.7) {   // 다가오는 눈은 어둠 속에서도 보인다
    const d = Math.hypot(o.x - M.x, o.y - M.y); if (d < V.sense) for (const s of [-8, 4]) box(g, X(o.x) + s * k, Y(o.y) - 8 * k, 6 * k, 6 * k,
      `rgba(232,244,255,${1 - d / V.sense})`);
  }
  hud(g, M, w, h, time);
  return px;
}
function shape(g, M, o, x, y, k, time) {
  const d = Math.hypot(o.x - M.x, o.y - M.y), near = d < 84, r = o.f.size * SIZE * k;
  if (o.guest && near && !o.gone) {
    const R = Math.max(17 * k, r), to = Math.atan2(M.y - o.y, M.x - o.x);
    for (const s of [-1, 1]) { const hx = x + Math.cos(to + s * 0.5) * R * 2.1, hy = y + Math.sin(to + s * 0.5) * R * 2.1;
      limb(g, x, y, x + Math.cos(to + s * 1.3) * R * 1.5, y + Math.sin(to + s * 1.3) * R * 1.5, hx, hy, 5 * k); hand(g, hx, hy, R * 0.26, undefined,
        s < 0, to + 1.57 + s * 0.4); }
    guest(g, x, y, R, 1.2); return;
  }
  g.save(); g.translate(x, y); g.scale(o.dir > 0 ? -1 : 1, 1); g.rotate(Math.sin(o.w * 2) * 0.05);
  fish(g, o.f.id, 0, 0, r, o.guest || d > V.lamp * 0.62, o.guest ? 0 : o.w * 7);   // 손님은 물고기 모양이지만 꼬리를 치지 않는다
  g.restore();
}
function diver(g, M, x, y, k, time) {
  const d = M.dir, tilt = Math.max(-0.5, Math.min(0.5, M.vy / 420)) + Math.sin(time * 5) * (Math.abs(M.vx) > 30 ? 0.09 : 0.03);
  M.got.slice(-3).forEach((q, i) => { g.save(); g.translate(x - d * (34 + i * 7) * k, y + (16 + i * 10) * k); g.scale(-d, 1); fish(g, q[0], 0, 0,
    9 * k, false, time * 6 + i); g.restore(); });
  put(g, 'diver', x, y, 56 * k, { ay: 0.5, flip: d < 0, rot: d * tilt + d * 0.16 });
  limb(g, x + d * 16 * k, y + 5 * k, x + d * 24 * k, y + 2 * k, x + d * 31 * k, y + 4 * k, 5 * k, '#0b0a0d'); limb(g, x + d * 16 * k, y + 5 * k,
    x + d * 24 * k, y + 2 * k, x + d * 31 * k,
    y + 4 * k, 3 * k, '#3f86c4');
  put(g, 'lantern', x + d * 33 * k, y + 2 * k, 27 * k, { ay: 0, rot: Math.sin(time * 3) * 0.1 }); glow(g, x + d * 33 * k, y + 18 * k, 30 * k,
    '255,214,130', 0.7);
}
// 잠긴 마을의 집: [차례, 그림, 자리, 높이, 뒤집기]. 큰 집 둘레에 작은 집이 모이고 사이가 비어 있다
const HOMES = [[0, 'house2', 60, 104, false], [1, 'house1', 262, 196, false], [2, 'house3', 430, 118, true], [3, 'house2', 800, 138, true],
  [4, 'house3', 1085, 168, false], [5, 'house1', 1290, 126, true], [6, 'house2', 1440, 92, false]];
// 물에 잠긴 집 한 채. y는 바닥, lit이면 창 너머에 불이 켜져 있다
export function house(g, n, x, y, h, time, lit, who = false, a = 1, flip = false) {
  put(g, n, x, y, h, { a, flip });
  if (!lit) return;
  const [wx, wy, s] = n === 'house1' ? [0, 0.35, 0.19] : n === 'house2' ? [0, 0.34, 0.25] : n === 'house3' ? [flip ? 0.03 : -0.03, 0.27, 0.24] : [0, 0.4, 0.2];
  if (n !== 'spring') { box(g, x + wx * h - s * h * 0.6, y - wy * h - s * h * 0.42, s * h * 1.2, s * h * 0.84, `rgba(232,176,86,${0.85 * lit})`);
    box(g, x + wx * h - 1.5, y - wy * h - s * h * 0.42, 3, s * h * 0.84, '#1a1410'); }
  glow(g, x + wx * h, y - wy * h, h * 0.5, '255,180,90', 0.4 * lit);
  if (who) { const q = x + Math.sin(time * 0.4) * h * 0.05; circ(g, q, y - (wy - 0.03) * h, h * 0.055, '#07090e'); box(g, q - h * 0.03,
    y - (wy - 0.01) * h, h * 0.016, h * 0.016, '#eef6ff');
    box(g, q + h * 0.01, y - (wy - 0.01) * h, h * 0.016, h * 0.016, '#eef6ff'); }
}
export function village(g, X, Y, k, time) {   // 바닥: 물에 잠긴 마을
  const f = V.depth;
  for (const [i, n, x, s, flip] of HOMES) {
    const lit = Math.sin(time * 0.5 + i * 2.2) > 0.1; house(g, n, X(x), Y(f + 8), s * k, time, lit ? 1 : 0, i % 3 === 1, 1, flip);
  }
  earth(g, X(-80), X(V.width + 80), Y(f + 14), Y(f) + 420 * k, X(-240), 0.94 * k);
  fade(g, X(-80), Y(f - 10), (V.width + 160) * k, 420 * k, 'rgba(5,26,36,.5)', 'rgba(2,8,16,.95)');
}
export function weeds(g, X, Y, k, time) {
  for (let i = 0; i < 17; i++) {   // 몇 포기씩 모여 난다
    const at = i / 4 | 0, x = (0.1 + at * 0.235 + (seedy(at + 9) - 0.5) * 0.14) * V.width + (seedy(i + 9) - 0.5) * 170,
      n = ['weed', 'weed3', 'weed', 'weed2'][(i + at) % 4], tall = n === 'weed';
    put(g, n, X(x), Y(V.depth + 12), (tall ? 90 + seedy(i) ** 2 * 220 : n === 'weed2' ? 60 + seedy(i) * 50 : 22 + seedy(i) * 26) * k,
      { rot: n === 'weed3' ? 0 : Math.sin(time * 0.8 + i) * 0.08, flip: seedy(i + 50) > 0.5, sx: tall ? 0.8 + seedy(i + 30) * 0.5 : 1 });
  }
}
// 등불 둘레만 보이는 어둠. 따로 그린 판에 구멍을 내어 덮는다
function night(g, w, h, x, y, r, a, time, M) {
  dark ??= document.createElement('canvas'); const s = 4, W = Math.ceil(w / s) + 12, H = Math.ceil(h / s) + 6;
  if (dark.width !== W || dark.height !== H) { dark.width = W; dark.height = H; }
  const q = dark.getContext('2d'), R = r * (1.75 + Math.sin(time * 9) * 0.02 - (M.close > 0.4 ? Math.abs(Math.sin(time * 21)) * 0.14 : 0)) / s,
    l = q.createRadialGradient(x / s + 6, y / s + 3, R * 0.2, x / s + 6, y / s + 3, R);
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.fillStyle = `rgba(2,6,16,${a})`; q.fillRect(0, 0, W, H);
  l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(0.55, 'rgba(0,0,0,.72)'); l.addColorStop(1, 'rgba(0,0,0,0)');
  q.globalCompositeOperation = 'destination-out'; q.fillStyle = l; q.fillRect(0, 0, W, H);
  g.drawImage(dark, -6 * s, -3 * s, W * s, H * s); glow(g, x, y, r * 1.1, '255,220,150', 0.16);
}
function hud(g, M, w, h, time) {   // 남은 숨
  const bw = Math.min(220, w * 0.4), p = Math.max(0, M.air / V.air), low = M.air < V.low;
  slab(g, 12, 50, bw + 4, 14, 7, 'rgba(6,8,12,.85)'); slab(g, 14, 52, Math.max(10, bw * p), 10, 5,
    low ? (Math.sin(time * 12) > 0 ? '#ff8a7a' : '#ffd0c8') : '#8fdcf2');
  text(g, '숨', 14 + bw + 16, 63, 16, '#d5f0f8');
}
function events(S, fx) {
  for (const e of S.fx.splice(0)) {
    if (e.name === 'grab') { fx.burst(e.x, e.y, 18, { c: '#dff6ff', up: 130, wide: 120, r: 3.5, fall: -140, life: 1.1 }); fx.word(e.x, e.y - 22, e.s,
      '#ffe27a', 22); fx.punch = 1; }
    else if (e.name === 'touch') { fx.burst(e.x, e.y, 30, { c: '#0a0f18', up: 200, wide: 200, r: 6, fall: -40, life: 1.2 }); fx.punch = 1; }
    else fx.burst(e.x, e.y - 10, e.name === 'kick' ? 4 : 6, { c: 'rgba(220,245,255,.75)', up: 60, wide: 30, r: 3, fall: -160, life: 1.4 });
  }
}
