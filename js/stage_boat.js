// 미시시피강: 낡은 집배의 현관. 지붕과 기둥이 틀이 되고, 안개 속으로 증기선의 창이 지나간다. 걸어오는 이의 발과 그림자가 보이게 마루를 밝게 둔다
import { deck } from './finale.js';
import { put, strip, wide } from './art.js';
import { afar, bank, lapping, waters } from './draw_world.js';
import { mist } from './scene.js';
import { box, ease, fade, glow, mirror, oval, seedy, slab } from './shapes.js';

const ROOF = 132, DOOR = 0.24;   // 처마의 높이(사람 배율), 집 그림에서 문이 있는 자리
export const BOAT = {
  pre: 'ms',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.5 : 0.55)); P.wy = P.water = Math.round(P.gy - 26 * c);
    P.near = [P.tip + 48 * c, P.gy + 30 * c]; P.far = [w * 0.95, P.wy + 22 * c]; P.lamp = [P.tip - 14 * c, P.gy - 92 * c, 0.62];
      P.roof = P.gy - ROOF * c;
    P.bob = Math.sin(P.time * 0.9) * 1.6 * c;   // 물에 뜬 집이 조금씩 흔들린다
  },
  back(g, P) {
    const { w, h, k, c, time, dim, wy } = P;
    afar(g, P); waters(g, P);
    if (P.show) arrival(g, P); const boat = !P.show && passing(g, P);
    const hgt = Math.min(wy * 0.94, 330 * k); if (!P.show) put(g, 'cypress', w * 0.97, wy + 30 * k, hgt, { flip: true,
      rot: Math.sin(time * 0.4) * 0.005 });
    mist(g, w, wy + 12 * k, k, time, 0.34); mist(g, w, wy + 70 * k, k * 1.3, time * 0.7 + 20, 0.16); if (boat) deck(g, ...boat, k, time);
    if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`);
  },
  floor(g, P) {
    const { h, gy, c, k, tip, tx, bob, roof, time, lamp, out } = P, end = tip + 20 * c, wall = ROOF * c, size = wide('ms_house');
    mirror(g, end, gy + 38 * c, Math.min(h - gy, 190 * c), time, c, '6,8,8');
    const l = wall * size * 1.02, from = tx - l * DOOR, to = Math.min(from + l - 2 * c, P.home + 40 * c);   // 집의 앞벽. 문은 숨는 자리에 온다
    g.save(); g.beginPath(); g.rect(-30, roof - 10 * c, to + 30, wall + 20 * c); g.clip();
      strip(g, 'ms_house', from, roof + bob, l, wall + 2 * c, -30, to); g.restore();
    fade(g, -30, roof + bob, to + 30, wall * 0.5, 'rgba(4,5,8,.72)', 'rgba(4,5,8,0)'); box(g, to - 2 * c, roof + bob, 4 * c, wall, '#0d0c0e');
    put(g, 'ms_log', end - 50 * c, gy + 41 * c + bob, 24 * c); put(g, 'ms_keg', Math.max(tx - 20 * c, end - 196 * c), gy + 44 * c + bob, 30 * c,
      { rot: 0.07 });
    put(g, 'ms_keg', end - 158 * c, gy + 39 * c + bob, 22 * c, { rot: -1.5, ay: 0.7 });   // 마루를 띄우는 통과 통나무. 사이는 비어 있다
    const tall = 62 * c, l2 = tall * wide('ms_deck'), z = Math.max(1, (end + 34) / l2);
      put(g, 'ms_deck', end - l2 * z / 2, gy - 4 * c + bob, tall, { ay: 0, sx: z, part: [0, 0, 1, 0.38] });
    lapping(g, -20, end + 12 * c, gy + 40 * c, c, time, '190,204,196', 11);
    if (!out) { const f = 1 + Math.sin(time * 9) * 0.03; g.save(); g.beginPath(); g.rect(-20, gy - 6 * c, end + 20, 18 * c); g.clip();   // 등이 비춘 마루
      oval(g, lamp[0] - 30 * c, gy + 3 * c, 190 * c * f, 9 * c, 'rgba(255,206,130,.3)');
        oval(g, lamp[0], gy + 3 * c, 90 * c * f, 7 * c, 'rgba(255,214,150,.3)'); g.restore(); }
    for (let i = 0; i < 7; i++) glow(g, tx + seedy(i) * 30 * k, gy, 6 * k, '255,206,130', 0.03);
  },
  hut(g, { tx, gy, c, bob }, x, lit) { if (x) box(g, tx - 20 * c + x, gy - 70 * c + bob, 2 * c, 66 * c, 'rgba(0,0,0,.5)');
    if (lit) glow(g, tx, gy - 40 * c, 40 * c, '255,190,110', lit); },
  light(g, { lamp, roof, c, bob, out, time }) {
    const s = Math.sin(time * 1.1) * 0.05, y = roof + 8 * c + bob; g.save(); g.translate(lamp[0], y); g.rotate(s); put(g, 'ms_lamp', 0, 46 * c, 46 * c);
    if (out) oval(g, 0, 34 * c, 9 * c, 9 * c, 'rgba(6,8,16,.8)'); else { const f = 1 + Math.sin(time * 21) * 0.03;
      glow(g, 0, 34 * c, 54 * c * f, '255,206,120', 0.7);
      glow(g, 0, 34 * c, 13 * c * f, '255,246,214', 0.75); } g.restore();
  },
  front(g, P) {   // 기둥과 처마, 늘어진 이끼
    const { gy, c, tip, roof, bob, time } = P, end = tip + 34 * c, tall = ROOF * c + 8 * c;
    put(g, 'ms_post', tip + 14 * c, gy + 6 * c + bob, tall); put(g, 'ms_post', Math.min(-4 * c, P.tx - 74 * c), gy + 6 * c + bob, tall);
    const t = 78 * c, y = roof - 30 * c + bob; bank(g, 'ms_roof', end, y, t);
    for (let i = 0; i < 3; i++) glow(g, seedy(i + 5) * end, roof + 30 * c, 4 * c, '255,236,190', 0.3 + 0.3 * Math.sin(time * 3 + i * 2));
  },
};
// 먼 안개 속을 지나가는 증기선
function passing(g, { w, k, wy, time }) {
  const hgt = 120 * k, l = hgt * wide('steamer'), p = (time * 0.013 + 0.3) % 1, x = w + l - (w + l * 2) * p, y = wy + 14 * k;
  put(g, 'steamer', x, y, hgt, { ay: 0.95, part: [0, 0, 1, 0.95], a: 0.8 });
  for (let i = 0; i < 10; i++) { const q = (time * 0.16 + i * 0.1) % 1, c = i % 2 ? -0.2 : 0.08;
    glow(g, x + l * (c + q * 0.34), y - (106 + q * 64) * k, (9 + q * 26) * k, '206,214,214', 0.34 * (1 - q)); }
  for (let i = 0; i < 4; i++) glow(g, x + l * (i * 0.14 - 0.24), y - 30 * k, 16 * k, '150,255,210', 0.24 + 0.16 * Math.sin(time * 2 + i));
  return [x, y, l, hgt];
}
// 한 장면: 증기선이 코앞에 서고, 창문의 손님이 모두 나를 본다
// 증기선 그림에서 창의 자리: [x, y, 크기]
const PANES = [
  [0.087, 0.614, 0.036], [0.139, 0.614, 0.036], [0.190, 0.614, 0.036], [0.242, 0.614, 0.036], [0.293, 0.614, 0.036], [0.342, 0.614, 0.036], [0.390,
    0.614, 0.036],
  [0.439, 0.614, 0.036], [0.488, 0.614, 0.036], [0.537, 0.614, 0.036], [0.586, 0.614, 0.036], [0.637, 0.614, 0.036], [0.689, 0.614, 0.036], [0.737,
    0.614, 0.036],
  [0.139, 0.849, 0.033], [0.191, 0.849, 0.033], [0.243, 0.849, 0.033], [0.299, 0.849, 0.033], [0.392, 0.849, 0.033], [0.438, 0.849, 0.033], [0.497,
    0.849, 0.033],
  [0.586, 0.849, 0.033], [0.637, 0.849, 0.033], [0.690, 0.849, 0.033], [0.741, 0.849, 0.033],
];
function arrival(g, P) {
  const { w, h, wy, c, k, show: t, time, gy } = P, l = Math.max(w * 0.78, gy * 1.5), hgt = l / wide('ms_boat'), go = ease(t / 1.5),
    leave = ease((t - 5.2) / 0.8),
    x = Math.max(w * 0.6, P.tip + l * 0.3) + (1 - go) * (w * 0.5 + l), y = wy + 40 * c; g.save(); g.globalAlpha = 1 - leave;
  box(g, -20, 0, w + 40, h, `rgba(4,10,12,${0.5 * go})`); put(g, 'ms_boat', x, y, hgt); g.globalAlpha *= 0.5;
    put(g, 'ms_boat', x, y, hgt, { tone: '#061216' }); g.globalAlpha = 1 - leave;
  const open = ease((t - 2.1) / 0.25);
  PANES.forEach(([px, py, s], i) => { const ex = x + (px - 0.5) * l, ey = y + (py - 1) * hgt, z = s * hgt, on = Math.min(1, Math.max(0,
    (t - 1.9 - (i % 7) * 0.06) * 6)) * open;
    glow(g, ex, ey, z * 3, '150,255,200', 0.3); oval(g, ex, ey + z * 0.2, z * 0.62, z * 1.25, 'rgba(176,255,206,.6)');
      oval(g, ex, ey + z * 0.5, z * 0.72, z * 0.9, '#050709');   // 창마다 선 검은 손님
    if (on > 0) for (const d of [-0.5, 0.1]) box(g, ex + d * z, ey - z * 0.1, z * 0.34, z * 0.34 * on, '#f1f7ff'); });
  g.restore(); mist(g, w, y, k * 1.6, time * 1.4, 0.5 * (1 - go * 0.5));
}
