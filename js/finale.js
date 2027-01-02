// 여행지의 밤 끝 무렵에 그곳에서만 한 번 일어나는 풍경. 바구니가 8할을 넘으면 시작한다. 눈만 쉬게 할 뿐 놀이에는 아무 영향이 없다
import { keep, orb } from './keep.js';
import { circ, ease, oval, seedy } from './shapes.js';

const FROM = 0.8, now = { M: null, was: 0, t: -1, up: -1 };
// 밤을 그리기 전에 한 번. 풍경이 시작된 뒤로 흐른 초를 셈한다
export function finale(M, time) {
  if (now.M !== M) Object.assign(now, { M, t: -1 });
  const on = M?.place && M.kg >= M.need * FROM; if (on) now.t = Math.max(0, now.t) + Math.max(0, Math.min(0.1, time - now.was)); now.was = time;
  now.up = on ? now.t : -1;
}
export const since = () => now.up;   // 시작한 뒤로 흐른 초. 아직이면 -1
export const grown = (s = 6) => (since() < 0 ? 0 : ease(since() / s));   // 0에서 1로 차오른다
const warm = '255,196,110', lamp = (g, x, y, r, a, c = warm) => { orb(g, x, y, r, r, c, a * 0.7); orb(g, x, y, r * 0.24, r * 0.24, '255,248,222', a); };
// 물에 비친 짧은 빛 길
function trail(g, x, y, k, n, a, time, c = warm) {
  for (let i = 0; i < n; i++) { const o = seedy(i + n); orb(g, x + Math.sin(time * (1 + o) + i * 1.9) * (1 + i * 0.7) * k, y + (4 + i * 6) * k,
    (13 - i) * (0.6 + o * 0.6) * k,
    (1.8 + o) * k, c, a * (1 - i / n)); }
}
// 산 뒤의 하늘. 이름 끝에 +가 붙은 것은 달 앞에, 나머지는 달 뒤에 그린다
const SKY = {
  'tm_far+'(g, { w, wy, k, time, mx, my }) {   // 기러기 떼가 달 앞을 지나간다
    const t = since(), cx = w * 1.03 - t * 33 * k, cy = my + (cx - mx) * 0.07; if (cx < -160 * k) return;
    g.strokeStyle = 'rgba(112,130,160,.9)'; g.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const arm = i % 3 === 2 ? -1 : 1, n = Math.ceil(i * (arm > 0 ? 0.67 : 0.4)), x = cx + (n * 19 + seedy(i) * 7) * k,
      y = cy + (arm * n * 7.5 + seedy(i + 4) * 5 - 3) * k + Math.sin(time * 0.8 + i) * 2 * k, f = Math.sin(time * 6.4 + i * 1.3),
        s = (9 + seedy(i + 9) * 2) * k;
      g.lineWidth = 1.7 * k; g.beginPath(); g.moveTo(x - s * 0.5, y - s * (0.2 + f * 0.55)); g.quadraticCurveTo(x - s * 0.1, y - s * 0.28, x, y);
      g.quadraticCurveTo(x + s * 0.5, y - s * 0.34, x + s * 0.95, y - s * (0.1 + f * 0.6)); g.moveTo(x - s * 0.55, y + s * 0.06);
        g.lineTo(x + s * 0.42, y + s * 0.03); g.stroke(); }
  },
  ns_far(g, { w, wy, k, time }) {   // 안개가 걷히고 별이 나온다
    const a = grown(6); for (let i = 0; i < 74; i++) { const b = seedy(i + 300) ** 3;
      circ(g, seedy(i + 410) * w, seedy(i + 520) ** 1.2 * wy * 0.8, (0.5 + b * 1.5) * k,
      `rgba(222,234,255,${a * (0.3 + 0.6 * b) * (0.75 + 0.25 * Math.sin(time * (0.6 + seedy(i)) + i))})`); }
  },
  tc_far(g, { w, wy, k }) {   // 은하수가 산 위로 떠오른다
    const H = wy + 4; g.globalCompositeOperation = 'screen'; g.globalAlpha = grown(6);
    g.drawImage(keep('milky', [w, wy, g.canvas.width].join(), w, H, g.canvas.width / w, (q) => {
      const at = (u, v) => [w * (0.3 + u * 0.78) + v * H * 0.3, H * (1.02 - u * 1.02) + v * H * 0.5];
      for (let i = 0; i < 46; i++) { const [x, y] = at(i / 45, (seedy(i + 7) - 0.5) * 0.34), r = (40 + seedy(i + 60) * 70) * k;
        orb(q, x, y, r * 1.2, r * 0.8, ['120,140,220', '170,140,200', '120,180,220'][i % 3], 0.24 + seedy(i + 80) * 0.16); }
      for (let i = 0; i < 900; i++) { const c = (seedy(i + 900) + seedy(i + 1700) + seedy(i + 2500)) / 1.5 - 1, [x, y] = at(seedy(i + 3300), c * 0.8),
        b = seedy(i + 4100) ** 5;
        circ(q, x, y, (0.35 + b * 1.1) * k, `rgba(${i % 5 ? '214,226,255' : '255,226,206'},${0.35 + b * 0.6})`); }
    }), 0, 0, w, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
  bk_far(g, { w, wy, k, time }) {   // 오로라가 짙어져 하늘을 덮는다
    const veil = keep('aurora', '1', 32, 96, 1, (q) => { for (let x = 0; x < 32;
      x++) { const l = q.createLinearGradient(0, 0, 0, 96), a = 1 - Math.abs(x - 15.5) / 16;
      l.addColorStop(0, 'rgba(150,90,220,0)'); l.addColorStop(0.35, `rgba(120,110,230,${0.3 * a})`); l.addColorStop(0.75, `rgba(70,240,170,${0.75 * a})`);
      l.addColorStop(0.93, `rgba(170,255,200,${a})`); l.addColorStop(1, 'rgba(90,240,170,0)'); q.fillStyle = l; q.fillRect(x, 0, 1, 96); } });
    const a = grown(6); g.globalCompositeOperation = 'screen';
    for (const [y0, z, d] of [[0.46, 0, 1], [0.3, 9, -1]]) for (let i = 0; i < 30; i++) { const u = i / 29, q = i + z,
      y = wy * (y0 + 0.07 * Math.sin(u * 5 + time * 0.22 * d + z) + 0.035 * Math.sin(u * 13 - time * 0.35)),
        tall = wy * (0.3 + 0.13 * Math.sin(q * 0.9 + time * 0.5) * Math.sin(q * 0.31 - time * 0.17)),
      b = 0.5 + 0.5 * Math.sin(u * 7 - time * 0.3 * d + z); g.globalAlpha = a * (0.12 + 0.42 * b * b) * (z ? 0.6 : 1);
        g.drawImage(veil, u * w - w * 0.045, y - tall, w * 0.09, tall); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
};
// 물 위와 물속
const SEA = {
  medi(g, { w, wy, k, time }) {   // 먼 바다의 고깃배들이 하나씩 등을 켠다
    for (const [i, [x, y, s]] of [[0.645, 5, 0.7], [0.972, 13, 1.35], [0.752, 8, 1.1], [0.716, 3, 0.75], [0.865, 1, 0.55], [0.842, 17, 1.6]].entries()) {
      const a = ease((since() - i * 1.1) / 1.2); if (a <= 0) continue; const X = x * w + Math.sin(time * 0.2 + i) * 3 * k,
        Y = wy + (y + Math.sin(time * 1.1 + i * 2)) * k;
      trail(g, X, Y, k * s, 6, 0.75 * a, time); oval(g, X, Y, 8 * k * s, 2 * k * s, 'rgba(8,12,28,.9)'); lamp(g, X + 3 * k * s, Y - 6 * k * s, 19 * k * s, a); }
  },
  mekong(g, { w, wy, k, time }) {   // 바나나 잎에 초를 켠 꽃등이 강을 따라 떠내려온다
    for (let i = 0; i < 15; i++) { const s = 0.75 + seedy(i + 2) * 0.5, x = w * 0.42 + (since() * (17 + s * 5) - i * 42 - seedy(i + 6) * 30) * k,
      y = wy + (5 + seedy(i + 31) * 27 + Math.sin(time * 1.2 + i) * 0.8) * k;
      if (x < w * 0.4 || x > w + 20 * k) continue; trail(g, x, y, k * s * 0.8, 4, 0.6, time); oval(g, x, y, 6.4 * k * s, 2.5 * k * s, '#1d3524');
      for (let j = -2; j <= 2; j++) oval(g, x + j * 2.3 * k * s, y - 2.2 * k * s, 1.5 * k * s, 2.9 * k * s, j % 2 ? '#d8849a' : '#f0b9c0');
        lamp(g, x, y - 7 * k * s, 15 * k * s, 0.85 + 0.1 * Math.sin(time * 7 + i)); }
  },
  coral(g, { w, h, wy, k, time }) {   // 빛나는 해파리들이 물 밑에서 떠오른다
    for (let i = 0; i < 7; i++) { const z = seedy(i + 15), s = (11 + z * 19) * k, v = since() - i * 1.7, go = v * (13 + z * 6) * k; if (v < 0) continue;
      const beat = Math.sin(time * 2.1 + i * 2), x = w * (0.47 + seedy(i + 44) * 0.5) + Math.sin(time * 0.4 + i) * 12 * k,
        y = h + 30 * k - go - beat * 2 * k, a = Math.min(1, (y - wy - 24 * k) / (70 * k)) * 0.85;
      if (a <= 0) continue; const c = ['130,220,255', '220,160,255', '150,255,230'][i % 3], l = s * (1 + beat * 0.1), t = s * (0.86 - beat * 0.12);
      orb(g, x, y - t * 0.3, s * 3.4, s * 3, c, 0.6 * a); g.globalAlpha = a; g.lineWidth = Math.max(1, s * 0.07); g.strokeStyle = `rgba(${c},.75)`;
        g.lineCap = 'round';
      for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(x + j * l * 0.36, y); for (let q = 1; q <= 6;
        q++) g.lineTo(x + j * l * (0.36 - q * 0.02) + Math.sin(time * 2 - q * 0.8 + j + i) * s * 0.05 * q,
        y + q * s * (0.3 + (j % 2 ? 0.07 : 0))); g.stroke(); }
      g.beginPath(); g.moveTo(x - l, y); g.bezierCurveTo(x - l, y - t * 1.35, x + l, y - t * 1.35, x + l, y); for (let j = 0; j < 4;
        j++) g.quadraticCurveTo(x + l * (0.75 - j * 0.5), y + s * 0.2, x + l * (0.5 - j * 0.5), y);
      g.fillStyle = `rgba(${c},.46)`; g.fill(); g.stroke(); oval(g, x - l * 0.3, y - t * 0.62, l * 0.26, t * 0.13, 'rgba(255,255,255,.6)'); g.globalAlpha = 1; }
  },
  amazon(g, { w, wy, k, time }) {   // 강가의 반딧불이가 박자를 맞추어 함께 깜박인다
    for (let i = 0; i < 64; i++) { const x = w * (0.47 + seedy(i + 12) * 0.53), y = wy * (0.34 + seedy(i + 77) * 0.62),
      own = Math.sin(time * (1.1 + seedy(i)) + i * 2), all = Math.sin(time * 1.9 - x / w * 2.4),
      q = grown(9), a = ease((since() - seedy(i + 30) * 7) / 2) * Math.max(0, own * (1 - q) + all * q) ** 2; if (a < 0.03) continue;
        const r = (5 + seedy(i + 51) * 7) * k, X = x + Math.sin(time * 0.5 + i) * 6 * k;
      orb(g, X, y, r, r, '206,255,110', 0.75 * a); circ(g, X, y, 1.1 * k, `rgba(250,255,200,${a})`);
        if (i % 3 === 0) orb(g, X, wy + (wy - y) * 0.3 + 6 * k, r, r * 0.35, '190,240,110', 0.4 * a); }
  },
  bering(g, { w, wy, k, time }) {   // 멀리서 고래가 숨을 뿜고 꼬리를 든다
    for (const [at, px, s] of [[0, 0.8, 1], [22, 0.66, 0.72]]) { const t = since() - at, x = w * px, y = wy + 12 * k; if (t < 0 || t > 17) continue;
      const S = s * k;
      if (t < 5) for (let i = 0; i < 9; i++) { const p = (t - i * 0.12) / 3.4;
        if (p > 0 && p < 1) orb(g, x + 46 * S + (seedy(i) - 0.35) * 34 * p * S, y - (1 - (1 - p) ** 2) * (30 + seedy(i + 3) * 30) * S, (4 + p * 15) * S,
        (6 + p * 16) * S, '214,232,240', 0.6 * (1 - p)); }
      const back = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 1) / 7))), up = ease((t - 7) / 2.2) * (1 - ease((t - 12.5) / 3));
      g.save(); g.beginPath(); g.rect(0, 0, w, y); g.clip(); g.fillStyle = '#16242e'; g.strokeStyle = 'rgba(168,206,220,.65)'; g.lineWidth = 1.6 * S;
      if (back > 0) { g.beginPath(); g.ellipse(x + 26 * S, y + (30 - back * 13) * S, 60 * S, 26 * S, 0, 0, 7); g.fill(); g.stroke(); }
      if (up > 0) { g.translate(x, y + (1 - up) * 46 * S); g.rotate(-0.12 + up * 0.1); g.scale(S, S); g.beginPath(); g.moveTo(-13, 6);
        g.bezierCurveTo(-9, -10, -6, -18, -5, -24);
        g.bezierCurveTo(-14, -25, -30, -29, -38, -43); g.bezierCurveTo(-26, -42, -9, -40, 0, -32); g.bezierCurveTo(9, -40, 26, -42, 38, -43);
          g.bezierCurveTo(30, -29, 14, -25, 4, -24); g.bezierCurveTo(6, -18, 9, -10, 13, 6);
        g.fill(); g.lineWidth = 1.6; g.stroke(); }
      g.restore(); for (let i = 0; i < 3; i++) oval(g, x + (i - 1) * 9 * S, y + i * 2.5 * S, (34 + i * 9) * S * Math.max(back, up), 1.3 * S,
        'rgba(190,220,232,.4)'); }
  },
};
export const heavens = (g, n, P) => { if (since() >= 0) SKY[n]?.(g, P); };
export const waters = (g, P) => { if (since() >= 0) SEA[P.place?.id]?.(g, P); };
// 미시시피강: 지나가는 증기선의 갑판에 줄등이 하나씩 켜진다. x, y는 배의 발치, l과 h는 배의 크기
export function deck(g, x, y, l, h, k, time) {
  if (since() < 0) return; orb(g, x, y - h * 0.3, l * 0.42, h * 0.34, warm, 0.34 * grown(5));
  for (const [row, [from, to, up, sag]] of [[-0.4, 0.3, 0.3, 0.03], [-0.26, 0.2, 0.56, 0.05], [-0.16, 0.1, 0.78, 0.03]].entries()) for (let i = 0;
    i < 9 - row * 2; i++) {
    const u = i / (8 - row * 2), a = ease((since() - row * 2.2 - i * 0.28) / 0.5), X = x + l * (from + (to - from) * u),
      Y = y - h * (up - sag * Math.sin(u * Math.PI)); if (a <= 0) continue;
    lamp(g, X, Y, (21 - row * 3) * k, 1.3 * a * (0.85 + 0.15 * Math.sin(time * 2 + i * 2 + row)), ['255,196,110', '255,150,110', '190,230,150'][(i + row) % 3]);
      if (!row && i % 2 === 0) trail(g, X, y, k, 7, 1.1 * a, time); }
}
