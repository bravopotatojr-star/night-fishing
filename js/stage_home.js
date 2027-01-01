// 우리 마을의 밤들: 둘째 밤 갈대밭의 나룻배, 셋째 밤 무너진 옛 선착장, 넷째 밤 드러난 기와지붕 위. 첫째 밤의 선착장은 stage.js에 있다
import { painted } from './paint.js';
import { put, shown, wide } from './art.js';
import { afloat, bank, lapping, ripple } from './draw_world.js';
import { box, circ, fade, glow, mirror, oval, seedy } from './shapes.js';
import { mist, nightLake, nightSky } from './scene.js';
import { lantern } from './stage.js';

const shade = (g, { w, h, dim }) => { if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.45})`); };
// 밤마다의 하늘과 물. tint는 물에 도는 색
function scene(g, P, v, tint) {
  const { w, h, wy, k, time, dim } = P; nightSky(g, w, h, wy, k, time, dim, 0, v);
  if (nightLake(g, w, h, wy, k, time, dim, P.lamp[0], { ...v, top: tint, low: '5,11,24' })) return;
  fade(g, -20, wy, w + 40, h - wy + 20, `rgba(${tint},.5)`, `rgba(${tint},.2)`, `rgba(${tint},.6)`);
    fade(g, -20, wy - 1, w + 40, 9 * k, 'rgba(3,6,14,.5)', 'rgba(3,6,14,0)');
}
const light = (g, { tip, gy, c, out, time }) => lantern(g, tip, gy, c, out, time);

// 둘째 밤: 갈대밭 사이에 매어 둔 나룻배
export const FERRY = {
  lay(P) { const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.48 : 0.5)); P.wy = P.gy - Math.round(8 * c); P.water = P.gy + 30 * c;
    P.near = [P.tip + 62 * c, P.gy + 42 * c]; P.far = [w * 0.94, P.gy + (tall ? 70 : 60) * c]; },
  back(g, P) {
    const { w, k, time, wy } = P; scene(g, P, { n: 'hm_far2', fx: 0.8, moon: [0.7, 0.3, 0.9], way: [0.63, 0.77, 0.4], zoom: 1.3 }, '34,48,62');
    for (let i = 0; i < 4; i++) mist(g, w * 1.1, wy - (i * 30 - 24) * k, k * (1.5 - i * 0.14), time * (0.5 + i * 0.2) + i * 37, 0.15); shade(g, P);
  },
  trees(g, { w, h, wy, k, time }) {   // 물길을 좁히는 갈대. 오른쪽은 가깝고 크다
    const s = Math.min(h * 0.3, 210 * k); put(g, 'reeds2', w * 0.74, wy + 16 * k, s * 0.46, { a: 0.9, rot: Math.sin(time * 0.6) * 0.02 });
    put(g, 'reeds', w * 1.0, wy + 54 * k, s * 1.5, { flip: true, rot: Math.sin(time * 0.7 + 1) * 0.02 });
  },
  floor(g, P) {
    const { w, h, gy, c, k, tip, time, tx } = P, end = tip + 52 * c, line = gy + 38 * c;
    put(g, 'reeds', Math.min(tx - 30 * c, w * 0.06), gy + 20 * c, 190 * c, { rot: Math.sin(time * 0.6) * 0.02 });
    mirror(g, end - 26 * c, line - 2 * c, Math.min(h - gy, 90 * c), time, c, '6,10,16');
    afloat(g, -40, end + 40 * c, line, c, time, () => bank(g, 'hm_ferry', end, gy, 66 * c, { rise: 0.13 }));
    lapping(g, -20, end - 8 * c, line, c, time, '186,206,222', 10); oval(g, tip - 20 * c, gy + 3 * c, 60 * k, 3 * c, 'rgba(255,206,130,.12)');
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 2 * c, 48 * c, 4 * c, 'rgba(0,0,0,.45)'); put(g, 'hm_hood', tx + x, gy + 5 * c, 84 * c);
    if (lit) glow(g, tx + x + 10 * c, gy - 26 * c, 34 * c, '255,190,104', lit); },
  light, front(g, { w, h, k, time }) { const s = Math.min(h * 0.34, 230 * k); put(g, 'reeds', w * 0.02, h + s * 0.1, s * 1.1,
    { rot: Math.sin(time * 0.8) * 0.03 });
    put(g, 'reeds2', w * 0.17, h + s * 0.14, s * 0.42, { flip: true, rot: Math.sin(time * 0.7 + 2) * 0.03 }); },
};

// 셋째 밤: 물이 올라온 옛 선착장. 물속의 지붕이 바로 아래 보인다
export const JETTY = {
  lay(P) { const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.46 : 0.5)); P.wy = P.gy - Math.round(14 * c); P.water = P.gy + 20 * c;
    P.near = [P.tip + 66 * c, P.gy + 36 * c]; P.far = [w * 0.94, P.gy + (tall ? 66 : 54) * c]; },
  back(g, P) {
    const { w, c, k, time, wy, gy, tip, dim, tall } = P; scene(g, P, { n: 'hm_far3', fx: 0.75, moon: [0.58, 0.34, 0.7], way: [0.5, 0.7, 0.38],
      zoom: 1.15 }, '14,26,38');
    const x = tall ? w * 0.6 : tip + 120 * c, y = gy + (tall ? 210 : 150) * c, a = 0.3 + 0.08 * Math.sin(time * 0.5);   // 물속의 기와지붕. 창에 불빛이 어른거린다
    if (shown('hm_ridge')) put(g, 'hm_ridge', x + Math.sin(time * 0.8) * 2 * c, y, 110 * c, { a, sy: 0.84, tone: null });
    glow(g, x + 30 * c, y - 24 * c, 60 * c, '255,186,96', 0.16 * dim * (1 + Math.sin(time * 0.9) * 0.5));
    fade(g, -20, wy, w + 40, 190 * c, 'rgba(18,38,52,0)', 'rgba(12,28,42,.3)', 'rgba(8,20,32,0)'); mist(g, w, wy + 6 * k, k, time, 0.1); shade(g, P);
  },
  trees(g, { w, wy, k, time }) { put(g, 'roof2', w * 0.8, wy + 20 * k, 46 * k, { ay: 0.5, part: [0, 0, 1, 0.5], rot: -0.05 });
    ripple(g, w * 0.8, wy + 20 * k, 40 * k, k, time); },
  floor(g, P) {
    const { h, gy, c, tip, time } = P, end = tip + 56 * c, line = gy + 24 * c, tall = 150 * c, o = { rise: 0.41 };
    g.save(); g.globalAlpha = 0.28; bank(g, 'hm_jetty', end, gy, tall, o); g.restore();
      mirror(g, tip + 4 * c, line, Math.min(h - gy, 100 * c), time, c, '5,9,15');
    afloat(g, -40, end + 40 * c, line, c, time, () => bank(g, 'hm_jetty', end, gy, tall, o)); lapping(g, -20, end, line, c, time, '176,200,218', 11);
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 2 * c, 42 * c, 4 * c, 'rgba(0,0,0,.5)'); put(g, 'hm_shed', tx + x, gy + 6 * c, 142 * c);
    if (lit) glow(g, tx + x, gy - 36 * c, 36 * c, '255,190,104', lit); },
  light, front(g, { w, h, k, time }) { const s = Math.min(h * 0.3, 200 * k); put(g, 'reeds2', w * 0.03, h + s * 0.1, s * 0.8, { flip: true,
    rot: Math.sin(time * 0.8) * 0.03 }); },
};

// 넷째 밤: 물이 빠져 드러난 마을. 가장 큰 집의 용마루에 앉는다
export const RIDGE = {
  lay(P) { const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.42 : 0.47)); P.wy = P.gy + Math.round((tall ? 30 : 16) * c);
    P.water = P.gy + 82 * c;
    P.near = [P.tip + 84 * c, P.gy + 74 * c]; P.far = [w * 0.94, P.gy + (tall ? 104 : 84) * c]; },
  back(g, P) {
    const { w, k, time, wy } = P; scene(g, P, { n: 'hm_far4', fx: 0.9, moon: [0.62, 0.3, 1.15], way: [0.5, 0.7, 0.36], zoom: 1.2 }, '12,58,62');
    for (let i = 0; i < 9; i++) { const p = (time * (0.03 + seedy(i) * 0.03) + seedy(i + 4)) % 1;   // 물에서 오르는 푸른 불빛
      glow(g, w * (0.5 + seedy(i + 9) * 0.5) + Math.sin(time * 0.6 + i) * 12 * k, wy + 70 * k - p * 170 * k, (5 + seedy(i + 2) * 7) * k,
        '130,240,214', 0.5 * Math.sin(p * 3.14)); }
    mist(g, w, wy + 8 * k, k, time, 0.14); shade(g, P);
  },
  trees(g, { w, wy, k, time, c }) { const x = w * 0.79, y = wy + 40 * k; put(g, 'roof1', x, y, 74 * k, { ay: 0.6, part: [0, 0, 1, 0.6], flip: true,
    rot: 0.07 }); ripple(g, x, y, 62 * k, k, time);
    glow(g, x - 12 * c, y - 14 * k, 26 * k, '255,190,96', 0.3 + 0.2 * Math.sin(time * 0.7)); },
  floor(g, P) {
    const { h, gy, c, tip, time } = P, end = tip + 74 * c, line = gy + 92 * c; mirror(g, end - 10 * c, line - 2 * c, Math.min(h - gy, 90 * c), time,
      c, '5,16,20');
    afloat(g, -40, end + 40 * c, line, c, time, () => { bank(g, 'hm_ridge', end, gy, 176 * c, { rise: 0.17 }); });
    lapping(g, -20, end, line, c, time, '170,222,214', 12); for (let i = 0; i < 4;
      i++) circ(g, tip - (30 + i * 47) * c, gy + 3 * c, 1.2 * c, 'rgba(214,244,232,.25)');
  },
  hut(g, { tx, gy, c }, x, lit) { oval(g, tx + x, gy + 2 * c, 46 * c, 4 * c, 'rgba(0,0,0,.5)'); put(g, 'hm_attic', tx + x, gy + 8 * c, 96 * c);
    if (lit) glow(g, tx + x, gy - 30 * c, 34 * c, '255,190,104', lit); },
  light, front() {},
};
export const NIGHT = [null, FERRY, JETTY, RIDGE];   // 밤 차례. 첫째는 선착장
