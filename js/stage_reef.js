// 산호해의 밤: 달빛 기둥 하나가 어두운 물속으로 내려오고, 산호가 제 빛으로 어슴푸레 빛난다
import { lit } from './shade_glow.js';
import { painted } from './paint.js';
import { cover, page, put, shown, wide } from './art.js';
import { SPOTS } from './atlas.js';
import { afar, bank, dark, lapping, view, waters } from './draw_world.js';
import { moonAt, moonSize } from './scene.js';
import { keep, orb } from './keep.js';
import { box, circ, curl, fade, glow, oval, seedy } from './shapes.js';

// 물이 높고 맑아 물속 산호가 화면 절반을 채운다
export const SAND = {
  pre: 'cr',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.41 : 0.43)); P.wy = Math.round(P.gy + 8 * c); P.water = P.wy + 12 * c;
      P.down = P.cross = true; const x = P.tip + 62 * c; P.hole = [x, P.wy + 6 * c];
    P.rod = [x - 10 * c, P.gy - 74 * c]; P.near = [x + 4 * c, P.water + 20 * c];
      P.far = [Math.max(x + 8 * c, w * (tall ? 0.8 : 0.78)), tall ? Math.min(h * 0.66, h - 346) : h * 0.8]; P.sway = 26 * c;
      P.lamp = [P.tip - 4 * c, P.gy - 18 * c, 0.5, '190,255,170'];
    if (P.far[1] < P.near[1] + 60 * c) P.far[1] = P.near[1] + 60 * c;
    P.pit = [x + w * (tall ? 0.1 : 0.13), w * (tall ? 0.17 : 0.095)];   // 달빛 기둥이 내려오는 자리
  },
  back(g, P) {
    const { w, h, wy, k, c, time, show: t } = P, deep = h - wy + 20, real = !painted(), reef = shown('cr_reef') && real; afar(g, P); if (real) moonlit(g, P);
    if (!reef) waters(g, P);   // 산호 그림이 물을 다 덮으므로 그때는 물 쉐이더를 돌리지 않는다
    if (reef) { const H = h - wy + 20;   // 산호와 물속의 어둠은 한 장으로 합쳐 두고 다시 쓴다
      g.drawImage(keep('reef', [w, h, wy, g.canvas.width].join(), w + 40, H, g.canvas.width / w, (q, W, tall) => { fade(q, 0, 0, W, 8 * c, '#1d5f74',
        '#124a62');
        cover(q, 'cr_reef', 0, 5 * c, W, tall, 0.34, 1); q.drawImage(depth(P), 0, 5 * c, W, tall); }), -20, wy, w + 40, H); embers(g, P, wy + 5 * c, deep); }
    else fade(g, -20, wy, w + 40, deep, 'rgba(24,130,140,.25)', 'rgba(8,60,90,.2)', 'rgba(4,20,44,.66)');
    fade(g, -20, wy, w + 40, 16 * c, 'rgba(120,214,220,.34)', 'rgba(90,190,210,0)');
    g.lineWidth = 2.4 * c; g.strokeStyle = 'rgba(190,240,240,.6)'; g.beginPath(); for (let x = -20; x <= w + 20;
      x += 9) g.lineTo(x, wy + (Math.sin(x / 37 / k + time) + Math.sin(x / 91 / k - time * 0.7) * 1.6) * 1.2 * c); g.stroke();
    if (!lit()) for (let i = 0; i < 4; i++) { const x = w * (0.42 + i * 0.15 + seedy(i) * 0.08) + Math.sin(time * 0.3 + i) * 20 * k,
      l = g.createLinearGradient(0, wy, 0, h); l.addColorStop(0, `rgba(200,255,240,${0.1 + seedy(i + 4) * 0.1})`);
      l.addColorStop(1, 'rgba(160,255,240,0)');
      const d = (10 + seedy(i + 7) * 36) * k; g.fillStyle = l; g.beginPath(); g.moveTo(x, wy); g.lineTo(x + d, wy); g.lineTo(x + d * 2 - 70 * k, h);
        g.lineTo(x - 110 * k, h); g.fill(); }
    for (let i = 0; i < 7; i++) { const s = Math.floor(seedy(i) * 2), q = (time * 0.03 + seedy(i + 2) * 0.1) % 1;
      put(g, 'pirami', w * (1.1 - q * 1.3) + seedy(i + 6) * 70 * k, wy + deep * (0.3 + 0.1 * Math.sin(time * 0.4 + i)) + seedy(i + 9) * 34 * k,
      (6 + s * 4) * k, { a: 0.7 }); }
    const n = t ? 120 : 12, a = t ? Math.min(1, t, 6 - t) : 0.5;   // 산호의 알. 한 장면에서는 분홍 눈처럼 떠오른다
    if (t) fade(g, -20, wy, w + 40, deep, `rgba(255,150,180,${0.05 * a})`, `rgba(255,120,160,${0.26 * a})`);
    for (let i = 0; i < n; i++) { const z = seedy(i + 5) ** 2, p = (time * (0.05 + z * 0.1) + seedy(i)) % 1,
      x = seedy(i + 21) * w + Math.sin(time * (0.5 + z) + i) * (8 + z * 22) * k;
      circ(g, x, h - p * deep * 0.97, (1.2 + z * 4) * k, `rgba(255,${170 + z * 40},${190 + z * 30},${0.85 * a * Math.sin(p * 3.14)})`); }
    if (real) sparks(g, P);
    dark(g, P);
  },
  floor(g, P) {
    const { w, h, gy, c, tip, wy, time, lamp } = P, end = tip + 34 * c, top = gy - 34 * c, W = end + 80 * c, H = h - top + 20, real = !painted();
    if (shown('cr_sand')) g.drawImage(keep('sand', [w, h, tip, real, g.canvas.width].join(), W, H, g.canvas.width / w, (q) => { q.translate(20, -top);
      isle(q, P, real); }), -20, top, W, H);
    else isle(g, P, real);
    if (real && !P.out) orb(g, lamp[0], gy + 5 * c, 120 * c, 16 * c, '240,236,150', 0.62);
    lapping(g, -20, end + 8 * c, wy + 5 * c, c, time, '150,236,246', 9);
  },
  hut(g, { tx, gy, c }, x, lit) { put(g, 'cr_cabin', tx + x, gy + 15 * c, 128 * c);
    if (lit) glow(g, tx + x - 14 * c, gy - 44 * c, 30 * c, '200,255,190', lit); },
  light(g, { lamp, gy, c, out, time }) { const x = lamp[0], f = 1 + Math.sin(time * 9) * 0.05; put(g, 'cr_lamp', x, gy + 7 * c, 42 * c);
    if (out) { oval(g, x, gy - 10 * c, 8 * c, 12 * c, 'rgba(6,16,20,.8)'); return; }
    glow(g, x, gy - 8 * c, 44 * c * f, '170,255,170', 0.5); glow(g, x, gy - 6 * c, 11 * c * f, '255,240,180', 0.7); },
  front() {},
};
// 모래섬: 받치는 비탈과 모래와 물에 잠긴 자리. 움직이지 않으므로 한 번만 그린다
function isle(g, P, real) {
  const { gy, c, tip, wy } = P, end = tip + 34 * c, tall = 118 * c, deep = P.h - wy;
  const foot = g.createLinearGradient(0, wy + 50 * c, 0, wy + deep * 0.85); foot.addColorStop(0, '#0f5560');
    foot.addColorStop(0.55, 'rgba(12,78,92,.75)'); foot.addColorStop(1, 'rgba(12,78,92,0)');
  g.fillStyle = foot; g.beginPath(); g.moveTo(-20, wy + 20 * c); g.lineTo(end - 40 * c, wy + 40 * c);   // 모래섬을 받치는 바위 비탈
  for (let i = 1; i <= 40; i++) { const p = i / 40; g.lineTo(end - (40 + 190 * p ** 0.7 + Math.sin(p * 17) * 7 + Math.sin(p * 41) * 3) * c,
    wy + 40 * c + p * deep * 0.8); }
  g.lineTo(-20, wy + deep); g.fill(); bank(g, 'cr_sand', end, gy, tall, { rise: 0.27 });
  // 물에 잠긴 아랫부분은 물빛이 돈다
  g.save(); g.beginPath(); g.rect(-20, wy + 7 * c, end + 60 * c, tall); g.clip(); const l = tall * wide('cr_sand'), s = Math.max(1, (end + 34) / l);
  put(g, 'cr_sand', end - l * s / 2, gy - 0.27 * tall, tall, { ay: 0, sx: s, tone: '#0b5563', a: 0.5 }); g.restore();
  if (real) night(g, P, end, tall);
}
// 하늘을 밤으로 낮추고, 달 둘레와 구름의 달 쪽만 남긴다. 먼 구름 속에서 이따금 소리 없이 번개가 번진다
function moonlit(g, { w, h, wy, k, time, dim, place }) {
  const m = moonAt(w, h, wy, k, view(place)), r = moonSize(w, h, wy) * view(place).moon[2] * 0.49;
  const l = g.createLinearGradient(0, 0, 0, wy + 2); l.addColorStop(0, '#39446f'); l.addColorStop(0.5, '#4a628c'); l.addColorStop(1, '#86a6b4');
  // 달은 어두워지지 않는다
  g.globalCompositeOperation = 'multiply'; g.fillStyle = l; g.beginPath(); g.rect(-20, 0, w + 40, wy + 2); g.arc(m.x, m.y, r, 0, 7); g.fill('evenodd');
  g.globalCompositeOperation = 'screen';
  orb(g, m.x, m.y, r * 2.4, r * 2.4, '120,170,180', 0.3 * dim); orb(g, m.x, m.y, r * 6, r * 6, '70,120,150', 0.5 * dim);
  const q = (time * 0.11) % 1, n = Math.floor(time * 0.11), a = q < 0.14 ? Math.sin(q / 0.14 * Math.PI) * (0.7 + 0.3 * Math.sin(q * 60)) : 0;
  if (a > 0.01) glow(g, w * (0.72 + seedy(n) * 0.2), wy - (50 + seedy(n + 3) * 60) * k, (90 + seedy(n + 5) * 70) * k, '176,196,255', 0.5 * a * dim);
  g.globalCompositeOperation = 'source-over';
}
// 물속의 어둠 한 장: 달빛 기둥이 지나는 자리만 비워 둔다. 화면 크기가 바뀔 때만 다시 만든다
let murk = null, made = '';
function depth({ w, h, wy, pit, tall }) {
  const key = [w, h, wy].map(Math.round).join(); if (murk && key === made) return murk; made = key;
  const nx = 160, ny = 96, W = w + 40; murk ||= document.createElement('canvas'); murk.width = nx; murk.height = ny;
  const g = murk.getContext('2d'), d = g.createImageData(nx, ny), x0 = (pit[0] + 20) / W, s = tall ? 1.7 : 1, set = (i, v) => { d.data[i] = v; };
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const v = y / ny, u = (x + 0.5) / nx, i = (y * nx + x) * 4,
    e = (u - x0 - v * 0.07) / ((0.085 + v * 0.1) * s),
    beam = Math.exp(-(Math.abs(e) ** 2.2)) * (1 - 0.5 * v), side = Math.min(1, Math.abs(u - x0) * 1.3), a = Math.min(0.93, 0.64 + 0.24 * v + 0.2 * side),
    c = [3 + 2 * v, 44 - 30 * v, 74 - 32 * v], b = [96, 208, 214];
    for (let j = 0; j < 3; j++) set(i + j, c[j] + (b[j] - c[j]) * beam * 0.7); set(i + 3, 255 * (a + (0.3 - a) * beam)); }
  g.putImageData(d, 0, 0); return murk;
}
// 산호가 내는 빛: 산호 그림에서 보랏빛 부분만 뽑아 두고, 천천히 숨 쉬듯 더한다
let ember = null;
function coals() {
  const s = SPOTS.cr_reef, W = s[2] >> 1, H = s[3] >> 1, c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true });
    c.width = W; c.height = H;
  try { q.drawImage(page(s[7]), s[0], s[1], s[2], s[3], 0, 0, W, H); const d = q.getImageData(0, 0, W, H), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const [r, e, b] = [p[i], p[i + 1], p[i + 2]], hot = Math.max(0, Math.min(1, (Math.min(r * 1.15,
      b) - e * 1.02) / 34)),
      x = (i >> 2) % W, y = (i >> 2) / W | 0, pink = 0.5 + 0.5 * Math.sin(x / 31 + Math.sin(y / 23) * 1.7);   // 포기마다 분홍과 푸른 보라가 갈린다
      p[i] = 90 + 165 * pink; p[i + 1] = 110 + 20 * (1 - pink); p[i + 2] = 255 - 40 * pink; p[i + 3] = 255 * hot * Math.min(1, (r + e + b) / 420); }
    q.putImageData(d, 0, 0); } catch { q.clearRect(0, 0, W, H); } return c;
}
function embers(g, { w, time, dim }, y, h) {
  ember ||= coals(); const W = w + 40, k = Math.max(W / ember.width, h / ember.height), sw = W / k, sh = h / k; g.globalCompositeOperation = 'lighter';
  g.globalAlpha = (0.42 + 0.14 * Math.sin(time * 0.7)) * dim; g.drawImage(ember, (ember.width - sw) * 0.34, ember.height - sh, sw, sh, -20, y, W, h);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// 물에 떠도는 푸른 빛알. 저마다 켜졌다 꺼진다
function sparks(g, { w, h, wy, k, time, dim }) {
  for (let i = 0; i < 34; i++) { const z = seedy(i + 61), on = Math.max(0, Math.sin(time * (0.4 + seedy(i + 9) * 0.7) + i * 2.3)) ** 2 * dim;
    if (on < 0.05) continue;
    const x = ((seedy(i + 33) + time * (0.002 + z * 0.004)) % 1) * w + Math.sin(time * 0.5 + i) * 9 * k,
      y = wy + (0.06 + seedy(i + 47) * 0.86) * (h - wy) + Math.cos(time * 0.4 + i) * 7 * k;
    orb(g, x, y, (4 + z * 7) * k, (4 + z * 7) * k, '90,210,255', 0.5 * on); circ(g, x, y, (0.6 + z * 0.9) * k, `rgba(214,250,255,${0.9 * on})`); }
}
// 모래톱도 밤빛으로 가라앉힌다
function night(g, { gy, c }, end, tall) {
  const l = tall * wide('cr_sand'), s = Math.max(1, (end + 34) / l); put(g, 'cr_sand', end - l * s / 2, gy - 0.27 * tall, tall, { ay: 0, sx: s,
    tone: '#0b1c3c', a: 0.44 });
  curl(g, -20, gy + 7.4 * c, end + 30 * c, 1.5 * c, 'rgba(150,226,236,.34)');   // 물이 찰랑이는 선
}
