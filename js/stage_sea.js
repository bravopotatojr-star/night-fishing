// 바다의 자리 둘: 지중해의 줄무늬 고깃배, 베링해의 게잡이 배 갑판
import { hulk, sheet } from './shade_water.js';
import { put, swim, wide } from './art.js';
import { moonAt } from './scene.js';
import { keep, orb } from './keep.js';
import { spray } from './stage_shore.js';
import { afar, afloat, bank, dark, drift, lapping, ripple, view, waters } from './draw_world.js';
import { box, circ, curl, ease, fade, glow, mirror, oval, seedy, slab } from './shapes.js';

const ray = (g, x, y, l, r0, r1, a) => { const b = g.createLinearGradient(x, 0, x + l, 0); b.addColorStop(0, `rgba(255,240,196,${a})`);
  b.addColorStop(1, 'rgba(255,240,196,0)');
  g.fillStyle = b; g.beginPath(); g.moveTo(x, y - r0); g.lineTo(x + l, y - r1); g.lineTo(x + l, y + r1); g.lineTo(x, y + r0); g.fill(); };
export const STERN = {
  pre: 'md',
  lay(P) {
    const { w, h, c, k, tall, time } = P, base = h * (tall ? 0.49 : 0.56); P.bob = Math.sin(time * 1.1) * 1.8 * c; P.gy = Math.round(base) + P.bob;
      P.wy = Math.round(base - 20 * c); P.water = Math.round(base + 32 * c);
    P.near = [P.tip + 56 * c, base + 40 * c]; P.far = [w * 0.95, P.wy + 34 * c]; P.lamp = [P.tip + 4 * c, P.gy - 50 * c, 0.5];
      P.tower = [w * (tall ? 0.86 : 0.9), P.wy + 8 * k, 150 * k];
  },
  back(g, P) {
    const { w, h, wy, k, c, time, dim, tower, show: t } = P; afar(g, P); waters(g, P);
      const [x, y, tall] = tower, top = y - tall * 0.79, a = time * 0.55;
    {
    for (const s of [0, Math.PI]) { const q = Math.cos(a + s); if (Math.abs(q) < 0.06) continue;
      ray(g, x, top, w * 1.1 * q, 4 * k, 44 * k * Math.abs(q) + 6 * k, 0.34 * dim * Math.abs(q)); }   // 돌아가는 등대 빛
    put(g, 'md_mole', x, y + 15 * k, 34 * k); lapping(g, x - 56 * k, x + 56 * k, y + 13 * k, k * 0.7, time, '190,212,244', 3); put(g, 'md_light', x, y, tall);
      glow(g, x, top, (26 + 16 * Math.abs(Math.sin(a))) * k, '255,240,190', 0.85 * dim); ripple(g, x, y + 8 * k, 64 * k, k, time, 0.3);
    const sweep = x + Math.cos(a * 1) * w * 0.7; glow(g, sweep, wy + 60 * k, 90 * k, '255,236,190', 0.13 * Math.max(0, Math.sin(a)) * dim);
    }
    if (t) blueSea(g, P); else for (let i = 0; i < 7; i++) {   // 찌 둘레의 잔챙이 떼가 저마다 튄다
      const q = ((time * (0.13 + seedy(i) * 0.05) + seedy(i + 3)) % 1) / 0.13, X = P.near[0] + (30 + seedy(i + 6) * 150) * c,
        Y = P.near[1] + (seedy(i + 8) * 40 - 8) * c, s = (4 + seedy(i + 2) * 5) * k;
      if (q < 1) put(g, 'pirami', X - q * 34 * k, Y - Math.sin(Math.PI * q) * (12 + seedy(i) * 20) * k, s, { ay: 0.5, rot: 0.7 - q * 1.4 });
        else if (q < 2.4) { g.lineWidth = 1.2 * k; g.strokeStyle = `rgba(220,232,255,${0.3 * (2.4 - q)})`; g.beginPath();
        g.ellipse(X - 34 * k, Y, q * 8 * k, q * 2 * k, 0, 0, 7); g.stroke(); } }
    dark(g, P);
  },
  floor(g, P) {
    const { w, h, gy, c, tip, time, tx, bob } = P, end = tip + 26 * c, l = Math.min(252 * c, Math.max(176 * c, end - tx - 20 * c)),
      tall = l / wide('md_boat'), still = gy - bob;
    const edge = Math.max(tx + 66 * c, end - l + 34 * c); mirror(g, edge, still + 50 * c, Math.min(h - gy, 80 * c), time, c, '8,12,26');
      bank(g, 'md_mole', edge, still - 4 * c, 78 * c, { rise: 0.34 }); lapping(g, -20, edge, still + 46 * c, c, time, '190,212,244', 7);
    mirror(g, end - 16 * c, still + 32 * c, 60 * c, time, c, '8,14,34');
    afloat(g, -40, end + 60 * c, still + 34 * c, c, time, () => { g.translate(end - l / 2, gy); g.rotate(Math.sin(time * 1.1 + 0.6) * 0.006);
      put(g, 'md_boat', 0, tall * 0.6, tall); });
    lapping(g, end - l * 0.9, end - 6 * c, still + 32 * c, c, time, '206,226,252', 9);
  },
  hut(g, { tx, gy, c, bob }, x, lit) { const y = gy - bob - 2 * c; oval(g, tx + x, y + 2 * c, 56 * c, 5 * c, 'rgba(0,0,0,.42)');
    put(g, 'md_hull', tx + x, y + 7 * c, 78 * c, { flip: true }); if (lit) glow(g, tx + x, y - 18 * c, 32 * c, '255,190,110', lit); },
  light(g, { lamp, gy, c, out, time }) {
    const x = lamp[0], y = gy - 64 * c, s = Math.sin(time * 1.1) * 0.06; g.lineCap = 'round';
      for (const [l, col] of [[5, '#0b0a0d'], [2.6, '#4a5260']]) { g.lineWidth = l * c; g.strokeStyle = col; g.beginPath();
      g.moveTo(x + 12 * c, gy + 4 * c); g.lineTo(x + 12 * c, y - 8 * c); g.quadraticCurveTo(x + 11 * c, y - 18 * c, x, y - 15 * c); g.stroke(); }
    g.save(); g.translate(x, y - 15 * c); g.rotate(s); put(g, 'md_lamp', 0, 38 * c, 38 * c, { ax: 0.42 });
      if (out) oval(g, 0, 27 * c, 7 * c, 9 * c, 'rgba(6,8,16,.8)'); else { glow(g, 0, 26 * c, 48 * c, '255,206,120', 0.62);
      glow(g, 0, 26 * c, 11 * c, '255,246,214', 0.7); } g.restore();
  },
  front() {},
};
// 한 장면: 바다가 파랗게 켜지고 다랑어 떼가 빛으로 길을 그린다
function blueSea(g, { w, h, wy, c, k, show: t, time }) {
  const a = Math.min(1, t * 0.9, 6 - t); fade(g, -20, wy, w + 40, h - wy + 20, `rgba(40,150,255,${0.34 * a})`, `rgba(20,110,255,${0.26 * a})`,
    'rgba(10,40,160,.1)');
  for (let i = 0; i < 46; i++) { const d = seedy(i), y = wy + (6 + d * (h - wy) / c) * c, l = (10 + seedy(i + 3) * 70) * k * (0.5 + d),
    x = seedy(i + 9) * w + Math.sin(time + i) * 14 * k; slab(g, x, y, l, (1 + seedy(i + 5) * 2) * k, 1,
    `rgba(120,220,255,${a * (0.15 + 0.6 * Math.max(0, Math.sin(time * 1.6 + i * 2.3)))})`); }
  for (let i = 0; i < 6; i++) { const s = 0.55 + seedy(i + 2) * 0.75, p = (t - 0.7 - seedy(i) * 1.5) / 3.4, x = w * 1.15 - p * w * 1.6,
    y = wy + (48 + seedy(i + 6) * 110) * c + Math.sin(p * 7 + i) * 12 * c, l = 92 * c * s; if (p < 0 || p > 1.1) continue;
    for (let j = 0; j < 16; j++) { const q = j / 16, tx = x + l * 0.4 + q * 230 * c * s;
      glow(g, tx, y + Math.sin(tx / 46 + i) * 5 * c, (15 - q * 11) * c * s, '110,220,255', 0.85 * (1 - q) * a); }
    g.save(); g.globalAlpha = a; swim(g, 'chamchi', x, y, l, time * 12 + i, { tone: '#041434', amp: 0.05 }); g.restore();
      glow(g, x - l * 0.3, y, l * 0.34, '150,236,255', 0.5 * a); }
}
// 물결의 높이. 길이가 다른 물결 셋을 겹쳐 같은 모양이 되풀이되지 않는다. 마루는 뾰족하고 골은 넓다
// 파도는 왼쪽으로 가므로 왼쪽 비탈은 가파르고 오른쪽은 길게 눕는다(LEAN). 어깨에는 작은 턱(d)이 진다
const LEAN = 0.62, PEAK = Math.PI / 2 - 0.535, swell = (x, r, time, k) => { const q = x / (83 + r * 37) / k + time * (0.9 - r * 0.09) + r * 2.1,
  a = Math.sin(q + LEAN * Math.sin(q)), d = Math.sin(x / (53 + r * 8) / k + time * 0.47 + r * 5.3),
  b = Math.sin(x / (37 + r * 11) / k - time * 0.6 + r * 4), c = Math.sin(x / (211 + r * 23) / k + time * 0.35 + r);
  return 7 - Math.max(0, a + 0.4) ** 2 * 8 * (0.9 + 0.35 * c) - b * 1.8 - c * 5 - d * (0.8 + r * 0.55); };
