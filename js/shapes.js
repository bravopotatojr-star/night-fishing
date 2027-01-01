// 그리기의 작은 도구: 색과 빛, 그리고 그림 조각으로 만든 물고기, 사람, 손님, 천막, 찌
import { t, lang } from './lang.js';
import { loaded, put, swim, wide } from './art.js';

const FONTS = { ja: '"Yu Gothic UI","Hiragino Sans","Noto Sans JP",', zh: '"Microsoft YaHei UI","PingFang SC","Noto Sans SC",' };
const font = () => `${FONTS[lang()] || ''}"Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
export const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
export const oval = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); g.fill(); };
export const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const slab = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
export const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
// 물에 비친 어두운 그림자: 끝이 물결에 일렁이고 아래로 갈수록 옅어진다
export function mirror(g, x1, y, tall, time, k, rgb = '5,9,15') {
  const n = 22, s = tall / n; for (let i = 0; i < n; i++) { const p = i / n,
    o = (Math.sin(time * 1.4 + i * 1.1) + Math.sin(i * 2.7 - time * 0.9)) * (2 + p * 9) * k;
    g.fillStyle = `rgba(${rgb},${0.82 * (1 - p) ** 1.3})`; g.fillRect(-20, y + i * s, x1 + 20 - p * 26 * k + o, s + 0.6); }
}
export const seedy = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };   // 늘 같은 자리에 흩뿌린다
export const glow = (g, x, y, r, c, a) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, `rgba(${c},${a})`); l.addColorStop(0.45, `rgba(${c},${a * 0.36})`); l.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
};
export const fade = (g, x, y, w, h, ...stops) => {   // 위에서 아래로 번지는 색
  const l = g.createLinearGradient(0, y, 0, y + h);
  stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = l; g.fillRect(x, y, w, h);
};
// 그림 위의 글자에는 늘 어두운 테두리를 두른다
export const text = (g, s0, x, y, size, c, align = 'center') => {
  const s = t(s0);
  g.font = `bold ${size}px ${font()}`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * 0.2);
    g.strokeStyle = 'rgba(10,8,12,.85)';
  g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y);
};
// 먹선: 어두운 테두리를 두른 굽은 줄. 낚싯대, 팔, 밧줄에 쓴다
export function stroke(g, pts, wideness, c, edge = '#0b0a0d') {
  const path = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); };
  g.lineCap = 'round'; if (edge) { g.lineWidth = wideness + 3; g.strokeStyle = edge; path(); } g.lineWidth = wideness; g.strokeStyle = c; path();
}
const INK = '#0d1626';
const LONG = { jangeo: 4.9, mikku: 2.9, cheolgap: 3.8, cheongsae: 4.6, sangeo: 4.3, gorae: 4.2, juin: 5.2, dalbit: 3.1, agwi: 2.9,
  yeoneo: 3.3, dumanyeol: 3.5, pike: 3.9, mahwang: 4.6, chamchi: 4, nileperch: 3.3, pirarucu: 4.8, gamulchi: 3.9, siamingeo: 3.1, mekongmegi: 3.8,
  heuksae: 4.6, bluecat: 3.3, jugeok: 4.2, gar: 4.6, baikalcheol: 4, neopchi: 3.2 };   // 머리 크기에 견준 몸길이
// 왼쪽을 본다. r은 머리 크기, x는 머리 가운데쯤, dark면 그림자만
export function fish(g, id, x, y, r, dark, wag = 0) {
  const w = r * (LONG[id] || 2.9);
  if (id === 'dalbit' && !dark) glow(g, x + r * 0.4, y, r * 3, '220,232,255', 0.4);
  if (id === 'juin' && !dark) glow(g, x + r * 1.2, y, r * 3.4, '255,200,96', 0.26);
  swim(g, id, x + w * 0.5 - r * 0.9, y, w, wag, { tone: dark ? INK : null, amp: id === 'jangeo' ? 0.07 : id === 'mikku' ? 0.1 : 0.05 });
}
// 검은 몸에 하얀 네모 눈. x, y는 몸의 가운데, r은 반지름, open은 눈을 뜬 정도
export function guest(g, x, y, r, open = 1, look = 0) {
  glow(g, x, y, r * 1.7, '120,160,200', 0.16); put(g, 'guest', x, y + r * 1.42, r * 2.72);
  if (open <= 0.05) return;
  const s = r * 0.3;
  for (const d of [0.02, 0.52]) {
    const ex = x + r * (d + look), ey = y - r * 0.3 + s * (1 - open) / 2;
    glow(g, ex + s / 2, y - r * 0.15, s * 1.9, '205,228,255', 0.34 * Math.min(1, open)); box(g, ex, ey, s, s * open, '#f1f7ff');
  }
}
export function tent(g, x, y, h, lit = 0) {
  oval(g, x, y + 1, h * 0.5, h * 0.05, 'rgba(0,0,0,.45)'); put(g, 'tent', x, y + h * 0.02, h);
  if (lit) glow(g, x + h * 0.02, y - h * 0.24, h * 0.34, '255,176,90', lit);
}
// 통발의 찌: 물고기가 들면 들쭉날쭉, 손님이 들면 시계처럼 고르게 흔들린다
export function buoy(g, x, y, k, time, live, even) {
  const j = !live ? Math.sin(time * 1.6) * 1.5 : even ? Math.sin(time * 9) * 5 : Math.sin(time * 11) * 6 * Math.max(0,
    Math.sin(time * 1.7) + Math.sin(time * 2.9) * 0.7);
  oval(g, x, y + 6 * k, 21 * k, 4.5 * k, 'rgba(8,16,26,.45)'); put(g, 'buoy', x, y + (9 + j * 0.6) * k, 31 * k, { rot: j * 0.03 });
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(210,230,245,.5)'; g.beginPath(); g.ellipse(x, y + 6 * k, 21 * k, 4.5 * k, 0, 0.2, 2.9); g.stroke();
}
export { loaded, put, wide };
