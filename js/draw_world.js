// 세계 여행지의 먼 풍경과 물빛. 먼 풍경은 곳마다 한 장이고 이어 붙이지 않는다. 발판과 숨는 곳은 stage_*.js가 그린다
import { painted } from './paint.js';
import { put, wide } from './art.js';
import { box, collar, curl, fade, seedy } from './shapes.js';
import { nightLake, nightSky } from './scene.js';

// n 먼 풍경, fx 좁은 화면에서 남길 곳(0 왼쪽~1 오른쪽), moon [가로, 세로(먼 풍경 높이 몫), 크기], way 달이 지나는 [왼쪽, 오른쪽, 낮은 세로], zoom 물결의 크기
// flow 물살(점/초), wave 물결의 높이, fog 안개의 짙기
// sky 하늘 끝의 빛, top과 low 물 위쪽과 아래쪽의 색, deep 물을 덮는 정도
const VIEW = {
  tumen: { n: 'tm_far', fx: 0.9, moon: [0.66, 0.34, 0.8], way: [0.6, 0.84, 0.42], zoom: 1.3, sky: '66,86,110', top: '20,52,80', low: '6,16,32',
    deep: 0.5, flow: 46, wave: 0.5, fog: 0.35 },
  ness: { n: 'ns_far', fx: 0.75, moon: [0.62, 0.27, 0.9], way: [0.6, 0.74, 0.38], zoom: 1.06, sky: '84,100,112', top: '18,26,32', low: '3,6,9',
    deep: 0.8, fog: 1 },
  medi: { n: 'md_far', fx: 0.3, moon: [0.68, 0.34, 1], way: [0.66, 0.8, 0.42], zoom: 1.15, sky: '98,84,130', top: '28,62,120', low: '10,20,56',
    deep: 0.62, wave: 0.7, fog: 0.25 },
  nile: { n: 'nl_far', fx: 0.5, moon: [0.78, 0.36, 1.1], way: [0.6, 0.86, 0.44], zoom: 1.5, sky: '170,104,70', top: '84,66,62', low: '24,18,32',
    deep: 0.6, flow: 14, fog: 0.4 },
  amazon: { n: 'am_far', fx: 0.3, moon: [0.79, 0.34, 0.62], way: [0.77, 0.84, 0.42], zoom: 1.6, sky: '58,100,84', top: '34,46,30', low: '8,16,10',
    deep: 0.74, flow: 9, fog: 0.75 },
  mekong: { n: 'mk_far', fx: 0.15, moon: [0.58, 0.44, 0.8], way: [0.57, 0.7, 0.46], zoom: 1.25, sky: '150,84,86', top: '104,72,48', low: '40,26,20',
    deep: 0.74, flow: 20, fog: 0.45 },
  titicaca: { n: 'tc_far', fx: 0.85, moon: [0.34, 0.3, 0.72], way: [0.22, 0.42, 0.36], zoom: 1.06, sky: '70,84,140', top: '18,42,100',
    low: '6,14,50', deep: 0.6, fog: 0.3 },
  coral: { n: 'cr_far', fx: 0.25, moon: [0.52, 0.36, 0.95], way: [0.36, 0.55, 0.42], zoom: 1.2, sky: '60,150,160', top: '16,120,134', low: '6,50,84',
    deep: 0.66, wave: 0.6, fog: 0.15, bloom: 0.34, under: 0.95, pit: true },
  missi: { n: 'ms_far', fx: 0.85, moon: [0.7, 0.3, 1], way: [0.58, 0.82, 0.42], zoom: 1.4, sky: '110,114,112', top: '46,54,46', low: '12,16,14',
    deep: 0.68, flow: 7, fog: 0.95 },
  baikal: { n: 'bk_far', fx: 0.25, moon: [0.6, 0.3, 0.7], way: [0.56, 0.74, 0.34], sky: '120,170,190', top: '90,150,170', low: '16,44,66', deep: 0.2,
    fog: 0.62, bloom: 0.16, under: 0.9, pit: true },
  bering: { rough: true, n: 'br_far', fx: 0.3, moon: [0.72, 0.3, 0.6], way: [0.58, 0.82, 0.42], zoom: 1.6, sky: '60,96,104', top: '18,52,68', low: '4,16,28',
    deep: 0.66, wave: 1.6, fog: 0.72 },
};
// 지도와 물건 단추에 쓰는 그곳의 표
export const MARK = { tumen: 'pine', ness: 'castle', medi: 'olive', nile: 'felucca', amazon: 'boto', mekong: 'longboat', titicaca: 'totora',
  coral: 'corals', missi: 'steamer', baikal: 'icehole', bering: 'crabpot' };

