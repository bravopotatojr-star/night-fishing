// 여행지의 마을 그리기: 그림 두 장을 이은 길을 걷는다. 물가로 갈수록 저녁이 깊어지고 등불이 켜진다. 규칙은 village.js
import { cover, has, loaded, page, put, shown } from './art.js';
import { SPOTS } from './atlas.js';
import { doll } from './doll.js';
import { bowl, kneading } from './draw_dough.js';
import { dyed } from './draw_shore.js';
import { keep, orb } from './keep.js';
import { DAY } from './rules.js';
import { mist, vignette } from './scene.js';
import { box, circ, ease, fade, oval, seedy, slab, text } from './shapes.js';
import { LOCAL, wear } from './stage.js';

const WIDE = 1500, SHOP = 180, NAMES = { man: '말 걸기', kin: '말 걸기', catch: '미끼 줍기', stall: '가게', bowl: '떡밥 만들기', shore: '낚시하러 가기' };
// 그림의 자리. 물가 그림(860)은 안쪽 길 그림의 0.70부터 겹친다. U는 그림 한 점이 걸음 몇인가, SOLE은 그림에서 발 딛는 높이
const PIC = [1462, 506], FROM = 602, U = WIDE / PIC[0], SOLE = 0.86 * PIC[1];
// 곳마다: join 이음새 앞 물건의 [자리, 키], lamps 길의 등불 [자리, 키, 그림], spots 그림 속 불빛 [x, y, 크기](그림의 점), front 앞 어둠에 선 것 [자리, 그림, 키],
// stir 그곳의 작은 움직임, tall 사람의 키(man, kin)
const SETS = {
  tm: { join: [722, 168], lamps: [[1008, 34, 'lantern'], [1300, 34, 'lantern']], spots: [[834, 276, 120]],
    front: [[170, 'grass', 46], [610, 'tm_rock', 44], [1130, 'grass', 52], [1475, 'grass', 40]], stir: smoke, bloom: ['#e9d9ef', '#c9a2d8', '#f2e6c8'],
      tall: [82, 68] },
  nl: { join: [676, 196], lamps: [[1008, 38, 'nl_lamp'], [1290, 38, 'nl_lamp']], spots: [],
    front: [[90, 'grass', 44], [505, 'grass', 48], [1000, 'nl_rock', 46], [1440, 'grass', 46]], stir: birds, bloom: ['#f2c14e', '#f0e6d8', '#e88a6a'],
      tall: [82, 86] },
};
const PLAIN = { bloom: ['#e8d5c0', '#d8a8b8'], join: null, lamps: [[1008, 34, 'lantern'], [1300, 34, 'lantern']], spots: [], front: [], stir: null,
  tall: [82, 78] };
let lift = 0, seen = null, last = 0, neat = 0;   // 가로 화면에서 말하는 동안 화면을 살짝 들어 글 상자를 비킨다

