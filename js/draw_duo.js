// 물 건너의 친구: 작은 선착장, 등불과 물에 비친 빛, 건너가는 물고기, 도와주는 불빛. 새 그림 없이 있는 조각으로 그린다
import { DUO } from './duo.js';
import { WALK } from './duo_town.js';
import { DAY, FIGHT } from './rules.js';
import { doll } from './doll.js';
import { wear } from './stage.js';
import { afloat, bank, lapping } from './draw_world.js';
import { circ, ease, fish, glow, guest, oval, put, seedy, stroke } from './shapes.js';
import { hand } from './scare.js';
import { wild } from './world.js';

const mix = (a, b, t) => a + (b - a) * t;
// 곳마다 건너편의 자리 [발 딛는 높이(물낯에서 얼마나 아래), 사람 크기, 물 위에 서는가]
const SPOT = { medi: [20, 1, 1], titicaca: [18, 1, 1], coral: [6, 0.9, 1], tumen: [22, 1, 1], mekong: [20, 1, 1], baikal: [14, 0.9, 0] };

// 건너편의 발판은 그곳의 것이다 [조각, 높이, 발 딛는 자리(위에서 몇), 물에 닿는 자리, 물결 빛]. 바이칼호는 얼음 위라 발판이 없다
const DECK = { medi: ['md_mole', 78, 0.3, 40, '190,212,244'], titicaca: ['tc_isle', 92, 0.24, 46, '196,212,240'],
  coral: ['cr_sand', 104, 0.25, 30, '220,255,246'], tumen: ['tm_bank', 100, 0.22, 52, '206,226,236'], mekong: ['mk_raft', 92, 0.3, 50, '232,206,176'] };
// 친구의 빛깔은 앉은 자리가 정한다. 그래서 누가 보아도 같은 친구는 같은 빛깔이다: 살구, 풀빛, 분홍, 레몬. 나는 늘 파랑이다
// 파란 살만 바꿔 칠하고 모자와 옷은 그대로 둔다. less: 빛깔이 짙을수록 빨강, 초록, 파랑을 줄이는 몫
export const LIGHT = ['255,170,80', '120,232,150', '255,128,172', '255,232,96'];   // 저마다의 등불
const dyeOf = (name, less, legs) => { const f = (d) => {
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], top = Math.max(r, g, b), low = Math.min(r, g, b), gap = top - low;
    if (b !== top || gap < top * 0.28 || !d[i + 3]) continue; const turn = (r - g) / gap;   // 파랑에서 초록 쪽으로 기운 만큼(-1이면 하늘색)
    if (turn > 0.35 || turn < -0.82) continue; const v = Math.min(255, top * 1.14 + 10), s = Math.min(0.72, gap / top * 1.02);
    for (let c = 0; c < 3; c++) d[i + c] = v * (1 - s * less[c]); }
  }; Object.defineProperty(f, 'name', { value: name }); f.legs = legs; return f; };
const DYE = [dyeOf('apricot', [0, 0.5, 1], ['#e3a462', '#97602f']), dyeOf('leaf', [0.72, 0.06, 0.62], ['#6fc07c', '#3a7546']),
  dyeOf('rose', [0, 0.74, 0.42], ['#e2809c', '#934a62']), dyeOf('lemon', [0.02, 0.14, 0.95], ['#dcc44e', '#8d7a28'])];
function ground(g, P, tip, y, c, time) {
  const { w, h } = P, [n, tall, rise, dip, rgb] = DECK[P.place.id], end = w - tip, q = c * 0.8;
  g.save(); g.translate(w, 0); g.scale(-1, 1); afloat(g, -40, end + 60 * q, y + dip * q, q, time, () => { bank(g, n, end, y, tall * q, { rise });
    if (n === 'tm_bank') for (const [x, d, s, f] of [[2, 62, 42, 0], [-58, 68, 28, 1]]) put(g, 'tm_rock', end + x * q, y + d * q, s * q, { flip: !!f }); });
  lapping(g, -20, end - 4 * q, y + dip * q, q, time, rgb, 6); g.restore();
}

