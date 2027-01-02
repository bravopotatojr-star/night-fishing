// 낚싯대와 줄: 늘어진 줄이 당겨지면 물을 털며 팽팽해지고, 떨고, 터지면 채찍처럼 되감긴다. 규칙의 숫자(힘, 당김, 거리)만 보고 그린다
import { FIGHT } from './rules.js';
import { TRICK } from './trick.js';
import { LEAP, snatch } from './boto.js';
import { STOW } from './creel.js';
import { gathering } from './draw_dough.js';
import { thing } from './draw_odd.js';
import { circ, glow, long, oval, put, slab, text } from './shapes.js';
import { caught, lit, ready, warm } from './shade_fish.js';
import { tug, wet } from './shade_water.js';

const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); }, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const SEG = 26, ROD = 14, still = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1;
// 줄의 상태: sag 늘어짐(1)~팽팽함(0), wob 떨림의 크기, side 물고기가 옆으로 끄는 자리, slide 몸이 끌려간 거리
const fresh = (time) => ({ time, sag: 1, sagV: 0, wob: 0, phase: 0, side: 0, sideV: 0, slide: 0, lean: 0, loose: true, hang: 0, hangV: 0, whip: 9,
  wx: 0, wy: 0, bold: false });

// 몸보다 먼저 부른다. 버티는 몸의 기울기와 끌려간 거리를 돌려준다
export function strain(M, fx, time) {
  warm(); const R = fx.rope ||= fresh(time), dt = lim(time - R.time, 0, 0.05), on = M.sub === 'fight' && M.hide < 0.05, pull = on ? M.pull : 0;
  R.time = time;
  const load = on ? Math.max(M.tension, M.pull * 0.9, M.reeling ? 0.42 : 0) : M.sub === 'bite' ? 0.2 : 0,
    want = on && M.slack > 0 ? M.slack : 1 - lim((load - 0.1) / 0.34, 0, 1);
  R.sagV += ((want - R.sag) * 420 - R.sagV * 24) * dt; R.sag = lim(R.sag + R.sagV * dt, -0.06, 1.1);
  if (R.sag > 0.45) R.loose = true;
  R.snap = R.loose && R.sag < 0.1; if (R.snap) { R.loose = false; R.wob = 1; }   // 막 팽팽해진 순간
  R.wob = Math.max(R.wob * Math.exp(-3.2 * dt), on ? lim((M.tension - 0.5) * 0.5, 0, 0.3) : 0); R.phase += dt * (70 + (on ? M.tension : 0) * 130);
  const drift = (Math.sin(time * 1.25) + Math.sin(time * 2.3 + 1) * 0.6) * pull;
  R.sideV += ((drift - R.side) * 16 - R.sideV * 5) * dt; R.side += R.sideV * dt;
  R.slide += ((on ? pull * (M.reeling ? 5 : 8) : 0) - R.slide) * Math.min(1, dt * 7);
  const back = on ? 0.1 + lim(M.tension, 0, 1) * (M.reeling ? 0.3 : 0.2) + (M.reeling ? Math.sin(time * 16) * 0.018 : 0) : 0;
  const lift = on ? M.lift || 0 : 0; R.lift = (R.lift || 0) + (lift - (R.lift || 0)) * Math.min(1, dt * 14);   // 왼쪽 스틱으로 세운 만큼
  R.lean += (back + lift * 0.16 - R.lean) * Math.min(1, dt * 9); R.whip += dt;
  // 몸짓: 던질 때 뒤로 젖혔다 앞으로 쏠리고, 채고 낚아 올릴 때 뒤로 젖힌다
  R.jolt = (R.jolt || 0) * Math.exp(-2.6 * dt); const s = fx.swing, to = (s < 0.5 ? (s < 0.18 ? 0.24 : -0.17 * Math.sin(Math.min(1,
    (s - 0.18) / 0.32) * Math.PI)) : 0) + R.jolt;
  R.sway = (R.sway || 0) + (to * still - (R.sway || 0)) * Math.min(1, dt * 20);
  R.hangV += (-R.hang * 30 - R.hangV * 1.6 + fx.bend * 30) * dt; R.hang = lim(R.hang + R.hangV * dt, -1, 1);
  return R;
}
// 던질 때 낚싯대가 뒤로 갔다가 앞으로 휘둘린다
function swing(t) {
  if (t > 0.5) return 0;
  const p = t < 0.16 ? ease(t / 0.16) : 1 - ease((t - 0.16) / 0.12), over = t > 0.28 ? Math.sin((t - 0.28) / 0.22 * Math.PI) : 0;
  return -1.5 * p + over * 0.3;
}
// 손잡이는 곧고 끝으로 갈수록 크게 휜다. 점 목록을 돌려준다
function rodPoints(bx, by, len, a0, bend, shake) {
  const pts = [[bx, by, a0]]; let x = bx, y = by;
  for (let i = 1; i <= ROD; i++) { const t = i / ROD, a = a0 + bend * 1.55 * t ** 2.1 + shake * t ** 3; x += Math.cos(a) * len / ROD;
    y += Math.sin(a) * len / ROD; pts.push([x, y, a]); }
  return pts;
}
// 대나무 낚싯대: 먹선, 마디, 고리. 고리 끝의 자리를 돌려준다
export function rod(g, pts, k, good, load = 0) {
  const skin = good ? ['#0b0a0d', '#d9b25a', '#fbe6a2'] : ['#0b0a0d', '#a07f4a', '#cdae74'];
  g.lineCap = 'round';
  for (const [c, extra, off] of [[skin[0], 2.6, 0], [skin[1], 0, 0], [skin[2], -2, -0.8]]) for (let i = 1; i < pts.length; i++) {
    const wide = (5.4 - 3.6 * i / ROD + extra * (1 - i / ROD * 0.35)) * k; if (wide < 0.5) continue;
    g.lineWidth = wide; g.strokeStyle = c; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1] + off * k); g.lineTo(pts[i][0], pts[i][1] + off * k);
      g.stroke();
  }
  for (const i of [3, 5, 7, 9, 11]) circ(g, pts[i][0], pts[i][1], (3.1 - i * 0.13) * k, '#4c3820');   // 마디
  const eyes = [3, 6, 9, 12, ROD].map((i) => { const [x, y, a] = pts[i], d = (5 - i * 0.2) * k;
    return [x + Math.sin(a) * d, y - Math.cos(a) * d, x, y]; });
  for (const [x, y, rx, ry] of eyes) { g.lineWidth = 1.2 * k; g.strokeStyle = '#cfd6df'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(x, y); g.stroke();
    g.beginPath(); g.arc(x, y, 1.7 * k, 0, 7); g.stroke(); }
  g.lineWidth = 1.1 * k; g.strokeStyle = load > 0.8 ? '#ffb09a' : 'rgba(255,252,238,.85)'; g.beginPath();
    g.moveTo(pts[0][0] + 8 * k, pts[0][1] + 3 * k);
  for (const [x, y] of eyes) g.lineTo(x, y); g.stroke();   // 고리를 지나는 줄
  return eyes.at(-1);
}
function reel(g, x, y, k, M, time, good) {
  const a = !M.reeling ? 0.6 : M.angle != null ? M.angle : time * (18 - M.pull * 11);   // 스틱으로 감으면 엄지를 따라, 아니면 힘껏 당길 때 더디게 돈다
  const px = x + Math.cos(a) * 8 * k, py = y + Math.sin(a) * 8 * k;
  circ(g, x, y, 7 * k, '#0b0a0d'); circ(g, x, y, 5.4 * k, good ? '#c9d6e2' : '#7c6a58'); circ(g, x, y, 3.6 * k, good ? '#8fa0b2' : '#5b4c3f');
  circ(g, x, y, 2 * k, good ? '#e0b04a' : '#1a1512');
  g.lineWidth = 2.4 * k; g.strokeStyle = '#3b3f49'; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke(); circ(g, px, py, 3.4 * k, '#0b0a0d');
    circ(g, px, py, 2.3 * k, '#b58d52');
}
// 물에 닿는 자리보다 아래로는 처지지 않고 물 위에 눕는다
function cord(g, R, a, b, drop, { k, load, color, time, flat, down }) {
  const nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1, amp = R.wob * 8 * k, pts = [];
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG, arc = 4 * u * (1 - u);
    const w = (Math.sin(Math.PI * u) * Math.sin(R.phase) + 0.45 * Math.sin(Math.PI * 3 * u) * Math.sin(R.phase * 1.9)) * amp;
    const x = a[0] + (b[0] - a[0]) * u + nx / n * w + (down ? arc * drop : 0), y = a[1] + (b[1] - a[1]) * u + (down ? 0 : arc * drop) + ny / n * w;
    const top = b[1] + Math.sin(u * 30 + time * 3) * 0.8 * k, soft = 26 * k * (1 - u);
    pts.push([x, flat ? (y + top - Math.sqrt((y - top) ** 2 + soft * soft)) / 2 : y]);   // 물 위에 부드럽게 눕는다
  }
  const draw = (wide, c, dy = 0) => { g.lineWidth = wide; g.strokeStyle = c; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y],
    i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke(); };
  draw((R.bold ? 3.4 : 2.8) * k, 'rgba(4,10,22,.4)', 1.2 * k); draw((R.bold ? 1.9 : 1.4) * k, color);
  if (R.sag < 0.3 && load > 0.25) for (let i = 0; i < 2; i++) {   // 팽팽한 줄을 타고 흐르는 빛
    const u = (time * (1.1 + i * 0.3) + i * 0.5) % 1, q = pts[Math.floor(u * SEG)], z = pts[Math.min(SEG, Math.floor(u * SEG) + 2)];
    g.lineWidth = 2.4 * k; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(z[0], z[1]); g.stroke();
  }
  if (load > 0.72) for (let i = 0; i < Math.ceil((load - 0.7) * 26); i++) {   // 터지기 직전: 실오라기가 일어난다
    const q = pts[(i * 7 + 3) % SEG], s = i % 2 ? 1 : -1, l = (4 + load * 6) * k, c = Math.sin(time * 40 + i * 2) * 2 * k;
    g.lineWidth = k; g.strokeStyle = '#ffd6c4'; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[0] + s * 2 * k, q[1] - s * l,
      q[0] + s * l + c, q[1] - s * l * 0.8); g.stroke();
  }
  return pts;
}
const ripple = (g, x, y, r, a) => { if (wet()) return; g.lineWidth = 2; g.strokeStyle = `rgba(190,220,255,${a})`; g.beginPath();
  g.ellipse(x, y, r, r * 0.26, 0, 0, 7);
  g.stroke(); };
