// 낚시하는 자리: 곳마다 다른 발판, 숨는 곳, 불빛, 구도. 여기서 자리(숫자)를 정하고, 밤과 줄과 무서운 장면은 이 자리를 보고 그린다
import { painted } from './paint.js';
import { put, strip, wide } from './art.js';
import { backdrop } from './draw_world.js';
import { nightLake, nightSky, reeds } from './scene.js';
import { glow, oval, slab, tent } from './shapes.js';
import { ICE } from './stage_ice.js';
import { CASTLE } from './stage_castle.js';
import { BOAT } from './stage_boat.js';

const mix = (a, b, t) => a + (b - a) * t;
// 곳마다의 앞 글자: 그림 조각의 이름이 이 글자로 시작한다. me 나의 차림, vis 구경꾼, man 말해 주는 사람, town 도착 마을, in 숨은 곳에서 내다본 모습
const SETS = { baikal: ICE, ness: CASTLE, missi: BOAT };
export const LOCAL = (place) => SETS[place?.id]?.pre;
export const wear = (place, who) => { const p = LOCAL(place); return p ? `${p}_${who}` : null; };

/* 자리 P
  k, c     화면 크기에 맞춘 배율(풍경, 사람)        wy  물과 하늘이 만나는 높이       gy  발 딛는 높이
  tx, home, tip  숨는 곳, 내가 서는 곳, 발판 끝의 x   water 물이 시작되는 높이(눈과 손이 나오는 곳)
  rod      힘을 안 줄 때의 낚싯대 끝 [x, y]
  near, far 줄 끝이 다 끌려왔을 때와 가장 멀 때의 [x, y]   sway 물고기가 옆으로 끄는 폭   down 줄이 곧게 내려가는가
  hole     찌가 뜨고 물이 튀는 곳. 없으면 줄 끝과 같다     lamp 불빛 [x, y, 크기]       trace 떨림 막대를 둘 [왼쪽, 오른쪽]  */
export function stageOf(M, w, h, time) {
  const k = Math.max(0.9, Math.min(1.5, Math.min(w * 1.25, h) / 560)), c = k * 1.36, set = SETS[M.place?.id] || PIER, tall = h > w;
  const P = { w, h, k, c, time, tall, set, place: M.place, wy: Math.round(h * 0.47), home: w * 0.36, tx: Math.max(46 * k, w * 0.1),
    show: M.watching?.() ? M.scene : 0, dim: 1, out: false };
  P.tip = Math.max(w * 0.45, P.home + 44 * c); P.gy = P.water = P.wy; set.lay(P, M);
  P.rod ||= [P.tip + 32 * c, P.gy - 81 * c]; P.near ||= [P.tip + 46 * c, P.gy + 18 * c]; P.far ||= [w * 0.94, P.gy + 18 * c + h * 0.12];
  P.sway ??= Math.min(34 * c, (P.far[0] - P.near[0]) * 0.12); P.lamp ||= [P.tip, P.gy - 26 * c, 0.6];
  // 줄 끝의 자리: d는 남은 거리(0~1), side는 옆으로 끄는 정도
  P.end = (d, side = 0) => [mix(P.near[0], P.far[0], d) + side * P.sway * (P.down ? 0.3 + d * 0.7 : 1), mix(P.near[1], P.far[1], d)];
  P.splash = (d, side = 0) => P.hole || P.end(d, side);
  const room = Math.max(14, (P.home - 46 * c - P.tx) / 2.2); P.seat = (i) => P.home - 44 * c - i * Math.min(38 * c, room);
  return P;
}
// 우리 마을의 나무 선착장
const PIER = {
  lay() {},
  back(g, P, M) {
    const { w, h, wy, k, time, dim, tip } = P, home = !M.place;
    nightSky(g, w, h, wy, k, time, dim, 0, home); nightLake(g, w, h, wy, k, time, dim, tip, home);
    if (!home) backdrop(g, M, { w, h, wy, k, time, dim });
  },
  trees(g, { w, wy, k, time }, M) {
    if (M.place || painted()) return;
    put(g, 'dead1', w * 0.985, wy + 16 * k, Math.min(wy * 0.9, 250 * k), { flip: true, a: 0.96 });
    put(g, 'dead1', w * 0.005, wy + 16 * k, Math.min(wy * 0.98, 300 * k), { rot: Math.sin(time * 0.5) * 0.006 });
  },
  floor(g, { w, h, gy, c, tip }) { pier(g, w, h, gy, c, tip); },
  hut(g, { tx, gy, c }, x, lit) { tent(g, tx + x, gy + 2 * c, 84 * c, lit); },
  light(g, { tip, gy, c, out, time }) { lantern(g, tip, gy, c, out, time); },
  front(g, { w, h, k, time, place }) { reeds(g, w, h, k, time, place); },
};
// 기둥과 널빤지. 끝의 기둥이 널빤지의 잘린 자리를 덮는다
export function pier(g, w, h, wy, c, tip, left = -20) {
  const t = 46 * c, l = t / (1 / wide('deck')), end = tip + 20 * c;
  for (let x = end - 12 * c - 74 * c; x > left - 20; x -= 92 * c) {
    put(g, 'post', x, wy + 66 * c, 66 * c);
    put(g, 'post', x, wy + 64 * c, 40 * c, { ay: 0, sy: -1, a: 0.16 });
    for (let i = 0; i < 3; i++) slab(g, x - (15 - i * 2) * c, wy + (62 + i * 5) * c, (30 - i * 4) * c, 2 * c, 1,
      `rgba(150,180,205,${0.28 - i * 0.08})`);
  }
  g.save(); g.beginPath(); g.rect(left, wy - 4, end - left, 60 * c); g.clip(); strip(g, 'deck', end - l, wy, l, t, left, end); g.restore();
  put(g, 'post', end - 6 * c, wy + 76 * c, 84 * c);
  for (let i = 0; i < 3; i++) slab(g, end - (23 - i * 2) * c, wy + (72 + i * 5) * c, (34 - i * 4) * c, 2 * c, 1, `rgba(150,180,205,${0.3 - i * 0.08})`);
}
export function lantern(g, x, wy, c, out, time) {
  oval(g, x, wy + 2 * c, 15 * c, 3 * c, 'rgba(0,0,0,.45)');
  put(g, out ? 'lantern_off' : 'lantern', x, wy + 3 * c, 46 * c);
  if (!out) { const f = 1 + Math.sin(time * 17) * 0.06 + Math.sin(time * 7.3) * 0.05; glow(g, x, wy - 15 * c, 46 * c * f, '255,206,120', 0.72);
    glow(g, x, wy - 15 * c, 12 * c * f, '255,246,214', 0.7); }
}
