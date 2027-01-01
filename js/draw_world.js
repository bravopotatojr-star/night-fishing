// 세계 여행지의 풍경: 하늘 끝의 빛, 먼 산과 집, 나무, 명물, 물빛. 밤하늘과 호수 위에 덧그린다
import { painted } from './paint.js';
import { put, shown, strip, wide } from './art.js';
import { box, circ, fade, glow, oval, seedy, slab } from './shapes.js';
import { mist } from './scene.js';

// [하늘 끝의 빛, 물 위쪽, 물 아래쪽, 물을 덮는 정도]
const TONE = {
  tumen: ['46,68,94', '20,52,80', '6,16,32', 0.5], ness: ['64,82,94', '18,30,38', '3,7,11', 0.75], medi: ['98,68,112', '30,62,116', '10,20,56', 0.6],
  nile: ['138,84,62', '84,62,60', '24,18,32', 0.6], amazon: ['34,86,74', '40,62,40', '10,22,14', 0.66], mekong: ['116,66,76', '84,54,50', '26,16,24',
    0.64],
  titicaca: ['60,72,142', '22,56,124', '6,14,50', 0.56], coral: ['40,104,132', '16,120,134', '6,50,84', 0.66], missi: ['92,92,92', '52,58,48',
    '14,18,16', 0.66],
  baikal: ['66,108,140', '90,150,170', '16,44,66', 0.2], bering: ['50,98,112', '22,60,78', '5,20,34', 0.6],
};
// 지도와 물건 단추에 쓰는 그곳의 표
export const MARK = { tumen: 'pine', ness: 'castle', medi: 'olive', nile: 'felucca', amazon: 'boto', mekong: 'longboat', titicaca: 'totora',
  coral: 'corals',
  missi: 'steamer', baikal: 'icehole', bering: 'iceberg' };
// 양쪽 가에 서는 것 [이름, 키, 왼쪽 것의 키]
const EDGE = { tumen: ['pine', 230, 290], ness: ['dead1', 220, 290], medi: ['olive', 200, 250], nile: ['palm', 220, 280], amazon: ['kapok', 250, 320],
  mekong: ['palm', 200, 270], titicaca: ['cairn', 84, 120], coral: ['palm', 210, 270], missi: ['cypress', 250, 320], baikal: ['pine', 210, 280],
  bering: ['iceberg', 120, 170] };

