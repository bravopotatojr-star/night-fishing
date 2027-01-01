// 네스호의 네시 그리기: 멀리 지나가는 등, 줄 끝의 커다란 그림자, 선착장 곁으로 솟은 얼굴
import { FIGHT } from './rules.js';
import { put, wide } from './art.js';
import { ease, glow, oval, seedy } from './shapes.js';

const DARK = '#0c1b1d', BACK = [0.28, 0, 0.72, 0.86];   // BACK: 그림에서 목을 뺀 등만
const rings = (g, x, y, k, time, big, a) => {   // 둘레로 번지는 물결
  g.lineWidth = 2 * k;
  for (let i = 0; i < 3; i++) { const q = (time * 0.5 + i / 3) % 1; g.strokeStyle = `rgba(210,236,236,${a * (1 - q)})`; g.beginPath();
    g.ellipse(x, y, (0.7 + q) * big, (0.7 + q) * big * 0.13, 0, 0, 7); g.stroke(); }
};
// 멀리서 가끔 지나간다. 눈만 희미하게 빛난다
export function afar(g, { w, y, k, time }) {
  const p = (time * 0.028) % 1.5, h = 42 * k, x = w * (1.1 - p), low = y + 30 * k, up = 0.66 + 0.22 * Math.sin(p * 2.6); if (p > 1.2) return;
  put(g, 'nessie', x, low, h, { ay: up, part: [0, 0, 1, up], tone: DARK, a: 0.94 });
  put(g, 'nessie', x, low, h, { ay: up, part: [0, 0.2, 1, up - 0.2], a: 0.16, sy: -0.5 });
  glow(g, x - h * wide('nessie') * 0.44, low - h * (up - 0.14), 6 * k, '230,240,170', 0.8); rings(g, x + 8 * k, low, k, time * 0.6, 58 * k, 0.26);
}
// 줄 끝의 것이 네시가 아닐 때: 네시가 안개 앞에 목을 세우고 서서 내 줄을 본다
export function watch(g, M, { w, wy, k, time }) {
  const up = ease(M.watcher / 1.6) * 0.84, h = 158 * k, x = w * 0.93, y = wy + 14 * k, l = h * wide('ns_nes'), lean = Math.sin(time * 0.9) * 0.014;
  const o = { ay: up, part: [0, 0, 1, up], rot: lean }, ex = x - 0.095 * l, ey = y - h * (up - 0.131), open = ease((M.watcher - 1.2) / 0.8);
  glow(g, x, y - h * 0.5 * up, h * 0.78, '172,206,206', 0.5 * up); glow(g, x - l * 0.05, y - h * 0.66 * up, h * 0.34, '206,230,226', 0.4 * up);
  oval(g, x, y + 2 * k, h * 0.24, h * 0.03, 'rgba(3,10,14,.7)');
  put(g, 'ns_nes', x - 1.6 * k, y - k, h, { ...o, tone: '#a9cfcb', a: 0.8 }); put(g, 'ns_nes', x, y, h, { ...o, tone: '#060c10' });
  put(g, 'ns_nes', x, y, h, { ay: up, part: [0, 0.4, 1, Math.max(0.01, up - 0.4)], tone: '#060c10', a: 0.3, sy: -0.5 });   // 물에 비친 목
  if (open > 0 && time % 3.4 < 3.28) { glow(g, ex, ey, 17 * k, '230,240,160', 0.8 * open); oval(g, ex, ey, 3.6 * k, 3.4 * k * open, '#f0f4b8');
    oval(g, ex - 1.1 * k, ey, 0.9 * k, 2.8 * k * open, '#0a0f0c'); }
  rings(g, x, y + 2 * k, k, time, 62 * k, 0.5);
}
// 줄 끝을 문 동안: 물속의 커다란 그림자와 불룩한 등
export function below(g, M, { k, time, end }) {
  if ((M.bite?.kind !== 'nessie' && !M.bite?.twin) || (M.sub !== 'fight' && M.sub !== 'bite')) return;
  const d = Math.max(0, M.dist ?? FIGHT.startDist), [x, y0] = end(d), y = y0 + 8 * k,
    up = Math.min(1, 0.5 + M.pull * 0.4 + Math.sin(time * 2) * 0.04), tall = 74 * k;
  const gone = M.bite.twin ? ease((M.watcher || 0) / 1.4) : 0;   // 진짜 네시가 보이면 줄 끝의 등은 물 밑으로 꺼지고 그림자만 남는다
  g.save(); g.globalAlpha = Math.min(1, 0.3 + M.time * 0.35);
  oval(g, x + 46 * k, y + 18 * k, 128 * k, 27 * k, 'rgba(3,8,12,.8)'); oval(g, x + 156 * k, y + 22 * k + Math.sin(time * 2) * 5 * k, 50 * k, 9 * k,
    'rgba(3,8,12,.8)');
  glow(g, x + 62 * k, y - tall * up * 0.5, 84 * k, '170,214,206', 0.34 * (1 - gone));   // 등 뒤의 안개가 밝아 등이 드러난다
  const show = BACK[3] * up * (1 - gone);
  if (show > 0.02) put(g, 'nessie', x + 30 * k, y + 8 * k, tall, { ay: show, part: [BACK[0], 0, BACK[2], show] });
    rings(g, x + 62 * k, y + 5 * k, k, time, 84 * k, 0.4);
  for (const e of [-22, -4]) glow(g, x + e * k, y + 17 * k, 9 * k, '230,240,170', 0.7);
  g.restore();
}
// 솟아올라 나를 바라보다가 가라앉는다
export function greet(g, M, { w, c: k, tip, time, near, gy }) {
  const t = M.nes, up = Math.min(1, t / 0.7) * Math.min(1, Math.max(0, (6.5 - t) / 1.2)); if (up <= 0) return;
  // 성의 난간만큼 높이 솟아 나와 눈높이가 맞는다
  const y = near[1] + 20 * k, h = Math.max(150 * k, (y - gy + 48 * k) * 1.2), x = Math.min(w - h * 0.26, tip + Math.max(52 * k, h * 0.3)),
    e = 1 - (1 - up) ** 3, lean = Math.sin(time * 1.3) * 0.018;
  // 안개를 등진 젖은 검은 윤곽. 얼굴은 보이지 않고, 다 솟은 뒤에 눈만 천천히 뜬다
  const cut = 0.9, show = Math.min(cut, e), o = { ay: show + (1 - e) * 0.02, rot: lean }, wet = { ...o, part: [0, 0, 1, show], tone: '#9fc9c6',
    a: 0.75 };
  glow(g, x, y - h * 0.62, h * 0.62, '176,208,206', 0.5 * up); oval(g, x, y + 3 * k, h * 0.2, h * 0.03, 'rgba(3,10,14,.7)');
  put(g, 'ns_nes', x - 1.8 * k, y - 1 * k, h, wet); put(g, 'ns_nes', x + 1.2 * k, y, h, { ...wet, a: 0.3 });
  put(g, 'ns_nes', x, y, h, { ...o, part: [0, 0, 1, show], tone: '#05090c' }); put(g, 'ns_nes', x, y, h, { ...o, part: [0, 0, 1, show], a: 0.1 });
  for (let i = 0; i < 9; i++) { const p = (time * (0.3 + seedy(i) * 0.3) + seedy(i + 4)) % 1;   // 목을 타고 떨어지는 물
    oval(g, x + (seedy(i + 8) - 0.42) * h * 0.2, y - h * show * (0.8 - p * 0.76), 1.1 * k, (2 + seedy(i) * 4) * k,
      `rgba(196,226,228,${0.6 * up * (1 - p)})`); }
  const open = ease((t - 1.5) / 2.4) * ease((6 - t) / 0.5) * (Math.abs(t - 4.6) < 0.09 ? 0.1 : 1), w0 = h * wide('ns_nes'), ex = x - 0.095 * w0,
    ey = y - h * (o.ay - 0.131), r = h * 0.03;
  if (open > 0.02) { glow(g, ex, ey, r * 4.5, '226,236,150', 0.5 * open); g.fillStyle = '#e9eeb0'; g.beginPath();
    g.ellipse(ex, ey, r * 1.1, r * open, lean, 0, 7); g.fill();
    g.fillStyle = '#0a0f0c'; g.beginPath(); g.ellipse(ex - r * 0.3, ey, r * 0.24, r * open * 0.86, lean, 0, 7); g.fill(); }
  rings(g, x, y + 2 * k, k, time, h * 0.24, 0.5 * up);
}
