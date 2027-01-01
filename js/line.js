// 낚싯대와 줄: 늘어진 줄이 당겨지면 물을 털며 팽팽해지고, 떨고, 터지면 채찍처럼 되감긴다. 규칙의 숫자(힘, 당김, 거리)만 보고 그린다
import { FIGHT } from './rules.js';
import { TRICK } from './trick.js';
import { gathering } from './draw_dough.js';
import { thing } from './draw_odd.js';
import { circ, fish, glow, long, oval, put, slab, text } from './shapes.js';
import { tug, wet } from './shade_water.js';

const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); }, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const SEG = 26, ROD = 14;
// 줄의 상태: sag 늘어짐(1)~팽팽함(0), wob 떨림의 크기, side 물고기가 옆으로 끄는 자리, slide 몸이 끌려간 거리
const fresh = (time) => ({ time, sag: 1, sagV: 0, wob: 0, phase: 0, side: 0, sideV: 0, slide: 0, lean: 0, loose: true, hang: 0, hangV: 0, whip: 9,
  wx: 0, wy: 0, bold: false });

// 몸보다 먼저 부른다. 버티는 몸의 기울기와 끌려간 거리를 돌려준다
export function strain(M, fx, time) {
  const R = fx.rope ||= fresh(time), dt = lim(time - R.time, 0, 0.05), on = M.sub === 'fight' && M.hide < 0.05, pull = on ? M.pull : 0;
  R.time = time;
  const load = on ? Math.max(M.tension, M.pull * 0.9, M.reeling ? 0.42 : 0) : M.sub === 'bite' ? 0.2 : 0, want = 1 - lim((load - 0.1) / 0.34, 0, 1);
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
  const { w, c: k, tip, time, gy: wy, down } = P, away = hide > 0.05, load = M.sub === 'fight' ? M.tension : 0, hand = [17 * k, -19 * k],
    c0 = Math.cos(-R.lean), s0 = Math.sin(-R.lean); R.bold = !!S.bag.rod.line;
  const bx = away ? tip - 18 * k : me + hand[0] * c0 - hand[1] * s0, by = away ? wy - 4 * k : wy + 4 * k + hand[0] * s0 + (hand[1] - 4 * k) * c0;
  const run = P.rod[0] - me - 17 * k, rise = P.rod[1] - wy + 19 * k, len = Math.hypot(run, rise) * (away ? 0.6 : 1.06),
    a0 = (away ? -0.75 : Math.atan2(rise, run)) - R.lean * 0.9 - (R.lift || 0) * 0.42 + swing(fx.swing);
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
  if (fx.fly && !M.watching?.() && (M.sub === 'after' || M.sub === 'revive'))
    (M.sub === 'revive' || fx.fly.low || fx.fly.lay ? (down ? mouthUp : cradle) : catchOf)(g, fx.fly,
     { rx, ry, wy, k, time, M, clear: P.cross, w, near: down ? [sx, sy] : P.near });
}
// 얼음 밑으로 곧게 내려간 줄과 미끼
function sinker(g, a, b, k, time) {
  g.lineWidth = 1.3 * k; g.strokeStyle = 'rgba(226,246,255,.6)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  glow(g, b[0], b[1], 16 * k, '255,226,160', 0.5 + 0.2 * Math.sin(time * 2)); circ(g, b[0], b[1], 2.6 * k, '#ffe7b0');
}
// 깊은 물속의 검은 것. 물고기든 손님이든 똑같은 그림자다
function deepOne(g, M, R, { x, y, rx, ry, sx, sy, k, time, fx, o }) {
  const run = lim(R.sideV, -2, 2), big = (1 + 0.5 * (1 - lim(M.dist, 0, 1))) * k;
  glow(g, x, y + 10 * k, 84 * big, '130,226,232', 0.34);   // 등불이 얼음 구멍으로 비쳐 든 빛
  glow(g, x + run * 5 * k, y + 20 * big, 46 * big, '0,8,16', 0.6);
  const way = run < 0 ? 1 : -1, beat = time * (3 + M.pull * 9);   // 꿈틀거리는 몸. 머리는 줄 끝에, 꼬리는 흐려진다. 물고기든 손님이든 같은 모양이다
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
function fight(g, M, R, { x, y, rx, ry, k, h, time, fx, o, sx, sy }) {
  if (o.down && !(M.hop > 0)) { deepOne(g, M, R, { x, y, rx, ry, sx, sy, k, time, fx, o }); return; }
  if (o.down) { x = sx; y = sy; o = { ...o, down: false }; }   // 옆에서 본 물에서도 뛰는 동안에는 물 위로 나온다
  let ex = x, ey = y;   // 줄 끝. 뛰는 동안에는 물고기의 입에 달려 있다
  if (M.hop > 0) {   // 물 위로 뛰어오른다. 뛰는 것은 물고기뿐이다
    const f = M.bite.fish, s = Math.min(44, f.size) * k, u = Math.sin(Math.PI * M.hop), a = (M.hop - 0.5) * 2.2, cx = x + (M.hop - 0.5) * 40 * k,
      cy = y - u * 74 * k;
    ex = cx - Math.cos(a) * s * 0.9; ey = cy - Math.sin(a) * s * 0.9; g.save(); g.translate(cx, cy); g.rotate(a); fish(g, f.id, 0, 0, s * 0.95, false,
      time * 20); g.restore();
    if (u > 0.3) fx.burst(x, y - u * 50 * k, 1, { up: 120 * k, wide: 90 * k, r: 2.6 * k });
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
function cradle(g, f, { rx, ry, k, time, M, near, w }) {
  f.low = true; if (M.sub !== 'revive' && (f.freed || f.was)) f.gone ??= time + (f.was ? 0 : 1.2); f.was = M.sub === 'revive' || f.was;
  const p = ease(f.t / 0.7), down = f.gone == null ? 0 : Math.max(0, time - f.gone),
    up = down || !f.was ? 1 : Math.min(1, M.ease / TRICK.revive), flat = f.id === 'neopchi';   // 넙치는 눈이 오른쪽이라 머리를 오른쪽에 둔다
  const L = Math.min(w * 0.86, Math.max(110, Math.min(330, 20 + 60 * Math.log2((f.cm || f.size * 5) / 10))) * k), r = L / long(f.id);
      // 길이는 잰 cm를 따른다. 큰 놈은 정말 크다
  const ex = Math.min(near[0] + 6 * k, w * 1.04 - L) + (flat ? L - r * 2.04 : r * 0.9), x = f.x + (ex - f.x) * p - down * 20 * k,
    y = near[1] + (6 + Math.sin(time * 1.7) * 1.5 + down * down * 46) * k - r * 0.34 * p * up;
  if (down > 1.6) return;
  const wl = near[1] + 9 * k, mid = flat ? x + r * 2.04 - L / 2 : x + L / 2 - r * 0.9, tilt = (1 - up) * 0.5 * p;   // 물 위는 또렷하게, 물 아래는 흐리게 두 번 그린다
  for (const wet of [1, 0]) { g.save(); g.beginPath(); g.rect(x - L * 1.5, wet ? wl : wl - L, L * 3, L); g.clip();
    g.globalAlpha = Math.max(0, 1 - down * 0.65) * (wet ? 0.5 : 1); g.translate(x, y); g.rotate(tilt + (flat ? Math.PI : 0));
    fish(g, f.id, flat ? -r * 1.14 : 0, 0, r, false, time * (1.5 + up * 5)); g.restore(); }
  if (!down && !flat) { const mx = x - Math.cos(tilt) * r * 0.5, my = y - Math.sin(tilt) * r * 0.5;   // 놓아줄 때까지 줄은 입에 걸려 있다
    g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo((rx + mx) / 2, (ry + my) / 2 + 6 * k,
      mx, my); g.stroke(); }
  g.save(); g.globalAlpha = Math.max(0, 1 - down * 0.5); tug(mid, wl, 0.12);
  for (let i = 0; i < 2; i++) { const q = (time * 0.4 + i * 0.5) % 1; g.strokeStyle = `rgba(200,228,240,${0.35 * (1 - q)})`; g.lineWidth = 1.5 * k;
    g.beginPath(); g.ellipse(mid, wl + 2 * k, L * (0.46 + q * 0.14), L * (0.05 + q * 0.05), 0, 0.15, 3); g.stroke(); }
  g.restore();
}
// 얼음 구멍이나 발밑 깊은 물의 큰 물고기: 매달지 않고 머리만 물 위로 세운다. 놓아주면 그대로 내려간다
function mouthUp(g, f, { rx, ry, k, time, M, clear, near: [x, y] }) {
  if (M.sub !== 'revive' && f.freed) f.gone ??= time + 1.2;
  const p = ease(f.t / 0.6), down = f.gone == null ? 0 : Math.max(0, time - f.gone), r = Math.min(40, 9 + f.size * 0.95) * k,
    top = y - r * 2.1 * p + Math.sin(time * 2.2) * 2 * k + down * down * 70 * k, a = Math.PI / 2 + Math.sin(time * 9) * 0.05 * Math.max(0.3, 1.6 - f.t);
  if (top > y) return;
  if (!down) { g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(x, top); g.stroke(); }
  for (const wet of clear ? [1, 0] : [0]) {   // 물이 맑으면 물속의 몸도 비친다
    g.save(); g.beginPath(); g.rect(x - r * 4, wet ? y : y - r * 4, r * 8, wet ? r * 8 : r * 4); g.clip(); g.globalAlpha = wet ? 0.55 : 1;
    g.translate(x, top + r * 0.9); g.rotate(a); fish(g, f.id, 0, 0, r, false, time * 5); g.restore(); }
  ripple(g, x, y, (20 + Math.sin(time * 3) * 3) * k + r * 0.5, 0.6);
}
function catchOf(g, f, { rx, ry, wy, k, time }) {   // 물에서 솟아 대 끝에 매달린다. 물고기는 머리를 위로
  const live = f.id && !f.id.startsWith('odd_'), p = Math.min(1, f.t / 0.55),
    r = f.cm && live ? (12 + 30 * Math.log2(1 + f.cm / 3.2)) * k / long(f.id) : Math.min(40, 9 + f.size * 0.95) * k,
    ex = live ? rx + 2 * k : rx + 20 * k, ey = live ? ry + 14 * k + r * 1.45 : wy - 34 * k, x = f.x + (ex - f.x) * p,
    y = f.y + (ey - f.y) * p - Math.sin(Math.PI * p) * 120 * k;
  const calm = Math.max(0.12, 1.6 - f.t), turn = (live ? Math.PI / 2 : 0) + (p < 1 ? (1 - p) * 5 : Math.sin(time * (live ? 13 : 26)) * 0.16 * calm);
  g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(x - Math.cos(turn) * r * 1.4,
    y - Math.sin(turn) * r * 1.4); g.stroke();
  glow(g, x, y, r * 2.6, '255,226,150', 0.3 * Math.min(1, calm)); g.save(); g.translate(x, y); g.rotate(turn);
  if (f.id?.startsWith('odd_')) { if (f.id === 'odd_moon') glow(g, 0, 0, r * 6, '255,242,200', 0.6); thing(g, f.id.slice(4), 0, 0, r * 2.9); }
  else if (f.id) fish(g, f.id, -r * 0.55, 0, r, false, time * 18 * Math.min(1, calm)); else put(g, 'spoon', 0, 0, 30 * k, { ay: 0.5 });
  g.restore();
  if (p >= 1 && f.t < 2.2 && Math.sin(time * 19) > 0.55) oval(g, x + Math.sin(time * 7) * 8 * k, y + (18 + (time * 60) % 20) * k, 1.6 * k, 2.6 * k,
    'rgba(200,228,255,.8)');
}
function events(S, fx, { x, y, k, rx, ry, wy, R, w, h, at }) {
  const low = (v) => (innerHeight < 480 ? Math.max(v, innerHeight * 0.43) : v);   // 낮은 화면에서는 안내 글을 덮지 않게
  const wet = (n, up, wide = 100, r = 3) => { fx.burst(x, y, n, { up: up * k, wide: wide * k, r: r * k }); };
  for (const e of S.fx.splice(0)) {
    if (e.name === 'feed') { fx.swing = 0; fx.ring(...at, 60); fx.burst(...at, 26, {
      c: '#e8c894', up: 170 * k, wide: 150 * k, r: 3 * k }); } else if (e.name === 'cast') { fx.swing = 0; fx.fly = null;
      } else if (e.name === 'plop') { wet(9, 170, 60); fx.ring(x, y, 40); }
    else if (e.name === 'nib') { fx.dip = 1; wet(3, 80, 40, 2); fx.ring(x, y, 26); }
    else if (e.name === 'bite') { wet(12, 200, 70); fx.ring(x, y, 55); fx.kick(0.8); }
    else if (e.name === 'strike') { wet(26, 330, 140, 3.6); fx.ring(x, y, 80); fx.kick(2.2); fx.punch = 0.9;
      fx.word(rx + 20 * k, low(ry - 16 * k), '챔질!',
      '#ffe27a', 26); }
    else if (e.name === 'tug') { wet(Math.round(9 * e.amp), 220 * e.amp, 90); fx.ring(x, y, 60 * e.amp); fx.kick(0.9 * e.amp); }
    else if (e.name === 'land') {
      wet(34, 420, 180, 4.2); fx.ring(x, y, 100); fx.kick(-1.6); fx.punch = 1; fx.fly = { t: 0, x, y, id: e.id, size: e.size,
        cm: e.cm || 0, lay: e.lay, freed: e.freed };
      if (e.kg) fx.word(Math.min(rx + 84 * k, w - 52), Math.max(wy - 60 * k, h > w ? 290 : h > 480 ? 214 : h * 0.43), `+${e.kg}칸`, '#ffe27a', 28);
    } else if (e.name === 'rise') { fx.burst(x, y, 30, { c: '#5b7ba3', up: 260 * k, wide: 120 * k, r: 4 * k }); fx.ring(x, y, 120); fx.kick(-1);
      fx.punch = 0.8; }
    else if (e.name === 'cut' || e.name === 'snap') {
      R.whip = 0; R.wx = x; R.wy = y; R.wob = 0;
      fx.kick(-2.6); wet(14, 220, 110); fx.burst(rx, ry, 10, { c: '#fff2d8', up: 160 * k, wide: 160 * k, r: 2 * k, square: true });
        if (e.name === 'snap') { fx.punch = 1; fx.mute(); fx.word(rx, low(ry - 18 * k), '뚝!', '#ff9a8a', 30); }
    } else if (e.name === 'trapped') { fx.burst(rx - 60 * k, wy + 24 * k, 26, { up: 300 * k, wide: 110 * k, r: 3.4 * k }); fx.ring(rx - 60 * k,
      wy + 26 * k, 70); fx.punch = 0.6; }
    else if (e.name === 'knock') { fx.knock = 0.16; fx.hand = 1.5; }
    else if (e.name === 'seat') { fx.scare = 0.6; fx.hand = 0; }
  }
}