// x, y는 찌의 동그란 몸 가운데
function bobber(g, x, y, k, s = 1, rot = 0) { put(g, 'bobber', x, y, 36 * k * s, { ay: 0.55, rot }); }

export function fist(g, x, y, k) { circ(g, x, y, 5.6 * k, '#0b0a0d'); circ(g, x, y, 4.3 * k, '#3f86c4');
  circ(g, x - k, y - 1.4 * k, 1.7 * k, '#7fb9e6'); }

// P는 자리(stage.js). 줄 끝은 P.end, 찌와 물방울은 P.splash가 정한다. 얼음낚시처럼 곧게 내려가면 P.down
export function drawLine(g, M, S, P, { me, hide, fx, R }) {
  lit(g, P.lamp, P.out); if (M.bite?.fish) ready(M.bite.fish.id);
  const { w, c: k, tip, time, gy: wy, down } = P, away = hide > 0.05, load = M.sub === 'fight' ? M.tension : 0, hand = [17 * k, -19 * k],
    c0 = Math.cos(-R.lean - R.sway), s0 = Math.sin(-R.lean - R.sway); R.bold = !!S.bag.rod.line;
  const bx = away ? tip - 18 * k : me + hand[0] * c0 - hand[1] * s0, by = away ? wy - 4 * k : wy + 4 * k + hand[0] * s0 + (hand[1] - 4 * k) * c0;
  const run = P.rod[0] - me - 17 * k, rise = P.rod[1] - wy + 19 * k, len = Math.hypot(run, rise) * (away ? 0.6 : 1.06),
    a0 = (away ? -0.75 : Math.atan2(rise, run)) - R.lean * 0.9 - R.sway * 0.5 - (R.lift || 0) * 0.42 + swing(fx.swing);
  const pts = rodPoints(bx, by, len, a0, lim(fx.bend, -0.6, 1.25) * (down ? 0.7 : 1), Math.sin(time * 41) * (M.sub === 'fight' ? M.pull : 0) * 0.07),
    end = rod(g, pts, k, S.bag.rod.tip, load);
  const rx = end[0], ry = end[1], d = Math.max(0, M.dist), [x, y] = P.end(d, R.side), [sx, sy] = P.splash(d, R.side), feed = P.end(FIGHT.startDist);
  events(S, fx, { x: sx, y: sy, k, rx, ry, wy, R, w, h: P.h, at: P.splash(FIGHT.startDist) });
  gathering(g, M, { x: feed[0], y: feed[1], k, time });
  if (!away) { reel(g, bx + 8 * k, by + 5 * k, k, M, time, S.bag.rod.reel); fist(g, bx - k, by + k, k); }
  const heat = lim((load - 0.35) / 0.6, 0, 1), color = `rgb(255,${Math.round(252 - heat * 175)},${Math.round(236 - heat * 190)})`, o = { k, load,
    color, time, flat: !down, down };
  if (R.whip < 0.55) whip(g, R, rx, ry, k); else if (M.sub === 'wait' && M.air > 0) {   // 날아가는 찌
    const p = ease((1 - M.air / FIGHT.air - 0.32) / 0.68), ex = rx + (sx - rx) * p,
      ey = ry + (sy - ry) * p - Math.sin(Math.PI * p) * (down ? 0 : 90) * k;
    cord(g, R, [rx, ry], [ex, ey], -14 * k * p, { ...o, flat: false }); bobber(g, ex, ey, k, 0.9);
  } else if (['wait', 'bite', 'hush', 'part'].includes(M.sub)) {   // 뒤의 둘은 마지막 밤: 줄이 물에 그대로 있다
    const sunk = M.sub === 'bite' || M.sub === 'part' ? 13 : Math.max(0, fx.dip || 0) * 9; fx.dip = Math.max(0, (fx.dip || 0) - 0.07);
    cord(g, R, [rx, ry], [sx, sy - (sunk ? 0 : 4) * k], (down ? 7 : 20 + R.sag * 74) * k, o); if (down) sinker(g, [sx, sy], [x, y], k, time);
    g.save(); g.beginPath(); g.rect(sx - 30 * k, 0, 60 * k, sy + 3 * k); g.clip();
    bobber(g, sx, sy - 3 * k + (sunk + Math.sin(time * 3)) * k, k, 1, Math.sin(time * 1.7) * 0.07); g.restore();
    ripple(g, sx, sy + 2 * k, (12 + sunk) * k, 0.5); tug(sx, sy + 2 * k, 0.1 + sunk * 0.06);
    if (M.sub === 'bite') { const b = 1 + Math.abs(Math.sin(time * 14)) * 0.25; text(g, '!', sx, sy - 30 * k, 46 * b, '#ffe27a'); }
  } else if (M.sub === 'fight') fight(g, M, R, { x, y, rx, ry, k, h: P.h, time, fx, o, sx, sy });
  else if (!fx.fly && !away && !M.over) {   // 던지기 전: 줄 끝에 찌가 달랑거린다
    const a = R.hang * 0.9 + Math.sin(time * 1.9) * 0.07, l = 30 * k, ex = rx + Math.sin(a) * l, ey = ry + Math.cos(a) * l;
    cord(g, R, [rx, ry], [ex, ey], 0, { ...o, flat: false }); bobber(g, ex, ey + 6 * k, k, 0.72);
  }
  const into = fx.fly?.stow ? creel(g, fx, P, k, time) : 1;
  if (fx.fly && !M.watching?.() && (M.sub === 'after' || M.sub === 'revive') && into > 0) { g.save(); if (into < 1) tuck(g, fx.fly, into);
    (M.sub === 'revive' || fx.fly.low || fx.fly.lay ? (down ? mouthUp : cradle) : catchOf)(g, fx.fly,
     { rx, ry, wy, k, time, M, fx, lamp: P.lamp[3], clear: P.cross, w, near: down ? [sx, sy] : P.near }); g.restore(); }
}
// 요술 바구니: 발밑에 놓이고, 물고기가 그 입구로 작아지며 들어간다. 돌려주는 값은 물고기의 크기(1에서 0)
function creel(g, fx, P, k, time) {
  const s = fx.fly.stow = Math.min(9, (performance.now() - fx.fly.from) / 1000), u = Math.min(1, s / STOW.shrink), end = STOW.shrink + STOW.rest;
  if (s > end) { fx.fly = null; return 0; }
  const pop = Math.min(1, s / 0.12), full = u >= 1 ? Math.max(0, 1 - (s - STOW.shrink) / 0.3) : 0, out = Math.min(1, (end - s) / 0.25),
    x = fx.fly.bx = P.home + 52 * k, y = P.gy + 6 * k, h = 46 * k * pop * (1 + 0.16 * Math.sin(full * 9) * full);
  fx.fly.by = y - 38 * k; g.save(); g.globalAlpha = out; glow(g, x, y - 34 * k, 60 * k, '150,240,210', 0.25 + 0.4 * (u < 1 ? u : full));
    put(g, 'basket', x, y, h);
  for (let i = 0; i < 5; i++) { const a = time * 3 + i * 1.257; circ(g, x + Math.cos(a) * 30 * k, y - (40 + 16 * Math.sin(a * 1.3 + i)) * k,
    2 * k, '#bff5dc'); } g.restore();
  return (1 - u) ** 2 * (1 + 2 * u);
}
const tuck = (g, f, s) => { g.translate(f.bx, f.by); g.scale(s, s); g.translate(-f.bx, -f.by); };
// 얼음 밑으로 곧게 내려간 줄과 미끼
function sinker(g, a, b, k, time) {
  g.lineWidth = 1.3 * k; g.strokeStyle = 'rgba(226,246,255,.6)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  glow(g, b[0], b[1], 16 * k, '255,226,160', 0.5 + 0.2 * Math.sin(time * 2)); circ(g, b[0], b[1], 2.6 * k, '#ffe7b0');
}
// 깊은 물속의 검은 것. 물고기든 손님이든 똑같은 그림자다
function deepOne(g, M, R, { x, y, rx, ry, sx, sy, k, time, fx, o }) {
  const run = lim(R.sideV, -2, 2), big = (1 + 0.5 * (1 - lim(M.dist, 0, 1))) * k;
  const way = run < 0 ? 1 : -1; glow(g, x + way * 27 * big, y + 20 * big, 112 * big, '96,206,214', 0.5);   // 등불이 얼음 구멍으로 비쳐 든 빛. 캄캄한 물에서도 그림자가 읽힌다
  glow(g, x + run * 5 * k, y + 20 * big, 46 * big, '0,8,16', 0.4);
  const beat = time * (3 + M.pull * 9);   // 꿈틀거리는 몸. 머리는 줄 끝에, 꼬리는 흐려진다. 물고기든 손님이든 같은 모양이다
  for (const [grow, dark] of [[1.3, 0.34], [1, 0.62]]) {   // 한 덩이로 칠해 겹친 자국이 없다
    g.fillStyle = `rgba(1,6,14,${dark})`; g.beginPath();
    for (let i = 0; i < 24; i++) { const q = i / 23, r = (13 * Math.sin(0.5 + q * 2.35) + 1.5) * big * grow, ex = x + way * (q * 66 - 6) * big,
      ey = y + (12 + q * 12 + Math.sin(beat - q * 5) * (2 + q * 9)) * big; g.moveTo(ex + r, ey); g.ellipse(ex, ey, r, r * 0.72, 0, 0, 7); }
    g.fill(); }
  for (let i = 0; i < 6; i++) { const q = (time * 0.5 + i / 6) % 1; g.lineWidth = k; g.strokeStyle = `rgba(214,246,252,${0.55 * (1 - q)})`;
    g.beginPath();
    g.arc(x + Math.sin(i * 4 + time * 2) * 12 * k, y + (y - sy > 30 * k ? -q * Math.min(70 * k, y - sy) : 0), (1.4 + (i % 3)) * k, 0, 7); g.stroke(); }
  cord(g, R, [rx, ry], [x, y], R.sag * 16 * k, o);
  ripple(g, sx, sy, (12 + M.pull * 12) * k, 0.7);
  if (R.snap) fx.burst(sx, sy, 10, { up: 120 * k, wide: 50 * k, r: 2 * k });
  if (M.pull > 0.5 && Math.sin(time * 40) > 0.4) fx.burst(sx, sy, 1, { up: (90 + M.pull * 60) * k, wide: 40 * k, r: 2.2 * k });
}
// 물고기 몸길이를 화면에 옮기는 자 하나. 뛰어오를 때도, 매달 때도, 발밑에 눕힐 때도 같아서 큰 놈은 크고 작은 놈은 작다
const span = (cm) => Math.max(46, Math.min(330, 40 * (cm / 10) ** 0.62));
const cmOf = (b) => b.cm || b.fish.cm[0] + (b.fish.cm[1] - b.fish.cm[0]) * (b.q ?? 0.5);
function fight(g, M, R, { x, y, rx, ry, k, h, time, fx, o, sx, sy }) {
  if (o.down && !(M.hop > 0)) { deepOne(g, M, R, { x, y, rx, ry, sx, sy, k, time, fx, o }); return; }
  if (o.down) { x = sx; y = sy; o = { ...o, down: false }; }   // 옆에서 본 물에서도 뛰는 동안에는 물 위로 나온다
  let ex = x, ey = y;   // 줄 끝. 뛰는 동안에는 물고기의 입에 달려 있다
  if (M.hop > 0) {   // 물 위로 뛰어오른다. 뛰는 것은 물고기뿐이다
    const f = M.bite.fish, W = g.canvas.width / g.getTransform().a, l = Math.min(W * 0.5, span(cmOf(M.bite)) * 0.86 * k), s = l / long(f.id) / 0.95,
      u = Math.sin(Math.PI * M.hop), a = (M.hop - 0.5) * 2.2, cx = Math.min(x, W - l * 0.56) + (M.hop - 0.5) * (30 * k + l * 0.3),
      cy = Math.max(y * 0.34, y - u * (54 * k + l * 0.3));   // 큰 놈도 화면 안에서 뛴다
    ex = cx - Math.cos(a) * s * 0.9; ey = cy - Math.sin(a) * s * 0.9; g.save(); g.translate(cx, cy); g.rotate(a);
      caught(g, f.id, 0, 0, s * 0.95, { wag: time * 20, time, live: 1 }); g.restore();
    if (u > 0.3) fx.burst(x, y - u * 50 * k, l > 150 * k ? 3 : 1, { up: 90 * k + l * 0.4, wide: 60 * k + l * 0.4, r: 2.6 * k });
    if (u < 0.35 && l > 130 * k) fx.ring(x, y, 30 + l / k * 0.2);
  }
  const run = lim(R.sideV, -2, 2), deep = h * 0.07;
  if (!M.hop) {
  g.save(); g.translate(x + run * 8 * k, y + 9 * k); g.scale(1, 0.42); glow(g, 0, 0, 46 * k, '0,2,8', 0.95); glow(g, 0, 0, 30 * k, '0,2,8', 0.9);
    g.restore();   // 물 밑의 검은 것
  g.lineWidth = 1.2 * k; g.strokeStyle = 'rgba(210,230,255,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - rx) * 0.06 + run * 8 * k,
    y + Math.min(deep, 24 * k)); g.stroke(); }   // 물속에서 꺾여 보이는 줄
  ripple(g, x, y, (13 + M.pull * 36) * k, 0.65); ripple(g, x, y, (22 + M.pull * 50) * k, 0.3);
  tug(x, y, 0.25 + M.pull); fx.look = [x, y];
  if (M.pull > 0.25 && !wet()) for (const s of [-1, 1]) {   // 줄이 물을 가르는 자국
    const dir = Math.abs(run) > 0.15 ? -Math.sign(run) : 1, l = (30 + M.pull * 44) * k;
    g.lineWidth = 2.4 * k; g.strokeStyle = `rgba(214,234,255,${0.25 + M.pull * 0.4})`; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + dir * l * 0.5, y + s * 3 * k, x + dir * l, y + s * 10 * k); g.stroke();
  }
  const pts = cord(g, R, [rx, ry], [ex, ey], R.sag * 82 * k, o);
  if (R.snap) { for (let i = 3; i < SEG; i += 2) fx.burst(pts[i][0], pts[i][1], 2, { up: 90 * k, wide: 70 * k, r: 1.9 * k, life: 0.6 }); fx.ring(x, y,
    46); }   // 팽팽해지며 물방울을 턴다
  if (M.pull > 0.5 && Math.sin(time * 40) > 0.4) fx.burst(x, y, 1, { up: (110 + M.pull * 60) * k, wide: 60 * k, r: 2.4 * k });
  if (M.slack > 0) { if (Math.sin(time * 31) > 0) fx.burst(x, y, 2, { up: 150 * k, wide: 120 * k, r: 2.8 * k });   // 이쪽으로 달려오며 물을 가른다
    if (Math.sin(time * 16) > 0.9) fx.ring(x, y, 54); }
  if (M.dist < 0.28 && M.pull > 0.3 && Math.sin(time * 27) > 0.5) fx.burst(x, y, 3, { up: 190 * k, wide: 110 * k, r: 3.2 * k });   // 다 끌려와 물 위에서 몸부림친다
}
function whip(g, R, rx, ry, k) {   // 끊어진 줄이 말리며 돌아온다
  const p = R.whip / 0.55, l = 1 - ease(p * 1.15); g.lineWidth = 1.5 * k; g.strokeStyle = `rgba(255,244,228,${1 - p * 0.6})`; g.beginPath();
    g.moveTo(rx, ry);
  for (let i = 1; i <= SEG; i++) { const u = i / SEG, curl = Math.sin(u * 9 - p * 16) * 26 * k * u * Math.sin(Math.PI * Math.min(1, p * 1.2));
    g.lineTo(rx + (R.wx - rx) * u * l + curl * 0.5, ry + (R.wy - ry) * u * l + curl + u * p * 30 * k); }
  g.stroke();
}
// 놓아주는 큰 물고기: 발판 바로 옆 물에 반쯤 잠겨 눕고, 숨을 돌리는 만큼 몸이 바로 서고, 깊이 가라앉는다
function cradle(g, f, { rx, ry, k, time, M, near, w, fx }) {
  f.low = true; if (M.sub !== 'revive' && (f.freed || f.was)) f.gone ??= time + (f.was ? 0 : 1.2); f.was = M.sub === 'revive' || f.was;
  if (f.t < 0.75) fx.look = [f.x + (near[0] - f.x) * ease(f.t / 0.7), near[1] - 24 * k];
  const p = ease(f.t / 0.7), down = f.gone == null ? 0 : Math.max(0, time - f.gone),
    up = down || !f.was ? 1 : Math.min(1, M.ease / TRICK.revive), flat = f.id === 'neopchi';   // 넙치는 눈이 오른쪽이라 머리를 오른쪽에 둔다
  const L = Math.min(w * 0.86, Math.max(150, span(f.cm || f.size * 5)) * k), r = L / long(f.id);
      // 길이는 잰 cm를 따른다. 큰 놈은 정말 크다
  const ex = Math.min(near[0] + 6 * k, w * 1.04 - L) + (flat ? L - r * 2.04 : r * 0.9), x = f.x + (ex - f.x) * p - down * 20 * k,
    y = near[1] + (6 + Math.sin(time * 1.7) * 1.5 + down * down * 46) * k - r * 0.34 * p * up;
  if (down > 1.6) return;
  if (f.gold && !down) glow(g, x + L * 0.4, y, L * 0.62, '255,186,60', 0.7 * f.gold * p);
  const wl = near[1] + 9 * k, mid = flat ? x + r * 2.04 - L / 2 : x + L / 2 - r * 0.9, tilt = (1 - up) * 0.5 * p;   // 물 위는 또렷하게, 물 아래는 흐리게 두 번 그린다
  for (const wet of [1, 0]) { g.save(); g.beginPath(); g.rect(x - L * 1.5, wet ? wl : wl - L, L * 3, L); g.clip();
    g.globalAlpha = Math.max(0, 1 - down * 0.65) * (wet ? 0.5 : 1) * Math.min(1, f.t * 6); g.translate(x, y); g.rotate(tilt + (flat ? Math.PI : 0));
    caught(g, f.id, flat ? -r * 1.14 : 0, 0, r, { wag: time * (1.5 + up * 5), time, live: 0.3 + up * 0.4 }); g.restore(); }
  if (!down && !flat) { const mx = x - Math.cos(tilt) * r * 0.5, my = y - Math.sin(tilt) * r * 0.5;   // 놓아줄 때까지 줄은 입에 걸려 있다
    g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo((rx + mx) / 2, (ry + my) / 2 + 6 * k,
      mx, my); g.stroke(); }
  g.save(); g.globalAlpha = Math.max(0, 1 - down * 0.5); tug(mid, wl, 0.12);
  for (let i = 0; i < 2; i++) { const q = (time * 0.4 + i * 0.5) % 1; g.strokeStyle = `rgba(200,228,240,${0.35 * (1 - q)})`; g.lineWidth = 1.5 * k;
    g.beginPath(); g.ellipse(mid, wl + 2 * k, L * (0.46 + q * 0.14), L * (0.05 + q * 0.05), 0, 0.15, 3); g.stroke(); }
  g.restore();
  if (f.t < 0.7) for (const q of f.big === 2 ? [-0.3, 0.02, 0.32] : [0.02]) spout(g, mid + q * L, wl, k, f.t + Math.abs(q) * 0.2, f.big || 0);
      // 솟는 물이 누운 몸을 따라 터진다
}
// 얼음 구멍이나 발밑 깊은 물의 큰 물고기: 매달지 않고 머리만 물 위로 세운다. 놓아주면 그대로 내려간다
function mouthUp(g, f, { rx, ry, k, time, M, clear, near: [x, y], fx }) {
  if (M.sub !== 'revive' && f.freed) f.gone ??= time + 1.2;
  const p = ease(f.t / 0.6), down = f.gone == null ? 0 : Math.max(0, time - f.gone), r = Math.max(Math.min(40,
    9 + f.size * 0.95), f.cm >= 60 ? span(f.cm) / long(f.id) : 0) * k,
    top = y - Math.min(r * 2.1, Math.max(r * 0.7, y - ry - r * 0.7)) * p + Math.sin(time * 2.2) * 2 * k + down * down * 70 * k,
      a = Math.PI / 2 + Math.sin(time * 9) * 0.05 * Math.max(0.3, 1.6 - f.t);
  if (f.t < 0.75) fx.look = [x, y - 30 * k];
  if (top > y) return;
  if (!down) { g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(x, top); g.stroke(); }
  if (f.gold && !down) glow(g, x, top + r * 0.9, r * 4.4, '255,186,60', 0.7 * f.gold * p);
  for (const wet of clear ? [1, 0] : [0]) {   // 물이 맑으면 물속의 몸도 비친다
    g.save(); g.beginPath(); g.rect(x - r * 4, wet ? y : y - r * 4, r * 8, wet ? r * 8 : r * 4); g.clip(); g.globalAlpha = wet ? 0.55 : 1;
    g.translate(x, top + r * 0.9); g.rotate(a); caught(g, f.id, 0, 0, r, { wag: time * 5, time, live: 0.6 }); g.restore(); }
  ripple(g, x, y, (20 + Math.sin(time * 3) * 3) * k + r * 0.5, 0.6);
  spout(g, x, y, k, f.t, f.big || 0);
}
// 물고기가 솟는 물기둥. 물 밑의 검은 것이 물고기로 바뀌는 이음을 가린다
function spout(g, x, y, k, t, big) {
  const life = 0.5 + big * 0.08, p = t / life; if (p >= 1) return;
  const tall = [50, 78, 104][big] * k * Math.sin(Math.PI * Math.min(1, 0.16 + p * 0.94)), wide = [8, 13, 24][big] * k * (1 + p * 0.7);
  for (let i = 0; i < 14 + big * 5; i++) {   // 가는 물줄기 여럿이 모여 기둥이 된다. 가운데가 높고 밑동은 물에 녹는다
    const u = Math.sin(i * 12.9 + 1) * 0.94, high = tall * (1 - u * u * 0.72) * (0.62 + 0.38 * Math.abs(Math.sin(i * 7.3 + t * 9))),
      lean = u * wide * (1 + p * 1.4),
      r = (1.3 + 2.1 * Math.abs(Math.sin(i * 5.7))) * k * (1 + big * 0.5) * (1 - p * 0.5), x0 = x + u * wide * 0.8, l = g.createLinearGradient(0,
        y - high, 0, y + 2 * k);
    l.addColorStop(0, 'rgba(240,248,255,0)'); l.addColorStop(0.3, `rgba(236,246,255,${0.62 * (1 - p)})`);
      l.addColorStop(0.6, `rgba(196,220,238,${0.42 * (1 - p)})`);
      l.addColorStop(1, 'rgba(150,186,214,0)');
    g.fillStyle = l; g.beginPath(); g.moveTo(x0 - r * 1.5, y + 2 * k); g.quadraticCurveTo(x0 - r * 0.5 + lean * 0.3,
      y - high * 0.6, x0 + lean * 0.7 - r * 0.4, y - high);
    g.arc(x0 + lean * 0.7, y - high, r, Math.PI, 0); g.quadraticCurveTo(x0 + r * 0.9 + lean * 0.3, y - high * 0.55, x0 + r * 1.5, y + 2 * k); g.fill(); }
}
// 물기둥 속에서 머리부터 곧게 솟고, 꼭대기에서 잠깐 느려졌다가 대 끝에 매달린다
function catchOf(g, f, { rx, ry, wy, k, time, fx, lamp }) {
  const live = f.id && !f.id.startsWith('odd_'), R = [0.32, 0.5, 0.95], t = f.t,
    r = f.cm && live ? span(f.cm) * k / long(f.id) : Math.min(40, 9 + f.size * 0.95) * k,
    ex = live ? rx + 2 * k : rx + 20 * k, ey = live ? ry + 14 * k + r * 1.45 : wy - 34 * k,
    rise = ease(Math.sqrt(Math.min(1, t / R[0]))), home = f.taken ? 0 : ease((t - R[1]) / (R[2] - R[1])), drift = lim((t - R[0]) / (R[1] - R[0]), 0, 1),
    topX = f.x + (ex - f.x) * 0.34, topY = Math.min(ey, f.y - r * 2) - 10 * k, down = r * 2.6,
    x0 = f.x + (topX - f.x) * rise + (ex - topX) * home,
      y0 = (f.y + down) + (topY - f.y - down) * rise - 5 * k * Math.sin(drift * Math.PI) + (ey - topY) * home,
    mouth = f.taken && snatch(g, f, topX, topY, f.y, k), [x, y] = mouth || [x0, y0]; if (f.taken && t > LEAP.bite && !mouth) return;
  const calm = Math.max(0.12, 1.9 - t), turn = live ? Math.PI / 2 + lim(Math.atan2(y - ry,
    x - rx) - Math.PI / 2, -0.5, 0.5) * (1 - home) + Math.sin(time * 13) * 0.14 * calm * home
    : Math.sin(time * 26) * 0.16 * calm * home;
  if (!mouth) { g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry);
    g.lineTo(x - (live ? Math.cos(turn) * r * 1.4 : 0),
    t < 0.5 ? Math.min(f.y + 2 * k, y - (live ? Math.sin(turn) : 1) * r * 1.4) : y - (live ? Math.sin(turn) : 1) * r * 1.4); g.stroke(); }
  const shine = Math.max(0, 1 - Math.abs(t - 0.42) / 0.2);   // 꼭대기에서 등불이 몸을 한 번 훑는다
  if (f.gold) glow(g, x, y, r * 4.2, '255,186,60', 0.75 * f.gold * Math.min(1, t * 3));
  glow(g, x, y, r * (2.6 + shine * 1.6), lamp || '255,226,150', 0.3 * Math.min(1, calm) + shine * 0.5);
  g.save(); if (t < 0.5) { g.beginPath(); g.rect(x - r * 9, y - r * 30, r * 18, f.y + 2 * k - y + r * 30); g.clip(); } g.translate(x, y); g.rotate(turn);
      // 물 밑의 몸은 아직 안 보인다
  if (f.id?.startsWith('odd_')) { if (f.id === 'odd_moon') glow(g, 0, 0, r * 6, '255,242,200', 0.6); thing(g, f.id.slice(4), 0, 0, r * 2.9); }
  else if (f.id) caught(g, f.id, -r * 0.55, 0, r,
    { wag: time * 20 * Math.min(1, calm), time, live: Math.min(1, 0.3 + calm * 0.5) }); else put(g, 'spoon', 0, 0, 30 * k, { ay: 0.5 });
  g.restore(); spout(g, f.x, f.y, k, t, f.big || 0);
  if (t < 0.75) fx.look = [x + (rx - x) * 0.2, Math.min(f.y, y + 20 * k)];   // 눈이 물고기를 따라 올라간다
  if (t > 0.2 && t < 2.4 && Math.sin(time * 19) > 0.4) oval(g, x + Math.sin(time * 7) * 8 * k, y + r * 1.6 + ((time * 60) % 26) * k, 1.4 * k, 2.8 * k,
    'rgba(200,228,255,.8)');
}
function events(S, fx, { x, y, k, rx, ry, wy, R, w, h, at }) {
  const low = (v) => (innerHeight < 480 ? Math.max(v, innerHeight * 0.43) : v);   // 낮은 화면에서는 안내 글을 덮지 않게
  const wet = (n, up, wide = 100, r = 3) => { fx.burst(x, y, n, { up: up * k, wide: wide * k, r: r * k }); };
  for (const e of S.fx.splice(0)) {
    if (e.name === 'feed') { fx.swing = 0; fx.ring(...at, 60); fx.burst(...at, 26, {
      c: '#e8c894', up: 170 * k, wide: 150 * k, r: 3 * k }); } else if (e.name === 'cast') { fx.swing = 0; fx.fly = null;
      } else if (e.name === 'plop') { wet(9, 170, 60); fx.ring(x, y, 40); }
    else if (e.name === 'sign') {   // 던지기 전에 보이는 낌새: 흙탕, 떨어지는 열매, 물을 스치는 날벌레. 낚은 물고기를 비켜 먼 물에 보인다
      const sx = w * (0.6 + Math.random() * 0.16), sy = wy + (h - wy) * (w > h ? 0.16 : 0.1);   // rng-ok 그림만
      if (e.i === 0) fx.burst(sx, sy, 16, { c: '#a5805a', up: 52 * k, wide: 90 * k, r: 6.5 * k, fall: 36, life: 1.5 });
      else if (e.i === 1) fx.burst(sx, sy, 12, { c: e.home ? '#f06a62' : '#ffe2b8', up: 190 * k, wide: 60 * k, r: 4.4 * k, life: 0.9 });
      else fx.burst(sx, sy - 16 * k, 6, { c: '#e6ff9a', up: 40 * k, wide: 240 * k, r: 4 * k, fall: 16, life: 1.3 });
      for (const q of [1, 0.55]) fx.ring(sx, sy, [60, 76, 44][e.i] * q);
    } else if (e.name === 'nib') { fx.dip = 1; wet(3, 80, 40, 2); fx.ring(x, y, 26); }
    else if (e.name === 'bite') { wet(12, 200, 70); fx.ring(x, y, 55); fx.kick(0.8); }
    else if (e.name === 'strike') { R.jolt = 0.2; wet(26, 330, 140, 3.6); fx.ring(x, y, 80); fx.kick(2.2); fx.punch = 0.9;
      fx.word(rx + 20 * k, low(ry - 16 * k), '챔질!',
      '#ffe27a', 26); }
    else if (e.name === 'tug' && e.amp > 1 && S.M.sub === 'wait') {   // 아직 물지 않았는데 세게 후려친다
      fx.dip = 2.2; R.jolt = 0.12; wet(26, 330, 140, 3.6); fx.ring(x, y, 110); fx.kick(1.6); fx.word(x, low(y - 46 * k), '철썩!', '#dff1ff', 24);
    } else if (e.name === 'tug') { wet(Math.round(9 * e.amp), 220 * e.amp, 90); fx.ring(x, y, 60 * e.amp); fx.kick(0.9 * e.amp); }
    else if (e.name === 'land') {
      const big = e.cm >= 100 ? 2 : e.cm >= 30 || !e.cm ? 1 : 0; R.jolt = [0.14, 0.24, 0.34][big];   // 크기에 따라 물기둥과 젖힘이 다르다
      fx.burst(x, y, [16, 30, 46][big], { up: [330, 480, 560][big] * k, wide: [46, 70, 130][big] * k, r: [3.4, 4.6, 5.6][big] * k, life: 0.95 });
      if (e.newGold) { fx.burst(x, y, 40, { c: '#ffc24a', up: 560 * k, wide: 210 * k, r: 4.6 * k, life: 1.5 }); fx.ring(x, y, 190); }
      wet([8, 14, 24][big], 190, [120, 190, 300][big], 3.4); fx.ring(x, y, [70, 110, 160][big]); fx.kick(-0.5); fx.punch = 1;
        fx.fly = { t: 0, x, y, big, id: e.id, size: e.size,
        cm: e.cm || 0, lay: e.lay, taken: e.taken, freed: e.freed, gold: e.newGold ? 1 : e.gold ? 0.5 : 0 };
      const side = [e.newGold ? Math.min(rx + 170 * k, w - 84) : Math.min(rx + 84 * k, w - 52), Math.max(wy - 60 * k,
        h > w ? 290 : h > 480 ? 214 : h * (e.newGold ? 0.56 : 0.43))];
          // 물고기를 가리지 않는 옆자리
      if (e.kg && e.id !== 'juin') fx.word(...side, e.newGold ? `금빛! +${e.kg}칸` : `+${e.kg}칸`, e.gold ? '#ffc24a' : '#ffe27a', e.newGold ? 26 : 22,
        e.newGold ? 0.3 : 0.8);
    } else if (e.name === 'stow') { if (fx.fly) { fx.fly.from = performance.now(); fx.fly.stow = 0.001; }
    } else if (e.name === 'rise') { fx.burst(x, y, 30, { c: '#5b7ba3', up: 260 * k, wide: 120 * k, r: 4 * k }); fx.ring(x, y, 120); fx.kick(-1);
      fx.punch = 0.8; }
    else if (e.name === 'cut' || e.name === 'snap') {
      R.whip = 0; R.wx = x; R.wy = y; R.wob = 0;
      if (e.gold) { fx.burst(rx, ry, 26, { c: '#ffc24a', up: 260 * k, wide: 240 * k, r: 3.4 * k, life: 1.2 }); fx.ring(x, y, 130); }   // 일찍 알아보고 끊은 줄도 금빛이다
      fx.kick(-2.6); wet(14, 220, 110); fx.burst(rx, ry, 10, { c: '#fff2d8', up: 160 * k, wide: 160 * k, r: 2 * k, square: true });
        if (e.name === 'snap') { fx.punch = 1; fx.mute(); fx.word(rx, low(ry - 18 * k), '뚝!', '#ff9a8a', 30); }
    } else if (e.name === 'trapped') { fx.burst(rx - 60 * k, wy + 24 * k, 26, { up: 300 * k, wide: 110 * k, r: 3.4 * k }); fx.ring(rx - 60 * k,
      wy + 26 * k, 70); fx.punch = 0.6; }
    else if (e.name === 'knock') { fx.knock = 0.16; fx.hand = 1.5; }
    else if (e.name === 'seat') { fx.scare = 0.6; fx.hand = 0; }
  }
}
