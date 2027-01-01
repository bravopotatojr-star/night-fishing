// 바이칼호: 얼음을 잘라 본 모습. 위는 눈 덮인 얼음판, 아래는 끝없이 깊은 물. 줄은 발 앞의 구멍으로 곧게 내려가고 거리가 깊이가 된다
import { lit } from './shade_glow.js';
import { cover, put, swim, wide } from './art.js';
import { afar } from './draw_world.js';
import { box, circ, ease, fade, glow, oval, seedy, slab } from './shapes.js';

const THICK = 34;   // 얼음의 두께
export const ICE = {
  pre: 'bk',
  lay(P) {
    const { w, h, c, k, tall } = P, gy = P.gy = Math.round(h * (tall ? 0.42 : 0.44)), hx = Math.max(w * 0.42, P.home + 70 * c);
    P.wy = gy - Math.round(30 * k); P.water = gy + THICK * c; P.tip = hx - 20 * c; P.down = true; P.hole = [hx, gy + 6 * c];
    P.rod = [hx + 3 * c, gy - 62 * c]; P.near = [hx, P.water + 16 * c]; P.far = [hx, tall ? (h < 720 ? h - 128 : Math.min(h * 0.72,
      h - 346)) : h - 46]; P.sway = 20 * c;
    P.lamp = [hx + 42 * c, gy - 18 * c, 0.5]; P.trace = [hx + 62 * c, w - 146];
  },
  back(g, P) {
    const { w, h, k, c, time, dim, gy, wy, hole, water } = P, hx = hole[0];
    afar(g, P);
    fade(g, -20, wy, w + 40, gy - wy + 12 * c, '#8ba6bd', '#b9cfde');   // 눈 덮인 얼음 들판
    for (let i = 0; i < 16; i++) slab(g, seedy(i) * w - 30 * k, wy + seedy(i + 9) * (gy - wy), (20 + seedy(i + 4) * 70) * k, 1.6 * k, 1,
      `rgba(${i % 2 ? '240,250,255' : '40,66,92'},.28)`);
    cover(g, 'bk_deep', -20, gy, w + 40, h - gy + 20, 0.5, 0); fade(g, -20, gy, w + 40, h - gy + 20, 'rgba(70,176,190,.42)', 'rgba(10,54,78,.5)',
      'rgba(1,5,14,.9)');
    const low = h - gy;   // 구멍과 등불에서 물속으로 비쳐 드는 빛
    if (!lit()) for (const [a, r] of [[0.13, 0.5], [0.16, 0.3], [0.2, 0.14]]) { const l = g.createLinearGradient(0, water, 0, h);
      l.addColorStop(0, `rgba(196,248,246,${a * 1.5})`); l.addColorStop(0.7, `rgba(120,220,226,${a * 0.5})`); l.addColorStop(1, 'rgba(90,200,210,0)');
      const o = Math.sin(time * 0.4) * 8 * k; g.fillStyle = l; g.beginPath(); g.moveTo(hx - 16 * c, water - 8 * c);
        g.lineTo(hx + 16 * c, water - 8 * c);
      g.lineTo(hx + low * r + o, h); g.lineTo(hx - low * r + o, h); g.fill(); }
    for (let i = 0; i < 26; i++) { const p = (time * (0.02 + seedy(i + 3) * 0.03) + seedy(i)) % 1;   // 떠도는 부스러기와 오르는 방울
      circ(g, seedy(i + 40) * w + Math.sin(time * 0.5 + i) * 10 * k, h - p * (h - water), (0.8 + seedy(i + 7) * 1.8) * k,
        `rgba(206,244,250,${0.4 * Math.sin(p * 3.14)})`); }
    seal(g, P);
    if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`);
  },
  floor(g, P) {
    const { w, gy, c, k, hole, time } = P, hx = hole[0], tall = 62 * c;
    fade(g, -20, gy + THICK * c, w + 40, 34 * c, 'rgba(6,30,44,.55)', 'rgba(6,30,44,0)');
    const r = 25 * c, low = gy + tall - 12 * c; g.save(); g.beginPath(); g.rect(-30, gy - 30 * c, w + 60, tall + 60 * c);
      g.moveTo(hx - r, gy - 40 * c); g.lineTo(hx - r, gy - 3 * c);
    g.lineTo(hx - r * 0.86, low + 60 * c); g.lineTo(hx + r * 0.86, low + 60 * c); g.lineTo(hx + r, gy - 3 * c); g.lineTo(hx + r, gy - 40 * c);
      g.closePath(); g.clip('evenodd');
    slabOf(g, 'bk_ice', -24, hx - r * 0.8, gy - 8 * c, tall); slabOf(g, 'bk_ice2', hx + r * 0.8, w + 24, gy - 8 * c, tall); g.restore();
    // 줄이 내려가는 구멍: 얼음을 뚫고 물이 차 있다
    fade(g, hx - r * 0.95, gy + 3 * c, r * 1.9, low - gy, 'rgba(40,128,146,.9)', 'rgba(70,170,180,0)');
    for (const s of [-1, 1]) { g.lineWidth = 2 * c; g.strokeStyle = 'rgba(11,20,28,.7)'; g.beginPath(); g.moveTo(hx + s * r, gy - 3 * c);
      g.lineTo(hx + s * r * 0.86, low);
      g.stroke();
      oval(g, hx + s * (r + 7 * c), gy - 1 * c, 12 * c, 5 * c, '#0b141c'); oval(g, hx + s * (r + 7 * c), gy - 2 * c, 10.6 * c, 4.2 * c, '#e4eff6'); }
    oval(g, hx, gy + 4 * c, r * 0.86, 3 * c + Math.sin(time * 2) * 0.5 * c, 'rgba(206,246,250,.55)');
    if (w > hx + 250 * c) { const sx = hx + 196 * c; oval(g, sx, gy + 1 * c, 38 * c, 4 * c, 'rgba(20,40,60,.35)');
      put(g, 'bk_sled', sx, gy + 4 * c, 38 * c); }
    second(g, P);
    for (let i = 0; i < 3; i++) glow(g, P.tx + i * 60 * k, gy, 40 * k, '220,236,250', 0.06);
  },
  hut(g, { tx, gy, c, k, time }, x, lit) {
    oval(g, tx + x, gy + 2 * c, 50 * c, 5 * c, 'rgba(16,34,52,.5)'); put(g, 'bk_tent', tx + x, gy + 5 * c, 98 * c);
    if (lit) glow(g, tx + x, gy - 34 * c, 34 * c, '255,176,90', lit);
    for (let i = 0; i < 5; i++) { const p = (time * 0.22 + i * 0.2) % 1; glow(g, tx + x + (12 + p * 26) * c, gy - (92 + p * 50) * c, (5 + p * 14) * k,
      '206,216,228', 0.3 * (1 - p)); }
  },
  light(g, { lamp, gy, c, out, time }) {
    const x = lamp[0], f = 1 + Math.sin(time * 17) * 0.06 + Math.sin(time * 7.3) * 0.05; oval(g, x, gy + 2 * c, 20 * c, 4 * c, 'rgba(16,34,52,.4)');
    put(g, 'bk_lamp', x, gy + 5 * c, 46 * c); if (out) { oval(g, x, gy - 17 * c, 8 * c, 11 * c, 'rgba(6,10,20,.75)'); return; }
    glow(g, x, gy - 18 * c, 46 * c * f, '255,206,120', 0.7); glow(g, x, gy - 18 * c, 11 * c * f, '255,246,214', 0.7);
    oval(g, x, gy + 1 * c, 62 * c * f, 5 * c, 'rgba(255,206,130,.3)');
  },
  front(g, { w, gy, k, time }) {   // 흩날리는 눈
    for (let i = 0; i < 46; i++) { const q = (time * (0.05 + seedy(i) * 0.07) + seedy(i + 3)) % 1,
      x = (seedy(i + 60) * 1.3 * w + Math.sin(time * 0.7 + i) * 16 * k
      - q * 60 * k) % (w + 20); circ(g, x, q * gy, (0.9 + seedy(i + 20) * 1.7) * k, `rgba(240,248,255,${0.75 * Math.min(1, (1 - q) * 6)})`); }
  },
};
// 물속을 천천히 도는 둥근 물범
function seal(g, { w, h, k, c, time, water, hole }) {
  const a = time * 0.13, back = Math.cos(a) > 0, x = w * 0.5 + Math.sin(a) * w * 0.62, y = water + (h - water) * (0.36 + 0.14 * Math.sin(time * 0.31)),
    l = 74 * c, near = Math.abs(x - hole[0]) < 70 * c ? 0.45 : 0.85;
  g.save(); g.globalAlpha = near; g.translate(x, y); g.rotate(Math.sin(time * 0.6) * 0.14); if (back) g.scale(-1, 1);
    swim(g, 'bk_seal', 0, 0, l, time * 3.4, { amp: 0.06 });
  g.restore();
  for (let i = 0; i < 3; i++) { const p = (time * 0.4 + i / 3) % 1; g.lineWidth = k; g.strokeStyle = `rgba(214,246,252,${0.4 * (1 - p)})`;
    g.beginPath();
    g.arc(x + (back ? 1 : -1) * l * 0.5, y - 8 * k - p * 50 * k, (1.4 + i) * k, 0, 7); g.stroke(); }
}
// 얼음 한 쪽. 그림 한 장을 늘여 이어 붙인 자국이 없다
const slabOf = (g, n, x0, x1, y, tall) => { const l = tall * wide(n), z = Math.max(1, (x1 - x0) / l);
  put(g, n, x0 < 0 ? x1 - l * z / 2 : x0 + l * z / 2, y, tall, { ay: 0, sx: z }); };
// 옆의 작은 구멍. 한 장면: 얼음이 울며 금이 달려오고, 이 구멍에서 바이칼 물범의 둥근 머리가 나온다
function second(g, P) {
  const { w, gy, c, hole, show: t, time } = P, x = Math.min(w - 40 * c, hole[0] + 96 * c), r = 21 * c;
  oval(g, x, gy, r + 6 * c, 6.6 * c, '#0b141c'); oval(g, x, gy - c, r + 4 * c, 5.4 * c, '#dfeaf2'); oval(g, x, gy, r, 4 * c, '#0c3644');
    oval(g, x - 4 * c, gy - 0.6 * c, r * 0.6, 1.4 * c, 'rgba(150,226,236,.5)');
  if (!t) return; crack(g, P, x);
  const up = ease((t - 1.7) / 0.9) * (1 - ease((t - 5.2) / 0.6)), tall = 50 * c, look = Math.sin(time * 0.9) * 0.04; if (up <= 0) return;
  glow(g, x, gy - 24 * c, 70 * c, '190,236,244', 0.4 * up); g.save(); g.beginPath(); g.rect(x - 60 * c, gy - 90 * c, 120 * c, 90 * c + 1.6 * c);
    g.clip(); put(g, 'bk_head', x, gy + 3 * c + (1 - up) * tall, tall, { rot: look }); g.restore();
  g.lineWidth = 2 * c; g.strokeStyle = 'rgba(206,246,250,.8)'; g.beginPath(); g.ellipse(x, gy + 1.4 * c, r * 0.95, 3.4 * c, 0, 0, Math.PI); g.stroke();
  for (let i = 0; i < 5; i++) { const p = (time * 0.5 + seedy(i)) % 1; glow(g, x + (seedy(i + 3) - 0.3) * 20 * c, gy - (14 + p * 30) * c,
    (3 + p * 9) * c, '226,240,248', 0.3 * (1 - p) * up); }   // 물범의 숨
}
// 금이 얼음을 타고 달려와 옆 구멍에서 멎는다
function crack(g, P, stop) {
  const { w, gy, c, show: t, hole } = P, go = ease(t / 1.5), a = Math.min(1, (6 - t) * 1.5), end = stop + 20 * c,
    head = w + 20 - (w + 20 - end) * go, pts = [], left = hole[0] - 34 * c;
  for (let x = w + 20, i = 0; x > head; x -= (9 + seedy(i) * 15) * c, i++) pts.push([x, gy + (14 + (seedy(i + 40) - 0.5) * 17) * c]);
  const second = []; for (let x = left, i = 0; x > left - 190 * c * ease((t - 0.7) / 1.4);
    x -= (9 + seedy(i + 8) * 16) * c, i++) second.push([x, gy + (16 + (seedy(i + 70) - 0.5) * 18) * c]);
  const line = (list, thick, col) => { if (list.length < 2) return; g.lineWidth = thick; g.strokeStyle = col; g.lineJoin = 'round'; g.beginPath();
    list.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    list.forEach(([x, y], i) => { if (seedy(i + 3) > 0.62) { const s = seedy(i) > 0.5 ? -1 : 1; g.moveTo(x, y);
      g.lineTo(x - 7 * c, y + s * (6 + seedy(i + 5) * 9) * c); } }); g.stroke(); };
  for (const l of [pts, second]) { line(l, 4.6 * c, `rgba(6,24,36,${0.8 * a})`); line(l, 1.8 * c, `rgba(240,254,255,${a})`); }
  if (go < 1 && pts.length) { const [x, y] = pts.at(-1); glow(g, x, y, 34 * c, '220,250,255', 0.8 * a); for (let i = 0; i < 6;
    i++) circ(g, x + (seedy(i + t * 9 | 0) - 0.3) * 40 * c, gy - seedy(i + (t * 14 | 0)) * 26 * c, (1 + seedy(i) * 2) * c, `rgba(244,252,255,${a})`); }
}
