// 바이칼호: 얼음을 잘라 본 모습. 위는 눈 덮인 얼음판, 아래는 끝없이 깊은 물. 줄은 발 앞의 구멍으로 곧게 내려가고 거리가 깊이가 된다
import { lit } from './shade_glow.js';
import { ease as fit } from './ease.js';
import { cover, put, swim, wide } from './art.js';
import { afar } from './draw_world.js';
import { box, circ, ease, fade, glow, oval, seedy, slab } from './shapes.js';

const THICK = 34;   // 얼음의 두께
export const ICE = {
  pre: 'bk',
  lay(P) {
    const { w, h, c, k, tall } = P, gy = P.gy = Math.round(h * (tall ? 0.42 : 0.44)), hx = Math.max(w * 0.42, P.home + 70 * c);
    P.wy = gy - Math.round(30 * k); P.water = gy + THICK * c; P.tip = hx - 20 * c; P.down = true; P.fogy = P.wy + 2 * k; P.hole = [hx, gy + 6 * c];
    P.rod = [hx + 3 * c, gy - 62 * c]; P.near = [hx, P.water + 16 * c]; P.far = [hx, tall ? (h < 720 ? h - 128 : Math.min(h * 0.72,
      h - 346)) : h - 46]; P.sway = 20 * c;
    P.lamp = [hx + 42 * c, gy - 18 * c, 0.5]; P.trace = [hx + 62 * c, w - 146];
  },
  back(g, P, M) {
    const { w, h, k, c, time, dim, gy, wy, hole, water } = P, hx = hole[0];
    afar(g, P);
    fade(g, -20, wy - 22 * k, w + 40, 30 * k, 'rgba(139,166,189,0)', 'rgba(139,166,189,.55)', '#8ba6bd');   // 눈 덮인 얼음 들판. 끝은 안개에 풀린다
    fade(g, -20, wy + 8 * k, w + 40, gy - wy + 12 * c - 8 * k, '#8ba6bd', '#b9cfde');
    for (let i = 0; i < 7; i++) { g.save(); g.translate(w * (i + 0.5 + (seedy(i + 70) - 0.5) * 0.7) / 7, wy - (1 + seedy(i + 80) * 7) * k);
      g.scale(1, 0.1 + seedy(i + 90) * 0.06);
      glow(g, 0, 0, (120 + seedy(i + 60) * 150) * k, '168,190,210', 0.95); g.restore(); }   // 먼 물가에 눕는 눈안개. 자로 그은 선이 남지 않는다
    for (let i = 0; i < 9; i++) { const d = seedy(i + 9), l = (50 + seedy(i + 4) * 130) * (0.5 + d) * k;   // 바람이 쓸어 둔 눈 언덕
      g.save(); g.translate(seedy(i) * (w + 80) - 40, wy + (0.16 + d * 0.8) * (gy - wy)); g.scale(1, 0.07);
        glow(g, 0, 0, l, i % 3 ? '238,247,252' : '70,98,126', i % 3 ? 0.75 : 0.4);
      g.restore(); }
    cover(g, 'bk_deep', -20, gy, w + 40, h - gy + 20, 0.5, 0); fade(g, -20, gy, w + 40, h - gy + 20, 'rgba(8,44,60,.5)', 'rgba(2,20,34,.78)',
      'rgba(1,7,16,.93)', 'rgba(0,3,9,.98)');   // 깊을수록 캄캄하다
    const beam = h - water + 30 * c, wob = 1 + Math.sin(time * 0.4) * 0.03; g.globalAlpha = lit() ? 0.86 : 1;   // 등불 빛은 구멍 밑으로만 원뿔로 내려간다
    g.drawImage(cone(), hx - beam * wob, water - 30 * c, beam * 2 * wob, beam); g.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const p = (time * (0.02 + seedy(i + 3) * 0.03) + seedy(i)) % 1;   // 떠도는 부스러기와 오르는 방울
      circ(g, seedy(i + 40) * w + Math.sin(time * 0.5 + i) * 10 * k, h - p * (h - water), (0.8 + seedy(i + 7) * 1.8) * k,
        `rgba(206,244,250,${0.4 * Math.sin(p * 3.14)})`); }
    seal(g, P, M);
    if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`);
  },
  floor(g, P) {
    const { w, gy, c, k, hole, time } = P, hx = hole[0], tall = 62 * c;
    const r = 25 * c, L = wall(-1, hx, gy, r, c), R = wall(1, hx, gy, r, c);
    const gap = () => { L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); [...R].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
    fade(g, -20, gy + THICK * c, w + 40, 60 * c, 'rgba(3,18,28,0)', 'rgba(3,18,28,.6)', 'rgba(3,18,28,0)');   // 얼음 밑의 그늘
    g.save(); g.beginPath(); g.rect(-30, gy - 30 * c, w + 60, tall + 90 * c); gap(); g.clip('evenodd');
    slabOf(g, 'bk_ice', -24, hx - r * 0.6, gy - 8 * c, tall); slabOf(g, 'bk_ice2', hx + r * 0.6, w + 24, gy - 8 * c, tall); g.restore();
    // 줄이 내려가는 구멍: 얼음을 뚫고 물이 차 있다
    g.save(); g.beginPath(); gap(); g.clip(); fade(g, hx - r * 1.2, gy + 3 * c, r * 2.4, 46 * c, 'rgba(52,138,150,.95)', 'rgba(60,150,160,.6)',
      'rgba(70,170,180,0)'); g.restore();
    for (const l of [L, R]) { g.lineWidth = 2 * c; g.lineJoin = 'round'; g.strokeStyle = 'rgba(11,20,28,.75)'; g.beginPath();
      l.slice(1, 7).forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }
    shards(g, hx, gy, r, c);
    for (const s of [-1, 1]) {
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
// 구멍에서 내려가는 빛의 원뿔. 위는 등불 빛이 섞여 따뜻하고, 내려갈수록 넓고 푸르고 옅다
let beamed = null;
function cone() {
  if (beamed) return beamed; const n = 128, c = beamed = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), d = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = y / n, u = Math.abs(x + 0.5 - n / 2) / (n / 2) / (0.075 + v * 0.34), i = (y * n + x) * 4,
    a = Math.exp(-(u ** 2.6)) * (1 - 0.55 * v) * Math.min(1, v * 9), hot = Math.max(0, 1 - v * 2.6);
    d.data[i] = 70 + 150 * hot; d.data[i + 1] = 172 + 42 * hot; d.data[i + 2] = 186 - 30 * hot; d.data[i + 3] = 205 * a; }
  g.putImageData(d, 0, 0); return c;
}
// 얼음 구멍의 벽: 깨진 자리라 들쭉날쭉하다. s는 왼쪽(-1)과 오른쪽(1). 위에서 아래로 이어지는 점들
const WALL = [[1.02, -40], [1.02, -3], [0.84, 7], [0.98, 15], [0.72, 27], [0.9, 37], [0.78, 50], [1.02, 110]], WALL2 = [[1, -40], [1, -3], [0.9, 5], [0.74,
  17], [0.95, 24],
  [0.86, 36], [0.66, 45], [1.04, 110]];
const wall = (s, hx, gy, r, c) => (s < 0 ? WALL : WALL2).map(([x, y]) => [hx + s * x * r, gy + y * c]);
// 벽에서 비스듬히 튀어나온 얼음: [쪽, 구멍 가운데에서 떨어진 몫, 높이, 길이, 굵기, 기울기, 그림에서 자를 자리]. 뿌리는 벽 속에 묻힌다
const SHARDS = [[-1, 1.22, 12, 30, 13, 0.34, 0.1], [-1, 1.3, 36, 44, 19, 0.62, 0.6], [1, 1.24, 24, 38, 17, 0.5, 0.2], [1, 1.34, 46, 34, 12, 0.95, 0.5]];
function shards(g, hx, gy, r, c) {
  for (const [s, x, y, long, thick, rot, from] of SHARDS) {
    g.save(); g.translate(hx + s * x * r, gy + y * c); g.scale(-s * c, c); g.rotate(rot); const tip = () => { g.beginPath();
      [[-long * 0.3, -thick * 0.5], [long * 0.25, -thick * 0.52], [long * 0.62, -thick * 0.1], [long * 0.34, thick * 0.34],
        [-long * 0.3, thick * 0.5]].forEach(([a, b]) => g.lineTo(a, b)); };
    g.save(); tip(); g.clip(); put(g, s < 0 ? 'bk_ice' : 'bk_ice2', long * 0.16, -thick * 0.55, thick * 2.2, { ay: 0.3, part: [from, 0.3, 0.3, 0.5],
      ax: from + 0.15, sx: 0.5 * long / thick });
    box(g, -long, -thick * 0.06, long * 2, thick, 'rgba(8,54,72,.34)');
      fade(g, -long, -thick, long * 2, thick * 0.9, 'rgba(236,255,252,.4)', 'rgba(236,255,252,0)'); g.restore();
    tip(); g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(11,24,32,.8)'; g.stroke(); g.restore(); }
}
// 물범이 헤엄칠 자리 [왼쪽, 오른쪽, 위, 아래]. 얼음 밑에서 단추와 떨림 창 위까지가 넓으면 화면을 가로지르고, 좁으면 미끼 칸과 단추 사이를 돈다
function lane({ w, h, gy, c, tall }, M, l) {
  const top = gy + 56 * c + l * 0.24, low = h - (tall ? 340 : h > 480 ? 222 : 206) - l * 0.24, act = (fit.big ? 142 : 122) + l * 0.56,
    bait = (M.canFeed?.() ? 412 : 330) + l * 0.56;
  // 짧은 세로에서는 떨림 창이 뜨면 비켜 준다
  if (low > top || tall) return [-l, w + l, top, Math.max(top, low > top ? low : h - 206 - l * 0.24), low <= top && M.trace.length];
  const [x0, x1] = fit.left ? [act, w - bait] : [bait, w - act];
    return [x0, Math.max(x0 + l * 0.3, x1), top, Math.max(top, h - 112 - l * 0.24)];
}
// 물속을 천천히 도는 둥근 물범
let away = 0;
function seal(g, P, M) {
  const { w, k, c, time, hole } = P, l = 74 * c, [x0, x1, y0, y1, gone] = lane(P, M, l), a = time * (x0 < 0 ? 0.13 : 0.24), cos = Math.cos(a), back = cos > 0,
    x = (x0 + x1) / 2 + Math.sin(a) * (x1 - x0) / 2, y = (y0 + y1) / 2 + Math.sin(time * 0.31) * (y1 - y0) / 2,
      near = Math.abs(x - hole[0]) < 70 * c ? 0.45 : 0.85;
  // 끝에서는 몸을 돌린다
  away = Math.max(0, Math.min(1, away + (gone ? 0.04 : -0.04))); if (away === 1) return;
  g.save(); g.globalAlpha = near * (1 - away); g.translate(x, y); g.rotate(Math.sin(time * 0.6) * 0.1);
    g.scale((back ? -1 : 1) * Math.min(1, 0.2 + Math.abs(cos) * 4), 1);
    swim(g, 'bk_seal', 0, 0, l, time * 3.4, { amp: 0.06 });
  g.restore();
  for (let i = 0; i < 3; i++) { const p = (time * 0.4 + i / 3) % 1; g.lineWidth = k; g.strokeStyle = `rgba(214,246,252,${0.4 * (1 - p) * (1 - away)})`;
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
