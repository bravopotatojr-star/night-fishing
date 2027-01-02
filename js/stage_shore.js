// 뭍의 자리 셋: 두만강의 넓적한 바위, 나일강의 잠긴 돌계단, 티티카카호의 갈대섬
import { sway } from './weather.js';
import { since } from './finale.js';
import { cover, put, shown, swim } from './art.js';
import { doll } from './doll.js';
import { afar, afloat, bank, dark, drift, lapping, ripple, view, waters } from './draw_world.js';
import { mist } from './scene.js';
import { keep, orb } from './keep.js';
import { layered, spotOn } from './layers.js';
import { box, circ, ease, fade, glow, mirror, oval, seedy, slab, wide } from './shapes.js';

const flick = (time) => 1 + Math.sin(time * 15) * 0.06 + Math.sin(time * 6.1) * 0.06;
// 물방울이 튀어 오른다
export function spray(g, x, y, k, t, n = 9) {
  if (t < 0 || t > 1.4) return;
  for (let i = 0; i < n; i++) { const a = seedy(i + 5) * 2 - 1, v = 46 + seedy(i) * 60, q = t * (0.9 + seedy(i + 9) * 0.5); if (q > 1) continue;
    circ(g, x + a * 46 * k * q, y - (v * q - 90 * q * q) * k, (1 + seedy(i + 3) * 2.4) * k * (1 - q * 0.6), `rgba(226,240,250,${0.9 * (1 - q)})`); }
  if (t < 1) { g.lineWidth = 2 * k; g.strokeStyle = `rgba(216,234,248,${0.6 * (1 - t)})`; g.beginPath();
    g.ellipse(x, y, 50 * k * t, 11 * k * t, 0, 0, 7); g.stroke(); }
}
// 두만강: 세찬 여울. 기슭이 왼쪽에서 물로 내려오고 모닥불이 탄다
export const ROCK = {
  pre: 'tm',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.48 : 0.54)); P.wy = Math.round(P.gy - 12 * c); P.water = P.gy + 18 * c;
    P.near = [P.tip + 54 * c, P.gy + 34 * c]; P.far = [w * 0.95, P.wy + 34 * c]; P.lamp = [P.tip + 2 * c, P.gy - 15 * c, 0.58, '255,140,60'];
  },
  back(g, P) {
    const { w, h, k, c, time, wy } = P; afar(g, P); waters(g, P);
    for (let i = 0; i < 34; i++) {   // 빠른 물살. 가까울수록 굵고 빠르며, 바위 뒤는 잔잔하다
      const d = seedy(i + 40) ** 1.4, y = wy + (7 * k + d * (h - wy) * 0.9), l = (14 + seedy(i + 7) * 90) * k * (0.4 + d),
        v = 0.12 + d * 0.22 + seedy(i + 2) * 0.05,
        x = ((seedy(i) * 1.5 + time * v) % 1.5 - 0.25) * w, a = (0.08 + 0.24 * seedy(i + 3)) * (0.6 + 0.4 * Math.sin(time * 3 + i));
      g.lineWidth = (1 + d * 2.4) * k; g.lineCap = 'round'; g.strokeStyle = `rgba(212,232,242,${a})`; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + l * 0.5, y + (seedy(i + 20) - 0.5) * 12 * k, x + l, y + (1 + seedy(i + 12) * 7) * k); g.stroke();
    }
    if (P.show) leap(g, P); else rocks(g, P);
    mist(g, w, wy + 4 * k, k, time, 0.06); dark(g, P);
  },
  floor(g, P) {
    const { h, gy, c, tip, time, wy, tx, k } = P, end = tip + 30 * c, tall = 108 * c;
    put(g, 'tm_pine', Math.min(tx - 58 * c, 30 * c), gy + 14 * c, Math.min(gy * 0.98, 290 * c), { rot: sway(time, 0.5) * 0.006 });
    mirror(g, end - 2 * c, gy + 60 * c, Math.min(h - gy, 120 * c), time, c, '6,14,22');
      afloat(g, -40, end + 90 * c, gy + 62 * c, c, time, () => { bank(g, 'tm_bank', end, gy, tall, { rise: 0.24 });
      for (const [x, y, s, f] of [[-6, 70, 50, false], [-74, 78, 30, true], [-196, 84, 40, false]]) put(g, 'tm_rock', end + x * c, gy + y * c, s * c,
        { flip: f }); });   // 기슭의 아랫돌은 물에 잠긴다
    lapping(g, -20, end + 22 * c, gy + 62 * c, c, time, '206,226,236', 14);
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 3 * c, 54 * c, 6 * c, 'rgba(0,0,0,.4)'); put(g, 'tm_tent', tx + x, gy + 8 * c, 104 * c);
    if (lit) glow(g, tx + x, gy - 30 * c, 34 * c, '255,170,90', lit); },
  light(g, { lamp, gy, c, out, time }) {
    const x = lamp[0], f = flick(time); oval(g, x, gy + 5 * c, 24 * c, 5 * c, 'rgba(0,0,0,.4)');
    put(g, 'tm_fire', x, gy + 9 * c, 42 * c, { part: out ? [0, 0.42, 1, 0.58] : null }); if (out) return;
    glow(g, x, gy - 14 * c, 52 * c * f, '255,150,60', 0.6); glow(g, x, gy - 13 * c, 13 * c * f, '255,236,170', 0.55);
    for (let i = 0; i < 7; i++) { const p = (time * (0.35 + seedy(i) * 0.3) + seedy(i + 4)) % 1;
      circ(g, x + Math.sin(i * 5 + time * 1.7) * (4 + p * 20) * c, gy - (26 + p * (60 + seedy(i + 8) * 50)) * c, (0.7 + seedy(i + 2)) * c,
        `rgba(255,180,80,${1 - p})`); }
  },
  front() {},
};
// 여울의 바위 둘. 크기가 다르고 아래쪽에 거품이 인다
function rocks(g, { w, h, k, c, wy, time }) {
  for (const [x, y, s, f] of [[0.9, 0.16, 1, false], [0.62, 0.05, 0.5, true]]) { const X = w * x, Y = wy + (h - wy) * y, l = 58 * c * s;
    put(g, 'tm_rock', X, Y + 5 * c * s, 40 * c * s, { part: [0, 0, 1, 0.86], ay: 0.86, flip: f });
    for (let i = 0; i < 7; i++) slab(g, X - l * 0.9 + seedy(i + s * 9) * l * 2.2 + Math.sin(time * 5 + i) * 3 * k, Y + seedy(i + 4) * 8 * c * s,
      (8 + seedy(i) * 22) * k * s,
      2 * k, 1, `rgba(232,242,248,${0.3 + 0.35 * seedy(i + 2)})`); }
}
// 한 장면: 연어 떼가 달빛을 차고 뛰어오른다
function leap(g, P) {
  const { w, h, k, c, show: t, wy } = P, mx = w * view(P.place).moon[0]; glow(g, mx, wy, w * 0.4, '190,216,250', 0.3 * Math.min(1, t, 6 - t));
  for (let i = 0; i < 13; i++) {
    const s = 0.5 + seedy(i + 3) * 0.9, at = 0.4 + seedy(i) * 4, q = (t - at) / (0.9 + s * 0.35), x0 = w * (0.44 + seedy(i + 11) * 0.5),
      y0 = wy + (16 + s * 52) * c,
      up = (90 + seedy(i + 6) * 120) * c * s * (h > w ? 1 : 0.8); if (q < 0 || q > 1.8) continue;
    if (q < 1) { const x = x0 + (q - 0.5) * 120 * c * s, y = y0 - Math.sin(Math.PI * q) * up; g.save(); g.translate(x, y); g.rotate((q - 0.5) * 2.1);
      g.scale(-1, 1);
      swim(g, 'yeoneo', 0, 0, 96 * c * s, t * 22 + i, { amp: 0.07 }); g.restore(); spray(g, x0 - 60 * c * s, y0, c * s, q * 1.4); }
    else spray(g, x0 + 60 * c * s, y0, c * s, (q - 1) * 1.3);
  }
}
// 나일강: 돌계단이 물속으로 이어진다. 둥근 바위섬과 흰 돛 하나
// 나일강의 먼 둑: 곧은 선을 낮은 모래 언덕과 야자 몇 그루, 강 안개로 끊는다. 가만히 있으므로 한 번만 그린다
function haze(g, { w, h, wy, k, time, dim }) {
  const H = 92 * k, top = wy - H, x0 = h > w ? 0 : Math.round(w * 0.28), [hx, hy, W] = spotOn('nl_far', 2, 0.6025, 0.672, w, wy + 3, 0.5),
    q = 0.85 + 0.15 * Math.sin(time * 1.7);
  if (layered('nl_far')) { box(g, hx - W * 0.0048, hy - W * 0.011, W * 0.0096, W * 0.022, `rgba(255,196,106,${0.9 * dim * q})`);   // 아직 안 자는 집 하나
    orb(g, hx, hy, W * 0.034, W * 0.034, '255,176,86', 0.62 * dim * q); orb(g, hx, hy + W * 0.016, W * 0.03, W * 0.006, '255,186,100', 0.5 * dim * q); }
  g.globalAlpha = 0.35 + 0.65 * dim; g.drawImage(keep('nile', [w, h, wy, shown('nl_palm'), shown('nl_hill'), g.canvas.width].join(), w - x0, H,
    g.canvas.width / w, (q) => { q.translate(-x0, 0);
    const y = H - 38 * k; for (const [x, t, f] of [[0.86, 46, true], [1.02, 62, false]]) put(q, 'nl_hill', w * x, H - 20 * k, t * k, { flip: f,
      tone: '#7a4f3c', a: 0.8 });
    for (const [x, t, f] of [[0.735, 50, false], [0.757, 66, true], [0.9, 40, false], [0.965, 58, true]]) put(q, 'nl_palm', w * x, y + 14 * k, t * k,
      { flip: f, tone: '#4a3230', a: 0.78 });
    for (let i = 0; i < 15; i++) orb(q, w * (0.46 + i * 0.04 + seedy(i + 3) * 0.05), H - (26 + seedy(i + 8) * 18) * k, (70 + seedy(i) * 110) * k,
      (9 + seedy(i + 5) * 15) * k,
      '206,146,112', 0.34 + seedy(i + 11) * 0.3);
  }), x0, top, w - x0, H); g.globalAlpha = 1;
  for (let i = 0; i < 2; i++) orb(g, w * (0.5 + ((seedy(i + 2) * 0.6 + time * (0.002 + i * 0.0007)) % 0.62)), wy - (10 + i * 9) * k, (150 + i * 50) * k,
    13 * k, '224,168,132', 0.42 * dim);
}
// 오른쪽 먼 물에 닻을 내린 돛단배. 돛대의 등불이 물에 짧은 빛 길을 낸다
function sail(g, { w, h, wy, k, c, time, dim }) {
  // 밤이 끝나 갈 무렵에는 돛을 펴고 가까이 왔다가, 달 앞을 지나 강을 따라 떠난다
  const t = Math.max(0, since()), near = ease(t / 9), gone = Math.max(0, t - 4) ** 2 / (Math.max(0, t - 4) + 5), tall = h > w,
    s = (tall ? 96 : 118) * k * (1 + 0.85 * near),
    x = w * ((tall ? 0.79 : 0.775) - 0.12 * near) + gone * 17 * k, y = wy + 9 * c + 22 * k * near, bob = Math.sin(time * 0.9) * 1.5 * k,
    l = s * wide('felucca'), q = flick(time);
  const tilt = Math.sin(time * 0.6) * 0.014, lx = x + l * 0.42, ly = y - s * 0.3 + bob;
  put(g, 'felucca', x, y + bob, s, { ay: 0.94, part: [0, 0.3, 1, 0.63], sy: -0.5, a: 0.24 });
  for (let i = 0; i < 6; i++) { const o = seedy(i + 51), e = (36 - i * 3) * (0.45 + o * 0.7) * k;
    orb(g, lx + Math.sin(time * (1.1 + o) + i * 1.9) * (2 + i) * k, y + (5 + i * 10) * k, e, (3 + o * 2.6) * k, '255,190,104',
    (1.1 - i * 0.15) * dim * q); }
  put(g, 'felucca', x, y + bob, s, { ay: 0.94, part: [0, 0, 1, 0.94], rot: tilt }); ripple(g, x, y, l * 0.44, k, time, 0.3);
  orb(g, lx, ly, 62 * k, 50 * k, '255,178,92', 0.5 * dim * q); orb(g, lx, ly, 11 * k, 11 * k, '255,240,200', dim);
}
export const STEPS = {
  pre: 'nl',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.47 : 0.52)); P.wy = Math.round(P.gy - 16 * c); P.water = P.gy + 24 * c;
    P.near = [P.tip + 66 * c, P.gy + 42 * c]; P.far = [w * 0.94, P.wy + 40 * c]; P.lamp = [P.tip - 2 * c, P.gy - 24 * c, 0.56, '255,176,90'];
  },
  back(g, P) {
    const { w, wy, k, c, time } = P; afar(g, P); haze(g, P); waters(g, P);
    sail(g, P);
    const x = w * 0.93, y = wy + 34 * c; put(g, 'nl_rock', x, y + 8 * c, 52 * c, { part: [0, 0, 1, 0.94], ay: 0.94 });
      put(g, 'nl_rock', x, y + 3 * c, 52 * c, { part: [0, 0.3, 1, 0.7], sy: -0.5, a: 0.2 });
    ripple(g, x, y + 4 * c, 58 * c, k, time, 0.3); dark(g, P);
  },
  floor(g, P) {
    const { w, h, gy, c, tip, time, tx, k } = P, end = tip + 104 * c, tall = 76 * c, low = gy + 24 * c;
    put(g, 'nl_palm', Math.min(tx - 54 * c, 20 * c), gy + 6 * c, Math.min(gy * 0.95, 270 * c), { rot: sway(time, 0.6) * 0.008 });
    mirror(g, tip + 10 * c, gy + 50 * c, Math.min(h - gy, 130 * c), time, c, '20,14,18');
    g.save(); g.globalAlpha = 0.3; bank(g, 'nl_steps', end, gy, tall, { rise: 0.2 }); g.restore();   // 물에 잠긴 아랫단은 어렴풋하다
    g.save(); g.beginPath(); g.moveTo(-20, 0); g.lineTo(w, 0); g.lineTo(w, low); for (let x = end + 20 * c; x > tip + 14 * c;
      x -= 6 * c) g.lineTo(x, low + Math.sin(x / 9 / c + time) * 1.4 * c);
    for (let x = tip + 8 * c; x > -20; x -= 7 * c) g.lineTo(x, gy + (49 + Math.sin(x / 11 / c + time * 1.2) * 1.5) * c);
    g.lineTo(-20, gy + 49 * c); g.closePath(); g.clip(); bank(g, 'nl_steps', end, gy, tall, { rise: 0.2 }); g.restore();
    lapping(g, tip + 12 * c, end + 6 * c, low, c, time, '244,214,180', 8); lapping(g, -20, tip + 8 * c, gy + 50 * c, c, time, '214,190,170', 9);
    if (P.show) twin(g, P);
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 3 * c, 52 * c, 6 * c, 'rgba(0,0,0,.38)'); put(g, 'nl_hut', tx + x, gy + 7 * c, 108 * c);
    if (lit) glow(g, tx + x, gy - 32 * c, 34 * c, '255,190,110', lit); },
  light(g, { lamp, gy, c, out, time }) {
    const x = lamp[0], f = flick(time * 0.8); oval(g, x, gy + 4 * c, 20 * c, 4 * c, 'rgba(0,0,0,.4)');
      put(g, 'nl_lamp', x, gy + 7 * c, 44 * c, { part: out ? [0, 0.2, 1, 0.8] : null });
    if (out) return; orb(g, x, gy - 30 * c, 44 * c * f, 44 * c * f, '255,190,96', 0.62); orb(g, x, gy - 30 * c, 9 * c * f, 9 * c * f, '255,246,210', 0.7);
      oval(g, x - 30 * c, gy + 4 * c, 120 * c * f, 7 * c, 'rgba(255,206,130,.16)');
  },
  front(g, { w, h, k, time }) {   // 목소리가 들리면 더 흔들리는 물가의 갈대 한 무더기
    const s = Math.min(h * 0.3, 190 * k); put(g, 'reeds', w * 0.985, h + s * 0.06, s, { flip: true, rot: sway(time, 0.9) * 0.035, a: 0.95 });
  },
};
// 한 장면: 물에 비친 내 그림자 곁에 그림자가 하나 더 있다
function twin(g, P) {
  const { w, h, c, gy, home, show: t, time, tall } = P, a = Math.min(1, t * 1.4, (6 - t) * 1.5), y = gy + 58 * c, b = ease((t - 1.5) / 1.6),
    s = tall ? 1.15 : 1.35;
  box(g, -20, 0, w + 40, h, `rgba(6,4,10,${0.34 * a})`); glow(g, home - 20 * c, y + 50 * c, 150 * c, '255,190,120', 0.34 * a);
  g.save(); g.beginPath(); g.rect(-20, y - 4 * c, w + 40, h); g.clip();
  for (const [x, q, n] of [[home, a, 'hero'], [home - 62 * c, a * b, 'visitor']]) { const wob = Math.sin(time * 1.6 + x) * 3 * c; g.save();
    g.translate(x + wob, y); g.scale(s, -s * 1.1);
    g.globalAlpha = 0.9 * q; doll(g, n, 0, 0, 62 * c, { breathe: time, shadow: false, tone: '#07060b', feet: n === 'hero',
      wear: n === 'hero' ? 'nl_me' : 'nl_vis' });
    if (n === 'visitor') for (const d of [-0.12, 0.1]) box(g, d * 62 * c - 3 * c, -38 * c, 6.5 * c, 6.5 * c,
      `rgba(240,248,255,${Math.min(1, Math.max(0, t - 3) * 2)})`); g.restore(); }
  for (let i = 0; i < 9; i++) slab(g, home - (110 - seedy(i) * 120) * c, y + (8 + i * 11 + Math.sin(time * 2 + i) * 2) * c,
    (30 + seedy(i + 4) * 70) * c, (1 + seedy(i + 7) * 1.6) * c, 1, `rgba(226,200,176,${0.24 * a})`);
  g.restore();
}
// 티티카카호: 갈대를 쌓은 섬. 물이 낮고 하늘이 아주 넓다
export const ISLE = {
  pre: 'tc',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.53 : 0.62)); P.wy = Math.round(P.gy - 9 * c); P.water = P.gy + 16 * c;
    P.near = [P.tip + 50 * c, P.gy + 28 * c]; P.far = [w * 0.95, P.wy + 24 * c]; P.lamp = [P.tip - 2 * c, P.gy - 10 * c, 0.46, '255,120,60'];
  },
  back(g, P) {
    const { w, h, wy, k, time, show: t } = P; afar(g, P); waters(g, P);
    if (t && shown('tc_far')) { const a = Math.min(1, t / 1.6, (6 - t)) * 0.94;   // 바람이 멎어 하늘이 통째로 물에 비친다
      g.save(); g.globalAlpha = a; g.translate(0, wy * 2); g.scale(1, -1); cover(g, 'tc_far', -20, wy - (h - wy) - 20, w + 40, h - wy + 22,
        view(P.place).fx, 1, Math.max(1, wy / (h - wy) * 0.9)); g.restore();
      fade(g, -20, wy, w + 40, h - wy + 20, `rgba(20,30,80,${0.1 * a})`, `rgba(6,10,40,${0.4 * a})`);
      for (let i = 0; i < 90; i++) { const up = i % 2, y = up ? seedy(i) ** 1.3 * wy * 0.86 : wy + 8 * k + seedy(i) * (h - wy);
        circ(g, seedy(i + 200) * w, y, (0.5 + seedy(i + 90) ** 3 * 2.3) * k,
        `rgba(226,236,255,${a * (0.4 + 0.6 * Math.abs(Math.sin(time * 0.8 + i)))})`); } }
    else drift(g, 'totora', { w, y: wy, k, time }, { h: 44, pace: 0.006, sink: 0.14, low: 14, from: 0.5 });
    dark(g, P);
  },
  floor(g, P) {
    const { h, gy, c, tip, time, k } = P, end = tip + 26 * c; put(g, 'tc_arch', 8 * c, gy + 20 * c, 128 * c, { rot: sway(time, 0.7) * 0.012 });
    mirror(g, end - 24 * c, gy + 50 * c, Math.min(h - gy, 90 * c), time, c, '6,10,26');
      bank(g, 'tc_isle', end, gy, 92 * c, { rise: 0.26, dy: Math.sin(time * 0.8) * 0.8 * c });
    lapping(g, -20, end - 8 * c, gy + 50 * c, c, time, '196,212,240', 10);
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 4 * c, 50 * c, 6 * c, 'rgba(0,0,0,.36)'); put(g, 'tc_hut', tx + x, gy + 9 * c, 112 * c);
    if (lit) glow(g, tx + x, gy - 30 * c, 30 * c, '255,170,100', lit); },
  light(g, { lamp, gy, c, out, time }) {
    const x = lamp[0], f = flick(time * 0.5); oval(g, x, gy + 6 * c, 21 * c, 4 * c, 'rgba(0,0,0,.4)'); put(g, 'tc_fire', x, gy + 9 * c, 36 * c);
      if (out) { oval(g, x, gy - 2 * c, 14 * c, 8 * c, 'rgba(6,8,16,.7)'); return; }
    glow(g, x, gy - 2 * c, 46 * c * f, '255,110,50', 0.6); glow(g, x, gy - 1 * c, 10 * c * f, '255,220,150', 0.5);
  },
  front(g, { home, gy, c, time, out }) {   // 높은 곳의 하얀 입김
    if (!out) for (let i = 0; i < 4; i++) { const p = (time * 0.32 + i * 0.07) % 1;
      if (p < 0.5) glow(g, home + (26 + p * 50) * c, gy - (30 + p * 22) * c, (3 + p * 20) * c, '226,236,250', 0.34 * (1 - p * 2)); }
  },
};
