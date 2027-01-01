// 괴담이 없는 곳에서 줄에 걸린 짐승의 얼굴과, 엉킨 줄 그리기
import { circ, glow, oval } from './shapes.js';

// [몸 색, 배 색, 귀, 수염, 부리, 등딱지]
const LOOK = {
  otter: ['#7a5a40', '#d9c3a0', 1, 1], turtle: ['#7f8f5a', '#d8cf98', 0, 0, 1, '#8a5f3a'], softshell: ['#6f7a58', '#cfc79a', 0, 0, 1, '#58603f'],
  grebe: ['#5a4038', '#f2ead8', 0, 0, 2], dugong: ['#8f9aa0', '#c9d0d0', 0, 1], nerpa: ['#8c98a4', '#dfe4e6', 0, 1], furseal: ['#5f4a3e', '#b79a7c', 1, 1],
};
export function beast(g, id, x, y, k, time, up = 1) {
  const [c, belly, ears, hair, beak, shell] = LOOK[id] || LOOK.nerpa, b = Math.sin(time * 2) * 2 * k, top = y - 20 * k * up + b;
  glow(g, x, y - 16 * k, 70 * k, '200,230,235', 0.18 * up);
  g.save(); g.beginPath(); g.rect(x - 90 * k, y - 120 * k, 180 * k, 122 * k); g.clip();
  if (shell) oval(g, x + 34 * k, y + b * 0.5, 34 * k, 17 * k * up, shell); else oval(g, x + 26 * k, y + 3 * k, 30 * k, 11 * k * up, c);
  oval(g, x, top + 12 * k, 14 * k, 24 * k, c); oval(g, x - 2 * k, top, 18 * k, 15 * k, c); oval(g, x - 4 * k, top + 9 * k, 11 * k, 8 * k, belly);
  if (ears) for (const d of [-13, 11]) circ(g, x + d * k, top - 10 * k, 4 * k, c);
  for (const d of [-9, 5]) { circ(g, x + d * k, top - 2 * k, 4 * k, '#10161c'); circ(g, x + (d - 1) * k, top - 3.4 * k, 1.3 * k, '#fff'); }
  if (beak) { g.fillStyle = beak === 2 ? '#d9a84a' : belly; g.beginPath(); g.moveTo(x - 8 * k, top + 3 * k); g.lineTo(x - (beak === 2 ? 26 : 17) * k,
    top + 7 * k);
    g.lineTo(x - 6 * k, top + 10 * k); g.fill(); } else oval(g, x - 3 * k, top + 4 * k, 3.4 * k, 2.4 * k, '#20262c');
  if (hair) { g.strokeStyle = 'rgba(240,240,230,.7)'; g.lineWidth = k; for (const s of [-1, 1]) for (const q of [0, 4]) { g.beginPath();
    g.moveTo(x - 3 * k + s * 6 * k, top + (6 + q * 0.5) * k); g.lineTo(x - 3 * k + s * 19 * k, top + (4 + q * 1.6) * k); g.stroke(); } }
  g.restore(); g.strokeStyle = 'rgba(210,232,240,.5)'; g.lineWidth = 2 * k;
  for (let i = 0; i < 2; i++) { const q = (time * 0.6 + i / 2) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(x + 8 * k, y + k,
    (30 + q * 50) * k, (5 + q * 7) * k, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
}
// 풀어 주느라 엉킨 줄 뭉치
export function tangle(g, x, y, k) {
  g.strokeStyle = '#d8cfb4'; g.lineWidth = 1.6 * k;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + Math.sin(i * 2.4) * 3 * k, y - (5 + (i % 3) * 2) * k, (9 - i * 0.6) * k,
    (4 + (i % 2) * 3) * k, i * 0.9, 0, 7); g.stroke(); }
}
