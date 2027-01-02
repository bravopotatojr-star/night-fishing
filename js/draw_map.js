// 탁자에 펼친 세계 지도: 곳마다 표지가 있고, 간 곳에는 핀이 꽂혀 붉은 실로 이어진다
import { cover, loaded, put, shown, swim, wide } from './art.js';
import { LOCAL } from './stage.js';
import { MARK } from './draw_world.js';
import { KOREAN, LAKES, LAND, RIVERS } from './land.js';
import { box, circ, fade, glow, seedy, text } from './shapes.js';
import { vignette } from './scene.js';
import { isGrand } from './next.js';
import { moonMask } from './moon.js';
import { PLACES, TRIP } from './world.js';

let sea = null, seaKey = '', eye = null, disc = null;
const TOP = 84, LOW = -66, clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));   // 지도에 담은 위도
// 땅 하나의 둘레: 꼭짓점을 모두 지나며 부드럽게 잇는다. 곶과 만이 뭉개지지 않는다
function shore(q, p, X, Y, dy = 0, open = false) {
  const n = p.length, at = (i) => p[open ? clamp(i, 0, n - 1) : (i + n) % n]; q.beginPath(); q.moveTo(X(p[0][0]), Y(p[0][1]) + dy);
  for (let i = 0; i < n - (open ? 1 : 0); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], u = 0.14;
    q.bezierCurveTo(X(b[0] + (c[0] - a[0]) * u), Y(b[1] + (c[1] - a[1]) * u) + dy, X(c[0] - (d[0] - b[0]) * u), Y(c[1] - (d[1] - b[1]) * u) + dy, X(c[0]),
      Y(c[1]) + dy);
  }
  if (!open) q.closePath();
}
// 땅 빛깔 [경도, 위도, 넓이, 빛깔]: 모래, 숲, 눈. 어느 대륙인지 빛깔로도 알아본다
const TINT = [[8, 23, 24, '206,168,92'], [28, 22, 18, '206,168,92'], [46, 23, 14, '206,168,92'], [62, 40, 15, '184,156,92'], [102, 43, 15, '190,160,96'],
  [133, -25, 19, '198,126,72'], [-110, 36, 13, '188,142,86'], [-68, -43, 12, '176,148,92'], [19, -24, 10, '198,150,84'],
  [-61, -5, 19, '66,112,58'], [20, 1, 15, '72,114,58'], [106, 16, 14, '74,120,62'], [113, 0, 13, '66,114,58'], [142, -6, 10, '66,114,58'],
  [-78, 40, 15, '100,124,66'], [12, 50, 18, '108,132,72'], [78, 20, 13, '146,140,74'],
  [-42, 74, 26, '226,226,210'], [-95, 75, 26, '204,208,192'], [100, 74, 24, '192,196,176'], [60, 73, 18, '192,196,176'], [150, 70, 18,
    '186,192,172'], [-150, 69, 14, '192,196,176']];