export function drawVillage(g, S, w, h, time, fx) {
  const M = S.M, p = LOCAL(M.to), set = SETS[p] || PLAIN;
  if (loaded() && !shown(`${p}_town`)) { box(g, -20, -20, w + 40, h + 40, '#080a10'); return w / 2; }   // 그곳의 장을 푸는 잠깐은 어둡게 둔다
  const low = h <= 480, tall = h > w, want = low ? h / 440 : tall ? Math.min(1.25, w / 350) : Math.min(1.6, h / 520), c = Math.max(0.8, want, w / 1470);
  if (seen !== M) { seen = M; lift = 0; last = time; neat = M.clean || 0; }
  lift += ((low && M.talk ? 1 : 0) - lift) * Math.min(1, Math.max(0, time - last) * 6);
    neat += ((M.clean || 0) - neat) * Math.min(1, Math.max(0, time - last) * 1.6); last = time;
  const gy = Math.round(h * (low ? 0.735 : tall ? 0.66 : 0.775) - lift * h * 0.125), half = (w / 2 + 8) / c, cam = Math.max(half, Math.min(WIDE - half, M.x)),
    X = (x) => (x - cam) * c + w / 2, Y = (y) => gy + y * c, me = X(M.x), dark = ease((M.x - 200) / 1000), on = (x,
      more = 120) => x > -more * c && x < w + more * c;
  const s = U * c, left = X(0), top = gy - SOLE * s, end = top + PIC[1] * s, at = (x, y) => [left + x * s, top + y * s];   // 그림의 점을 화면으로
  ground(g, w, h, p, left, top, end, s);
  set.stir?.(g, at, s, time, 0);
  const join = set.join && has(`${p}_join`) && set.join;
  if (join && on(X(join[0]))) { oval(g, X(join[0]), Y(-7), 34 * c, 5 * c, 'rgba(0,0,0,.36)');
    put(g, `${p}_join`, X(join[0]), Y(-4), join[1] * c, { rot: Math.sin(time * 0.7) * 0.006 }); }
  box(g, -20, -20, w + 40, h + 40, `rgba(6,10,30,${0.3 * dark})`);   // 물가로 갈수록 깊어지는 저녁
  for (const [x, y, r] of set.spots) { const [a, b] = at(x, y); if (a > -r * 2 * s && a < w + r * 2 * s) orb(g, a, b, r * s, r * s, '255,190,104',
    (0.2 + 0.22 * dark) * (1 + Math.sin(time * 5 + x) * 0.04)); }
  tidy(g, w, X, Y, c, time, set, neat, 0);
  for (const [x, size, n] of set.lamps) if (on(X(x))) lamp(g, X(x), Y(-10), size * c, n, ease((M.x - x + 330) / 190), time, c, x);
  for (const o of M.things) if (on(X(o.x))) thing(g, o, X(o.x), Y, c, p, set, M, S, time);
  orb(g, me, Y(-34), 104 * c, 92 * c, '255,190,112', 0.16 + 0.26 * dark);   // 내가 든 불빛
  doll(g, 'hero', me, Y(5), 68 * c, { breathe: time, wear: wear(M.to, 'me'), dir: M.dir, walk: M.moving ? { beat: 0.36, pace: DAY.speed * c,
    sum: M.walk } : null });
  set.stir?.(g, at, s, time, 1); tidy(g, w, X, Y, c, time, set, neat, 1);
  front(g, w, h, gy, c, cam, time, set);
  if (fx) { events(S, fx); fx.draw(g, X, Y, c); }
  if (M.dough) kneading(g, M, w, low ? me - 220 : me, Y(-132), c, time);
  vignette(g, w, h, 0.42 + 0.1 * dark);
  if (M.near && !M.talk && !M.shop && !M.dough) tag(g, NAMES[M.near.type], X(M.near.x), Y(-height(M.near, set)), w);
  title(g, M, w, h);
  return me;
}
// 두 장을 이어 한 장으로 만들어 둔다. 겹치는 끝에서 서로 스며들고, 안쪽 길에는 지는 해의 빛이, 물가에는 밤의 푸른 빛이 더 얹힌다
// 점을 읽고 고치는 일은 기억 장치 쪽 종이에서 한다. 그래픽 칩에서 되읽으면 들어설 때 얼어붙는다
function sew(to, p) {
  const c = document.createElement('canvas'); [c.width, c.height] = PIC; const q = c.getContext('2d', { willReadFrequently: true });
  const a = SPOTS[`${p}_town`], b = SPOTS[`${p}_town2`], im = page(a[7]), high = PIC[1], cut = b[2] - 2, melt = cut - FROM;
  q.drawImage(im, b[0], b[1], cut, b[3], 0, 0, cut, high); const one = q.getImageData(0, 0, cut, high);
  q.drawImage(im, a[0], a[1], a[2], a[3], FROM, 0, 860, high); const two = q.getImageData(FROM, 0, melt, high), A = one.data, B = two.data, off = [];
  for (let y = 0; y < high; y++) { const d = [0, 0, 0];   // 겹치는 데의 빛깔 차이를 줄마다 잰다
    for (let x = 0; x < melt; x++) for (let n = 0; n < 3; n++) d[n] += (B[(y * melt + x) * 4 + n] - A[(y * cut + FROM + x) * 4 + n]) / melt; off.push(d); }
  for (let y = 0; y < high; y++) { const d = [0, 0, 0]; let m = 0;
    for (let v = Math.max(0, y - 14); v <= Math.min(high - 1, y + 14); v++, m++) for (let n = 0; n < 3; n++) d[n] += off[v][n];
    for (let x = 0; x < cut; x++) { const o = (y * cut + x) * 4, near = (x / cut) ** 2, mine = Math.min(1, (cut - x) / melt);
        // 이음새로 갈수록 저쪽 빛깔에 맞추고, 끝에서 스며든다
      for (let n = 0; n < 3; n++) { A[o + n] += Math.max(-36, Math.min(36, d[n] / m)) * near;
        if (mine < 1) A[o + n] = A[o + n] * mine + B[(y * melt + x - FROM) * 4 + n] * (1 - mine); } } }
  q.putImageData(one, 0, 0); stars(q, p.charCodeAt(0) * 31 + p.charCodeAt(1) * 7);
  q.globalCompositeOperation = 'soft-light'; const l = q.createLinearGradient(0, 0, PIC[0], 0);
  l.addColorStop(0, 'rgba(255,150,84,.5)'); l.addColorStop(0.42, 'rgba(255,150,90,.2)'); l.addColorStop(0.7, 'rgba(70,90,170,.1)');
  l.addColorStop(1, 'rgba(50,80,180,.3)'); q.fillStyle = l; q.fillRect(0, 0, ...PIC); q.globalCompositeOperation = 'source-over';
  to.drawImage(c, 0, 0); c.width = c.height = 1;
}
// 빈 하늘에만 별을 박는다: 둘레가 고르게 푸른 점에만. 물가 쪽 하늘일수록 많다
function stars(q, z) {
  const d = q.getImageData(0, 0, PIC[0], 230).data, blue = (x, y) => { const o = (Math.round(y) * PIC[0] + Math.round(x)) * 4;
    return [d[o + 2] - d[o], d[o] + d[o + 1] + d[o + 2]]; };
  for (let i = z; i < z + 260; i++) {
    const x = 12 + seedy(i + 400) ** 0.7 * (PIC[0] - 24), y = 8 + seedy(i + 800) ** 1.3 * 210, [b, sum] = blue(x, y); if (b < 14) continue;
    if ([[-9, 0], [9, 0], [0, -7], [0, 7], [-6, 5], [6, 5]].some(([u, v]) => { const z = blue(x + u, y + v); return z[0] < 14 || Math.abs(z[1] - sum) > 16;
      })) continue;
    const big = seedy(i + 30) ** 4; if (big > 0.3) orb(q, x, y, 5, 5, '190,214,255', 0.4);
      circ(q, x, y, 0.5 + big * 0.9, `rgba(226,234,255,${(0.25 + big * 0.6) * (1 - y / 260)})`);
  }
}
function ground(g, w, h, p, left, top, end, s) {
  const two = has(`${p}_town2`), ready = two && !!page(SPOTS[`${p}_town2`][7]);
  if (!two || !ready) { cover(g, `${p}_town`, -20, 0, w + 40, end, -left / Math.max(1, PIC[0] * s - w), 1, 1.3); } else {
    const pic = keep('village', p, ...PIC, 1, (q) => sew(q, p)), x0 = Math.max(0, (-20 - left) / s), wide = Math.min(PIC[0] - x0, (w + 40) / s);
    if (top > -20) g.drawImage(pic, x0, 1, wide, 2, left + x0 * s, -20, wide * s, top + 22);   // 그림보다 높은 하늘은 그림의 맨 윗줄을 잇는다
    g.drawImage(pic, x0, 1, wide, PIC[1] - 2, left + x0 * s, top, wide * s, PIC[1] * s);
  }
  if (top > 0) fade(g, -20, -20, w + 40, top + 90 * s, 'rgba(5,8,18,.7)', 'rgba(5,8,18,0)');
  fade(g, -20, end - 52 * s, w + 40, 53 * s, 'rgba(9,10,14,0)', 'rgba(9,10,14,1)'); box(g, -20, end, w + 40, Math.max(0, h - end + 20), '#090a0e');
}
function lamp(g, x, y, size, n, lit, time, c, seed) {   // 다가가면 켜지는 등불
  const f = 1 + Math.sin(time * 8 + seed) * 0.03; oval(g, x, y, size * 0.4, 3 * c, 'rgba(0,0,0,.4)');
  if (lit > 0) { orb(g, x, y - size * 0.5, 96 * c * f, 84 * c * f, '255,184,96', 0.5 * lit);
    orb(g, x, y + 2 * c, 80 * c * f, 13 * c, '255,200,120', 0.45 * lit); }
  put(g, n, x, y + 2 * c, size); if (lit > 0) orb(g, x, y - size * 0.42, size * 0.7 * f, size * 0.7 * f, '255,222,150', 0.7 * lit);
}
const height = (o, set) => ({ man: set.tall[0] + 20, kin: set.tall[1] + 20, catch: 62, stall: SHOP + 14, bowl: 74, shore: 100 })[o.type] || 96;
function thing(g, o, x, Y, c, p, set, M, S, time) {
  if (o.type === 'catch') { if (!o.left) return; const n = `${p}_catch`, a = 0.5 + 0.5 * Math.sin(time * 3 + o.x);
    orb(g, x, Y(-16), 46 * c, 34 * c, '255,226,150', 0.22 + 0.16 * a); oval(g, x, Y(2), 20 * c, 4 * c, 'rgba(0,0,0,.42)');
    put(g, has(n) ? n : 'basket', x, Y(4), 34 * c, { flip: o.x > 800 }); return; }
  if (o.type === 'bowl') { bowl(g, x, Y(2), c, S.bag); return; }
  if (o.type === 'shore') { oval(g, x, Y(0), 12 * c, 3 * c, 'rgba(0,0,0,.4)'); box(g, x - 3.5 * c, Y(-60), 7 * c, 62 * c, '#15100d');
    box(g, x - 2 * c, Y(-60), 4 * c, 61 * c, '#6b4a2c'); put(g, 'plank', x, Y(-40), 32 * c); text(g, '밤낚시', x, Y(-49), Math.max(14, 15 * c), '#ffe2a2');
      return; }
  if (o.type === 'junk') { if (!o.left) return; const n = `${p}_junk`; oval(g, x, Y(3), 15 * c, 3.5 * c, 'rgba(0,0,0,.42)');
    put(g, has(n) ? n : 'bottle', x, Y(6), 26 * c, { rot: has(n) ? 0 : 1.2 }); return; }
  if (o.type === 'stall' && has(`${p}_stall`)) { oval(g, x, Y(-3), 72 * c, 7 * c, 'rgba(0,0,0,.4)'); put(g, `${p}_stall`, x, Y(0), SHOP * c);
    orb(g, x, Y(-84), 92 * c, 74 * c, '255,186,100', 0.24 + 0.14 * ease((M.x + 100) / 700)); return; }
  if (o.type !== 'man' && o.type !== 'kin') return;
  const n = has(`${p}_${o.type}`) ? `${p}_${o.type}` : `${p}_man`, t = set.tall[o.type === 'man' ? 0 : 1], b = time * 2 + o.x, away = M.x > o.x + 12,
    nod = M.talk && Math.abs(M.x - o.x) < 90 ? Math.abs(Math.sin(time * 5)) * 2 * c : 0;
  orb(g, x, Y(-t * 0.45), 74 * c, 74 * c, '255,196,120', 0.24); oval(g, x, Y(3), 26 * c, 5 * c, 'rgba(0,0,0,.42)');
  if (o.type === 'kin' && !has(`${p}_kin`)) { doll(g, 'visitor', x, Y(5) - nod, t * c, { breathe: time, wear: `${p}_vis` }); return; }   // 그림이 아직 없는 곳은 다른 사람으로
  put(g, n, x, Y(5) - nod, t * c, { sx: 1 + Math.sin(b) * 0.008, sy: 1 - Math.sin(b) * 0.01, flip: o.type === 'kin' && away });
}
// 길을 치운 만큼 맑아진다: 뿌연 기가 걷히고, 길가에 꽃이 피고(눈 마을은 촛불이 켜지고), 다 치우면 작은 빛이 떠오른다
const BLOOM = [[62, 3], [188, 2], [352, 4], [478, 1], [560, 3], [668, 2], [812, 4], [884, 1], [962, 3], [1118, 4], [1184, 2], [1246, 3], [1344, 1], [1442, 4]];
function tidy(g, w, X, Y, c, time, set, n, near) {
  if (near) { const a = ease((n - 0.7) / 0.3); if (a <= 0) return;
    for (let i = 0; i < 16; i++) { const x = X((seedy(i + 51) * WIDE + Math.sin(time * 0.35 + i * 2) * 26)),
      up = 16 + seedy(i + 77) * 92 + Math.sin(time * 0.6 + i) * 9;
      if (x > -20 && x < w + 20) orb(g, x, Y(-up), 9 * c, 9 * c, set.snow ? '200,228,255' : '255,232,150',
        a * (0.35 + 0.45 * Math.sin(time * 1.7 + i * 1.9) ** 2)); } return; }
  if (n < 0.98) orb(g, w / 2, Y(-6), w * 0.9, 64 * c, '96,88,74', 0.26 * (1 - n));
  if (n > 0.02) orb(g, w / 2, Y(-4), w * 0.8, 74 * c, set.snow ? '190,220,255' : '255,214,140', 0.2 * n);
  for (const [i, [u, many]] of BLOOM.entries()) { const x = X(u), a = ease(n * 1.9 - seedy(i + 5) * 0.9); if (a <= 0 || x < -40 * c || x > w + 40 * c) continue;
    for (let j = 0; j < many; j++) { const q = i * 5 + j, px = x + (seedy(q + 2) - 0.5) * 34 * c, y = Y(-12 + seedy(q + 8) * 24 * (j % 2 ? 1 : 0.4)),
      z = (8 + seedy(q + 13) * 8) * c * a;
      if (set.snow) { box(g, px - 1.6 * c, y - z * 0.6, 3.2 * c, z * 0.6, '#efe6d2'); orb(g, px, y - z * 0.8, 15 * c * a, 15 * c * a, '255,196,110', 0.55);
        oval(g, px, y - z * 0.6 - 2.4 * c, 1.3 * c * a, 2.6 * c * a, '#ffe9a8'); continue; }
      const sway = Math.sin(time * 1.2 + q) * 1.2 * c; g.strokeStyle = '#1c2a16'; g.lineWidth = 1.8 * c; g.beginPath(); g.moveTo(px, y);
        g.quadraticCurveTo(px, y - z * 0.6, px + sway, y - z); g.stroke();
      const r0 = (1.9 + seedy(q + 21) * 1.3) * c * a, col = set.bloom[q % set.bloom.length]; circ(g, px + sway, y - z, r0 * 1.9, '#17120f');
      for (let v = 0; v < 5; v++) circ(g, px + sway + Math.cos(v * 1.257 + q) * r0, y - z + Math.sin(v * 1.257 + q) * r0 * 0.85, r0 * 0.78, col);
        circ(g, px + sway, y - z, r0 * 0.55, '#ffe7a0'); } }
}
// 발 앞의 어두운 둔덕: 1.25배 빨리 흘러 깊이를 준다
const knoll = (u) => 24 + Math.sin(u * 0.0071 + 2) * 7 + Math.sin(u * 0.0173 + 5) * 4 + Math.sin(u * 0.041) * 2;
function front(g, w, h, gy, c, cam, time, set) {
  const X = (u) => w / 2 + (u - cam) * 1.25 * c, U2 = (x) => (x - w / 2) / 1.25 / c + cam, base = Math.min(h, gy + 104 * c), most = base - gy - 34 * c;
  for (const [u, n, tall] of set.front) { const x = X(u); if (x < -90 * c || x > w + 90 * c || !has(n)) continue;
    dyed(g, n, x, base - (knoll(u) - 8) * c, Math.min(tall * c, Math.max(24, most)), '#090a0e', 0.86, { flip: u % 2 > 0,
      rot: n.startsWith('grass') ? Math.sin(time
      + u) * 0.03 : 0 }); }
  g.fillStyle = '#090a0e'; g.beginPath(); g.moveTo(-20, h + 20); for (let x = -20; x <= w + 32; x += 12) g.lineTo(x, base - knoll(U2(x)) * c);
  g.lineTo(w + 32, h + 20); g.fill(); g.beginPath();
  for (let i = Math.floor(U2(-30) / 19), to = U2(w + 30) / 19; i < to; i++) {   // 짧은 풀. 모여 난 곳과 빈 곳이 있다
    const many = seedy((i >> 2) + 90) < 0.42 ? 0 : 1 + Math.floor(seedy(i + 210) * 3);
    for (let j = 0; j < many; j++) { const u = (i + seedy(i * 3 + j)) * 19, x = X(u), y = base - (knoll(u) - 2) * c, l = (6 + seedy(i * 5 + j) ** 2 * 17) * c,
      lean = (seedy(i * 7 + j) - 0.5) * 12 * c + Math.sin(time * 1.1 + u * 0.03) * l * 0.06;
      g.moveTo(x - 1.5 * c, y); g.quadraticCurveTo(x - 0.5 * c, y - l * 0.6, x + lean, y - l); g.quadraticCurveTo(x + 1.5 * c, y - l * 0.5, x + 1.8 * c, y);
        } }
  g.fill();
}
// 두만강: 굴뚝에서 오르는 연기와, 어쩌다 지는 단풍잎
function smoke(g, at, s, time, near) {
  if (!near) { for (let i = 0; i < 11; i++) { const q = (time * 0.085 + i / 11) % 1, sway = Math.sin(time * 0.5 + i * 2.1) * 5 * q,
    [x, y] = at(539 + q * 74 + sway + q * q * 40, 126 - q * 92), r = (7 + q * 30 + seedy(i) * 6) * s;
    orb(g, x, y, r * 1.2, r, '186,194,208', 0.42 * Math.min(1, q * 7) * (1 - q)); } return; }
  for (let i = 0; i < 7; i++) { const life = 9 + seedy(i) * 6, q = ((time + seedy(i + 4) * life) % life) / life,
    turn = Math.floor((time + seedy(i + 4) * life) / life);
    const [x, y] = at(560 + seedy(i + turn * 7) * 760 - q * 90 + Math.sin(q * 15 + i) * 16, 90 + q * 350), a = Math.min(1, q * 8, (1 - q) * 8),
      z = (2.6 + seedy(i + 30) * 1.8) * s;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(q * 9 + i); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q * 22 + i)));
    g.fillStyle = ['#a8462a', '#c07a30', '#8d3524'][i % 3]; g.strokeStyle = '#1a0f0d'; g.lineWidth = s; g.beginPath(); g.moveTo(-z * 1.5, 0);
      g.quadraticCurveTo(0, -z * 1.2, z * 1.5, 0);
    g.quadraticCurveTo(0, z * 1.2, -z * 1.5, 0); g.fill(); g.stroke(); g.restore(); }
}
// 나일강: 비둘기탑을 맴도는 비둘기 몇 마리와 나무 횃대에 앉은 둘. 탑 뒤로 돌아간 새는 가려진다
function birds(g, at, s, time, near) {
  if (near) return;
  for (let i = 0; i < 5; i++) { const pace = 0.42 + seedy(i) * 0.2, a = time * pace + seedy(i + 9) * 6.28, r = 76 + seedy(i + 3) * 70, deep = Math.sin(a),
    dx = Math.cos(a) * r,
    dy = 150 + seedy(i + 6) * 52 + deep * 11 + Math.sin(time * 0.9 + i) * 6; if (deep < 0 && Math.abs(dx) < 42) continue;
    const [x, y] = at(386 + dx, dy); pigeon(g, x, y, (5.4 + deep * 1.2) * s, -Math.sign(deep), Math.sin(time * 11 + i * 2), i); }
}
function pigeon(g, x, y, r, dir, flap, i) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.lineWidth = Math.max(1, r * 0.2); g.lineJoin = 'round'; g.strokeStyle = '#12100f';
    g.fillStyle = i % 2 ? '#cfc8bd' : '#9fa3ad';
  const wing = (b) => { g.beginPath(); g.moveTo(-r * 0.5, 0); g.quadraticCurveTo(-r * 0.9, -flap * r * 1.1 * b, -r * 0.5, -flap * r * 1.9 * b);
    g.quadraticCurveTo(r * 0.5,
    -flap * r * 1.2 * b, r * 0.5, 0); g.closePath(); g.fill(); g.stroke(); };
  wing(0.8); g.beginPath(); g.moveTo(-r * 1.9, r * 0.1); g.quadraticCurveTo(-r * 0.4, -r * 0.55, r * 0.8, -r * 0.4);
    g.quadraticCurveTo(r * 1.35, -r * 0.5, r * 1.5, -r * 0.1);
  g.quadraticCurveTo(r * 0.7, r * 0.6, -r * 0.5, r * 0.4); g.closePath(); g.fill(); g.stroke(); wing(1); g.restore();
}
function events(S, fx) {   // 미끼를 주운 자리에서 알갱이가 튄다
  for (const e of S.fx.splice(0)) if (e.name === 'pick') { fx.burst(e.x, -20, 14, { c: '#ffd98a', up: 200, wide: 80, r: 3.2 });
    fx.word(e.x, -66, '+2', '#ffe27a', 24); fx.punch = 0.5; }
    else if (e.name === 'junk') { fx.burst(e.x, -6, 12, { c: '#c8fff0', up: 190, r: 2.8 }); fx.word(e.x, -40, '깨끗!', '#c8fff0', 19); }
    else if (e.name === 'knead') fx.punch = e.ok ? 0.7 : 0.2;
}
function title(g, M, w, h) {   // 처음 잠깐은 곳의 이름을 크게
  const t = M.t || 0, a = Math.max(0, Math.min(1, t * 2, 3 - t)), y = h > w ? Math.max(308, h * 0.38) : h > 480 ? 46 : h * 0.24; if (a <= 0) return;
  g.globalAlpha = a; text(g, M.to.name, w / 2, y, Math.min(h > 480 ? 38 : 46, w * 0.1), '#ffe6b0'); text(g, `${M.to.land}의 ${M.to.type}`, w / 2, y + 26, 16,
    '#dbe6f4'); g.globalAlpha = 1;
}
function tag(g, s, x0, y, w) {
  const l = [...s].length * 16 + 26, x = Math.max(l / 2 + 8, Math.min(w - l / 2 - 8, x0)); slab(g, x - l / 2 - 2, y - 22, l + 4, 33, 9, '#0b0a0d');
  slab(g, x - l / 2, y - 20, l, 29, 8, '#3a2f2a'); slab(g, x - l / 2 + 3, y - 18, l - 6, 3, 2, 'rgba(255,240,210,.16)'); text(g, s, x, y, 16, '#fff3cf');
}
