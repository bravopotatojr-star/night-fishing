// 더운 물의 자리 셋: 아마존강의 잠긴 숲, 메콩강의 대나무 뗏목, 산호해의 모래톱
import { lit } from './shade_glow.js';
import { painted } from './paint.js';
import { cover, put, shown, swim, wide } from './art.js';
import { doll } from './doll.js';
import { afar, bank, dark, drift, lapping, ripple, waters } from './draw_world.js';
import { mist } from './scene.js';
import { spray } from './stage_shore.js';
import { box, circ, ease, fade, glow, mirror, oval, seedy, slab } from './shapes.js';

// 아마존강: 굵은 나무와 덩굴이 양옆과 위를 막아 하늘이 좁다
export const FOREST = {
  pre: 'am',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.49 : 0.55)); P.wy = Math.round(P.gy - 14 * c); P.water = P.gy + 20 * c;
    P.near = [P.tip + 56 * c, P.gy + 36 * c]; P.far = [w * 0.93, P.wy + 36 * c]; P.lamp = [P.tip + 2 * c, P.gy - 108 * c, 0.54, '190,230,90'];
  },
  back(g, P) {
    const { w, h, wy, k, c, time } = P; afar(g, P); waters(g, P);
    // 물에 잠긴 먼 나무 둘
    if (!painted()) for (const [x, y, s, f, a] of [[0.7, 9, 46, false, 0.8], [0.94, 24, 100, true, 0.66]]) { trunk(g, w * x, wy + y * c, s * c,
      { flip: f });
      trunk(g, w * x, wy + y * c, s * c, { flip: f, tone: '#0d1b18', a }); }   // 물에 잠긴 먼 나무 둘
    if (!painted()) for (const [x, y, l] of [[0.93, 24, 60], [0.7, 9, 30]]) { ripple(g, w * x, wy + y * c, l * c, k, time, 0.26);
      for (let i = 0; i < 8; i++) { const q = l * (0.9 - i * 0.07) * (0.6 + seedy(i + l) * 0.5) * c;
        slab(g, w * x - q / 2 + Math.sin(time + i) * 3 * c, wy + (y + 3 + i * 6) * c, q, 6.4 * c, 2, `rgba(4,10,10,${0.5 - i * 0.055})`); } }
    for (let i = 0; i < 7; i++) {   // 어둠 속에서 켜졌다 꺼지는 눈
      const on = Math.sin(time * (0.35 + seedy(i) * 0.3) + i * 2.1), x = w * (0.5 + seedy(i + 20) * 0.47),
        y = i % 3 ? wy - (10 + seedy(i + 8) * 90) * k : wy + (26 + seedy(i + 8) * 40) * c, s = (1.3 + seedy(i + 4) * 1.5) * k;
      if (on < 0.35) continue; const a = Math.min(1, (on - 0.35) * 5), shut = Math.sin(time * 2.3 + i * 5) > 0.97 ? 0.15 : 1;
      for (const d of [-1, 1]) { glow(g, x + d * s * 2.4, y, s * 4, '255,200,80', 0.35 * a);
        oval(g, x + d * s * 2.4, y, s, s * shut, `rgba(255,226,130,${0.9 * a})`); } }
    for (let i = 0; i < 12; i++) glow(g, seedy(i) * w + Math.sin(time * 0.6 + i) * 14 * k, wy - (seedy(i + 30) * 110 - 20) * k,
      (5 + seedy(i + 6) * 5) * k, '190,255,130',
      0.6 * Math.max(0, Math.sin(time * (0.9 + seedy(i + 3)) + i * 2)));
    if (P.show) whiteHat(g, P); mist(g, w, wy + 14 * k, k, time, 0.1); dark(g, P);
  },
  floor(g, P) {
    const { h, gy, c, tip, time } = P, end = tip + 28 * c;
    mirror(g, end - 10 * c, gy + 48 * c, Math.min(h - gy, 120 * c), time, c, '5,11,8'); bank(g, 'am_root', end, gy, 150 * c, { rise: 0.17 });
    lapping(g, -20, end - 10 * c, gy + 56 * c, c, time, '170,204,160', 9);
  },
  hut(g, { tx, gy, c, time }, x, lit) { oval(g, tx + x, gy + 4 * c, 62 * c, 6 * c, 'rgba(0,0,0,.45)'); trunk(g, tx + x, gy + 12 * c, 196 * c);
    if (lit) glow(g, tx + x, gy - 28 * c, 26 * c, '190,240,110', lit); for (let i = 0; i < 3;
      i++) glow(g, tx + (seedy(i) - 0.5) * 80 * c, gy - (70 + i * 31) * c, 5 * c, '190,255,130', 0.5 * Math.max(0, Math.sin(time * 1.3 + i * 2))); },
  light(g, { lamp, c, out, time }) {
    const x = lamp[0], y = lamp[1]; g.save(); g.translate(x, -10); g.rotate(Math.sin(time * 0.9) * 0.012);
    // 위의 덩굴에 매단 병
    g.lineWidth = 2.2 * c; g.strokeStyle = '#14190f'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5 * c, y * 0.5, 0, y - 12 * c); g.stroke();
    put(g, 'am_jar', 0, y + 30 * c, 46 * c); if (out) oval(g, 0, y + 14 * c, 11 * c, 14 * c, 'rgba(6,10,8,.8)');
      else { const f = 1 + Math.sin(time * 3.1) * 0.12 + Math.sin(time * 7) * 0.05;
      glow(g, 0, y + 14 * c, 52 * c * f, '190,240,90', 0.55); glow(g, 0, y + 14 * c, 14 * c, '240,255,180', 0.4); } g.restore();
  },
  front(g, { w, k, c, time, tall }) { const l = Math.min(w * 0.46, 330 * k), s = l / wide('am_vine');   // 오른쪽 위를 덮는 가지
    g.save(); g.translate(w + 8, tall ? 44 * c : -14 * k); g.rotate(Math.sin(time * 0.5) * 0.012); put(g, 'am_vine', -l / 2, 0, s, { ay: 0.1 });
      g.restore(); },
};
// 화면 위까지 뻗은 나무 밑동. 뿌리 쪽은 그대로 두고 줄기만 늘인다
function trunk(g, x, y, tall, { tone = null, flip = false, a = 1 } = {}) {
  const cut = 0.34, up = y - tall * (1 - cut) + 4; put(g, 'am_trunk', x, y, tall, { tone, flip, a, part: [0, cut, 1, 1 - cut] });
  if (up > 0) { g.save(); g.translate(x, y - tall * (1 - cut) + 1); g.scale(1, Math.max(1, (up + 20) / (tall * cut)));
    put(g, 'am_trunk', 0, 0, tall, { tone, flip, a, ay: cut, part: [0, 0, 1, cut] }); g.restore(); }
}
// 한 장면: 흰옷 사내가 모자를 살짝 들자 정수리에 숨구멍이 보인다. 물로 뛰어들어 분홍 돌고래가 된다
function whiteHat(g, P) {
  const { w, wy, c, k, show: t, time } = P, x = w * 0.79, y = wy + 16 * c, s = 74 * c, out = Math.min(1, t * 1.5, Math.max(0, (6 - t) * 2));
  glow(g, x, y - 30 * c, 110 * c, '230,240,210', 0.32 * out); put(g, 'am_root', x + 6 * c, y + 32 * c, 44 * c, { a: out });
  const jump = (t - 3) / 0.7; if (jump < 1) { const up = Math.max(0, jump), X = x + up * 62 * c,
    Y = y - Math.sin(Math.PI * up) * 46 * c + up * 30 * c, lift = ease((t - 1.2) / 0.5) * 24 * c * (1 - ease(up * 3));
    g.save(); g.globalAlpha = out; g.translate(X, Y); g.rotate(up * 1.5); g.scale(-1, 1);
    if (lift < 1) doll(g, 'visitor', 0, 0, s, { breathe: time, wear: 'am_vis' }); else {
      const top = -s * 0.74; oval(g, 1 * c, top + 4 * c, 20 * c, 16 * c, '#15100c'); oval(g, 1 * c, top + 5 * c, 18 * c, 14 * c, '#b39a7c');
        oval(g, -2 * c, top - 6 * c, 5 * c, 2.2 * c, '#120c0a');   // 정수리의 숨구멍
      g.save(); g.beginPath(); g.rect(-s, top + 4 * c, s * 2, s); g.clip(); doll(g, 'visitor', 0, 0, s, { breathe: time, wear: 'am_vis' }); g.restore();
      for (const d of [0, 1]) circ(g, (8 + d * 9) * c, top + 9 * c, 2 * c, '#0b0a0d');
      put(g, 'am_vis', 0, top + 4 * c - lift, s * 0.95, { ay: 0.3, part: [0, 0, 1, 0.3], rot: -0.2 }); if (lift > 20 * c) { g.lineWidth = 1.6 * c;
        g.strokeStyle = `rgba(230,246,250,${0.7 * Math.abs(Math.sin(time * 4))})`; g.beginPath(); g.moveTo(-2 * c, top - 8 * c);
        g.lineTo(-3 * c, top - 18 * c); g.stroke(); } }
    g.restore(); }
  spray(g, x + 62 * c, y + 26 * c, c * 1.1, (t - 3.6) / 0.9, 14);
  const q = (t - 4.1) / 1.3; if (q > 0 && q < 1) { const X = x + (60 - q * 190) * c, Y = y + 34 * c - Math.sin(Math.PI * q) * 78 * c;
    put(g, 'boto', X, Y, 46 * c, { ay: 0.5, rot: 0.7 - q * 1.4 }); spray(g, x + 60 * c, y + 32 * c, c, q * 1.6); }
  spray(g, x - 130 * c, y + 34 * c, c * 1.2, (t - 5.35) / 0.7, 12);
}
// 메콩강: 낮은 처마와 종이등이 위를 두른 뗏목 마루
const LAMPS = [[0.335, 0.72, '150,210,255', 0.3], [0.5, 0.74, '150,255,200', 0.3], [0.665, 0.7, '255,140,90', 0.6]];   // 처마 그림에서 등이 달린 자리
export const RAFT = {
  pre: 'mk',
  lay(P) {
    const { w, h, c, tall, time } = P; P.bob = Math.sin(time * 0.9) * 1.4 * c; P.gy = Math.round(h * (tall ? 0.49 : 0.56)) + P.bob;
      P.wy = Math.round(h * (tall ? 0.49 : 0.56) - 12 * c); P.water = P.gy + 20 * c;
    P.near = [P.tip + 56 * c, P.gy + 32 * c]; P.far = [w * 0.94, P.wy + 32 * c];
      P.eave = { tall: 158 * c, top: P.gy - 236 * c, end: P.tip + 56 * c }; P.eave.l = P.eave.tall * wide('mk_eave');
    const s = P.eave.s = Math.max(1, (P.eave.end + 34) / P.eave.l); P.eave.at = (u, v) => [P.eave.end - P.eave.l * s * (1 - u),
      P.eave.top + P.eave.tall * v];
    P.lamp = [...P.eave.at(LAMPS[2][0], LAMPS[2][1]), 0.6, '255,160,90'];
  },
  back(g, P, M) {
    const { w, h, wy, k, c, time } = P; afar(g, P); waters(g, P); const b = painted() ? null : drift(g, 'longboat', { w, y: wy, k, time }, { h: 44,
      pace: 0.01,
      sink: 0.08, low: 16, from: 0.45 });
    if (b) glow(g, b.x - b.l * 0.15, b.y - 22 * k, 22 * k, '255,196,110', 0.5);
    for (let i = 0; i < 9; i++) { const d = seedy(i + 3), y = wy + (20 + d * 150) * c;
      if (y < h) put(g, 'grass', (seedy(i) * 1.3 * w + time * (7 + d * 16) * k) % (w * 1.3) - w * 0.12, y, (5 + d * 7) * c, { a: 0.5, sy: 0.5,
      flip: i % 2 > 0 }); }   // 흙탕물에 떠내려오는 풀
    if (M.rain?.()) downpour(g, P); dark(g, P);
  },
  floor(g, P) {
    const { w, h, gy, c, tip, time, show: t } = P, end = tip + 26 * c;
    // 한 장면: 배보다 큰 메기가 마루 밑을 지나간다
    if (t) { const p = t / 6, l = Math.max(w * 1.15, 470 * c), x = w + l * 0.55 - p * (w + l * 1.1), y = gy + Math.min((h - gy) * 0.62, 150 * c);
      box(g, -20, gy, w + 40, h, `rgba(20,12,8,${0.34 * Math.min(1, t, 6 - t)})`); g.save(); g.beginPath(); g.rect(-20, P.wy + 4 * c, w + 40, h);
        g.clip(); g.globalAlpha = 0.92;
        swim(g, 'mekongmegi', x, y, l, time * 1.3, { tone: '#150d0a', amp: 0.03, cuts: 20 }); g.globalAlpha = 0.3;
        swim(g, 'mekongmegi', x, y, l, time * 1.3, { amp: 0.03, cuts: 20 }); g.restore();
      for (let i = 0; i < 12; i++) { const q = (time * 0.5 + seedy(i)) % 1; g.lineWidth = c; g.strokeStyle = `rgba(240,224,200,${0.5 * (1 - q)})`;
        g.beginPath(); g.arc(x + (seedy(i + 4) - 0.5) * l, y - q * 110 * c, (1.5 + seedy(i) * 4) * c, 0, 7); g.stroke(); } }
    mirror(g, end - 12 * c, gy + 50 * c, Math.min(h - gy, t ? 20 * c : 90 * c), time, c, '18,11,8');
      bank(g, 'mk_raft', end, gy, 96 * c, { rise: 0.32 });
    lapping(g, -20, end, gy + 54 * c, c, time, '232,206,176', 11);
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 4 * c, 50 * c, 5 * c, 'rgba(0,0,0,.4)'); put(g, 'mk_blind', tx + x, gy + 9 * c, 112 * c);
    if (lit) glow(g, tx + x, gy - 30 * c, 32 * c, '255,190,110', lit); },
  light() {},
  front(g, P, M) {   // 처마와 기둥, 등 셋
    const { c, gy, time, out, eave: e } = P, low = e.top + e.tall; put(g, 'mk_eave', e.end - e.l * e.s / 2, low, e.tall, { sx: e.s });
    g.save(); g.translate(e.end - e.l * e.s / 2, low - 2); g.scale(e.s, (gy - low + 8 * c) / (e.tall * 0.05));
      put(g, 'mk_eave', 0, 0, e.tall, { ay: 0.92, part: [0, 0.92, 1, 0.05] }); g.restore();
    LAMPS.forEach(([u, v, rgb, a], i) => { const [x, y] = e.at(u, v), f = 1 + Math.sin(time * (2 + i) + i) * 0.06;
      if (out) oval(g, x, y, 13 * c, 14 * c, 'rgba(6,8,14,.75)'); else { glow(g, x, y, 40 * c * f, rgb, a);
      glow(g, x, y, 12 * c, '255,246,220', a * 0.6); } });
    if (M.rain?.()) for (let i = 0; i < 16; i++) { const q = (time * (1.1 + seedy(i) * 0.5) + seedy(i + 2)) % 1, x = e.at(seedy(i + 7), 0)[0];
      slab(g, x, e.top + e.tall * 0.5 + q * (gy - e.top), 1.6 * c, (7 + q * 10) * c, 1, `rgba(220,234,246,${0.7 * (1 - q * 0.6)})`); }   // 처마에서 떨어지는 물
  },
};
function downpour(g, { w, h, wy, k, time }) {   // 지나가는 소나기: 뒤의 가는 비와 앞의 굵은 비
  box(g, -20, 0, w + 40, h + 20, 'rgba(14,20,34,.3)'); g.lineCap = 'round';
  for (const [n, len, thick, c, fast] of [[90, 18, 1.1, 'rgba(190,212,232,.3)', 800], [34, 38, 2, 'rgba(216,232,246,.42)',
    1250]]) { g.lineWidth = thick * k; g.strokeStyle = c; g.beginPath();
    for (let i = 0; i < n; i++) { const r = 0.6 + seedy(i + 31) * 0.8, v = (seedy(i + 99 + n) * (h + 60) + time * fast * k * r) % (h + 60) - 40,
      x = seedy(i + n) * w * 1.15 - v * 0.12; g.moveTo(x, v); g.lineTo(x - len * 0.2 * k * r, v + len * k * r); } g.stroke(); }
  g.lineWidth = 1.4 * k;
  for (let i = 0; i < 30; i++) { const q = (time * 2.2 + seedy(i)) % 1, d = seedy(i + 50); g.strokeStyle = `rgba(210,230,244,${0.6 - q * 0.6})`;
    g.beginPath();
    g.ellipse(seedy(i + Math.floor(time * 2.2 + seedy(i))) * w, wy + 10 * k + d * (h - wy), q * (8 + d * 12) * k, q * (2 + d * 4) * k, 0, 0, 7);
      g.stroke(); }
}
// 산호해: 물이 높고 맑아 물속 산호가 화면 절반을 채운다
export const SAND = {
  pre: 'cr',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.41 : 0.43)); P.wy = Math.round(P.gy + 8 * c); P.water = P.wy + 12 * c;
      P.down = P.cross = true; const x = P.tip + 62 * c; P.hole = [x, P.wy + 6 * c];
    P.rod = [x - 10 * c, P.gy - 74 * c]; P.near = [x + 4 * c, P.water + 20 * c];
      P.far = [Math.max(x + 8 * c, w * (tall ? 0.8 : 0.78)), tall ? Math.min(h * 0.66, h - 346) : h * 0.8]; P.sway = 26 * c;
      P.lamp = [P.tip - 4 * c, P.gy - 18 * c, 0.5, '190,255,170'];
    if (P.far[1] < P.near[1] + 60 * c) P.far[1] = P.near[1] + 60 * c;
  },
  back(g, P) {
    const { w, h, wy, k, c, time, show: t } = P, deep = h - wy + 20; afar(g, P); waters(g, P);
    if (shown('cr_reef') && !painted()) cover(g, 'cr_reef', -20, wy + 5 * c, w + 40, deep, 0.34, 1);
      fade(g, -20, wy, w + 40, deep, 'rgba(24,130,140,.25)', 'rgba(8,60,90,.2)', 'rgba(4,20,44,.66)');
    fade(g, -20, wy, w + 40, 16 * c, 'rgba(170,246,236,.5)', 'rgba(120,230,226,0)');
    g.lineWidth = 2.4 * c; g.strokeStyle = 'rgba(214,255,246,.75)'; g.beginPath(); for (let x = -20; x <= w + 20;
      x += 9) g.lineTo(x, wy + (Math.sin(x / 37 / k + time) + Math.sin(x / 91 / k - time * 0.7) * 1.6) * 1.2 * c); g.stroke();
    if (!lit()) for (let i = 0; i < 4; i++) { const x = w * (0.42 + i * 0.15 + seedy(i) * 0.08) + Math.sin(time * 0.3 + i) * 20 * k,
      l = g.createLinearGradient(0, wy, 0, h); l.addColorStop(0, `rgba(200,255,240,${0.1 + seedy(i + 4) * 0.1})`);
      l.addColorStop(1, 'rgba(160,255,240,0)');
      const d = (10 + seedy(i + 7) * 36) * k; g.fillStyle = l; g.beginPath(); g.moveTo(x, wy); g.lineTo(x + d, wy); g.lineTo(x + d * 2 - 70 * k, h);
        g.lineTo(x - 110 * k, h); g.fill(); }
    for (let i = 0; i < 7; i++) { const s = Math.floor(seedy(i) * 2), q = (time * 0.03 + seedy(i + 2) * 0.1) % 1;
      put(g, 'pirami', w * (1.1 - q * 1.3) + seedy(i + 6) * 70 * k, wy + deep * (0.3 + 0.1 * Math.sin(time * 0.4 + i)) + seedy(i + 9) * 34 * k,
      (6 + s * 4) * k, { a: 0.7 }); }
    const n = t ? 120 : 12, a = t ? Math.min(1, t, 6 - t) : 0.5;   // 산호의 알. 한 장면에서는 분홍 눈처럼 떠오른다
    if (t) fade(g, -20, wy, w + 40, deep, `rgba(255,150,180,${0.05 * a})`, `rgba(255,120,160,${0.26 * a})`);
    for (let i = 0; i < n; i++) { const z = seedy(i + 5) ** 2, p = (time * (0.05 + z * 0.1) + seedy(i)) % 1,
      x = seedy(i + 21) * w + Math.sin(time * (0.5 + z) + i) * (8 + z * 22) * k;
      circ(g, x, h - p * deep * 0.97, (1.2 + z * 4) * k, `rgba(255,${170 + z * 40},${190 + z * 30},${0.85 * a * Math.sin(p * 3.14)})`); }
    dark(g, P);
  },
  floor(g, P) {
    const { gy, c, tip, wy, time } = P, end = tip + 34 * c, tall = 118 * c, deep = P.h - wy;
    const foot = g.createLinearGradient(0, wy + 50 * c, 0, wy + deep * 0.85); foot.addColorStop(0, '#0f5560');
      foot.addColorStop(0.55, 'rgba(12,78,92,.75)'); foot.addColorStop(1, 'rgba(12,78,92,0)');
    g.fillStyle = foot; g.beginPath(); g.moveTo(-20, wy + 20 * c); g.lineTo(end - 40 * c, wy + 40 * c);   // 모래섬을 받치는 바위 비탈
    for (let i = 1; i <= 40; i++) { const p = i / 40; g.lineTo(end - (40 + 190 * p ** 0.7 + Math.sin(p * 17) * 7 + Math.sin(p * 41) * 3) * c,
      wy + 40 * c + p * deep * 0.8); }
    g.lineTo(-20, wy + deep); g.fill(); bank(g, 'cr_sand', end, gy, tall, { rise: 0.27 });
    // 물에 잠긴 아랫부분은 물빛이 돈다
    g.save(); g.beginPath(); g.rect(-20, wy + 7 * c, end + 60 * c, tall); g.clip(); const l = tall * wide('cr_sand'), s = Math.max(1, (end + 34) / l);
    put(g, 'cr_sand', end - l * s / 2, gy - 0.27 * tall, tall, { ay: 0, sx: s, tone: '#0b5563', a: 0.5 }); g.restore();
    lapping(g, -20, end + 8 * c, wy + 5 * c, c, time, '220,255,246', 9);
  },
  hut(g, { tx, gy, c }, x, lit) { put(g, 'cr_cabin', tx + x, gy + 15 * c, 128 * c);
    if (lit) glow(g, tx + x - 14 * c, gy - 44 * c, 30 * c, '200,255,190', lit); },
  light(g, { lamp, gy, c, out, time }) { const x = lamp[0], f = 1 + Math.sin(time * 9) * 0.05; put(g, 'cr_lamp', x, gy + 7 * c, 42 * c);
    if (out) { oval(g, x, gy - 10 * c, 8 * c, 12 * c, 'rgba(6,16,20,.8)'); return; }
    glow(g, x, gy - 8 * c, 44 * c * f, '170,255,170', 0.5); glow(g, x, gy - 6 * c, 11 * c * f, '255,240,180', 0.7); },
  front() {},
};