function land(q, X, Y, s) {
  const pen = clamp(s * 0.5, 1.1, 2.2);
  for (const p of LAND) { shore(q, p, X, Y); q.lineJoin = 'round'; q.lineWidth = 5 * pen; q.strokeStyle = 'rgba(214,232,214,.2)'; q.stroke(); }   // 얕은 물
  for (const p of LAND) { shore(q, p, X, Y, 1.1 * s); q.fillStyle = 'rgba(24,16,12,.5)'; q.fill(); }   // 먹 그늘
  q.save(); q.beginPath(); const all = new Path2D();
  for (const p of LAND) { shore({ beginPath() {}, moveTo: (...v) => all.moveTo(...v), bezierCurveTo: (...v) => all.bezierCurveTo(...v),
    closePath: () => all.closePath() }, p, X, Y); }
  q.clip(all); q.fillStyle = '#948a52'; q.fillRect(0, 0, q.canvas.width, q.canvas.height);
  for (const [a, b, r, c] of TINT) { const x = X(a), y = Y(b), R = r * s * 1.25, e = q.createRadialGradient(x, y, 0, x, y, R);
    e.addColorStop(0, `rgba(${c},.85)`); e.addColorStop(0.55, `rgba(${c},.55)`); e.addColorStop(1, `rgba(${c},0)`); q.fillStyle = e;
      q.fillRect(x - R, y - R, R * 2, R * 2); }
  shore(q, KOREAN, X, Y); q.fillStyle = '#f0c04c'; q.fill();   // 떠나온 곳은 밝게
  for (let i = 0; i < 300; i++) {   // 산과 숲을 적은 짧은 붓자국. 땅 위에만 남는다
    const x = X(-170 + seedy(i) * 340), y = Y(-48 + seedy(i + 200) * 120), r = (0.7 + seedy(i + 4) * 0.8) * s;
    q.lineWidth = pen * 0.6; q.strokeStyle = 'rgba(28,20,12,.42)'; q.beginPath(); q.moveTo(x - r, y); q.lineTo(x, y - r * 1.1); q.lineTo(x + r, y);
      q.stroke();
  }
  q.restore();
  for (const p of LAND) { shore(q, p, X, Y); q.lineWidth = pen; q.strokeStyle = '#17100c'; q.stroke(); }
  q.lineCap = 'round'; for (const p of RIVERS) { shore(q, p, X, Y, 0, true); q.lineWidth = pen * 1.5; q.strokeStyle = '#2f6d78'; q.stroke(); }
  for (const p of LAKES) { shore(q, p, X, Y); q.fillStyle = '#4f8f92'; q.fill(); q.lineWidth = pen * 0.7; q.strokeStyle = '#17100c'; q.stroke(); }
}
function chart(s) {   // 움직이지 않는 바탕은 한 번만 그려 둔다
  const key = `${s}|${loaded()}`; if (key === seaKey) return sea;
  const W = Math.ceil(360 * s), H = Math.ceil((TOP - LOW) * s); seaKey = key; sea ??= document.createElement('canvas'); sea.width = W; sea.height = H;
  const q = sea.getContext('2d', { willReadFrequently: true }); cover(q, 'chart', 0, 0, W, H); q.fillStyle = 'rgba(44,104,116,.34)';
    q.fillRect(0, 0, W, H);
  land(q, (a) => (a + 180) * s, (b) => (TOP - b) * s, s);
  q.globalCompositeOperation = 'multiply'; q.globalAlpha = 0.5; cover(q, 'chart', 0, 0, W, H, 0.2, 0.8, 1.6);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  put(q, 'compass', 40 * s, 128 * s, 30 * s, { a: 0.9 }); put(q, 'serpent', 150 * s, 130 * s, 16 * s, { a: 0.9 });
  put(q, 'serpent', 262 * s, 118 * s, 14 * s, { a: 0.9, flip: true });
  return sea;
}
export const HOME = { id: 'home', at: [128, 36.5] };   // 처음 그 호수. 찍은 적 없는 젖은 점
// 화면 크기에 맞춘 지도의 자리. 가까운 곳끼리는 손가락이 겹치지 않게 조금씩 비켜 둔다 (단추도 이 자리에 놓인다)
let laid = null, laidKey = '';   // 창 크기와 고른 곳이 그대로면 다시 셈하지 않는다
export function layout(w, h, sel, home) {
  const key = [w, h, sel, !!home].join(); if (key !== laidKey) { laidKey = key; laid = lay(w, h, sel, home); } return laid;
}
function lay(w, h, sel, home) {
  const tall = h > w, low = h <= 480, top = low ? 8 : 34, foot = tall ? 236 : low ? 124 : 158, room = h - foot, k = clamp(Math.min(w, h * 1.5) / 820, 0.72,
    1.25),
    s = tall ? Math.min(3.4, (room - top) / 104) : Math.min((w - 44) / 354, (room - top) / 88), list = home ? [...PLACES, HOME] : PLACES,
    at = (list[sel] || list[0]).at, half = w / 2 / s, lon = clamp(at[0], half - 184, 184 - half), lat = low && !tall ? 15 : 21, mid = (top + room) / 2,
    X = (v) => w / 2 + (v - lon) * s, Y = (v) => mid - (v - lat) * s, gap = 50, edge = 27,
    spots = list.map((p) => ({ x: X((p.sign || p.at)[0]), y: Y((p.sign || p.at)[1]), tx: X(p.at[0]), ty: Y(p.at[1]) }));
  for (let n = 0; n < 90; n++) {
    spots.forEach((a, i) => spots.forEach((b, j) => {
      if (j <= i) return; const dx = b.x - a.x || 0.1, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= gap) return;
      const q = (gap - d) / 2 / d; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; }));
    for (const a of spots) { a.x = clamp(a.x, edge, w - edge); a.y = clamp(a.y, top + 30, room - 26); }
  }
  return { X, Y, s, k, room, top, spots, list, lon };
}
// 핀 하나: 끝이 (x, y)에 박힌다. lift만큼 떠 있으면 그림자가 떨어진다
function pin(g, x, y, k, lift = 0, gold = false) {
  const hx = x + 9 * k, hy = y - 27 * k - lift, r = 8.5 * k;
  g.lineCap = 'round'; g.lineWidth = 3 * k; g.strokeStyle = `rgba(12,8,6,${0.42 / (1 + lift * 0.03)})`; g.beginPath();
  g.moveTo(x + lift * 0.5, y + lift * 0.16); g.lineTo(x + lift * 0.5 + 22 * k, y + lift * 0.16 - 7 * k); g.stroke();
  g.lineWidth = 4.4 * k; g.strokeStyle = '#0b0a0d'; g.beginPath(); g.moveTo(x, y - lift); g.lineTo(hx, hy); g.stroke();
  g.lineWidth = 2 * k; g.strokeStyle = '#dfe6ea'; g.beginPath(); g.moveTo(x, y - lift); g.lineTo(hx, hy); g.stroke();
  circ(g, hx, hy, r + 2 * k, '#0b0a0d'); circ(g, hx, hy, r, gold ? '#b07a1a' : '#b3261c'); circ(g, hx - 1.6 * k, hy - 1.6 * k, r * 0.72,
    gold ? '#f2c24a' : '#d9402e');
  circ(g, hx - 3 * k, hy - 3.4 * k, r * 0.26, 'rgba(255,240,226,.95)');
  return [hx, hy];
}
// 핀과 핀 사이에 늘어진 붉은 실. part만큼만 풀려 나간다
function thread(g, a, b, k, part = 1) {
  const sag = Math.min(26, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.07) * k, pts = [];
  for (let i = 0; i <= 18; i++) { const q = i / 18 * part; pts.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * 3.1416) * sag]); }
  const go = (dy) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + dy)); g.stroke(); };
  g.lineCap = 'round'; g.lineWidth = 2.6 * k; g.strokeStyle = 'rgba(14,8,6,.4)'; go(4 * k); g.strokeStyle = '#4a0f0a'; go(0);
  g.lineWidth = 1.5 * k; g.strokeStyle = '#d2402c'; go(-0.4 * k);
}
export function drawMap(g, M, world, w, h, time) {
  const all = PLACES.every((p) => world.done[p.id]), sel = M.sub === 'back' ? PLACES.length : M.shop?.sel ?? 0,
    L = layout(w, h, sel, all || M.sub === 'back'),
    { X, Y, s, k, room, spots, list } = L, open = Object.keys(world.done).length + TRIP.open, stab = M.stab;
  eye = eye == null || Math.abs(eye - L.lon) > 400 ? L.lon : eye + (L.lon - eye) * 0.16; const off = (L.lon - eye) * s;
  box(g, -20, -20, w + 40, h + 40, '#1a110c');
  for (let i = 0; i < 9; i++) { const y = i * h / 8; g.fillStyle = i % 2 ? 'rgba(70,44,26,.34)' : 'rgba(48,30,19,.5)';
    g.fillRect(-20, y, w + 40, h / 8 - 3); }   // 탁자
  g.save(); g.translate(off, 0);
  const x0 = X(-180), y0 = Y(TOP), W = 360 * s, H = (TOP - LOW) * s, hop = stab && stab.t > TRIP.stab[0] ? Math.max(0,
    0.3 - (stab.t - TRIP.stab[0])) * 10 * k : 0;
  g.translate(0, Math.sin(time * 60) * hop); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x0 + 7 * k, y0 + 9 * k, W, H); g.drawImage(chart(s), x0, y0);
  g.lineWidth = 3 * k; g.strokeStyle = '#17100c'; g.strokeRect(x0, y0, W, H); g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(40,26,14,.55)';
    g.strokeRect(x0 + 7 * k, y0 + 7 * k, W - 14 * k, H - 14 * k);
  glow(g, w * 0.5 - off, room * 0.35, Math.max(w, h) * 0.55, '255,206,130', 0.2 + Math.sin(time * 6) * 0.008);   // 등불 아래 펼친 지도
  if (sel < PLACES.length) text(g, '한국', X(126.5), Y(27) + 14, 14, '#ffe9b8');   // 떠나온 곳
  const heads = {};
  list.forEach((p, i) => {
    const q = spots[i], on = world.done[p.id], can = p === HOME || i < open || on, me = i === sel, far = Math.hypot(q.x - q.tx, q.y - q.ty);
    if (far > 9) { g.lineWidth = (p.sign ? 3 : 1.6) * k; g.strokeStyle = p.sign ? 'rgba(122,30,18,.95)' : 'rgba(30,18,10,.6)';
      g.setLineDash(p.sign ? [5, 4] : [3, 3]); g.beginPath(); g.moveTo(q.tx, q.ty); g.lineTo(q.x, q.y);
      g.stroke(); g.setLineDash([]); circ(g, q.tx, q.ty, (p.sign ? 4.4 : 2.6) * k, '#2a180e'); if (p.sign) circ(g, q.tx, q.ty, 2.8 * k, '#d9402e'); }
    if (me) glow(g, q.x, q.y, 46 * k, '255,236,170', 0.7 + Math.sin(time * 4) * 0.1);
    if (p === HOME) { const u = (time * 0.7) % 1; glow(g, q.x, q.y, 16 * k, '90,160,240', 0.5); circ(g, q.x, q.y, 4.6 * k, '#2f6fb4');
      g.strokeStyle = `rgba(47,111,180,${1 - u})`; g.lineWidth = 2.4 * k; g.beginPath(); g.arc(q.x, q.y, (6 + u * 18) * k, 0, 7); g.stroke(); return; }
    const n = MARK[p.id], z = Math.min(36 * k, 42 * k / wide(n)); put(g, n, q.x, q.y + z * 0.46, z, { tone: can ? null : '#4a3c26', a: can ? 1 : 0.5 });
    if (can && !on && !me) { g.lineWidth = 1.8 * k; g.strokeStyle = `rgba(168,40,26,${0.55 + Math.sin(time * 3 + i) * 0.3})`; g.beginPath();
        // 아직 안 간 곳: 붉은 연필 동그라미
      for (let a = 0; a <= 6.7; a += 0.3) g[a ? 'lineTo' : 'moveTo'](q.x + Math.cos(a) * (22 + seedy(i) * 2 + a * 0.3) * k, q.y + Math.sin(a) * 20 * k);
        g.stroke(); }
    if (on && !(stab && stab.i === i)) heads[p.id] = pin(g, q.x, q.y + 4 * k, k, 0, M.full?.(p.id));
  });
  const way = Object.keys(world.done).filter((id) => heads[id]); way.slice(1).forEach((id, i) => thread(g, heads[way[i]], heads[id], k));
  const up = list.findIndex((p) => p.id && p.id === M.tide); if (up >= 0 && !stab) {   // 오늘 밤 물때가 드는 곳 위에 오늘의 달이 걸린다
    const r = 12 * k, x = spots[up].x + Math.sin(time * 0.9) * 1.5 * k, y = Math.max(Y(TOP) + r * 1.6, spots[up].y - 46 * k);
    circ(g, x, y, r * 2, 'rgba(14,24,48,.34)'); glow(g, x, y, r * (3 + Math.sin(time * 2) * 0.3), '176,208,255', 0.9); circ(g, x, y, r + 2.4 * k, '#101a30');
    if (!disc) disc = document.createElement('canvas'); disc.width = disc.height = 96; const q = disc.getContext('2d'); q.fillStyle = '#f6f1dc';
      q.fillRect(0, 0, 96, 96);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(moonMask(), 0, 0, 96, 96); g.drawImage(disc, x - r, y - r, r * 2, r * 2); }
  const q = spots[sel];
  if (stab && q) {
    const [fall, land] = TRIP.stab, t = stab.t, x = q.x, y = q.y + 4 * k, lift = t < fall ? (1 - (t / fall) ** 2) * 34 * k : 0,
      tip = pin(g, x, y, k * 1.1, lift),
      u = (t - fall) / (land - fall), last = way[way.length - 1];
    if (u > 0) {   // 종이가 움푹 들어가고 붉은 실이 새 핀까지 풀려 온다
      g.lineWidth = 2 * k; g.strokeStyle = `rgba(30,18,10,${Math.max(0, 0.9 - u)})`;
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + seedy(i), r = (8 + u * 26 * (0.6 + seedy(i + 9) * 0.6)) * k; g.beginPath();
        g.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.3);
        g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6); g.stroke(); }
      if (last) thread(g, heads[last], tip, k, Math.min(1, u * 1.5));
    }
  } else if (q && list[sel] !== HOME && !world.done[list[sel].id]) pin(g, q.x, q.y + 4 * k, k * 1.1, (30 + Math.sin(time * 4) * 5) * k);   // 꽂으려고 들고 있는 핀
  if (q && list[sel]) { const p = list[sel], n = p === HOME ? '처음 그 호수' : p.name, low = q.y + 40 * k > room - 4;
    if (p.sign) text(g, n, Math.min(w - 40, q.x + 46 * k), q.y + 14 * k, 16, '#ffe9b8');   // 한국을 가리지 않게 옆에 적는다
    else text(g, n, clamp(q.x, 62, w - 62), low ? q.y - 64 * k : q.y + 38 * k, 16, '#ffe9b8'); }
  g.restore();
  fade(g, -20, room - 20, w + 40, 34, 'rgba(14,10,9,0)', 'rgba(14,10,9,.94)'); box(g, -20, room + 13, w + 40, h, 'rgba(14,10,9,.94)'); vignette(g, w, h, 0.4);
  const p = list[sel]; if (p?.fish && loaded()) shown(`${LOCAL(p)}_town`);   // 고르는 동안 그곳 그림을 미리 푼다
  const row = document.getElementById('shopTop').getBoundingClientRect(), f = Math.min(26, row.height + 6);
  if (p?.fish && shown('pine')) p.fish.forEach((o, i) => {   // 그곳의 물고기들. 아직 못 잡은 것은 그림자다
    const n = p.fish.length, c = Math.min(74, row.width * 0.6 / n), x = row.left + row.width / 2 + (i - (n - 1) / 2) * c, got = M.seen?.(o.id);
      if (isGrand(o, got)) glow(g, x, row.top + row.height / 2, c * 0.62, '255,204,92', 0.6); swim(g, o.id, x, row.top + row.height / 2,
      Math.min(c * 0.86, f * 2.6), time * 4 + i, { tone: got ? null : '#6f685c' }); });
}
