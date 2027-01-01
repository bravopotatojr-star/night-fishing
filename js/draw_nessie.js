// 네스호의 네시 그리기: 멀리 지나가는 등, 줄 끝의 커다란 그림자, 선착장 곁으로 솟은 얼굴
import { FIGHT } from './rules.js';
import { put, wide } from './art.js';
import { glow, oval } from './shapes.js';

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
// 줄 끝의 것이 네시가 아닐 때: 네시가 멀리 서서 내 줄을 본다
export function watch(g, M, { w, wy, k, time }) {
  const up = Math.min(1, M.watcher) * 0.86, h = 96 * k, x = w * 0.72, y = wy + 14 * k + Math.sin(time * 1.1) * 2 * k;
  put(g, 'nessie', x, y, h, { ay: up, part: [0, 0, 1, up], tone: DARK, a: 0.96 });
  put(g, 'nessie', x, y, h, { ay: up, part: [0, 0.2, 1, up - 0.2], a: 0.16, sy: -0.5 });
  if (time % 3 < 2.8) glow(g, x - h * wide('nessie') * 0.44, y - h * (up - 0.14), 11 * k, '230,240,170', 0.9); rings(g, x + 10 * k, y, k, time, 90 * k, 0.4);
}
// 줄 끝을 문 동안: 물속의 커다란 그림자와 불룩한 등
export function below(g, M, { k, time, end }) {
  if ((M.bite?.kind !== 'nessie' && !M.bite?.twin) || (M.sub !== 'fight' && M.sub !== 'bite')) return;
  const d = Math.max(0, M.dist ?? FIGHT.startDist), [x, y0] = end(d), y = y0 + 8 * k,
    up = Math.min(1, 0.5 + M.pull * 0.4 + Math.sin(time * 2) * 0.04), tall = 74 * k;
  g.save(); g.globalAlpha = Math.min(1, 0.3 + M.time * 0.35);
  oval(g, x + 46 * k, y + 18 * k, 128 * k, 27 * k, 'rgba(3,8,12,.8)'); oval(g, x + 156 * k, y + 22 * k + Math.sin(time * 2) * 5 * k, 50 * k, 9 * k,
    'rgba(3,8,12,.8)');
  glow(g, x + 62 * k, y - tall * up * 0.5, 84 * k, '170,214,206', 0.34);   // 등 뒤의 안개가 밝아 등이 드러난다
  put(g, 'nessie', x + 30 * k, y + 8 * k, tall, { ay: BACK[3] * up, part: [BACK[0], 0, BACK[2], BACK[3] * up] });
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
  glow(g, x, y - h * 0.6, h * 0.6, '190,235,210', 0.3 * up); oval(g, x, y + 3 * k, h * 0.26, h * 0.04, 'rgba(3,10,14,.6)');
  put(g, 'ns_nes', x, y, h, { ay: e, part: [0, 0, 1, e], rot: lean, sy: 1 + Math.sin(time * 2.1) * 0.006 });
  put(g, 'ns_nes', x, y, h, { ay: e, part: [0, e * 0.7, 1, e * 0.3], sy: -0.4, a: 0.2 }); rings(g, x, y + 2 * k, k, time, h * 0.24, 0.5 * up);
}