export function drawDuo(g, P, M, D, time, fx) {
  // 작은 가로 화면에서는 단추를, 바이칼호에서는 얼음 위의 썰매를 비켜 선다
  const { w, h, k, tall } = P, [low, size, deck] = SPOT[P.place.id] || [20, 1, 1], c = k * (tall ? 0.72 : 0.92) * size, y = P.wy + low * k,
    right = tall ? w * 0.8 : Math.min(w * 0.84, h < 480 ? w - 176 : w, deck || w <= P.hole[0] + 250 * P.c ? w : P.hole[0] + 153 * P.c - 24 * c);
  // 둘째 친구가 오면 첫 친구가 물 쪽으로 몇 걸음 비켜 주고, 나중 사람은 그 뒤로 나란히 선다
  const step = (deck ? 47 : tall ? 50 : 43) * c, side = right - (tall ? (deck ? 30 : 8) : h < 480 ? (deck ? 40 : 66) : deck ? 18 : 24) * c,
    x = mix(right, tall ? side : Math.min(side, w - 110 - step * 2 - 18 * c), ease(D.wide)), under = P.water + 34 * k,
    mine = [P.near[0], Math.max(P.near[1], P.water + 12 * k)], lit = D.call && D.call.t < 2.6 ? Math.min(1, D.call.t * 4, 2.6 - D.call.t) : 0;
  const crew = D.crew.filter((q) => !q.town).sort((a, b) => b.slot - a.slot);
  // 내 찌는 친구들이 선 데가 아니라, 그 앞의 트인 물에 떨어진다. 친구가 오는 동안 천천히 비켜 난다
  if (!P.hole && !P.down) { const u = ease(Math.max(0, ...D.crew.map((q) => (q.town ? 0 : q.come))) / 1.6), [nx, ny] = P.near, d = FIGHT.startDist,
    to = tall ? [Math.max(nx + 30 * c, w * 0.6), P.water + h * 0.075] : [Math.max(nx + 46 * c, x - 168 * c), P.water + Math.min(66 * c, (h - P.water) * 0.42)];
    P.far = [mix(P.far[0], nx + (to[0] - nx) / d, u), mix(P.far[1], ny + (to[1] - ny) / d, u)]; }
  D.me = [P.lamp[0], P.lamp[1] - 40 * k]; D.box = null; const S = { g, P, c, y, deck, under, time, lit, many: crew.length > 1, lines: D.lines };
  for (const q of D.crew) if (q.town) q.at = [64 * c, h * 0.3];   // 아직 마을에 있는 친구의 말은 왼쪽에 뜬다
  for (const Q of crew) { place(S, Q, x + Q.slot * step); light(S, Q);   // D.box: 단추가 가리면 안 되는 친구들의 자리 (시험이 본다)
    const b = [Q.x - 24 * c, y - 62 * c, Q.x + 18 * c, y + 4 * c], a = D.box || b; D.box = [Math.min(a[0], b[0]), b[1], Math.max(a[2], b[2]), b[3]]; }
  if (deck) ground(g, P, x - 30 * c, y, c, time); for (const Q of crew) friend(S, Q);
  // 놓아준 물고기가 물 밑으로 건너간다. 지나간 자리에 그 친구의 불빛이 남는다
  // 나에게 오는 것은 무엇인지 알 수 없는 검은 그림자다. 남에게 가는 것은 물고기인지 귀신인지 보인다
  for (const q of D.swims) { const spot = (w) => D.crew.find((n) => n.w === w)?.sea || [x - 92 * c,
    y + 34 * c], his = spot(q.w), from = q.to === 2 ? spot(q.a) : mine, u1 = Math.min(1, q.t / DUO.swim);
    const t = ease(u1), a = Math.min(1, q.t * 2, (DUO.swim + (q.to ? 0 : 2) - q.t) * 3), at = (u) => { const v = q.to ? u : 1 - u;
      return [mix(from[0], his[0], v), mix(from[1], his[1], v) + Math.sin(u * 7) * 6 * k + Math.sin(u * Math.PI) * 26 * k,
        q.to === 2 ? 9 * k : mix(20, 9, v) * k]; };
    const hid = q.to === 0, rgb = hid ? '6,12,22' : q.g ? '150,226,214' : '255,206,120'; for (let i = 9; i > 0; i--) { const u = t - i * 0.035;
      if (u <= 0) continue; const [px, py, r] = at(u);
      glow(g, px, py, r * (2.6 - i * 0.16), rgb, a * (0.9 - i * 0.08)); }
    const [px, py, r] = at(t); if (hid) { glow(g, px, py, r * 2.2, '4,8,16', a); circ(g, px - r * 0.3, py, r * 0.12, `rgba(220,240,255,${0.5 * a})`);
      } else if (q.g) spirit(g, px, py, r * 1.3, time, a);
    else swimmer(g, q.f, px, py, r, q.to ? 1 : -1, time * 9, a); }
  if (lit) glow(g, P.lamp[0] + Math.sin(D.call.t * 9) * 14 * k * lit, P.lamp[1] - 10 * k, 96 * k, '255,214,130', lit * 0.8);   // 내가 흔든 것
  if (D.help > 0 && M.sub === 'fight') { const a = Math.min(1, D.help, (DUO.light - D.help) * 3), [px, py] = P.end(Math.max(0, Math.min(1, M.dist)),
    fx.side || 0);
    glow(g, px, py + 12 * k, 90 * k, '255,206,120', 0.55 * a); glow(g, px, py + 12 * k, 34 * k, '255,240,200', 0.45 * a); }   // 친구가 비춰 준 물속
}
// 친구 하나의 자리를 잰다. 맨 앞 사람은 멀리 던지고, 뒤에 선 사람은 발판 앞의 물로 곧게 내린다. 그래서 줄끼리 만나지 않는다
function place({ P, c, y, deck, under, time }, Q, x) {
  const F = Q.far, s = Q.sign, front = !Q.slot, wave = s && s.t >= 0 && s.t < DUO.sign ? s : null, far = Math.min(1, F.d / 100),
    bend = F.o === 4 ? F.p / 100 : 0;
  const sw = wave ? Math.sin(wave.t * 9) * Math.min(1, (DUO.sign - wave.t) * 2) : 0;
  const sx = front ? mix(x - 74 * c, x - 130 * c, far) : x - 27 * c, sy = y + (front ? 30 + far * 14 : 58 + far * 8) * c;
  Object.assign(Q, { x, wave, sw, bend, sx, L: Math.min(1, Q.come / 1.2), B: Math.max(0, Math.min(1, Q.come - 1.2)),   // 등불이 먼저 켜지고, 그 빛에 사람이 보인다
    ey: deck ? sy : y + (front ? 7 : 12) * c, hang: [x - 16 * c + sw * (front ? 13 : 9) * c, y - (wave ? 52 : 17) * c],   // 흔들 때는 머리 위로 든다
    tip: front ? [deck ? x - (58 - bend * 12) * c : sx + 3 * c, y - (64 - bend * 34) * c] : [sx + 1 * c, y - (70 - bend * 22) * c],
    at: [x - 10 * c, y - 66 * c], sea: deck ? [front ? x - 92 * c : sx, sy + 4 * c] : [x - 30 * c, under] });
}
function light({ g, c, y, deck, time, many }, { x, L, hang, sw, wave, w, slot }) {   // 물에 비친 등불
  if (!L) return; const rgb = LIGHT[w];
  if (deck) { const top = slot ? 44 : 16; g.save(); g.translate(hang[0] + sw * 4 * c, y + 56 * c); g.scale(0.34, 1); glow(g, 0, 0, 58 * c, rgb,
    (wave ? 0.75 : 0.5) * L);
    g.restore();
    for (let i = 0, n = many ? 9 : 16; i < n; i++) { const q = i / n, yy = y + (top + q * 83) * c,
      wob = Math.sin(time * 2.6 + i * 2.1) * (2 + q * 6) * c + sw * 9 * c * (1 - q);
      oval(g, hang[0] + wob, yy, (4 + seedy(i + 2) * 12) * c * (1 - q * 0.5), (0.9 + seedy(i + 9) * 0.9) * c,
        `rgba(${rgb},${(wave ? 0.9 : 0.6) * (1 - q) * L})`); } }
  glow(g, x - 22 * c, y - 18 * c, (slot ? 80 : 120) * c, rgb, 0.34 * L);
}
function friend({ g, P, c, y, deck, under, time, lit, lines }, Q) {
  const { far: F, x, L, B, hang, sw, wave, bend, sx, ey, w } = Q, front = !Q.slot, rgb = LIGHT[w], hole = front ? 1 : 0.72; g.save(); g.globalAlpha = B;
  if (!deck && B) { oval(g, sx, ey, 15 * c * hole, 3.6 * c * hole, 'rgba(160,196,214,.5)'); oval(g, sx, ey + 0.6 * c, 12 * c * hole, 2.6 * c * hole,
    'rgba(4,10,20,.95)'); }   // 친구의 얼음 구멍
  if (B) doll(g, 'hero', x, y + 3 * c, 54 * c, { dir: -1, breathe: time * 0.9 + 2 + w * 1.7, rot: -bend * 0.16, wear: wear(P.place, 'me'), dye: DYE[w] });
  // 친구의 대와 줄. 당기는 힘이 그대로 보인다
  const line = F.o >= 2 && F.o <= 4, hx = x - 12 * c, hy = y - 21 * c, [tx, ty] = Q.tip;
  if (B && !F.z) { stroke(g, [hx, hy, (hx + tx) / 2 - bend * 6 * c, (hy + ty) / 2 - (4 + bend * 10) * c, tx, ty], 2 * c, '#a8763c', 'rgba(8,8,12,.8)');
    if (line) { g.lineWidth = Math.max(0.8, c); g.strokeStyle = 'rgba(235,240,250,.55)'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(sx, ey); g.stroke();
      if (F.o === 2) circ(g, sx, ey, 2.4 * c, '#e8664a'); else if (deck) rings(g, sx, ey, (F.o === 3 ? 20 : 12 + bend * 20) * c * hole, time, 0.5); } }
  g.restore();
  const on = lines[w]; if (on && B && F.o >= 2 && F.o <= 4) {   // 친구의 줄 끝: 친구만 모른다. 기다릴 때는 어렴풋이, 물면 또렷하게. 등불을 비추면 물고기의 제 빛깔이 보인다
    const small = P.place.fish.filter((q) => !q.big), f = small[on[0]] || P.place.fish.find((q) => q.big),
      by = (deck ? ey + 24 * c : under) + Math.sin(time * 1.3) * 2 * c, a = B * (F.o === 2 ? 0.5 : 0.95);
    if (on[1]) spirit(g, sx, by + 6 * c, 15 * c * hole, time, a, [sx, ey]);
    else { glow(g, sx, by, (f.big ? 76 : 46) * c, lit ? '255,206,120' : '150,206,226', lit ? 0.6 * lit : 0.3 * a);
      swimmer(g, f.id, sx, by, (f.big ? 17 : 10) * c * hole, 1, time * (3 + bend * 5), a, lit < 0.3); } }
  if (Q.boo > 0) { const u = Math.min(1, (2.6 - Q.boo) * 4, Q.boo * 2); spirit(g, x - 30 * c, y + (26 - 52 * u) * c, 20 * c, time, u);
    glow(g, x - 30 * c, y - 20 * c, 70 * c, '160,236,224', 0.5 * u); }   // 친구가 귀신을 낚아 올렸다
  if (L) { g.save(); g.globalAlpha = L; put(g, 'lantern', hang[0], hang[1] + 15 * c, (front ? 30 : 26) * c, { rot: sw * 0.3 });
    glow(g, hang[0], hang[1] + 3 * c, (wave ? 46 : 26) * c, rgb, wave ? 0.95 : 0.75); glow(g, hang[0], hang[1] + 3 * c, 8 * c, '255,246,214', 0.8);
      g.restore(); }
  for (const q of Q.pops) { const t = q.t / 2.4; swimmer(g, q.f, x - (front ? 46 : 14) * c, y - ((front ? 40 : 62) + 40 * ease(t * 2)) * c, 11 * c,
    -1, time * 7,
    Math.min(1, q.t * 5, (2.4 - q.t) * 2)); }
}
function rings(g, x, y, r, time, a) { g.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const q = (time * 1.2 + i / 2) % 1;
  g.strokeStyle = `rgba(214,234,246,${a * (1 - q)})`; g.beginPath(); g.ellipse(x, y, r * (0.3 + q), r * 0.3 * (0.3 + q), 0, 0, 7); g.stroke(); } }
