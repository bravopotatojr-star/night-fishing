// 그리기의 작은 도구: 색과 빛, 그리고 그림 조각으로 만든 물고기, 사람, 손님, 천막, 찌
import { t, lang } from './lang.js';
import { painted } from './paint.js';
import { shadeDock } from './shade_water.js';
import { PARTS } from './atlas.js';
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
  if (!painted() && shadeDock(x1, y, tall)) return;   // 쉐이더가 물빛보다 먼저 드리운다
  const l = g.createLinearGradient(0, y, 0, y + tall); [[0, 0], [0.14, 0.44], [0.4, 0.28], [0.7, 0.1], [1, 0]].forEach(([at, a]) => l.addColorStop(at,
    `rgba(${rgb},${a})`));
  g.fillStyle = l; g.beginPath(); g.moveTo(-20, y);
  for (let q = 0; q <= tall; q += 3 * k) { const p = q / tall, d = q / k;   // 물결에 접히는 가장자리. 아래로 갈수록 크게 흔들린다
    g.lineTo(x1 - p * 30 * k
      + (Math.sin(d / 5.3 - time * 1.6) * 0.7 + Math.sin(d / 2.1 + time) * 0.3 + Math.sin(d / 13 - time * 0.7)) * (2 + p * 12) * k, y + q); }
  g.lineTo(-20, y + tall); g.fill();
}
export const seedy = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };   // 늘 같은 자리에 흩뿌린다
// 양 끝이 뾰족하고 가운데가 처진 잔물결 하나
export function curl(g, x, y, l, t, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.45, y + t * 2.6, x + l, y - t * 0.3);
  g.quadraticCurveTo(x + l * 0.5, y + t * 0.9, x, y); g.fill();
}
// 물에 박히거나 떠 있는 것의 밑동을 도는 물결. x는 가운데, l은 반너비
export function collar(g, x, y, l, c, time, rgb = '176,202,222', a = 0.42) {
  const s = Math.round(x / c / 7), sway = Math.sin(time * 1.2 + s) * 1.6 * c;
  curl(g, x - l * 1.05 + sway * 0.4, y - 1.4 * c, l * 2.1, 1.7 * c, `rgba(${rgb},${a})`);
  curl(g, x - l * (0.5 + seedy(s) * 0.9) + sway, y + 4.4 * c, l * (0.9 + seedy(s + 1) * 0.6), 1.1 * c, `rgba(${rgb},${a * 0.6})`);
  curl(g, x - l * (1.1 - seedy(s + 2) * 1.2) - sway, y + 9 * c, l * (0.6 + seedy(s + 3) * 0.5), 1.2 * c, `rgba(${rgb},${a * 0.38})`);
}
export const glow = (g, x, y, r, c, a) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, `rgba(${c},${a})`); l.addColorStop(0.45, `rgba(${c},${a * 0.36})`); l.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2);   // 끝이 다 비치므로 둥글게 오려 내지 않아도 된다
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
const LONG = { juin: 5.2, dalbit: 3.1 };
// 머리 크기에 견준 몸길이: 그림의 실제 비율에서 얻는다. 가늘고 긴 물고기일수록 길게 그려 몸집이 비슷해 보인다
export const long = (id) => LONG[id] || Math.max(2.5, Math.min(6.2, Math.sqrt(wide(id) * 5.2)));
// 왼쪽을 본다. r은 머리 크기, x는 머리 가운데쯤, dark면 그림자만
export function fish(g, id, x, y, r, dark, wag = 0) {
  const w = r * long(id);
  if (id === 'dalbit' && !dark) glow(g, x + r * 0.4, y, r * 3, '220,232,255', 0.4);
  if (id === 'juin' && !dark) glow(g, x + r * 1.2, y, r * 3.4, '255,200,96', 0.26);
  swim(g, id, x + w * 0.5 - r * 0.9, y, w, wag, { tone: dark ? INK : null, amp: id === 'jangeo' ? 0.07 : id === 'mikku' ? 0.1 : 0.05 });
}
// 손님의 차림: 우리 마을은 밤마다, 괴담이 있는 곳은 그곳마다 다르다. 네모난 흰 눈은 모두 같다
const NIGHTS = ['guest', 'gs_reed', 'gs_net', 'gs_cloth'], LANDS = { ness: 'gs_horse', nile: 'gs_lotus', amazon: 'gs_hat', missi: 'gs_bowler' };
let host = 'guest';
export const crowd = (M) => { host = !M ? 'guest' : M.place ? LANDS[M.place.id] || 'guest' : NIGHTS[M.day] || 'guest'; };
export function haunt(g, x, y, h, o) { const q = PARTS[host] || [0, 0, 1]; put(g, host, x + q[0] * h, y + q[1] * h, q[2] * h, o); }
// 검은 몸에 하얀 네모 눈. x, y는 몸의 가운데, r은 반지름, open은 눈을 뜬 정도
export function guest(g, x, y, r, open = 1, look = 0) {
  glow(g, x, y, r * 1.7, '120,160,200', 0.16); haunt(g, x, y + r * 1.42, r * 2.72);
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