// 물결의 높이는 한 장에 한 번만 셈해 두고 나눠 쓴다. low 아래는 다음 파도가 덮으므로 그리지 않는다
function wave(g, { w, h, k, time, mx, dim }, y, r, big, rgb, foam, low = h + 20) {
  const S = sheet(), rise = big * k * (r > 1 ? 1.35 : 1), H = []; for (let x = -20; x <= w + 29; x += 9) H.push(swell(x, r, time, k));
  const foot = S ? Math.min(h + 20, low) : h + 20, at = (x) => { const i = Math.max(0, Math.min(H.length - 1.001, (x + 20) / 9)), n = i | 0;
    return y + (H[n] + (H[n + 1] - H[n]) * (i - n)) * rise; };
  const top = new Path2D(); H.forEach((v, n) => top.lineTo(n * 9 - 20, y + v * rise)); const body = new Path2D(top); body.lineTo(w + 29, foot);
    body.lineTo(-20, foot);
  const l = g.createLinearGradient(0, y - 20 * big * k, 0, y + 60 * big * k); l.addColorStop(0,
    `rgba(${rgb.map((v) => Math.round(v * 1.7 + 12))},.95)`); l.addColorStop(0.5, `rgba(${rgb},.95)`);
    l.addColorStop(1, `rgba(${rgb.map((v) => Math.round(v * 0.62))},.97)`);
  if (S) {   // 쉐이더 물을 파도마다 다시 쓴다. 달 아래 자리를 붙잡고 키워 달빛이 파도마다 이어진다
    const z = 1.1 + r * 0.2; g.save(); g.clip(body); g.drawImage(S.cv, S.moon - (S.moon - S.x) * z, y - 26 * big * k, S.w * z, S.h * z); g.globalAlpha = 0.46;
      g.fillStyle = l; g.fillRect(-20, y - 60 * big * k, w + 49, foot - y + 60 * big * k);
      if (r) crest(g, { w, k, time, mx, dim }, at, r, big, H); g.restore();
  } else { g.fillStyle = l; g.fill(body); }
  g.lineWidth = (0.9 + big * 0.8) * k;
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(3,10,16,.7)'; g.stroke(top);
  for (let x = -20, n = 0, run = []; x <= w + 29; x += 9, n++) { const up = (-H[n] - 2) / 12 * foam, on = up > 0.1 && x <= w + 20;
    if (on) run.push([x, y + H[n] * rise + 1.6 * k, up]);   // 솟은 물마루에만 흰 거품이 얹힌다
    if (!on && run.length > 2) { g.beginPath(); run.forEach(([a, b]) => g.lineTo(a, b));
      [...run].reverse().forEach(([a, b, u], i) => g.lineTo(a,
      b + (0.8 + u * 3.4 * big * Math.sin((i + 1) / run.length * Math.PI) * (0.62 + 0.34 * Math.sin(a / 19 / k + r * 5) * Math.sin(a / 47 / k + r))) * k));
      g.fillStyle = 'rgba(216,236,242,.6)'; g.fill(); } if (!on) run = []; }
}
// 물마루는 얇아서 달빛이 비쳐 든다. 솟은 만큼 두껍고, 달 아래에서 가장 밝다. 거품은 마루 뒤로 줄줄이 흘러내린다
let veil = null;
function crest(g, { w, k, time, mx, dim }, at, r, big, H) {
  const up = (x) => Math.max(0, -swell(x, r, time, k) + 1) / 12, fine = r > 1;
  if (!veil) { veil = document.createElement('canvas'); veil.width = 32; veil.height = 64; const q = veil.getContext('2d'), d = q.createImageData(32, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) { const p = y / 64, n = (y * 32 + x) * 4, side = 1 - Math.abs(x + 0.5 - 16) / 16;
      [150, 226, 220].forEach((v, m) => { d.data[n + m] = v * (1 - p * 0.35); });
        d.data[n + 3] = 255 * side * (0.5 * Math.exp(-p * 22) + 0.46 * (1 - p) ** 2.6); }
    q.putImageData(d, 0, 0); }   // 위에서 아래로, 가운데에서 옆으로 옅어지는 달빛 한 폭. 이웃한 폭과 겹쳐 이음매가 없다
  for (let n = 0; n < H.length; n += 2) { const u = Math.max(0, 1 - H[n]) / 12; if (u < 0.05) continue; const x = n * 9 - 20, d = (x - mx) / (w * 0.3);
    g.globalAlpha = Math.min(1, u * 1.1) * (0.5 + 0.8 * Math.exp(-d * d)) * dim; g.drawImage(veil, x - 18, at(x) - 2 * k, 36, (8 + u * 52) * big * k); }
  g.globalAlpha = 1;
  const long = (83 + r * 37) * k, turn = time * (0.9 - r * 0.09) + r * 2.1;   // 첫 물결의 마루마다 번호를 매겨 거품이 파도와 함께 간다
  for (let n = Math.ceil((turn - PEAK) / 6.283) - 1; n < (w / long + turn) / 6.283 + 1;
    n++) { const x0 = (n * 6.283 + PEAK - turn) * long, u = up(x0) - 0.35;
    if (u <= 0 || x0 < -90 * k || x0 > w + 90 * k) continue; const e = Math.min(1, u * 2);
    for (let i = 0; i < (fine ? 14 : 6); i++) { const s = n * 17 + i * 5 + r * 3, q = seedy(s), x = x0 + (q - 0.5) * 120 * big * k,
      y = at(x) + (3 + seedy(s + 1) ** 1.5 * 24) * big * k;
      curl(g, x, y, (10 + seedy(s + 2) * 30) * big * k, (1 + seedy(s + 3) * 1.4) * k * big * 0.7, `rgba(216,240,242,${0.62 * e * (1 - Math.abs(q - 0.5))})`); }
    // 바람에 뜯겨 날리는 물보라
    for (let i = 0; i < (fine ? 7 : 3); i++) { const p = (time * (0.7 + seedy(i + n) * 0.5) + seedy(i * 3 + n)) % 1,
      x = x0 - p * 74 * big * k + (seedy(i + 9) - 0.5) * 30 * k;
      circ(g, x, at(x0) - (4 + Math.sin(p * 2.6) * 13 * seedy(i + 5)) * big * k, (0.5 + seedy(i + 2) * 0.9) * k * big * 0.8,
        `rgba(226,242,246,${0.6 * e * (1 - p)})`); } }
}
// 달빛 줄기: [달에서 벗어난 만큼, 물까지 기운 만큼, 너비, 세기, 물에 닿는 몫]. 굵기도 사이도 길이도 고르지 않다
const RAYS = [[-0.046, -0.05, 27, 1, 0.6], [0.02, 0.008, 11, 0.9, 0.3], [-0.016, 0.02, 15, 1.2, 1], [0.052, 0.19, 24, 0.85, 0.25], [0.034, 0.085, 7, 0.8, 0.7]];
// 구름 틈으로 내려오는 달빛과, 먼바다에 고이는 은빛, 지나가는 눈발의 장막
function gale(g, P) {
  const { w, h, wy, k, time, dim } = P, tall = wy + 6 * k - P.my, L = w * 0.13, W = w * 0.66; g.globalCompositeOperation = 'screen';
  for (const odd of [0, 1]) { const rays = keep('ray' + odd, [w, h, tall | 0].join(), W, tall, 0.5, (q) => { for (let i = odd; i < 5; i += 2) {
    const [at, lean, wide, a, low] = RAYS[i], x = L + at * w, d = lean * w, t = wide * k, l = q.createLinearGradient(0, 0, 0, tall);
    l.addColorStop(0, 'rgba(150,186,196,0)'); l.addColorStop(0.35, `rgba(150,190,200,${0.07 * a})`); l.addColorStop(1, `rgba(120,170,180,${0.05 * low})`);
      q.fillStyle = l;
    for (let j = 0; j < 6; j++) { const u = t * 0.19 * j, v = t * 0.034 * j; q.beginPath(); q.moveTo(x + v, 0); q.lineTo(x + t * 0.4 - v, 0);
      q.lineTo(x + d + t * 2.3 - u, tall); q.lineTo(x + d + u, tall); q.fill(); } } });   // 여러 겹으로 겹쳐 가장자리가 무르다
    g.globalAlpha = (0.62 + 0.36 * Math.sin(time * 0.23 + odd * 2.6)) * dim;
      g.drawImage(rays, P.mx - L + Math.sin(time * 0.07 + odd * 1.9) * w * 0.012, P.my, W, tall); }
  g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const p = (time * 0.011 + i / 3) % 1;   // 눈발의 장막
    g.save(); g.translate(w * (1.2 - p * 0.85), wy - h * 0.12); g.rotate(0.2);
      orb(g, 0, 0, h * (0.12 + seedy(i) * 0.07), h * 0.34, '120,144,158', Math.sin(p * 3.14) * 0.34 * dim); g.restore(); }
  for (const [x, y, l, a] of [[w * 0.84, 3, 0.3, 0.5], [P.mx + w * 0.07, 5, 0.24, 0.55]]) orb(g, x, wy + y * k, w * l, w * l * 0.07, '150,196,204', a * dim);
  g.globalCompositeOperation = 'source-over';
}
export const DECK = {
  pre: 'br',
  lay(P) {
    const { w, h, c, k, tall, time } = P, base = h * (tall ? 0.47 : 0.53); P.bob = swell(w * 0.3, 1, time, k) * 0.3 * c;
      P.gy = Math.round(base + P.bob); P.wy = Math.round(base - 6 * c); P.water = Math.round(base + 40 * c); P.base = base;
    P.near = [P.tip + 62 * c, base + 52 * c]; P.far = [w * 0.95, P.wy + 44 * c]; P.lamp = [P.tip + 14 * c, P.gy - 124 * c, 0.66, '255,214,90'];
  },
  back(g, P) {
    const { w, h, wy, k, c, time } = P, m = moonAt(w, h, wy, k, view(P.place)); P.mx = m.x; P.my = m.y; afar(g, P); waters(g, P);
      gale(g, P);
    for (const [x, y, s, f] of [[0.66, 7, 6, false], [0.73, 10, 9, true], [0.93, 8, 7, false]]) put(g, 'br_floe',
      w * (x + 0.006 * Math.sin(time * 0.05 + x * 9)), wy + y * k,
      s * k, { ay: 0.8, flip: f, a: 0.62 });   // 수평선 가까이의 얼음. 멀수록 작고 흐리다
    wave(g, P, wy + 15 * k, 0, 0.5, [22, 58, 74], 0.5, wy + 72 * k);
    drift(g, 'br_floe', { w, y: wy, k, time }, { h: 20, pace: 0.005, sink: 0.16, low: 26, from: 0.3, bob: 3 });
      wave(g, P, wy + 44 * k, 1, 1, [17, 48, 64], 0.8, P.show ? undefined : wy + 130 * k);
    drift(g, 'br_floe', { w, y: wy, k, time }, { h: 36, pace: 0.008, sink: 0.16, low: 74, from: 0.8, flip: true, bob: 5 });
      if (P.show) whale(g, P);
      wave(g, P, wy + 92 * k, 2, 1.6, [13, 40, 56], 1, P.base + 72 * c + 46 * k); hulk(g, time); dark(g, P);
  },
  floor(g, P) {
    const { gy, c, tip, tx, time, k, base } = P, end = tip + 34 * c, r = Math.sin(time * 0.8) * 0.006; g.save(); g.translate(tip, gy); g.rotate(r);
      g.translate(-tip, -gy);
    put(g, 'br_pots', tx - 84 * c, gy + 6 * c, 104 * c); bank(g, 'br_deck', end, gy, 150 * c, { rise: 0.42 }); g.restore();
    const hit = (time * 0.19) % 1; if (hit < 0.3) spray(g, end - 6 * c, base + 62 * c, c * 1.1, 0.16 + hit / 0.3, 16);   // 뱃머리에 부서지는 물
    wave(g, P, base + 72 * c, 3, 2, [10, 33, 48], 1, base + 124 * c + 58 * k); wave(g, P, base + 124 * c, 4, 2.6, [7, 25, 38], 0.9);
  },
  hut(g, { tx, gy, c }, x, lit) { put(g, 'br_house', tx + x, gy + 8 * c, 156 * c); if (lit) glow(g, tx + x, gy - 40 * c, 34 * c, '255,200,110', lit); },
  light(g, { tip, lamp, gy, c, out, time }) {   // 돛대의 노란 작업등이 갑판을 비춘다
    put(g, 'br_lamp', tip + 2 * c, gy + 6 * c, 142 * c); const [x, y] = lamp; if (out) { oval(g, x, y, 10 * c, 10 * c, 'rgba(6,8,14,.8)'); return;
      } const f = 1 + Math.sin(time * 31) * 0.015;
    const l = g.createLinearGradient(0, y, 0, gy + 10 * c); l.addColorStop(0, 'rgba(255,226,120,.34)'); l.addColorStop(1, 'rgba(255,214,110,.04)');
      g.fillStyle = l; g.beginPath(); g.moveTo(x - 6 * c, y); g.lineTo(x + 7 * c, y); g.lineTo(x + 40 * c, gy + 30 * c);
      g.lineTo(x - 120 * c, gy + 6 * c); g.fill();
    glow(g, x, y, 44 * c * f, '255,222,110', 0.75); glow(g, x, y, 12 * c, '255,252,220', 0.8);
  },
  front(g, { w, h, k, time }) {   // 비스듬히 몰아치는 눈
    for (let t = 0; t < 4; t++) { g.fillStyle = `rgba(236,246,252,${0.36 + t * 0.125})`; g.beginPath();   // 밝기 네 가지로 묶어 한 번에 그린다
      for (let i = 0; i < 60; i++) { const z = seedy(i + 20); if ((z * 4 | 0) !== t) continue;
        const q = (time * (0.12 + z * 0.22) + seedy(i + 3)) % 1, x = (seedy(i + 60) * 1.5 * w - q * w * 0.5 + w * 1.5) % (w * 1.5) - w * 0.2,
          R = (0.6 + z * z * 2.2) * k;
        g.moveTo(x + R, q * h * 0.9); g.arc(x, q * h * 0.9, R, 0, 7); } g.fill(); }
  },
};
// 한 장면: 산 같은 파도가 한쪽으로 기울며 솟고, 그 속에 고래가 비친다
function whale(g, { w, h, wy, c, k, show: t, time, tall }) {
  const up = ease(t / 2.2) * (1 - ease((t - 4.6) / 1.4)), high = (tall ? 165 : 132) * c * up, x0 = w * (tall ? 0.7 : 0.74), low = wy + 56 * k;
    if (up <= 0) return;
  const at = (x) => { const d = (x - x0) / (w * (x < x0 ? (tall ? 0.5 : 0.34) : 0.2)),
    rough = (Math.sin(x / 23 / k + time) * 3 + Math.sin(x / 61 / k - time * 1.3) * 5) * k * up;
    return low - high / (1 + Math.abs(d) ** 2.3 * 1.6) + rough + swell(x, 0, time, k) * 0.6 * k; }, top = at(x0);
  const path = () => { g.beginPath(); for (let x = -20; x <= w + 20; x += 8) g.lineTo(x, at(x)); };
  g.save(); path(); g.lineTo(w + 20, h); g.lineTo(-20, h); g.closePath(); const l = g.createLinearGradient(0, top, 0, wy + 120 * c);
  l.addColorStop(0, '#79b4b6'); l.addColorStop(0.3, '#2c6c7c'); l.addColorStop(1, '#0a2636'); g.fillStyle = l; g.fill(); g.clip();
  const wx = x0 + (0.42 - t / 6) * w * 0.34; glow(g, wx, top + 76 * c, 150 * c, '150,230,226', 0.3 * up); g.globalAlpha = 0.74 * up;
  swim(g, 'gorae', wx, top + 96 * c, Math.min(w * 0.82, 232 * c), time * 1.8, { tone: '#05161f', amp: 0.035, cuts: 18 }); g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const x = x0 + (seedy(i) - 0.62) * w * 0.66, y = at(x) + (8 + seedy(i + 3) * 120) * c,
    q = (12 + seedy(i + 6) * 44) * c * up;   // 물마루에서 흘러내리는 거품
    g.lineWidth = (0.8 + seedy(i + 9) * 2) * c; g.lineCap = 'round'; g.strokeStyle = `rgba(214,240,242,${0.1 + 0.26 * seedy(i + 12)})`;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 6 * c, y + q * 0.5, x - (x - x0) * 0.08 - 3 * c, y + q); g.stroke(); }
  g.restore(); path(); g.lineWidth = 3 * k; g.strokeStyle = 'rgba(3,10,16,.75)'; g.stroke();
  g.beginPath(); const near = []; for (let x = x0 - w * 0.2; x <= x0 + w * 0.13; x += 6) near.push([x, at(x) - 2 * k]);
    near.forEach(([x, y]) => g.lineTo(x, y));   // 부서지는 마루
  near.reverse().forEach(([x, y], i) => { const e = Math.sin((i + 1) / near.length * Math.PI);
    g.lineTo(x, y + e * (5 + 13 * seedy(Math.round(x / 6 + Math.floor(time * 5)))) * c * up); }); g.closePath();
    g.fillStyle = 'rgba(236,248,250,.9)'; g.fill();
  for (let i = 0; i < 34; i++) { const p = (time * (0.5 + seedy(i) * 0.5) + seedy(i + 4)) % 1;
    circ(g, x0 - (seedy(i + 7) * 0.3 - 0.1) * w - p * 50 * c, top - (seedy(i + 2) * 34 * Math.sin(p * 3.14) - 6) * c,
    (0.7 + seedy(i + 1) * 2) * c * up, `rgba(240,250,252,${0.8 * (1 - p)})`); }
}