const ripple = (g, x, y, r, k, time, a = 0.34) => {   // 물 위에 뜬 것의 밑을 물결로 여민다
  for (let i = 0; i < 3; i++) { const l = r * (1 - i * 0.2), d = Math.sin(time * 1.3 + i * 2) * 3 * k;
    slab(g, x - l + d, y + i * 3.4 * k, l * 2, 1.8 * k, 1, `rgba(200,222,236,${a - i * 0.09})`); }
};
// 물에 떠서 천천히 지나가는 것. pace는 화면 하나를 지나는 빠르기, sink는 물에 잠긴 몫
const drift = (g, n, { w, y, k, time }, { h, pace, sink = 0.1, low = 12, flip = false, a = 1, from = 0, bob = 1.6 }) => {
  const l = h * k * wide(n), p = (time * pace + from) % 1, x = flip ? -l + (w + l * 2) * p : w + l - (w + l * 2) * p, v = y + low * k,
    b = Math.sin(time * 1.1 + from * 9) * bob * k;
  put(g, n, x, v + b, h * k, { ay: 1 - sink, part: [0, 0, 1, 1 - sink], flip, a, rot: Math.sin(time * 0.8 + from * 5) * 0.012 });
  put(g, n, x, v + b, h * k, { ay: 1 - sink, part: [0, 0.3, 1, 0.7 - sink], flip, a: a * 0.2, sy: -0.5 }); ripple(g, x, v, l * 0.46, k, time);
  return { x, y: v + b, l };
};
const aurora = (g, w, wy, k, time, c) => {   // 가는 빛줄기를 이어 커튼처럼 너울거리게
  const d = Math.max(3, Math.round(w / 130));
  for (let x = -20; x < w + 20; x += d) {
    const q = x / w * 9, y = wy * (0.16 + 0.07 * Math.sin(q + time * 0.3) + 0.03 * Math.sin(q * 2.7 - time * 0.4)),
      l = wy * (0.5 + 0.1 * Math.sin(q * 1.6 - time * 0.3)), v = 0.17 + 0.07 * Math.sin(q * 1.2 + time * 0.5) + 0.05 * Math.sin(q * 5 + time);
    fade(g, x, y, d, l, `rgba(${c},0)`, `rgba(${c},${Math.max(0, v)})`, `rgba(${c},0)`);
  }
};
// 먼 풍경 앞, 물 위에 놓이는 그곳만의 것
const SCENE = {
  tumen({ g, w, h, y, k, time }) {   // 센 물살이 바위를 돌아 흐른다
    for (let i = 0; i < 26; i++) { const d = seedy(i + 40), v = y + (14 + d * (h - y) * 0.7), l = (26 + seedy(i + 7) * 50) * k * (0.6 + d),
      x = ((seedy(i) * 1.4 + time * (0.1 + d * 0.12)) % 1.4 - 0.2) * w; slab(g, x, v + Math.sin(time * 2 + i) * 2 * k, l, 2 * k, 1,
      `rgba(214,232,240,${0.1 + 0.2 * seedy(i + 3)})`); }
    mist(g, w, y + 6 * k, k, time, 0.08);
  },
  medi({ g, w, y, k, time }) {   // 물 위로 튀는 잔챙이 떼
    for (let i = 0; i < 7; i++) {
      const t = ((time * 0.16 + i * 0.022) % 1) / 0.12, x = w * 0.72 + (i * 17 - t * 46) * k, v = y + (34 + (i % 3) * 9) * k;
      if (t < 1) put(g, 'pirami', x, v - Math.sin(Math.PI * t) * 24 * k, 7 * k, { ay: 0.5, rot: 0.7 - t * 1.4 });
        else if (t < 2.6) { g.lineWidth = 1.3 * k;
        g.strokeStyle = `rgba(220,232,255,${0.35 * (2.6 - t) / 1.6})`; g.beginPath();
          g.ellipse(w * 0.72 + (i * 17 - 46) * k, v, t * 9 * k, t * 2.4 * k, 0, 0, 7);
        g.stroke(); }
    }
  },
  nile(o) { const b = drift(o.g, 'felucca', o, { h: 108, pace: 0.014, sink: 0.07, low: 16, from: 0.42 });
    glow(o.g, b.x + b.l * 0.42, b.y - 30 * o.k, 22 * o.k, '255,196,110', 0.55); },
  amazon(o) {
    const { g, w, y, k, time } = o;
    for (let i = 0; i < 16; i++) glow(g, seedy(i) * w + Math.sin(time * 0.6 + i) * 12 * k, y - seedy(i + 30) * 96 * k, 8 * k, '190,255,130',
      0.6 * Math.max(0, Math.sin(time * 1.4 + i * 2)));
    const p = (time * 0.11) % 1, t = p / 0.16, x = w * (0.84 - 0.1 * t), up = Math.sin(Math.PI * Math.min(1, t)) * 46 * k;   // 가끔 뛰어오르는 분홍 돌고래
    if (t < 1) { g.save(); g.beginPath(); g.rect(0, 0, w + 20, y + 26 * k); g.clip();
      put(g, 'boto', x, y + 44 * k - up, 52 * k, { ay: 0.5, rot: 0.55 - t * 1.1 }); g.restore(); }
    if (t < 1.6) ripple(g, w * 0.79, y + 26 * k, 40 * k, k, time, 0.4 * (1.6 - t));
  },
  mekong(o) {
    const { g, M, w, h, y, k, time } = o, b = drift(g, 'longboat', o, { h: 48, pace: 0.012, sink: 0.08, low: 18, from: 0.3 });
    glow(g, b.x - b.l * 0.15, b.y - 24 * k, 24 * k, '255,196,110', 0.55); if (!M.rain()) return;
    box(g, -20, 0, w + 40, h + 20, 'rgba(14,20,34,.3)'); g.lineCap = 'round';   // 지나가는 소나기: 뒤의 가는 비와 앞의 굵은 비
    for (const [n, len, wide, c, fast] of [[90, 18, 1.1, 'rgba(190,212,232,.3)', 800], [34, 38, 2, 'rgba(216,232,246,.42)', 1250]]) {
      g.lineWidth = wide * k; g.strokeStyle = c; g.beginPath();
      for (let i = 0; i < n; i++) { const v = (seedy(i + 99 + n) * (h + 60) + time * fast * k) % (h + 60) - 40, x = seedy(i + n) * w * 1.15 - v * 0.12;
        g.moveTo(x, v); g.lineTo(x - len * 0.2 * k, v + len * k); }
      g.stroke();
    }
    g.lineWidth = 1.4 * k;
    for (let i = 0; i < 30; i++) { const q = (time * 2.2 + seedy(i)) % 1, d = seedy(i + 50); g.strokeStyle = `rgba(210,230,244,${0.6 - q * 0.6})`;
      g.beginPath();
      g.ellipse(seedy(i + Math.floor(time * 2.2 + seedy(i))) * w, y + 10 * k + d * (h - y), q * (8 + d * 12) * k, q * (2 + d * 4) * k, 0, 0, 7);
        g.stroke(); }
  },
  titicaca(o) { drift(o.g, 'totora', o, { h: 54, pace: 0.01, sink: 0.14, low: 22, from: 0.35 }); },
  coral({ g, w, h, y, k, time }) {
    for (let i = 0; i < 9; i++) {   // 물속에서 빛나는 산호
      const d = seedy(i + 60), x = (i + 0.2 + seedy(i + 3) * 0.6) / 9 * w, v = y + (h - y) * (0.42 + d * 0.5), s = (46 + d * 46) * k;
      glow(g, x, v - s * 0.4, s * 1.25, ['255,120,150', '120,255,220', '255,190,110', '170,140,255'][i % 4], 0.3 + 0.1 * Math.sin(time + i));
      put(g, 'corals', x, v, s, { a: 0.62, flip: i % 2 > 0, rot: Math.sin(time * 0.6 + i) * 0.03 });
    }
    fade(g, -20, y + 8 * k, w + 40, h - y, 'rgba(16,110,126,.42)', 'rgba(6,50,84,.18)');
    for (let i = 0; i < 46; i++) {   // 분홍 눈처럼 떠오르는 산호의 알
      const p = (time * (0.03 + seedy(i + 8) * 0.04) + seedy(i)) % 1, x = seedy(i + 21) * w + Math.sin(time * 0.8 + i) * 8 * k;
      circ(g, x, h - p * (h - y) * 0.94, (1.4 + seedy(i + 5) * 1.8) * k, `rgba(255,176,196,${0.75 * Math.sin(p * 3.14)})`);
    }
  },
  bering(o) {
    const { g, w, h, y, k, time } = o;
    drift(g, 'iceberg', o, { h: 78, pace: 0.006, sink: 0.14, low: 16, from: 0.28, bob: 4 }); drift(g, 'iceberg', o, { h: 46, pace: 0.008, sink: 0.16,
      low: 30, from: 0.72, flip: true, bob: 5 });
    for (let r = 0; r < 5; r++) {   // 밀려오는 큰 파도: 먹선 밑에 흰 물마루
      const v = y + (30 + r * r * 15) * k, at = (x) => v + Math.sin(x / (52 + r * 16) / k + time * (1.3 - r * 0.1) + r) * (5 + r * 3) * k;
      g.beginPath(); g.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 14) g.lineTo(x, at(x)); g.lineTo(w + 20, h + 20);
      g.fillStyle = r % 2 ? 'rgba(12,40,56,.42)' : 'rgba(30,76,94,.38)'; g.fill();
      for (const [d, c, l] of [[0, 'rgba(4,12,20,.55)', 3], [3, 'rgba(206,232,240,.34)', 1.8]]) { g.beginPath(); g.lineWidth = l * k; g.strokeStyle = c;
        for (let x = -20; x <= w + 20; x += 14) g.lineTo(x, at(x) + d * k); g.stroke(); }
    }
  },
};
// M.place 그곳, M.rain() 메콩강에 소나기가 오는가
// bare: 하늘 끝의 빛과 먼 풍경, 물빛만. 나머지는 자리(stage_*.js)가 그린다
export function backdrop(g, M, { w, h, wy, k, time, dim, bare = false }) {
  if (painted()) { if (!bare && dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`); return; }   // 화가의 그림에 먼 풍경이 다 있다
  const id = M.place.id, [sky, top, low, deep] = TONE[id], view = 'v_' + id, size = wide(view), tile = Math.max(w * 0.6, wy * 0.4 * size),
    tall = tile / size;
  fade(g, -20, wy - 190 * k, w + 40, 130 * k, `rgba(${sky},0)`, `rgba(${sky},.96)`); box(g, -20, wy - 61 * k, w + 40, 63 * k, `rgba(${sky},.96)`);
  if (id === 'baikal' || id === 'bering') aurora(g, w, wy, k, time, id === 'baikal' ? '120,230,210' : '130,240,150');
  g.save(); g.beginPath(); g.rect(-20, 0, w + 40, wy + 2); g.clip();
  if (shown(view)) strip(g, view, w * 0.72 - tile / 2, wy + 3 - tall, tile, tall, -20, w + 20);
    else box(g, -20, wy - 26 * k, w + 40, 30 * k, '#131c2a');
  g.restore();
  fade(g, -20, wy - 70 * k, w + 40, 72 * k, `rgba(${sky},0)`, `rgba(${sky},.5)`);   // 물가에 깔린 빛
  if (bare && id === 'baikal') return;
  fade(g, -20, wy, w + 40, h - wy + 20, `rgba(${top},${deep})`, `rgba(${top},${deep * 0.6})`, `rgba(${low},${deep})`);
  fade(g, -20, wy - 1, w + 40, 9 * k, 'rgba(3,6,14,.75)', 'rgba(3,6,14,0)'); if (bare) return;
  SCENE[id]({ g, M, w, h, y: wy, k, time });
  const [n, r, l] = EDGE[id], foot = wy + (n === 'iceberg' ? 26 : 16) * k, sway = Math.sin(time * 0.5) * (n === 'iceberg' || n === 'cairn' ? 0 : 0.006);
  put(g, n, w * 0.985, foot, Math.min(wy * 0.8, r * k), { flip: true, rot: -sway });
    put(g, n, w * 0.005, foot, Math.min(wy * 0.95, l * k), { rot: sway });
  if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`);
}
// 코앞에 선 증기선: 창문의 손님이 모두 이쪽을 본다. 마지막에는 창 하나만 남는다
function steamer(g, w, y, k, time, on, since) {
  const s = k * 2.1, x = w * 0.52 + (1 - on) * w * 0.6, v = y + 14 * k, left = Math.max(1, 10 - Math.floor(Math.max(0, since - 2.4) * 2.6));
  box(g, x, v - 26 * s, 260 * s, 26 * s, '#1f272d'); box(g, x, v - 26 * s, 260 * s, 4 * s, '#a5423a'); box(g, x + 8 * s, v - 52 * s, 240 * s, 25 * s,
    '#5d686e'); box(g, x + 8 * s, v - 54 * s, 240 * s,
    3 * s, '#9aa4a6');
  for (let i = 0; i < 10; i++) {
    const a = x + (16 + i * 22) * s, lit = i < left, b = v - 47 * s;
    slab(g, a, b, 14 * s, 17 * s, 3 * s, lit ? '#c9f0dc' : '#20282e'); if (!lit) continue;
    circ(g, a + 7 * s, b + 9 * s, 5 * s, '#12191d'); box(g, a + 2.5 * s, b + 12 * s, 9 * s, 5 * s, '#12191d');
    for (const d of [5, 8.4]) box(g, a + d * s, b + 7.5 * s, 1.7 * s, 1.7 * s, '#e8fff4');
    if (i === 0 && left === 1) { slab(g, a + s, b + 3 * s, 12 * s, 2 * s, s, '#e2b968'); slab(g, a + 4 * s, b - 0.5 * s, 6 * s, 4 * s, s, '#e2b968');
      }   // 내 밀짚모자
  }
  glow(g, x + 120 * s, v - 40 * s, 150 * s, '190,240,220', 0.22 + 0.04 * Math.sin(time * 2));
}
