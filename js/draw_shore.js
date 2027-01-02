// 낮 물가의 겹: 하늘, 먼 산, 물 위의 집과 나무, 발 앞의 풀과 돌. 걸음에 맞춰 가까운 것일수록 많이 밀린다. 놀이에는 아무 영향이 없다
import { cover, page, shown, wide } from './art.js';
import { SPOTS } from './atlas.js';
import { DAY } from './rules.js';
import { at, sunk } from './scene.js';
import { water } from './shade_water.js';
import { circ, fade, glow, mix, oval, put, rgb, seedy, slab } from './shapes.js';

const SUN = [[255, 238, 176], [255, 128, 62]], HILL = 0.15;
const FOG = [[189, 201, 181], [189, 128, 97], [51, 59, 92]];   // 낮, 해 질 녘, 밤의 안개 빛
// 물 위에 선 것: [조각, 한가운데 보이는 걸음 자리, 얼마나 가까운가, 물가에서 내려온 만큼, 크기, 물 위로 나온 몫, 좌우, 기울기]. 뒤에서 앞으로
const AFLOAT = [['dy_isle', 1010, 0.4, 7, 84, 1, false, 0], ['dy_hut', -225, 0.45, 15, 124, 1, false, 0], ['roof2', 1330, 0.5, 17, 62, 0.56, false, 0.06],
  ['roof1', 830, 0.58, 27, 84, 0.56, false, 0], ['dy_house', 2130, 0.6, 30, 96, 0.64, true, -0.04], ['dy_snag', 1640, 0.66, 40, 196, 1, false, 0]];
// 앞 둔덕에 뿌리내린 것: [조각, 걸음 자리, 크기, 좌우]. 같은 조각은 한 화면에 둘이 안 보이게 멀리 둔다
const FRONT = [['dy_reed', 110, 150, false], ['dy_rock', 430, 92, true], ['reeds', 700, 172, false], ['reeds2', 1130, 138, true],
  ['dy_rock', 1440, 78, false], ['reeds', 1760, 160, true], ['dy_reed', 2240, 158, true]];
const ramp = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const far = (gy, k) => gy - 98 * k;   // 물이 시작되는 높이

