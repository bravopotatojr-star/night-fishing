// 물 건너의 친구: 작은 선착장, 등불과 물에 비친 빛, 건너가는 물고기, 도와주는 불빛. 새 그림 없이 있는 조각으로 그린다
import { DUO } from './duo.js';
import { doll } from './doll.js';
import { wear } from './stage.js';
import { afloat, bank, lapping } from './draw_world.js';
import { circ, ease, fish, glow, oval, put, seedy, stroke } from './shapes.js';
import { wild } from './world.js';

const mix = (a, b, t) => a + (b - a) * t;
// 곳마다 건너편의 자리 [발 딛는 높이(물낯에서 얼마나 아래), 사람 크기, 물 위에 서는가]
const SPOT = { medi: [20, 1, 1], titicaca: [18, 1, 1], coral: [6, 0.9, 1], tumen: [22, 1, 1], mekong: [20, 1, 1], baikal: [14, 0.9, 0] };

// 건너편의 발판은 그곳의 것이다 [조각, 높이, 발 딛는 자리(위에서 몇), 물에 닿는 자리, 물결 빛]. 바이칼호는 얼음 위라 발판이 없다
const DECK = { medi: ['md_mole', 78, 0.3, 40, '190,212,244'], titicaca: ['tc_isle', 92, 0.24, 46, '196,212,240'],
  coral: ['cr_sand', 104, 0.25, 30, '220,255,246'], tumen: ['tm_bank', 100, 0.22, 52, '206,226,236'], mekong: ['mk_raft', 92, 0.3, 50, '232,206,176'] };
// 친구의 몸 빛깔: 파란 살만 따뜻한 살구빛으로 바꿔 칠한다. 모자와 옷은 그대로 둔다
function apricot(d) {
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], top = Math.max(r, g, b), low = Math.min(r, g, b), gap = top - low;
    if (b !== top || gap < top * 0.28 || !d[i + 3]) continue; const turn = (r - g) / gap;   // 파랑에서 초록 쪽으로 기운 만큼(-1이면 하늘색)
    if (turn > 0.35 || turn < -0.82) continue; const v = Math.min(255, top * 1.14 + 10), s = Math.min(0.72, gap / top * 1.02);
    d[i] = v; d[i + 1] = v * (1 - s * 0.5); d[i + 2] = v * (1 - s); }
}
apricot.legs = ['#e3a462', '#97602f'];
function ground(g, P, tip, y, c, time) {
  const { w, h } = P, [n, tall, rise, dip, rgb] = DECK[P.place.id], end = w - tip, q = c * 0.8;
  g.save(); g.translate(w, 0); g.scale(-1, 1); afloat(g, -40, end + 60 * q, y + dip * q, q, time, () => { bank(g, n, end, y, tall * q, { rise });
    if (n === 'tm_bank') for (const [x, d, s, f] of [[2, 62, 42, 0], [-58, 68, 28, 1]]) put(g, 'tm_rock', end + x * q, y + d * q, s * q, { flip: !!f }); });
  lapping(g, -20, end - 4 * q, y + dip * q, q, time, rgb, 6); g.restore();
}

