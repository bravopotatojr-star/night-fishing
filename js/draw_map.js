// 탁자에 펼친 세계 지도: 곳마다 표지가 있고, 간 곳에는 핀이 꽂혀 붉은 실로 이어진다
import { cover, loaded, put, shown, swim, wide } from './art.js';
import { LOCAL } from './stage.js';
import { MARK } from './draw_world.js';
import { LAND } from './land.js';
import { box, circ, fade, glow, seedy, text } from './shapes.js';
import { vignette } from './scene.js';
import { isGrand } from './next.js';
import { moonShade } from './moon.js';
import { PLACES, TRIP } from './world.js';

let sea = null, seaKey = '', eye = null;
const TOP = 84, LOW = -66, clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));   // 지도에 담은 위도
// 땅 하나의 둘레: 꼭짓점 사이를 둥글게 잇는다
function shore(q, p, X, Y, dy) {
  q.beginPath();
  for (let i = 0; i <= p.length; i++) {
    const a = p[i % p.length], b = p[(i + 1) % p.length], x = (X(a[0]) + X(b[0])) / 2, y = (Y(a[1]) + Y(b[1])) / 2 + dy;
    if (i) q.quadraticCurveTo(X(a[0]), Y(a[1]) + dy, x, y); else q.moveTo(x, y);
  }
  q.closePath();
}
function land(q, X, Y, s) {
  for (const p of LAND) { shore(q, p, X, Y, 1.5 * s); q.fillStyle = 'rgba(24,16,12,.5)'; q.fill(); }   // 먹 그늘
  for (const p of LAND) {
    shore(q, p, X, Y, 0); q.fillStyle = '#8f8450'; q.fill(); q.lineJoin = 'round'; q.lineWidth = 6; q.strokeStyle = 'rgba(66,54,26,.5)'; q.stroke();
    q.lineWidth = 2.6; q.strokeStyle = '#17100c'; q.stroke();
  }
  for (let i = 0; i < 260; i++) {   // 산과 숲을 적은 짧은 붓자국. 땅 위에만 남긴다
    const x = X(-170 + seedy(i) * 340), y = Y(-48 + seedy(i + 200) * 120), r = (0.8 + seedy(i + 4)) * s;
    if (q.getImageData(x, y, 1, 1).data[0] < q.getImageData(x, y, 1, 1).data[2] + 40) continue;
    q.lineWidth = 1.4; q.strokeStyle = 'rgba(28,20,12,.5)'; q.beginPath(); q.moveTo(x - r, y); q.lineTo(x, y - r * 1.1); q.lineTo(x + r, y); q.stroke();
  }
}
function chart(s) {   // 움직이지 않는 바탕은 한 번만 그려 둔다
  const key = `${s}|${loaded()}`; if (key === seaKey) return sea;
  const W = Math.ceil(360 * s), H = Math.ceil((TOP - LOW) * s); seaKey = key; sea ??= document.createElement('canvas'); sea.width = W; sea.height = H;
  const q = sea.getContext('2d', { willReadFrequently: true }); cover(q, 'chart', 0, 0, W, H); q.fillStyle = 'rgba(44,104,116,.34)';
    q.fillRect(0, 0, W, H);
  land(q, (a) => (a + 180) * s, (b) => (TOP - b) * s, s);
  q.globalCompositeOperation = 'multiply'; q.globalAlpha = 0.5; cover(q, 'chart', 0, 0, W, H, 0.2, 0.8, 1.6);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  put(q, 'compass', 40 * s, 128 * s, 30 * s, { a: 0.9 }); put(q, 'serpent', 133 * s, 126 * s, 16 * s, { a: 0.9 });
  put(q, 'serpent', 262 * s, 118 * s, 14 * s, { a: 0.9, flip: true });
  return sea;
}
export const HOME = { id: 'home', at: [128, 36] };   // 처음 그 호수. 찍은 적 없는 젖은 점
// 화면 크기에 맞춘 지도의 자리. 가까운 곳끼리는 손가락이 겹치지 않게 조금씩 비켜 둔다 (단추도 이 자리에 놓인다)
export function layout(w, h, sel, home) {
  const tall = h > w, low = h <= 480, top = low ? 8 : 34, foot = tall ? 236 : low ? 124 : 158, room = h - foot, k = clamp(Math.min(w, h * 1.5) / 820, 0.72,
    1.25),
    s = tall ? Math.min(3.4, (room - top) / 104) : Math.min((w - 44) / 354, (room - top) / 88), list = home ? [...PLACES, HOME] : PLACES,
    at = (list[sel] || list[0]).at, half = w / 2 / s, lon = clamp(at[0], half - 184, 184 - half), lat = 21, mid = (top + room) / 2,
    X = (v) => w / 2 + (v - lon) * s, Y = (v) => mid - (v - lat) * s, gap = 50, edge = 27,
    spots = list.map((p) => ({ x: X(p.at[0]), y: Y(p.at[1]), tx: X(p.at[0]), ty: Y(p.at[1]) }));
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
  const heads = {};
  list.forEach((p, i) => {
    const q = spots[i], on = world.done[p.id], can = p === HOME || i < open || on, me = i === sel, far = Math.hypot(q.x - q.tx, q.y - q.ty);
    if (far > 9) { g.lineWidth = 1.6 * k; g.strokeStyle = 'rgba(30,18,10,.6)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(q.tx, q.ty); g.lineTo(q.x, q.y);
      g.stroke(); g.setLineDash([]); circ(g, q.tx, q.ty, 2.6 * k, '#2a180e'); }
    if (me) glow(g, q.x, q.y, 46 * k, '255,236,170', 0.7 + Math.sin(time * 4) * 0.1);
    if (p === HOME) { const u = (time * 0.7) % 1; glow(g, q.x, q.y, 26 * k, '90,160,240', 0.8); circ(g, q.x, q.y, 6 * k, '#2f6fb4');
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
    circ(g, x, y, r, '#f6f1dc'); moonShade(g, x, y, r); }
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
    text(g, n, clamp(q.x, 62, w - 62), low ? q.y - 64 * k : q.y + 38 * k, 16, '#ffe9b8'); }
  g.restore();
  fade(g, -20, room - 20, w + 40, 34, 'rgba(14,10,9,0)', 'rgba(14,10,9,.94)'); box(g, -20, room + 13, w + 40, h, 'rgba(14,10,9,.94)'); vignette(g, w, h, 0.4);
  const p = list[sel]; if (p?.fish && loaded()) shown(`${LOCAL(p)}_town`);   // 고르는 동안 그곳 그림을 미리 푼다
  const row = document.getElementById('shopTop').getBoundingClientRect(), f = Math.min(26, row.height + 6);
  if (p?.fish && shown('pine')) p.fish.forEach((o, i) => {   // 그곳의 물고기 셋. 아직 못 잡은 것은 그림자다
    const c = Math.min(74, row.width * 0.15), x = row.left + row.width / 2 + (i - 1) * c, got = M.seen?.(o.id);
      if (isGrand(o, got)) glow(g, x, row.top + row.height / 2, c * 0.62, '255,204,92', 0.6); swim(g, o.id, x, row.top + row.height / 2,
      Math.min(c * 0.86, f * 2.6), time * 4 + i, { tone: got ? null : '#6f685c' }); });
}
