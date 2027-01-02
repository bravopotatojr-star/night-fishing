// 떡밥 그리기: 낮의 그릇과 반죽 놀이, 밤에 떡밥을 던진 자리에 모이는 그림자
import { DOUGH as D } from './rules.js';
import { swim } from './art.js';
import { box, circ, oval, put, slab, text, wide } from './shapes.js';

const INK = '#0b0a0d', BITS = [['worm', 0.26], ['berry', 0.56], ['firefly', 0.5], ['redbean', 0.46], ['oilcake', 0.44]];   // 섞인 재료 그림과 크기
// 떡밥 덩이: 민 반죽에 섞은 재료를 박는다
export function lump(g, x, y, r, mix, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); put(g, 'dough', 0, 0, r * 2.06, { ay: 0.5 });
  circ(g, 0, 0, r * 0.97, 'rgba(168,108,46,.32)'); const has = BITS.flatMap((b, i) => Array(+(mix[i] || 0)).fill(b));
  if (has.length) for (let i = 0; i < 7; i++) {
    const [n, s] = has[i % has.length], far = r * (i ? 0.62 : 0), a = i * 1.047;
    put(g, n, Math.cos(a) * far, Math.sin(a) * far, r * s, { ay: 0.5, rot: a - rot });
  }
  g.restore();
}
// 나무 그릇. x, y는 그릇 속의 가운데, w는 너비. inside는 앞 테두리 뒤에 담기는 것
function tub(g, x, y, w, inside) {
  const h = w * 0.68; put(g, 'tub', x, y - h * 0.38, h, { ay: 0 });
  if (!inside) return;
  inside(); put(g, 'tub', x, y - h * 0.38, h, { ay: 0, part: [0, 0.58, 1, 0.42] });
}
export function bowl(g, x, y, k, bag) {   // 상점 옆의 나무 그릇
  const w = 78 * k, cy = y - 27 * k, n = Math.min(5, bag.feed?.n || 0);
  oval(g, x, y + 1 * k, w * 0.5, 6 * k, 'rgba(0,0,0,.42)');
  tub(g, x, cy, w, () => {
    if (!n) { oval(g, x, cy + 3 * k, w * 0.25, 5.5 * k, '#b9a67e'); oval(g, x - 3 * k, cy + 1.5 * k, w * 0.17, 3.5 * k, '#d9c9a2'); }
    for (let i = 0; i < n; i++) lump(g, x + (i - (n - 1) / 2) * 16 * k, cy - (i === 1 ? 5 : 2) * k, 10 * k, bag.feed.mix, i * 1.3);
  });
}
// 반죽 창: 어둡게 누른 널빤지 한 장
function board(g, x, y) {
  slab(g, x - 165, y - 73, 330, 146, 16, 'rgba(0,0,0,.4)'); put(g, 'plank', x, y, 146, { ay: 0.5, sx: 330 / 146 / wide('plank') });
  slab(g, x - 155, y - 63, 310, 126, 12, 'rgba(12,9,12,.62)');
}
export function kneading(g, M, w, x0, y0, k, time) {
  const Q = M.dough, x = Math.max(170, Math.min(w - 170, x0)), y = Math.max(162, y0);
  board(g, x, y);
  if (Q.phase === 'pour') pour(g, Q, x, y, time); else press(g, Q, x, y);
}
function pour(g, Q, x, y, time) {
  const l = 260, at = (v) => x - l / 2 + v * l, on = Math.abs(Q.wet - D.best) < Q.near, tip = Q.wet > 0 ? 1 : 0;
  text(g, on ? '지금 떼자!' : Q.wet > D.best ? '너무 많다!' : '꾹 눌러 물을 붓자', x, y - 36, 18, on ? '#b6ee7e' : '#fff3cf');
  slab(g, at(0) - 7, y - 17, l + 14, 40, 12, INK); slab(g, at(0) - 4, y - 14, l + 8, 34, 10, '#4a3a30'); box(g, at(0), y - 10, l, 26, '#2a2024');
  box(g, at(D.best - D.far), y - 10, D.far * 2 * l, 26, '#a9793a'); box(g, at(D.best - Q.near), y - 10, Q.near * 2 * l, 26, '#7fb04e');
  box(g, at(0), y - 10, l, 5, 'rgba(0,0,0,.28)');
  slab(g, at(0), y - 5, Math.max(2, Q.wet * l), 16, 6, INK); slab(g, at(0) + 1, y - 3, Math.max(1, Q.wet * l - 2), 12, 5, '#4f93b8');
  slab(g, at(0) + 4, y - 1, Math.max(0, Q.wet * l - 9), 3, 1.5, 'rgba(220,242,255,.55)');
  slab(g, at(Q.wet) - 5, y - 20, 10, 46, 5, INK); slab(g, at(Q.wet) - 3, y - 18, 6, 42, 3, '#f6ecd6');
  if (tip) for (let i = 0; i < 4; i++) { const t = (time * 2.4 + i / 4) % 1; oval(g, x + 105 + Math.sin(i * 4) * 2, y - 56 + t * 40, 2.4, 4.6, '#8cc8e6'); }
  put(g, 'gourd', x + 133, y - 62, 50, { ay: 0.5, rot: tip * -0.55 + Math.sin(time * 2) * 0.03 });
  text(g, '초록에서 손을 뗀다', x, y + 49, 14, '#d8cfbd');
}
function press(g, Q, x, y) {
  const r = 25, push = Q.show > 0 ? Q.show / 0.25 : 0, ring = Q.ring < 0 ? 0 : 1 + (1 - Q.ring) * 1.1, near = Math.abs(Q.ring - 1) < D.ok, cy = y + 4;
  tub(g, x, cy, 132); oval(g, x, cy + r * 0.8, r * 1.05, r * 0.4, 'rgba(0,0,0,.45)');
  g.save(); g.translate(x, cy); g.scale(1 + push * 0.28, 1 - push * 0.3); lump(g, 0, 0, r, Q.mix, Q.n * 0.7); g.restore();
  if (ring) for (const [thick, c] of [[near ? 9 : 7, 'rgba(8,7,10,.75)'], [near ? 5 : 3, near ? '#b6ee7e' : '#fff6e0']]) {
    g.lineWidth = thick; g.strokeStyle = c; g.beginPath(); g.arc(x, cy, r * ring, 0, 7); g.stroke();
  }
  if (Q.ring < 0 && !Q.n) text(g, Q.word, x, y - 44, 18, '#ffe27a'); else text(g, '고리가 겹칠 때 누르자', x, y - 47, 16, '#fff3cf');
  for (let i = 0; i < Q.beats; i++) {   // 잘 주무른 만큼 작은 덩이가 찬다
    const px = x + 82 + (i % 4) * 20, py = y - 6 + Math.floor(i / 4) * 24;
    circ(g, px, py, 9.5, INK); circ(g, px, py, 8, i < Q.n && i >= Q.hit ? '#7c3029' : '#332c2c');
    if (i < Q.hit) lump(g, px, py, 8, Q.mix);
  }
  if (Q.show > 0) text(g, Q.last ? '찰싹!' : '헛손질', x - 106, y + 8, 18, Q.last ? '#ffe27a' : '#c9d2dc');
}
// 밤: 가라앉는 떡밥 가루와 모여드는 그림자. 모두 같은 모양이라 무엇이 물지는 드러나지 않는다
export function gathering(g, M, { x, y, k, time }) {
  if (!M.fed) return;
  g.save(); g.globalAlpha = 0.85;
  for (let i = 0; i < 12; i++) { const t = (time * 0.22 + i / 12) % 1; circ(g, x + Math.sin(i * 2.3 + t * 3) * (12 + t * 40) * k,
    y + (4 + t * 46) * k, (2.4 - t) * k, `rgba(238,206,150,${1 - t})`); }
  for (let i = 0; i < 2 + M.fed * 2; i++) {
    const a = time * (0.5 + i * 0.07) + i * 1.7, rx = (40 + (i % 3) * 20) * k, s = (30 + (i % 3) * 8) * k;
    g.save(); g.translate(x + Math.cos(a) * rx, y + (26 + Math.sin(a) * 13 + (i % 4) * 7) * k); g.scale(Math.sin(a) < 0 ? -1 : 1, 0.9);
    swim(g, 'bungeo', 0, 0, s, time * 7 + i, { tone: '#02060d', amp: 0.07, cuts: 10 }); g.restore();
  }
  g.restore();
}
