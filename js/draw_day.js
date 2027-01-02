// 낮 그리기: 물가를 옆에서 본다. 채집 놀이의 표시와 상점도 여기서 그린다
import { orb } from './keep.js';
import { DAY, GATHER } from './rules.js';
import { pier } from './stage.js';
import { bowl, kneading } from './draw_dough.js';
import { box, buoy, circ, ease, glow, oval, put, seedy, slab, tent, text } from './shapes.js';
import { doll } from './doll.js';
import { dayGround, dusk, mist, vignette } from './scene.js';
import { dyed, front, haze, shore } from './draw_shore.js';

const NAMES = { worm: '땅 파기', berry: '흔들기', fly: '반딧불이', shoe: '고무신', shop: '상점', dive: '잠수', dock: '밤낚시 시작', clue: '살펴보기',
  bowl: '떡밥 만들기' };
const LIFT = { fly: 122, dock: 96, dive: 96, trap: 96, shop: 178, berry: 104, worm: 92, shoe: 92, clue: 100, bowl: 74 };
const FOOT = 16;   // 발이 닿는 높이(물가 기준)
// 물가의 나무. 한 화면에 주인공은 하나다: 버들, 얼굴 나무(상점), 당산나무, 소나무. 잎 없는 나무는 당산나무 하나뿐이다
const TREES = [[40, 'willow', 236], [520, 'tree1', 226], [1330, 'dy_shrine', 286], [2010, 'dy_pine', 282]], HERO = ['dy_shrine', 'dy_pine'];
const IDOLS = [[930, 'cairn', 62], [1140, 'totem', 104], [1482, 'dy_totem', 90], [2212, 'dy_jar', 46]];   // 당산나무를 지키는 장승 한 쌍, 돌탑, 장독: 꾸밈일 뿐이다
export function drawDay(g, S, w, h, time, fx) {
  const M = S.M, t = M.t / M.len, k = Math.max(0.85, Math.min(1.35, h / 640)), gy = Math.round(h * (h < 480 ? 0.63 : 0.66));
  const half = w / 2 / k, cam = w / k >= DAY.width ? DAY.width / 2 : Math.max(half, Math.min(DAY.width - half, M.x)), X = (x) => (x - cam) * k + w / 2;
  const seen = (x, more = 170) => x > -more * k && x < w + more * k, Y = (y) => gy + y * k, foot = gy + FOOT * k, tall = 74 * k;
  shore(g, w, h, gy, k, t, cam, time); fx.haze = haze(h, k, gy, t);
  mist(g, w, gy - 62 * k, k, time, 0.05 + t * 0.07);
  for (const [x, n, s] of TREES) if (seen(X(x), 220)) {
    if (HERO.includes(n)) orb(g, X(x), foot - s * 0.56 * k, 205 * k, 164 * k, t < 0.6 ? '244,234,196' : '214,190,196', 0.42 * (1 - t * 0.6));   // 주인공 뒤로 고이는 빛
    oval(g, X(x), foot - 6 * k, 62 * k, 8 * k, 'rgba(0,0,0,.28)');
    put(g, n, X(x), foot, s * k, { rot: Math.sin(time * 0.6 + x) * 0.008, flip: x % 3 === 1 }); }
  if (seen(X(150), 320)) pier(g, w, h, gy - 16 * k, k, X(262), X(6));
  if (S.bag.set) buoy(g, X(DAY.trap) + 30 * k, gy - 22 * k, k, time, M.ready(), S.bag.set.guest);
  tent(g, X(64), gy - 14 * k, 104 * k);
  for (const [x, n, s] of IDOLS) if (seen(X(x))) put(g, n, X(x), foot - 3 * k, s * k, { flip: x % 2 > 0 });
  dayGround(g, w, h, gy, k, cam, X);
  events(S, fx);
  for (const o of M.things) { const x = X(o.x); if ((o.left || o.shook || o.type === 'clue' || o.type === 'bowl') && seen(x)) thing(g, o, x, foot, k,
    time, M, S); }
  for (const d of M.drops) if (d.wait <= 0) {
    oval(g, X(d.to), Y(19), GATHER.berry.catch * 0.6 * k, 5 * k, 'rgba(255,214,150,.4)'); oval(g, X(d.to), Y(19), GATHER.berry.catch * 0.3 * k,
      2.5 * k, 'rgba(60,10,14,.5)');
    put(g, 'berry', X(d.x), Y(20 - d.y), 25 * k, { rot: time * 3 + d.n });
  }
  if (M.mate != null) doll(g, 'keeper', X(M.mate), foot, tall * 1.03, {
    walk: M.mateGo ? { beat: 0.36, pace: DAY.speed * k, sum: time, hold: 0.12 } : null, dir: M.x < M.mate ? -1 : 1, breathe: time });
  const me = () => doll(g, 'hero', X(M.x), foot + 3 * k, tall, { walk: M.moving ? { beat: 0.36, pace: DAY.speed * k, sum: M.walk } : null, dir: M.dir,
    breathe: time });
  me();
  if (M.drops.length) put(g, 'basket', X(M.x), Y(4), 34 * k);
  if (M.swing > 0) net(g, X(M.x) + M.dir * 12 * k, Y(-16), k, M.swing / 0.25, M.dir);
  for (let i = 0; i < 17; i++) {   // 발 앞의 풀: 몇 포기씩 모이고, 사이는 비어 있다
    const big = i % 3 === 1 && i % 2, n = big ? 'grass2' : 'grass', s = (15 + seedy(i + 40) ** 2 * 26) * (big ? 1.5 : 1) * k,
      x = X(60 + (i / 3 | 0) * 405 + seedy((i / 3 | 0) + 70) * 190 + (i % 3) * (20 + seedy(i) * 34));
    if (seen(x)) put(g, n, x, gy + (30 + seedy(i + 9) * 10) * k, s, { flip: seedy(i + 20) > 0.5, rot: Math.sin(time * 1.1 + i) * 0.05 });
  }
  front(g, w, h, gy, k, cam, time);
  dusk(g, w, h, t);
  const late = ease((t - 0.62) / 0.2); if (late > 0) {
    g.globalAlpha = late; for (const o of M.things) if (SIGNS[o.type] && seen(X(o.x))) {
      // 팻말도 등불을 받아 또렷하다
      orb(g, X(o.x), foot - (o.type === 'dock' ? 56 : 14) * k, 66 * k, 40 * k, '255,190,110', 0.4 * late);
      SIGNS[o.type](g, X(o.x), foot, k); }
    g.globalAlpha = 1; carry(g, X(M.x), foot, k, M, late, time, me);
  }
  for (const o of M.things) if (o.type === 'fly' && o.left && M.dusk() && seen(X(o.x))) firefly(g, X(o.x), Y(-52 - Math.sin(o.wave * 2) * 10), k,
    M.lit(o), o.wave);
  if (t > 0.62 && seen(X(DAY.shop))) glow(g, X(DAY.shop) + 30 * k, Y(-72), 150 * k, '255,186,96', (t - 0.62) * 1.5);
  fx.draw(g, X, Y, k);
  if (M.dough) kneading(g, M, w, X(M.x), Y(-132), k, time);
  if (M.dig) gauge(g, X(M.dig.o.x), Y(-98), k, M.dig.p);
  vignette(g, w, h, 0.34 + t * 0.3);
  // 말 거는 글은 어둠보다 위에 그린다. 해가 져도 낮처럼 또렷하다
  if (M.near && !M.talk && M.near.type !== 'npc') {
    const n = M.near, trap = !S.bag.set ? '통발 던지기' : M.ready() ? '통발 건지기' : '아직 이르다', y = gy - (LIFT[n.type] || 96) * k,
      s = n.type === 'fly' ? (M.lit(n) ? '지금!' : '빛날 때까지…') : n.type === 'trap' ? trap : NAMES[n.type];
    tag(g, s, X(n.x), y, n.type === 'fly' && !M.lit(n) ? '#c9d2dc' : '#fff3cf');
  }
  const bw = Math.min(220, w * 0.4), on = Math.max(8, bw * (1 - t));   // 해 지기까지 남은 시간
  if (M.shop) return X(M.x);
  slab(g, 12, 68, bw + 4, 13, 7, 'rgba(8,7,10,.8)'); slab(g, 14, 70, on, 9, 5, t > 0.85 ? '#e0654a' : '#e0b04e'); slab(g, 17, 71.5, Math.max(2,
    on - 6), 2.5, 1,
    'rgba(255,255,255,.4)');
  return X(M.x);
}
const SIGNS = {   // 글이 적힌 팻말 둘. 어두워지면 어둠 위에 한 번 더 그린다
  dock(g, x, y, k) { put(g, 'plank', x, y - 44 * k, 36 * k); text(g, '밤낚시', x, y - 54 * k, 16 * k, '#ffe2a2'); },
  shop(g, x, y, k) { put(g, 'plank', x, y - 2.7 * k, 34 * k); text(g, '상점', x, y - 12.5 * k, 17 * k, '#ffe2a2'); },
};
// 해가 기울면 등불을 하나 든다: 둘레가 따뜻해지고, 나는 푸른 어둠에서 도로 떠오른다
function carry(g, x, foot, k, M, late, time, me) {
  const f = 1 + Math.sin(time * 9) * 0.03 + Math.sin(time * 23) * 0.015, side = x + M.dir * 27 * k, y = foot - 17 * k;
  orb(g, x, foot - 36 * k, 118 * k * f, 104 * k * f, '255,186,104', 0.6 * late);
    orb(g, x + M.dir * 8 * k, foot - 1 * k, 92 * k * f, 13 * k, '255,200,120', 0.5 * late);
  g.globalAlpha = 0.95 * late; me(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 * late; me();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  put(g, 'lantern', side, y + 12 * k, 25 * k, { a: late, rot: Math.sin(time * 3 + x / 30) * 0.06 });
    orb(g, side, y + 1 * k, 24 * k * f, 24 * k * f, '255,214,130', 0.75 * late);
}
function events(S, fx) {   // 규칙이 알려 준 일을 튀는 조각으로 바꾼다. 자리는 걸음 단위, 위가 음수
  for (const e of S.fx.splice(0)) {
    if (e.name === 'dug') {
      fx.burst(e.x, 8, e.n ? 18 : 8, { c: '#6b4a30', up: e.n === 2 ? 300 : 210, r: 4.5, square: true }); if (e.n) fx.burst(e.x, 0, e.n * 3, {
        c: '#f0a59a', up: 260, r: 4 });
      fx.word(e.x, -108, e.n === 2 ? '딱 맞았다! +2' : e.n ? '+1' : '헛손질', e.n === 2 ? '#ffe27a' : e.n ? '#ffffff' : '#c9d2dc', e.n === 2 ? 24 : 20);
        fx.punch = e.n * 0.5;
    } else if (e.name === 'trap') { fx.burst(e.x, -14, e.n ? 26 : 14, { up: 280, wide: 90, r: 3.4 }); fx.punch = 0.6; }
    else if (e.name === 'knead') { fx.punch = e.ok ? 0.7 : 0.2; }
    else if (e.name === 'bush') fx.burst(e.x, -20, 22, { c: '#5c9150', up: 230, wide: 130, r: 4, fall: 380, life: 1.1, square: true });
    else if (e.name === 'berry') {
      fx.burst(e.x, -e.y, 8, { c: '#ff7a7a', up: 170, r: 3.5 }); fx.word(e.x, -e.y - 12, e.all ? '모두 받았다! +2' : `+1${e.n > 1 ? ' ×' + e.n : ''}`,
        e.all ? '#ffe27a' : '#ffffff', e.all ? 24 : 20);
      if (e.all) fx.punch = 1;
    } else if (e.name === 'splat') fx.burst(e.x, 14, 8, { c: '#c33a44', up: 90, wide: 60, r: 3 });
    else if (e.name === 'glow') { fx.burst(e.x, -52, 16, { c: '#e9ff9a', up: 150, wide: 110, r: 3, fall: 120, life: 1.2 }); fx.word(e.x, -76, '+1',
      '#e9ff9a', 22); fx.punch = 0.5; }
    else if (e.name === 'bottle') { fx.burst(e.x, 4, 9, { c: '#c8fff0', up: 170, r: 2.5 }); fx.word(e.x, -34, '빈 병', '#c8fff0', 18); }
  }
}
function tag(g, s, x, y, c) {
  const l = [...s].length * 16 + 26; slab(g, x - l / 2 - 2, y - 22, l + 4, 33, 9, '#0b0a0d'); slab(g, x - l / 2, y - 20, l, 29, 8, '#3a2f2a');
  slab(g, x - l / 2 + 3, y - 18, l - 6, 3, 2, 'rgba(255,240,210,.16)'); text(g, s, x, y, 16, c);
}
function gauge(g, x, y, k, p) {   // 땅파기: 가운데 초록에서 찌른다
  const l = 66 * k, b = GATHER.dig.best * l, m = GATHER.dig.good * l;
  slab(g, x - l - 9, y - 7, l * 2 + 18, 30, 10, '#0b0a0d'); slab(g, x - l - 6, y - 4, l * 2 + 12, 24, 8, '#4a3a30'); slab(g, x - l, y, l * 2, 16, 4,
    '#2a2024');
  box(g, x - m, y, m * 2, 16, '#a9793a'); box(g, x - b, y, b * 2, 16, '#7fb04e'); box(g, x - l, y, l * 2, 4, 'rgba(0,0,0,.28)');
  slab(g, x + p * l - 6, y - 9, 12, 34, 5, '#0b0a0d'); slab(g, x + p * l - 4, y - 7, 8, 30, 4, '#f6ecd6');
}
function net(g, x, y, k, p, dir) {
  const a = -2.2 + (1 - p) * 2.6; put(g, 'net', x, y, 84 * k, { rot: Math.atan2(dir * Math.cos(a), -Math.sin(a)) });
}
function firefly(g, x, y, k, on, wave) {
  if (on) glow(g, x, y, 52 * k, '214,255,120', 0.8);
  put(g, 'firefly', x, y, (on ? 21 : 17) * k, { ay: 0.5, flip: Math.sin(wave * 0.9) < 0, rot: Math.sin(wave * 5) * 0.1, a: on ? 1 : 0.72 });
    if (on) glow(g, x, y + 2 * k, 13 * k, '246,255,190', 0.8);
}
export function spark(g, x, y, r, c = '#fffbe0') {   // 네 갈래로 반짝이는 별
  g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.2 : r; g.lineTo(x + Math.cos(a) * q,
    y + Math.sin(a) * q); } g.fill();
}
// 같은 그림이 거듭 보이지 않게 자리마다 크기와 좌우와 빛깔을 달리한다. 누르는 자리는 그대로다
const TWIST = [[1, 1, '#000000', 0], [0.86, -1, '#8a3c1c', 0.2], [1.13, -1, '#2c3a4c', 0.24], [0.93, 1, '#7a7434', 0.2], [1.06, -1, '#5a2c40', 0.18]];
const twist = (o) => TWIST[(parseInt(o.id.replace(/\D/g, ''), 10) || 0) % TWIST.length];
function thing(g, o, x, y, k, time, M, S) {   // y는 땅
  if (o.type === 'worm') {
    const jog = M.dig?.o === o ? Math.sin(time * 30) * 1.5 * k : 0, [size, way, c, deep] = twist(o);
    for (let i = 0; i < o.left; i++) put(g, 'worm', x + (i * 20 - 12) * way * k + jog, y - (20 * size + Math.sin(time * 4 + i * 2) * 3) * k, 9 * k,
      { rot: (1.1 - i * 0.5) * way + Math.sin(time * 3 + i) * 0.15, flip: way < 0, ax: 0.8, ay: 0.5 });
    dyed(g, 'mound', x + jog, y + 10 * k, 38 * size * k, c, deep, { flip: way < 0 });
  }
  if (o.type === 'berry') {
    const s = o.shook && M.drops.some((d) => d.o === o) ? Math.sin(time * 34) * 0.07 : Math.sin(time * 1.1 + o.x) * 0.015, [size, way, c, deep] = twist(o);
    oval(g, x, y + 2 * k, 40 * size * k, 6 * k, 'rgba(0,0,0,.35)');
    dyed(g, o.shook ? 'bush0' : 'bush', x, y + 5 * k, 84 * size * k, c, deep, { rot: s, flip: way < 0 });
  }
  if (o.type === 'shoe') {
    const a = 0.5 + Math.sin(time * 5) * 0.5;
    glow(g, x, y - 4 * k, 44 * k, '255,255,230', 0.4 * a); put(g, 'shoe', x, y + 5 * k, 20 * k); spark(g, x + 14 * k, y - 14 * k, 9 * a * k);
  }
  if (o.type === 'bottle') {
    const a = Math.max(0, Math.sin(time * 3 + o.x));
    oval(g, x, y + 6 * k, 11 * k, 3 * k, 'rgba(0,0,0,.35)'); put(g, 'bottle', x, y + 8 * k, 34 * k, { rot: 0.12 }); if (a > 0.4) spark(g, x + 9 * k,
      y - 24 * k, 9 * a * k);
  }
  if (o.type === 'bowl') bowl(g, x, y, k, S.bag);
  if (o.type === 'clue' && S.bag.story.joined) relic(g, o.clue, x, y, k, o.left ? time : null);
  if (o.type === 'shop') stall(g, x, y, k, time, S, M);
  if (o.type === 'dock') {   // 배 타는 곳의 팻말
    g.fillStyle = '#2a1a10'; g.fillRect(x - 4 * k, y - 62 * k, 8 * k, 64 * k); g.fillStyle = '#6b4a2c'; g.fillRect(x - 2 * k, y - 62 * k, 4 * k, 62 * k);
    SIGNS.dock(g, x, y, k);
  }
  if (o.type === 'npc') {
    const child = o.ask === 'shoe', s = (child ? 60 : 86) * k, fy = y - 4 * k + Math.sin(time * 1.6) * 4 * k;   // 발이 없이 떠 있다
    glow(g, x, fy - s * 0.5, s * 0.95, '190,222,244', 0.42); put(g, child ? 'child' : 'grandpa', x, fy, s, { a: 0.9, rot: Math.sin(time * 1.1) * 0.03 });
    if (!S.bag.asked[o.ask] || (child && M.shoe)) mark(g, x, fy - s - 4 * k, time);
    if (child && !(S.bag.asked.shoe && M.shoe)) put(g, 'shoe', x - 16 * k, y + 8 * k, 13 * k);
  }
}
function relic(g, i, x, y, k, time) {   // 옛 마을의 물건 셋: 비석, 비늘, 칼
  const a = time == null ? 0 : 0.5 + Math.sin(time * 3 + i) * 0.5, [n, s, rot] = [['stele', 74, -0.06], ['scale', 44, 0.5], ['knife', 19, -0.16]][i];
  if (time != null) glow(g, x, y - s * 0.4 * k, 62 * k, '255,236,170', 0.3 + 0.3 * a);
  oval(g, x, y + 4 * k, 32 * k, 5 * k, 'rgba(0,0,0,.35)'); put(g, n, x, y + (i === 2 ? 2 : 7) * k, s * k, { rot });
  if (time != null) { spark(g, x + 20 * k, y - (s * 0.7 + 8) * k, 11 * a * k); spark(g, x - 18 * k, y - s * 0.4 * k, 8 * (1 - a) * k); }
}
function mark(g, x, y, time) { const b = Math.abs(Math.sin(time * 3)) * 5; text(g, '!', x, y - b, 32, '#ffd75e'); }
function stall(g, x, y, k, time, S, M) {   // 상점: 계산대 뒤에 아저씨가 서 있다
  const s = 178 * k, base = y + 8 * k; oval(g, x, base - 2 * k, 84 * k, 8 * k, 'rgba(0,0,0,.4)'); put(g, 'stall', x, base, s);
  if (M.mate == null) doll(g, 'keeper', x + 4 * k, base - s * 0.3, 62 * k, { dir: M.x < DAY.shop ? -1 : 1, shadow: false, breathe: time });
  put(g, 'stall', x, base, s, { part: [0, 0.655, 1, 0.345] });
  for (const [d, n, q] of [[-50, 'berry', 15], [-36, 'berry', 13], [44, 'bottle', 24]]) put(g, n, x + d * k, base - s * 0.335, q * k);
  SIGNS.shop(g, x, y, k);
  glow(g, x + s * 0.27, base - s * 0.56, 34 * k, '255,200,110', 0.35 + Math.sin(time * 6) * 0.04);
  if (S.bag.haul.length || S.bag.bottles || (M.day === 3 && S.bag.story.met && !S.bag.story.joined)) mark(g, x, base - s - 4 * k, time);
}
