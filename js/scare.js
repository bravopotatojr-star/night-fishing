// 무서운 장면: 텐트 안에서 보는 그림자, 기어오르는 손님, 노려보는 눈, 덮치는 얼굴, 불 꺼진 뒤의 눈
import { NIGHT as N, VISIT } from './rules.js';
import { doll } from './doll.js';
import { thing } from './draw_odd.js';
import { cover, has } from './art.js';
import { wear } from './stage.js';
import { tug, wet } from './shade_water.js';
import { box, circ, curl, ease, glow, guest, haunt, oval, put, seedy } from './shapes.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#030406', EYE = '#eef6ff';
export function limb(g, x0, y0, mx, my, x1, y1, wide, c = INK) {
  g.lineCap = 'round'; g.lineWidth = wide; g.strokeStyle = c; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
}
// 검은 손. 손목이 x, y에 오고 손가락이 위로 뻗는다
export function hand(g, x, y, s, c = INK, flip = false, rot = 0) { put(g, 'hand', x, y + s * 1.2, s * 4.4, { tone: c, flip, rot, part: [0, 0, 1,
  0.72], ay: 0.72 }); }
// 텐트 안: 천에 비친 그림자만 보인다. 귀신은 고개를 기울이고, 두드린 자리에 젖은 손자국이 남는다
export function inside(g, M, { w, h, k, time, a, fx }) {
  const v = M.visitor, cx = w * 0.5, floor = h * 0.78, peek = v?.mode === 'peek', shiver = fx.hand > 1.3 ? Math.sin(time * 70) * 3 * k : 0;
  const dimmer = peek ? 0.62 + Math.sin(time * 13) * Math.sin(time * 5.3) * 0.16 : 1 + Math.sin(time * 7) * 0.03;
  g.save(); g.globalAlpha = a; g.translate(shiver, 0);
  cover(g, has(wear(M.place, 'in')) ? wear(M.place, 'in') : 'canvas', -30, -4, w + 60, h + 14, 0.5, 0.6, 1.05 + Math.sin(time * 0.7) * 0.006);
  glow(g, cx + w * 0.04, h * 0.56, Math.max(w, h) * 0.5, '255,150,70', 0.44 * dimmer);
  if (v) shade(g, v, { wear: has(v.look) ? v.look : wear(M.place, 'vis'), garb: has(v.look) ? null : v.look.slice(4), w, h, cx, floor, time, peek, k });
  for (const s of [-1, 1]) {   // 양옆의 어둠
    const l = g.createLinearGradient(cx + s * w * 0.18, 0, cx + s * w * 0.56, 0); l.addColorStop(0, 'rgba(4,4,8,0)');
      l.addColorStop(1, 'rgba(4,4,8,.92)');
    g.fillStyle = l; g.fillRect(s < 0 ? -30 : cx, -4, cx + 30, h + 14);
  }
  if (v?.give) {   // 건져 온 것을 천 밑으로 내민다. 받으면 그이의 자리가 환해진다
    const T = VISIT.give, q = v.given ? 1 : ease(Math.min(1, (T[0] - v.t) / (T[0] - 0.4))), got = v.given ? Math.min(1,
      (T[1] - v.t) / 1.6) : 0, s = Math.min(h * 0.24, 110 * k);
    const y = h * 1.02 + (h * 0.66 - h * 1.02) * q - got * h * 0.06; glow(g, cx, y - s * 0.2, s * (1.1 + got * 1.6), '255,214,140', 0.3 + 0.45 * got);
    g.globalAlpha = a * (1 - got * 0.9); thing(g, v.give.item, cx, y, s, { rot: Math.sin(time * 1.4) * 0.05 * (1 - got) }); g.globalAlpha = a;
  }
  if (fx.hand > 0) {
    const p = Math.min(1, fx.hand), hx = cx + Math.min(w * 0.13, 90 * k), hy = h * 0.5, s = 24 * k;
    g.globalAlpha = a * p; glow(g, hx, hy - s * 1.6, s * 3.6, '255,210,150', 0.3); hand(g, hx, hy, s, '#050305', true, 0.12);
    for (let i = 0; i < 4; i++) box(g, hx + (i - 1.5) * s * 0.5, hy + s * 0.2, 2.4 * k, (1 - p) * (34 + i * 16) * k, 'rgba(5,3,5,.7)');
    g.globalAlpha = a;
  }
  if (peek && v.fooled && v.knock === 0) {   // 문틈으로 들여다보는 네모 눈
    const open = ease((2.1 - v.t) * 2) * (Math.sin(time * 1.7) > 0.93 ? 0.1 : 1), y = h * 0.46, s = 21 * k;
    g.save(); g.translate(cx, y); g.scale(0.34, 1); glow(g, 0, 0, 86 * k, '0,0,0', 1); glow(g, 0, 0, 74 * k, '0,0,0', 1); circ(g, 0, 0, 46 * k,
      '#000'); g.restore();
    glow(g, cx, y, 46 * k, '200,225,255', 0.4 * open); box(g, cx - s / 2, y - s / 2 * open, s, s * open, EYE); circ(g,
      cx + Math.sin(time * 1.3) * 4 * k, y, 3 * k * open, INK);
  }
  g.restore();
}
const cloth = document.createElement('canvas');   // 천에 비칠 그림자를 먼저 그려 두는 작은 자리
function shade(g, v, { wear: cloak, garb, w, h, cx, floor, time, peek, k }) {
  const near = peek ? 1 + 0.16 * ease((4.8 - v.t) / 4.8) : 0.45 + 0.55 * ease(v.x), tall = h * 0.5 * near, x = cx + (v.x - 1) * w * 0.42;
  const going = v.mode === 'go', moving = going || v.mode === 'come', lean = peek ? ease((4.2 - v.t) / 3) * 0.34 : 0, S = 260;
  glow(g, x, floor - tall * 0.5, tall * 0.9, '255,190,110', peek ? 0.16 : 0.4);
  cloth.width = 420; cloth.height = 380;   // 너비를 다시 넣으면 비워진다
  // 발이 있으면 다리로 걷고, 발이 없으면 다리 없이 떠서 미끄러진다: 밖에서 본 단서와 같아야 한다
  doll(cloth.getContext('2d'), 'visitor', 210, 365, S, { feet: v.feet, shadow: false, rot: lean, dir: going ? -1 : 1, breathe: time, tone: '#060305',
    wear: cloak, garb,
    walk: moving && v.feet ? { beat: 0.55, pace: Math.max(w * 0.42 / (going ? VISIT.back : VISIT.walk) / tall, 0.5) * S, at: v.step } : null });
  for (const [f, a] of [[1.07, 0.22], [1.03, 0.3], [1, 0.84]]) {   // 번진 가장자리
    const z = tall / S * f; g.save(); g.globalAlpha *= a; g.drawImage(cloth, x - 210 * z, floor - 365 * z, 420 * z, 380 * z); g.restore();
  }
  if (!peek) return;
  const reach = ease((3.6 - v.t) / 2.4);   // 팔이 천천히 길어진다
  for (const s of [-1, 1]) {
    const ex = x + s * tall * (0.44 + reach * 0.36), ey = floor - tall * (0.16 + reach * 0.5);
    limb(g, x + tall * (s * 0.2 + Math.sin(lean) * 0.45), floor - tall * (v.feet ? 0.4 : 0.5),
      x + s * tall * 0.62, floor - tall * 0.1, ex, ey, 9 * k, 'rgba(6,3,5,.9)'); hand(g, ex, ey,
      tall * 0.075, '#060305', s < 0, s * 0.3);
  }
}
// 물에서 나온 손 두 개, 머리, 눈. 그다음 뚝뚝 끊기며 기어와 뒤에 앉는다
export function climb(g, M, { gy: wy, c: k, tip: edge, hole, down, seat, time }) {
  const p = 1 - M.t / N.climb, up = ease((p - 0.2) / 0.26), go = ease(Math.floor(Math.max(0, p - 0.58) / 0.42 * 7 + 0.35) / 7), to = seat(M.seats),
    x0 = down ? hole[0] : edge + 26 * k, tip = down ? x0 - 30 * k : edge;
  const r = 24 * k, x = x0 + (to - x0) * go, y = wy + 50 * k - up * 70 * k + (go > 0 && go < 1 ? 7 * k : 0), open = ease((p - 0.46) / 0.05);
  for (let i = 0; i < 7; i++) if (go * 7 > i) oval(g, x0 + (to - x0) * i / 7, wy + 4 * k, 13 * k, 3 * k, 'rgba(90,130,170,.45)');
  const arms = (front) => [[0.04, -4], [0.15, -24]].forEach(([at, d], i) => {
    const q = ease((p - at) / 0.05); if (!q || (i === 0) !== front) return;
    const hx = go > 0 ? x - (22 + i * 14 + Math.sin(go * 40 + i * 3) * 8) * k : tip + d * k, hy = go > 0 ? wy : wy + (1 - q) * 30 * k;
    limb(g, x, y + 8 * k, (x + hx) / 2, Math.min(y, hy) - 16 * k, hx, hy - 2 * k, 7 * k); hand(g, hx, hy - 3 * k, 6.4 * k, INK, i > 0, -0.5 - i * 0.2);
  });
  arms(false);
  if (up > 0) guest(g, x + (open && !go ? Math.sin(time * 50) * 0.8 : 0), y, r, open * 1.35);
  arms(true);
  for (let i = 0; i < 8; i++) box(g, x - 20 * k + i * 6 * k, wy + ((p * 70 + i * 13) % 26) * k - 8 * k, 2, 7 * k, 'rgba(190,220,255,.6)');
}
// 끊긴 줄 끝에서 머리카락이 먼저 퍼지고, 눈이 뜨이고, 눈부터 가라앉지 않는다
export function stare(g, M, { w, c: k, time, end, down }) {
  const p = 1 - M.t / N.stare, up = ease(p / 0.3) * (1 - ease((p - 0.78) / 0.22)), [x, y0] = end(M.dist), y = y0 + (down ? 0 : 12 * k), r = 25 * k;
  // 깊은 물속에서 올려다본다
  if (down) { glow(g, x, y, r * 4, '120,210,220', 0.3 * up); guest(g, x, y + (1 - up) * 50 * k, r, ease((p - 0.24) / 0.1) * 1.3); return; }
  for (let i = 0; i < 26; i++) {   // 물에 퍼진 머리카락. 길이와 굵기가 저마다 다르고 끝이 가늘다
    const s = i % 2 ? 1 : -1, o = seedy(i + 3), l = (26 + o * 74) * k * up * s, v = y + (seedy(i + 40) - 0.3) * 15 * k + Math.sin(time * 1.7 + i * 2) * 2 * k;
    const e = Math.sin(time * 1.3 + i * 1.7) * 0.5 * k, x0 = x + s * r * (0.3 + o * 0.6);
    curl(g, x0, y + (v - y) * 0.6, l * 0.62, (0.8 + seedy(i + 21) * 0.9) * k, 'rgba(4,7,14,.9)');
    curl(g, x0 + l * 0.5, v, l * 0.7, (0.5 + o * 0.6) * k + e, 'rgba(4,7,14,.75)'); }
  g.save(); g.beginPath(); g.rect(0, 0, w, y + 2 * k); g.clip(); guest(g, x, y + r - up * 36 * k, r, ease((p - 0.24) / 0.1) * 1.3); g.restore();
  if (wet()) { tug(x, y, 0.55 * up); return; }
  for (const q of [30, 44, 62]) { g.lineWidth = 2; g.strokeStyle = `rgba(170,205,245,${up * 0.45})`; g.beginPath(); g.ellipse(x, y, q * k,
    q * 0.24 * k, 0, 0, 7); g.stroke(); }
}
// 뒤에 앉는 순간 얼굴이 눈앞까지 온다. 번쩍이지 않고 어두워지기만 한다
export function lunge(g, fx, w, h) {
  if (!(fx.scare > 0)) return;
  const p = 1 - fx.scare / 0.6, big = still() ? 0.5 : ease(p / 0.3), a = p < 0.62 ? 1 : 1 - (p - 0.62) / 0.38, r = Math.min(w,
    h) * (0.18 + big * 0.46), x = w * 0.5, y = h * 0.46;
  g.save(); g.globalAlpha = a; box(g, -30, -30, w + 60, h + 60, 'rgba(0,0,2,.78)'); glow(g, x, y, r * 1.6, '90,120,160', 0.35);
  put(g, 'face', x, y, r * 2.2, { ay: 0.5, sy: 1 + big * 0.08, rot: still() ? 0 : Math.sin(p * 60) * 0.012 });
  const s = r * 0.27; for (const d of [-1, 1]) { glow(g, x + d * r * 0.36, y - r * 0.26, s * 1.9, '200,225,255', 0.4); box(g,
    x + d * r * 0.36 - s / 2, y - r * 0.26 - s / 2, s, s, EYE);
    circ(g, x + d * r * 0.36, y - r * 0.26, s * 0.12, INK); }
  g.restore();
}
// 손님 셋이 앉아 등불이 꺼지면 호수 여기저기서 눈이 하나씩 뜨인다
export function eyes(g, { w, h, wy, k, time, since }) {
  const n = Math.min(16, Math.floor((since - 0.7) / 0.2));
  for (let i = 0; i < n; i++) {
    const x = w * (0.04 + 0.92 * seedy(i + 3)), y = wy + (h - wy) * (0.06 + 0.6 * seedy(i + 31) ** 1.5), s = (3 + (y - wy) / h * 15) * k;
    const o = Math.sin(time * 0.9 + i * 2.3) > 0.95 ? 0.1 : Math.min(1, (since - 0.7 - i * 0.2) * 4);
    g.save(); g.beginPath(); g.rect(x - s * 9, 0, s * 18, y + s * 1.6); g.clip(); haunt(g, x, y + s * 4.4, s * 8.2, { a: 0.9 * Math.min(1,
      o + 0.5) }); g.restore();
    for (const d of [-1.3, 0.5]) { glow(g, x + d * s + s * 0.4, y, s * 1.6, '205,228,255', 0.3 * o); box(g, x + d * s, y - s * o / 2, s * 0.85,
      s * 0.85 * o, EYE); }
  }
}