export const view = (place) => VIEW[place.id];
// 하늘과 먼 땅, 달
export function afar(g, P) {
  const v = view(P.place), { w, h, wy, k, time, dim } = P;
  nightSky(g, w, h, wy, k, time, dim, 0, v); if (!painted()) fade(g, -20, wy - 46 * k, w + 40, 48 * k, `rgba(${v.sky},0)`, `rgba(${v.sky},.3)`);
}
// 물. lx는 등불이 비치는 자리
export function waters(g, P, lx = P.lamp[0]) {
  const v = view(P.place), { w, h, wy, k, time, dim } = P;
  if (nightLake(g, w, h, wy, k, time, dim, lx, { ...v, lamp: P.lamp[3] }) || painted()) return;   // 화가의 그림에 먼 풍경과 물빛이 다 있다
  fade(g, -20, wy, w + 40, h - wy + 20, `rgba(${v.top},${v.deep})`, `rgba(${v.top},${v.deep * 0.6})`, `rgba(${v.low},${v.deep})`);
  fade(g, -20, wy - 1, w + 40, 9 * k, 'rgba(3,6,14,.6)', 'rgba(3,6,14,0)');
}
export const dark = (g, { w, h, dim }) => { if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`); };
export const ripple = (g, x, y, r, k, time, a = 0.34) => collar(g, x, y, r * 0.9, k, time, '200,222,236', a);   // 물 위에 뜬 것의 밑을 물결로 여민다
// 물에 떠서 천천히 지나가는 것. pace는 화면 하나를 지나는 빠르기, sink는 물에 잠긴 몫
export const drift = (g, n, { w, y, k, time }, { h, pace, sink = 0.1, low = 12, flip = false, a = 1, from = 0, bob = 1.6 }) => {
  const l = h * k * wide(n), p = (time * pace + from) % 1, x = flip ? -l + (w + l * 2) * p : w + l - (w + l * 2) * p, v = y + low * k,
    b = Math.sin(time * 1.1 + from * 9) * bob * k;
  put(g, n, x, v + b, h * k, { ay: 1 - sink, part: [0, 0, 1, 1 - sink], flip, a, rot: Math.sin(time * 0.8 + from * 5) * 0.012 });
  put(g, n, x, v + b, h * k, { ay: 1 - sink, part: [0, 0.3, 1, 0.7 - sink], flip, a: a * 0.2, sy: -0.5 }); ripple(g, x, v, l * 0.46, k, time);
  return { x, y: v + b, l };
};
// 발판 한 장. 오른쪽 끝을 end에 맞추고 왼쪽은 화면 밖까지 늘인다. 이어 붙이지 않는다
export function bank(g, n, end, top, tall, { rise = 0, dy = 0 } = {}) {
  const l = tall * wide(n), s = Math.max(1, (end + 34) / l); put(g, n, end - l * s / 2, top - rise * tall + dy, tall, { ay: 0, sx: s });
}
// 물 위에 나온 부분만 그린다. 물에 잠긴 아래는 물결 모양으로 잘린다
export function afloat(g, x0, x1, y, c, time, draw) {
  g.save(); g.beginPath(); g.moveTo(x0, -2000); g.lineTo(x1, -2000);
  for (let x = x1; x > x0; x -= 7 * c) g.lineTo(x, y + (Math.sin(x / 19 / c + time * 1.2) + Math.sin(x / 7.3 / c - time) * 0.6) * 1.3 * c);
  g.lineTo(x0, y); g.closePath(); g.clip(); draw(); g.restore();
}
// 물이 발판에 닿는 자리의 잔물결. 길이와 사이가 저마다 다르다
export function lapping(g, x0, x1, y, c, time, rgb = '190,212,224', n = 9) {
  const wide = x1 - x0;   // 닿은 선을 따라 끊겼다 이어지는 얇은 거품과, 그 밑에서 저마다 생겼다 지는 잔물결
  for (let x = x0, i = 0; x < x1; i++) { const l = (7 + seedy(i * 3 + n) * 26) * c, a = 0.5 + 0.5 * Math.sin(time * (0.7 + seedy(i) * 0.8) + i * 2.4);
    if (seedy(i * 7 + n) > 0.34) curl(g, x, y + Math.sin(time * 1.3 + i * 1.7) * 0.9 * c, Math.min(l, x1 - x), (0.5 + a) * 1.1 * c,
      `rgba(${rgb},${0.1 + 0.26 * a})`);
    x += l + seedy(i * 5 + 2) * 16 * c; }
  for (let i = 0; i < n * 1.5; i++) { const t = time * (0.16 + seedy(i) * 0.12) + seedy(i + 40), q = t % 1, s = i * 13 + Math.floor(t) * 7,
    l = (12 + seedy(s) * 30) * c * (0.6 + q * 0.6), low = 3 + seedy(s + 3) ** 1.6 * 30;
    curl(g, x0 + seedy(s + 5) * (wide - l), y + low * c, l, (1.1 + low * 0.05) * c, `rgba(${rgb},${0.3 * Math.sin(q * Math.PI) * (1 - low / 44)})`); }
}
