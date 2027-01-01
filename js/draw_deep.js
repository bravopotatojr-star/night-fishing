// 이야기 장면 그리기: 끌려 내려가는 물속, 물가의 뱃사공, 호수에 비치는 옛일
import { DIVE as V } from './rules.js';
import { cover } from './art.js';
import { box, circ, ease, fade, fish, glow, oval, put, seedy, slab } from './shapes.js';
import { house, village, weeds } from './draw_dive.js';
import { hand, limb } from './scare.js';
import { earth, hands, mist, nightLake, nightSky, reeds, vignette } from './scene.js';

export function drawDeep(g, S, w, h, time, fx) {
  const k = Math.max(0.8, Math.min(1.35, Math.min(w, h * 1.2) / 560));
  if (S.M.sub === 'drag') drag(g, S, w, h, time, fx, k); else shore(g, S.M, w, h, time, k);
  return w / 2;
}
function drag(g, S, w, h, time, fx, k) {
  const M = S.M, p = M.t / M.len, tall = h / k, top = (V.depth - tall * 0.8) * ease(p * 1.05), px = w * 0.5 + Math.sin(time * 3) * 10 * k,
    py = h * (0.32 + 0.1 * p);
  const X = (x) => (x - V.width / 2) * k + w / 2, Y = (y) => (y - top) * k;
  cover(g, 'deepbg', -20, -4, w + 40, h + 8, 0.5, Math.min(1, p * 1.1), 1.3); fade(g, -20, -4, w + 40, h + 8, `rgba(3,10,22,${p * 0.6})`,
    `rgba(2,5,14,${0.35 + p * 0.45})`);
  village(g, X, Y, k, time); weeds(g, X, Y, k, time);
  const far = h * 1.3;
  for (let i = 0; i < 46; i++) {   // 위로 스쳐 가는 거품
    const y = seedy(i + 50) * far - M.t * (260 + seedy(i + 9) * 240), r = (1.5 + seedy(i + 3) * 4) * k, x = seedy(i) * w, q = ((y % far) + far) % far;
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(205,238,240,.5)'; g.beginPath(); g.arc(x, q, r, 0, 7); g.stroke(); circ(g, x - r * 0.3, q - r * 0.3,
      r * 0.28, 'rgba(240,255,255,.6)');
  }
  glow(g, px, py, 170 * k, '150,210,215', 0.34);
  for (const e of S.fx.splice(0)) if (e.name === 'bubble') fx.burst(px, py - 26 * k, 9, { c: 'rgba(220,245,255,.8)', up: 200, wide: 50, r: 4,
    fall: -260, life: 1.4 });
  const fy = py + 52 * k, pull = Math.sin(time * 5) * 4 * k;
  const ARMS = [[-190, -70, 0.9, -17, 1, 0.5], [40, 60, 0.82, 15, 1.1, -0.35], [230, 130, 0.9, 38, 0.8, -1]];   // 발목을 잡은 검은 팔들: 굵기가 들쭉날쭉한 머리카락 다발
  const grip = ([, , , d]) => [px + d * k, fy + (Math.abs(d) * 0.5 - 2) * k + pull];
  for (const a of ARMS) { const [hx, hy] = grip(a); for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 7 * a[4] * k,
    s = Math.sin(time * 1.8 + i * 1.9 + a[0]) * 9 * k;
    limb(g, px + a[0] * k + o * 2.2, h + 30, px + a[1] * k + o + s, h * a[2], hx + o * 0.16, hy + 8 * k, (15 - Math.abs(i - 2.5) * 3.2) * a[4] * k); } }
  put(g, 'hero_wet', px, py + 52 * k, 104 * k, { rot: Math.sin(time * 2.4) * 0.16 });
  for (const a of ARMS) { const [hx, hy] = grip(a); hand(g, hx, hy + 8 * k, 13 * a[4] * k, undefined, a[3] < 0, a[5]); }
  put(g, 'hat', px + 62 * k, py - 84 * k - p * 70 * k, 30 * k, { rot: 0.5 + Math.sin(time * 1.6) * 0.3 });   // 벗겨진 모자
  fx.draw(g, undefined, undefined, k); vignette(g, w, h, 0.5 + p * 0.5);
  if (p > 0.9) box(g, -20, 0, w + 40, h, `rgba(2,4,10,${(p - 0.9) * 10})`);
}
function shore(g, M, w, h, time, k) {
  const wy = Math.round(h * 0.42), gy = Math.round(h * (h < 481 ? 0.66 : 0.73)), on = ease(M.talk ? (M.t - 1) * 1.6 : 0);
  nightSky(g, w, h, wy, k, time, 0.55); nightLake(g, w, h, wy, k, time, 0.28, -200); hands(g, w, gy, wy, k, time, M.pic ? 0 : 3); mist(g, w, wy, k,
    time, 0.2);
  if (M.pic) { g.save(); g.beginPath(); g.rect(-20, wy, w + 40, gy - wy + 8 * k); g.clip(); g.globalAlpha = on; vision(g, M, w, wy, gy, k, time); g.restore();
    fade(g, -20, wy - 40 * k, w + 40, 80 * k, 'rgba(46,64,82,0)', `rgba(46,64,82,${on * 0.55})`, `rgba(46,64,82,${on})`,
      `rgba(46,64,82,${on * 0.55})`, 'rgba(46,64,82,0)'); mist(g, w, wy + 8 * k, k, time, 0.3 * on); }
  earth(g, -20, w + 20, gy + 20 * k, h + 20, -130 * k, 0.9 * k);
  g.globalCompositeOperation = 'multiply'; fade(g, -20, gy - 14 * k, w + 40, 40 * k, '#ffffff',
    '#5d6a8c'); box(g, -20, gy + 26 * k, w + 40, h, '#5d6a8c'); g.globalCompositeOperation = 'source-over';
  fade(g, -20, gy + 30 * k, w + 40, h - gy, 'rgba(4,6,12,0)', 'rgba(4,6,12,.9)');
  const bx = w * 0.33, by = gy + 8 * k + Math.sin(time * 1.3) * 5 * k, me = w * 0.67;
  glow(g, bx, by - 80 * k, 170 * k, '160,210,225', 0.38); put(g, 'boatman', bx + 14 * k, by, 176 * k, { rot: Math.sin(time * 0.9) * 0.02 });
  for (const d of [-26, -12]) glow(g, bx + d * k + 2 * k, by - 133 * k, 9 * k, '230,250,255', 0.55 + Math.sin(time * 2) * 0.2);
  oval(g, me, gy + 15 * k, 32 * k, 6 * k, 'rgba(0,0,0,.5)'); put(g, 'hero_wet', me, gy + 16 * k, 86 * k, { flip: true, rot: Math.sin(time * 19) * 0.008 });
  for (let i = 0; i < 5; i++) slab(g, me + (i * 13 - 27) * k, gy + (((time * 40 + i * 11) % 30) - 20) * k, 2.4, 6 * k, 1, 'rgba(190,220,255,.6)');
  reeds(g, w, h, k * 0.8, time); vignette(g, w, h, 0.6);
}
function vision(g, M, w, wy, gy, k, time) {   // 물에 비친 옛일
  const mid = (wy + gy) / 2, wave = (i) => Math.sin(time * 1.6 + i) * 3 * k, span = Math.min(w, 860 * k), x0 = (w - span) / 2, c = w / 2, deep = gy - wy;
  if (M.pic === 'lord') {
    glow(g, c, mid, span * 0.5, '255,214,120', 0.34);
    for (let i = 0; i < 12; i++) fish(g, ['ingeo', 'bungeo', 'dalbit'][i % 3], x0 + ((seedy(i) * span - time * 30) % span + span) % span,
      wy + deep * (0.15 + 0.75 * seedy(i + 20)), 10 * k, false, time * 8 + i);
    fish(g, 'juin', c - span * 0.02, mid + wave(1) - 6 * k, Math.min(span * 0.1, deep * 0.3), false, time * 3); return;
  }
  const red = M.pic === 'feast', flood = M.pic === 'flood', 
    // 마을: [자리, 크기, 물에 잠긴 집, 뒤집기]. 큰 집 하나에 작은 집이 둘, 사이가 비어 있다
    homes = [[0.17, 1, 'house1', false], [0.87, 0.74, 'house3', true], [w < 600 ? 0.6 : 0.66, 0.44, 'house2', false]];
  const tint = flood ? '6,22,40' : red ? '60,4,6' : '40,24,8'; fade(g, -20, wy, w + 40, deep + 20, `rgba(${tint},0)`, `rgba(${tint},.5)`,
    `rgba(${tint},.55)`);
  glow(g, c, gy, span * 0.6, red ? '255,60,40' : flood ? '60,130,170' : '255,190,96', red ? 0.55 : 0.45);
  for (let i = homes.length - 1; i >= 0; i--) {
    const [at, z, old, flip] = homes[i], x = x0 + span * at + wave(i), s = Math.min(deep * 0.86, 150 * k) * z, lit = flood ? (M.t - 1.4) * 1.5 < i : true;
    if (red && Math.abs(x - c) < span * 0.12) continue;
    if (flood) house(g, old, x, gy + 4 * k, s, time, lit ? 1 : 0, false, 1, flip); else house(g, 'spring', x, gy + 4 * k, s, time, 1, false, 1, flip);
  }
  if (red) {   // 잔칫상: 붉은 천으로 덮여 무엇인지 보이지 않는다
    g.globalCompositeOperation = 'multiply'; fade(g, -20, wy, w + 40, deep + 20, '#ffffff', '#d0605a', '#c04a42', '#b8443c');
      g.globalCompositeOperation = 'source-over';
    const s = Math.min(deep * 0.74, 150 * k); glow(g, c, gy - s * 0.5, s * 1.3, '255,206,120', 0.5); put(g, 'table', c, gy + 2 * k, s);
    for (const d of [-0.62, 0.62]) glow(g, c + d * s, gy - s * 0.86, s * (0.3 + Math.sin(time * 9 + d) * 0.02), '255,220,140', 0.7);
  } else if (!flood) for (let i = 0; i < 22; i++) { const x = x0 + seedy(i + 60) * span, y = wy + deep * (0.08 + 0.5 * seedy(i + 80)) + wave(i);
    glow(g, x, y, 13 * k, '255,206,110', 0.7);
    circ(g, x, y, 2.6 * k, '#fff0c0'); }
  else {   // 물이 집을 덮으며 차오른다
    const y = gy - deep * 0.8 * ease((M.t - 1) * 0.3); fade(g, -20, y, w + 40, gy - y + 20, 'rgba(70,140,170,.5)', 'rgba(10,40,66,.55)');
    for (let i = 0; i < 34; i++) { const l = (16 + seedy(i + 5) * 46) * k, x = ((seedy(i) * (w + 80) + time * (8 + i % 5 * 4)) % (w + 80)) - 40,
      d = seedy(i + 40) ** 2 * (gy - y) * 0.7;
      slab(g, x, y + d + Math.sin(time * 1.6 + x * 0.02) * 2.4 * k,
        l, (1 + seedy(i + 20) * 1.8) * k, 2, `rgba(190,232,245,${0.12 + seedy(i + 60) * 0.34})`); }
  }
}