// 물속의 귀신: 푸르스름한 얼굴과 줄을 쥔 하얀 손
function spirit(g, x, y, s, time, a, line) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; glow(g, x, y, s * 3.4, '120,214,206', 0.55); guest(g, x, y, s, 1, Math.sin(time * 1.1) * 0.12);
  if (line) for (const d of [-1, 1]) hand(g, x + d * s * 0.42, mix(y, line[1], 0.55) + Math.sin(time * 2 + d) * 2, s * 0.3, '#cfe6e2', d < 0, -d * 0.2);
  g.restore();
}
// 그림 속 물고기는 왼쪽을 본다. dir이 1이면 오른쪽으로 간다
function swimmer(g, id, x, y, r, dir, wag, a, dark = false) {
  const f = wild(id); if (!f || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(-dir, 1); fish(g, id, 0, 0, r, dark, wag);
    g.restore(); }
// 함께 걷는 친구들: 저마다의 몸 빛깔과 등불. 손뼉을 마주치면 둘이 함께 폴짝 뛴다
const hop = (t = 0) => (t > 0 ? Math.sin(Math.min(1, t / WALK.clap) * Math.PI) * 13 : 0);
export function drawMates(g, M, X, Y, c, time) {
  const D = M.duo; D.me = [X(M.x), Y(-74)]; for (const Q of D.crew) { const T = Q.town;
    if (!T) { Q.at = [Math.min(innerWidth - 90, X(1380)), Y(-112)]; continue; } const x = X(T.at), y = Y(3 - Q.slot * 4);
    Q.at = [x, Y(-74)]; if (!Q.here) continue; glow(g, x, Y(-32), 84 * c, LIGHT[Q.w], 0.34);
    doll(g, 'hero', x, y - hop(T.clap) * c, 66 * c, { breathe: time + Q.w * 2, wear: wear(M.to, 'me'), dir: T.dir, dye: DYE[Q.w], key: Q.w,
      walk: T.going ? { beat: 0.36, pace: DAY.speed * c, sum: T.walk } : null }); }
}