// 하늘과 해와 구름은 아주 천천히 움직이므로 따로 그려 두고, 눈에 띌 만큼 옮겨 갔을 때만 다시 그린다
const AIR = document.createElement('canvas'), last = { key: '', time: -9, cam: 0 };
function air(w, h, top, k, t, cam, time, s, sx, sy, sun) {
  const key = [w, h, s, shown('dy_sky')].join();
  if (key === last.key && Math.abs(time - last.time) < 0.1 && Math.abs(cam - last.cam) * 0.05 * k * s < 1) return;
  Object.assign(last, { key, time, cam }); const W = Math.ceil((w + 40) * s), H = Math.ceil((top + 4) * s);
  if (AIR.width !== W || AIR.height !== H) { AIR.width = W; AIR.height = H; }
  const g = AIR.getContext('2d'); g.setTransform(s, 0, 0, s, 20 * s, 0);
  cover(g, 'dy_sky', -20, 0, w + 40, top + 4, 0.5, 1);
  fade(g, -20, 0, w + 40, top * 0.7, 'rgba(112,150,150,.34)', 'rgba(150,186,172,0)');
  glow(g, sx, sy, 230 * k, sun.join(','), 0.62); circ(g, sx, sy, 25 * k, rgb(sun, 0.85)); glow(g, sx - 30 * k, sy + 12 * k, 40 * k, '214,222,204', 0.35);
  for (let i = 0; i < 7; i++) {   // 옅은 구름. 크기와 높이와 빠르기가 저마다 다르다
    const l = (120 + seedy(i + 3) * 210) * k, span = w + l * 2, x = ((seedy(i + 21) * span + time * (2 + i * 0.7) - cam * 0.05 * k) % span + span) % span - l;
    g.save(); g.translate(x, top * (0.12 + seedy(i + 33) * 0.62)); g.scale(1, 0.1 + seedy(i + 44) * 0.07);
    glow(g, 0, 0, l, i % 3 ? '238,242,224' : '122,154,148', i % 3 ? 0.5 : 0.34); g.restore();
  }
}
export function shore(g, w, h, gy, k, t, cam, time) {
  const top = far(gy, k), low = gy + 34 * k, slide = (a, d) => w / 2 + (a - cam) * d * k, sun = mix(SUN[0], SUN[1], (t - 0.3) / 0.4),
    sx = w * 0.72 - (cam - DAY.width / 2) * 0.02 * k, sy = Math.min(top - 22 * k, h * (0.1 + t * 0.37));
  const s = Math.min(2, g.canvas.width / w); air(w, h, top, k, t, cam, time, s, sx, sy, sun);
  const sky = (q) => q.drawImage(AIR, -20, 0, AIR.width / s, AIR.height / s);
  const room = Math.max(0, DAY.width - w / k), W = w + room * HILL * k + 30, H = W / wide('dy_hill') * 0.8, from = Math.max(0, cam - w / 2 / k);
  const back = (q) => { sky(q); put(q, 'dy_hill', W / 2 - 15 - from * HILL * k, top + 7 * k, H, { sx: 1 / 0.8 }); }; back(g);
  if (!water(g, w, low, top, k, time, { moon: [sx, 0.1], lamp: [sx, 0.85 * (1 - ramp((t - 0.8) * 5))], lampc: sun.map((v) => v * 0.8).join(','),
    top: '150,180,164', low: '74,108,100', rim: '196,214,196', wave: 0.25, rough: true, back })) {
    fade(g, -20, top, w + 40, low - top + 20, 'rgb(176,202,186)', 'rgb(108,140,128)');
    for (let i = 0; i < 9; i++) { const y = top + (8 + i * 9) * k, l = (10 + i * 4) * k * (0.7 + Math.sin(time * 2 + i * 1.7) * 0.3);   // 해가 물에 비친 길
      slab(g, sx - l + Math.sin(time * 1.3 + i) * 5 * k, y, l * 2, 2.2 * k, 2, rgb(sun, 0.42 - t * 0.15)); }
    for (let i = 0; i < 22; i++) { const u = Math.max(1, w / k / 1400) * k, x = ((seedy(i) * 1400 - cam * 0.5 + time * 7) % 1400 + 1400) % 1400 * u,
      y = top + seedy(i + 50) * 96 * k, l = (10 + seedy(i + 80) * 26) * k, a = 0.12 + 0.2 * Math.max(0, Math.sin(time * 1.6 + i * 2.1));
      slab(g, x, y, l, 1.5 * k, 1, `rgba(20,34,36,${a})`); slab(g, x + 3 * k, y + 2.4 * k, l * 0.7, 1.3 * k, 1, `rgba(244,246,220,${a})`); }
  }
  fade(g, -20, top - 16 * k, w + 40, 16 * k, 'rgba(206,224,208,0)', 'rgba(206,224,208,.5)');   // 산 밑에 고인 안개
  fade(g, -20, top, w + 40, 20 * k, 'rgba(206,224,208,.5)', 'rgba(206,224,208,0)');
  for (const [n, a, d, y, s, up, flip, rot] of AFLOAT) { const x = slide(a, d), half = s * k * wide(n) * 0.6;
    if (x < -half || x > w + half || !shown(n)) continue;
    sunk(g, n, x, top + y * k, s * k, up, { time, flip, rot, a: 0.72 + d * 0.38, lit: n === 'roof1' && t > 0.72 ? (t - 0.72) * 1.8 : 0 }); }
}
// 안개 쉐이더에 넘길 빛: 물이 시작되는 높이와 때에 맞는 빛깔
export const haze = (h, k, gy, t) => ({ fog: 0.28 + t * 0.22, fogy: far(gy, k) + 14 * k, fogc: at(FOG, t).map((v) => v / 255) });
// 빛깔을 덧칠한 조각. 만들어 두고 다시 쓴다. deep은 덧칠의 세기라 1에 가까우면 그림자만 남는다
const DYED = new Map();
export function dyed(g, n, x, y, h, color, deep, { flip = false, rot = 0 } = {}) {
  const [px, py, w0, h0, , , , from] = SPOTS[n], im = page(from), key = n + color; if (!im) return;
  if (!DYED.has(key)) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w0; c.height = h0;
    q.drawImage(im, px, py, w0, h0, 0, 0, w0, h0);
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = deep; q.fillStyle = color; q.fillRect(0, 0, w0, h0); DYED.set(key, c); }
  const w = h * w0 / h0; g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip ? -1 : 1, 1); g.drawImage(DYED.get(key), -w / 2, -h, w, h); g.restore();
}
// 앞 둔덕의 높이. u는 걸음 자리. 길이가 다른 물결 셋이라 되풀이가 보이지 않는다
const knoll = (u) => 40 + Math.sin(u * 0.0083 + 1) * 8 + Math.sin(u * 0.0197 + 4) * 5 + Math.sin(u * 0.047) * 2;
// 발 앞의 검은 둔덕과 거기에 뿌리내린 풀과 바위. 손가락이 놓이는 아래 양쪽 구석에 가까워지면 둔덕 밑으로 숨어 단추와 겹치지 않는다
export function front(g, w, h, gy, k, cam, time) {
  const X = (u) => w / 2 + (u - cam) * 1.2 * k, U = (x) => (x - w / 2) / 1.2 / k + cam, most = h - gy - 34 * k;
  for (const [i, [n, a, s, flip]] of FRONT.entries()) { const x = X(a), tall = Math.min(s * k, most), half = tall * wide(n) * 0.6;
    if (x < 110 || x > w - 100) continue;
    const up = ramp((x - 130) / 110) * ramp((w - 120 - x) / 110), soft = n !== 'dy_rock', y = h - (knoll(a) - 12) * k + (1 - up) * tall;
    if (up > 0.02) dyed(g, n, x, y, tall, '#090a0e', 0.84, { flip, rot: soft ? Math.sin(time * 0.9 + i * 1.7) * 0.02 : 0 }); }
  g.fillStyle = '#090a0e'; g.beginPath(); g.moveTo(-20, h + 20);
  for (let x = -20; x <= w + 32; x += 12) g.lineTo(x, h - knoll(U(x)) * k);
  g.lineTo(w + 32, h + 20); g.fill(); g.lineWidth = 1.6 * k; g.strokeStyle = 'rgba(150,150,112,.3)'; g.beginPath();   // 등성이에 얹힌 가는 빛
  for (let x = -20; x <= w + 32; x += 12) g.lineTo(x, h - knoll(U(x)) * k + 0.8 * k);
  g.stroke(); g.beginPath();
  for (let i = Math.floor(U(-30) / 21), end = U(w + 30) / 21; i < end; i++) {   // 둔덕 등에 난 짧은 풀. 모여 난 곳과 빈 곳이 있다
    const many = seedy((i >> 2) + 300) < 0.36 ? 0 : 1 + Math.floor(seedy(i + 500) * 3);
    for (let j = 0; j < many; j++) { const u = (i + seedy(i * 3 + j)) * 21, x = X(u), y = h - (knoll(u) - 2) * k, l = (8 + seedy(i * 5 + j) ** 2 * 20) * k,
      lean = (seedy(i * 7 + j) - 0.5) * 14 * k + Math.sin(time * 1.1 + u * 0.03) * l * 0.06;
      g.moveTo(x - 1.7 * k, y); g.quadraticCurveTo(x - 0.6 * k, y - l * 0.6, x + lean, y - l); g.quadraticCurveTo(x + 1.6 * k, y - l * 0.5, x + 2 * k, y); } }
  g.fill();
}