export function drawDuo(g, P, M, D, time, fx) {
  // 작은 가로 화면에서는 단추를, 바이칼호에서는 얼음 위의 썰매를 비켜 선다
  const { w, h, k, tall } = P, F = D.far, [low, size, deck] = SPOT[P.place.id] || [20, 1, 1], c = k * (tall ? 0.72 : 0.92) * size, y = P.wy + low * k,
    x = tall ? w * 0.8 : Math.min(w * 0.84, h < 480 ? w - 176 : w,
      deck || w <= P.hole[0] + 250 * P.c ? w : P.hole[0] + 153 * P.c - 24 * c), tip = x - 30 * c, fog = D.fog, s = D.sign, wave = s && s.t >= 0 &&
        s.t < DUO.sign ? s : null,
    sw = wave ? Math.sin(wave.t * 9) * Math.min(1, (DUO.sign - wave.t) * 2) : 0, hang = [x - 16 * c + sw * 13 * c, y - (wave ? 52 : 17) * c];
      // 흔들 때는 머리 위로 든다
  D.box = [x - 24 * c, y - 62 * c, x + 24 * c, y + 4 * c];   // 단추가 가리면 안 되는 친구의 자리 (시험이 본다)
  D.at = [x - 10 * c, y - 66 * c]; D.me = [P.lamp[0], P.lamp[1] - 40 * k];
  const bend = F.o === 4 ? F.p / 100 : 0, far = Math.min(1, F.d / 100), sx = mix(x - 74 * c, x - 130 * c, far), sy = y + (30 + far * 14) * c,
    under = P.water + 34 * k,   // 얼음 위에서는 물고기가 얼음 밑으로 다닌다
    his = deck ? [x - 92 * c, y + 34 * c] : [x - 30 * c, under], mine = [P.near[0], Math.max(P.near[1], P.water + 12 * k)];
  if (!fog) {   // 물에 비친 등불
    if (deck) { g.save(); g.translate(hang[0] + sw * 4 * c, y + 56 * c); g.scale(0.34, 1); glow(g, 0, 0, 58 * c, '255,170,80', wave ? 0.75 : 0.5);
      g.restore();
      for (let i = 0; i < 16; i++) { const q = i / 16, yy = y + (16 + i * 5.2) * c,
        wob = Math.sin(time * 2.6 + i * 2.1) * (2 + q * 6) * c + sw * 9 * c * (1 - q);
        oval(g, hang[0] + wob, yy, (4 + seedy(i + 2) * 12) * c * (1 - q * 0.5), (0.9 + seedy(i + 9) * 0.9) * c,
          `rgba(255,206,128,${(wave ? 0.9 : 0.6) * (1 - q)})`); } }
    glow(g, x - 22 * c, y - 18 * c, 120 * c, '255,170,80', 0.34);
  }
  g.save(); g.globalAlpha = fog ? 0.25 : 1;
  if (deck) ground(g, P, tip, y, c, time);
  else if (!fog) { oval(g, sx, y + 7 * c, 15 * c, 3.6 * c, 'rgba(160,196,214,.5)'); oval(g, sx, y + 7.6 * c, 12 * c, 2.6 * c, 'rgba(4,10,20,.95)'); }
    // 친구의 얼음 구멍
  const still = time * 0.9 + 2, away = !!F.z;
  doll(g, 'hero', x, y + 3 * c, 54 * c, { dir: -1, breathe: still, rot: -bend * 0.16, wear: wear(P.place, 'me'), dye: apricot,
    tone: fog ? '#10131c' : null });
  // 친구의 대와 줄. 당기는 힘이 그대로 보인다
  const line = F.o >= 2 && F.o <= 4, hx = x - 12 * c, hy = y - 21 * c, tx = deck ? x - (58 - bend * 12) * c : sx + 3 * c,
    ty = y - (64 - bend * 34) * c, ey = deck ? sy : y + 7 * c;
  if (!fog && !away) { stroke(g, [hx, hy, (hx + tx) / 2 - bend * 6 * c, (hy + ty) / 2 - (4 + bend * 10) * c, tx, ty], 2 * c, '#a8763c', 'rgba(8,8,12,.8)');
    if (line) { g.lineWidth = Math.max(0.8, c); g.strokeStyle = 'rgba(235,240,250,.55)'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(sx, ey); g.stroke();
      if (F.o === 2) circ(g, sx, ey, 2.4 * c, '#e8664a'); else if (deck) rings(g, sx, ey, (F.o === 3 ? 20 : 12 + bend * 20) * c, time, 0.5); } }
  g.restore();
  const big = F.g === 2 && !fog, by = deck ? sy + 20 * c : under, lit = D.call && D.call.t < 2.6 ? Math.min(1, D.call.t * 4, 2.6 - D.call.t) : 0;
  if (big) { const r = 17 * c, f = P.place.fish.find((q) => q.big);   // 큰 물고기가 물었다: 물 밑의 그림자. 등불을 비추면 제 빛깔이 보인다
    if (lit) glow(g, sx, by, 80 * c, '255,206,120', 0.6 * lit);
    swimmer(g, f.id, sx, by, r, 1, time * (3 + bend * 5), 0.85, lit < 0.3); }
  if (!fog) { put(g, 'lantern', hang[0], hang[1] + 15 * c, 30 * c, { rot: sw * 0.3 }); glow(g, hang[0], hang[1] + 3 * c, (wave ? 46 : 26) * c,
    '255,206,120', wave ? 0.95 : 0.7); glow(g, hang[0], hang[1] + 3 * c, 8 * c, '255,246,214', 0.8); }
  else for (let i = 0; i < 5; i++) { g.save(); g.translate(x + Math.sin(time * 0.3 + i * 2) * 40 * c, y - (i * 20 - 14) * c); g.scale(1, 0.3);
    glow(g, 0, 0, (130 - i * 10) * c, '186,206,222', 0.5); g.restore(); }
  // 놓아준 물고기가 물 밑으로 건너간다. 지나간 자리에 불빛이 남는다
  for (const q of D.swims) { const t = ease(q.t / DUO.swim), a = Math.min(1, q.t * 2, (DUO.swim - q.t) * 3), at = (u) => { const v = q.to ? u : 1 - u;
    return [mix(mine[0], his[0], v), mix(mine[1], his[1], v) + Math.sin(u * 7) * 6 * k + Math.sin(u * Math.PI) * 26 * k, mix(20, 9, v) * k]; };
    for (let i = 9; i > 0; i--) { const u = t - i * 0.035; if (u <= 0) continue; const [px, py, r] = at(u); glow(g, px, py, r * (2.6 - i * 0.16),
      '255,206,120',
      a * (0.9 - i * 0.08)); }
    const [px, py, r] = at(t); swimmer(g, q.f, px, py, r, q.to ? 1 : -1, time * 9, a); }
  if (D.gifts[0]?.t >= DUO.swim) { const [px, py] = mine, go = Math.cos(time * 0.8); glow(g, px + Math.sin(time * 0.8) * 22 * k, py + 6 * k, 44 * k,
    '255,206,120', 0.6);
    swimmer(g, D.gifts[0].f, px + Math.sin(time * 0.8) * 22 * k, py + 6 * k, 15 * k, go > 0 ? 1 : -1, time * 5, 0.85); }   // 와서 기다리는 것
  for (const q of D.pops) { const t = q.t / 2.4, r = 11 * c; swimmer(g, q.f, x - 46 * c, y - (40 + 40 * ease(t * 2)) * c, r, -1, time * 7,
    Math.min(1, q.t * 5, (2.4 - q.t) * 2)); }
  if (lit) glow(g, P.lamp[0] + Math.sin(D.call.t * 9) * 14 * k * lit, P.lamp[1] - 10 * k, 96 * k, '255,214,130', lit * 0.8);   // 내가 흔든 것
  if (D.help > 0 && M.sub === 'fight') { const a = Math.min(1, D.help, (DUO.light - D.help) * 3), [px, py] = P.end(Math.max(0, Math.min(1, M.dist)),
    fx.side || 0);
    glow(g, px, py + 12 * k, 90 * k, '255,206,120', 0.55 * a); glow(g, px, py + 12 * k, 34 * k, '255,240,200', 0.45 * a); }   // 친구가 비춰 준 물속
}
function rings(g, x, y, r, time, a) { g.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const q = (time * 1.2 + i / 2) % 1;
  g.strokeStyle = `rgba(214,234,246,${a * (1 - q)})`; g.beginPath(); g.ellipse(x, y, r * (0.3 + q), r * 0.3 * (0.3 + q), 0, 0, 7); g.stroke(); } }
// 그림 속 물고기는 왼쪽을 본다. dir이 1이면 오른쪽으로 간다
function swimmer(g, id, x, y, r, dir, wag, a, dark = false) {
  const f = wild(id); if (!f || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(-dir, 1); fish(g, id, 0, 0, r, dark, wag);
    g.restore(); }
