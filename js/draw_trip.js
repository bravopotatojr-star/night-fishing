// 횟집에서의 선언, 세계 지도, 도착한 첫 순간 그리기
import { cover, has, loaded, put, shown, strip, swim, wide } from './art.js';
import { doll } from './doll.js';
import { backdrop, MARK } from './draw_world.js';
import { lantern, LOCAL, pier, wear } from './stage.js';
import { fist, rod } from './line.js';
import { LAND } from './land.js';
import { box, circ, fade, fish, glow, oval, seedy, text } from './shapes.js';
import { mist, nightLake, nightSky, reeds, vignette } from './scene.js';
import { PLACES, TRIP } from './world.js';

export function drawTrip(g, S, w, h, time) {
  const M = S.M, k = Math.max(0.8, Math.min(1.4, Math.min(w * 1.2, h) / 560));
  if (M.sub === 'vow') shop(g, M, w, h, time, k); else if (M.sub === 'map' || M.sub === 'back') map(g, M, S.world(), w, h, time, k);
  else arrive(g, M, w, h, time, k);
  return w / 2;
}
// 도착한 곳의 마을: 그곳의 집과 말해 주는 사람, 그곳 차림을 한 나
function village(g, M, w, h, time, k, p) {
  if (loaded() && !shown(`${p}_town`)) { box(g, -20, -20, w + 40, h + 40, '#080a10'); return; }   // 그곳의 장을 푸는 잠깐은 어둡게 둔다
  const tall = h > w, gy = Math.round(h * (tall ? 0.76 : h > 480 ? 0.78 : 0.66)), c = k * (tall ? 1.5 : 1.7), me = w * (tall ? 0.3 : 0.34),
    you = w * (tall ? 0.7 : 0.6), t = M.t || 0;
  const drift = Math.sin(time * 0.12) * 0.03; cover(g, `${p}_town`, -20, 0, w + 40, gy + 34 * c, 0.5 + drift, 1, 1.04);
  fade(g, -20, gy - 6 * c, w + 40, 41 * c, 'rgba(8,10,16,0)', 'rgba(8,10,16,1)'); fade(g, -20, gy + 34 * c, w + 40, h - gy, '#080a10', '#06070c');
  fade(g, -20, 0, w + 40, h * 0.3, 'rgba(4,8,18,.66)', 'rgba(4,8,18,0)');
  for (const x of [me, you]) glow(g, x, gy - 20 * c, 92 * c, '255,196,120', 0.3);
  oval(g, me - 50 * c, gy + 5 * c, 18 * c, 3 * c, 'rgba(0,0,0,.45)'); put(g, 'bag', me - 50 * c, gy + 6 * c, 36 * c);   // 여행 가방
  doll(g, 'hero', me, gy + 5 * c, 66 * c, { breathe: time, wear: wear(M.to, 'me') });
  const nod = (M.talk?.i ?? 0) < 2 ? Math.abs(Math.sin(time * 5)) * 2 * c : 0; oval(g, you, gy + 5 * c, 27 * c, 5 * c, 'rgba(0,0,0,.45)');
  put(g, `${p}_man`, you, gy + 7 * c - nod, 82 * c, { sx: 1 + Math.sin(time * 2) * 0.008, sy: 1 - Math.sin(time * 2) * 0.01 });
  if (p === 'bk') for (let i = 0; i < 60; i++) { const q = (time * (0.05 + seedy(i) * 0.06) + seedy(i + 3)) % 1;
    circ(g, (seedy(i + 60) * 1.2 * w - q * 50 * k + w) % w, q * (gy + 20 * c), (1 + seedy(i + 20) * 1.8) * k, 'rgba(240,248,255,.75)'); }
  else for (const y of [0.55, 0.9]) mist(g, w, gy * y, k * 1.3, time * (1 + y) + y * 50, 0.14);
  const a = Math.min(1, M.talk?.i ? 1 : t * 2), y = h > 480 ? 46 : h * 0.24; g.globalAlpha = a;
  text(g, M.to.name, w / 2, y, Math.min(h > 480 ? 38 : 46, w * 0.1), '#ffe6b0'); text(g, `${M.to.land}의 ${M.to.type}`, w / 2, y + 26, 16, '#dbe6f4');
    g.globalAlpha = 1;
  vignette(g, w, h, 0.45);
}
function arrive(g, M, w, h, time, k) {
  const p = LOCAL(M.to); if (p && has(`${p}_town`)) { village(g, M, w, h, time, k, p); return; }
  const wy = Math.round(h * 0.5), c = k * 1.5, tip = w * 0.42, x = w * 0.24;
  nightSky(g, w, h, wy, k, time, 1, 0, false); nightLake(g, w, h, wy, k, time, 1, tip, false);
    backdrop(g, { place: M.to, rain: () => 0 }, { w, h, wy, k, time, dim: 1 });
  mist(g, w, wy, k, time, 0.1); glow(g, tip, wy - 20 * c, 150 * c, '255,170,80', 0.42); pier(g, w, h, wy, c, tip); lantern(g, tip, wy, c, false, time);
  oval(g, x - 48 * c, wy + 3 * c, 17 * c, 3 * c, 'rgba(0,0,0,.45)'); put(g, 'bag', x - 48 * c, wy + 4 * c, 34 * c);   // 여행 가방
  doll(g, 'hero', x, wy + 3 * c, 62 * c, { breathe: time }); reeds(g, w, h, k, time, M.to);
  const a = Math.min(1, M.talk?.i ? 1 : M.t * 2), low = h < 481, big = Math.min(50, w * 0.115),
    y = low ? h * 0.2 : wy + Math.max(62 * c, (h - wy) * 0.24), at = low ? w * 0.44 : w > h ? w * 0.62 : w * 0.5;   // 글상자가 아래에 오는 낮은 화면에서는 위에 적는다
  g.globalAlpha = a; text(g, M.to.name, at, y, big, '#ffe6b0'); text(g, `${M.to.land}의 ${M.to.type}`, at, y + 28, 17, '#dbe6f4'); g.globalAlpha = 1;
  vignette(g, w, h, 0.45);
}
function shop(g, M, w, h, time, k) {   // 횟집: 수족관과 도마, 아버지
  const gy = Math.round(h * 0.6), i = M.talk?.i ?? 0, brag = i === 2 || i === 4, c = k * 1.5, me = w * 0.52,
    hop = brag ? Math.abs(Math.sin(time * 7)) * 16 * c : 0;
  cover(g, 'hoejip', -20, 0, w + 40, gy + 30 * k, 0.5, 0.2); glow(g, w * 0.5, gy * 0.14, Math.max(w, h) * 0.4, '255,196,110',
    0.32 + Math.sin(time * 7) * 0.01);
  tank(g, Math.max(w * 0.17, 68 * c), gy + 6 * k, 112 * c, time, k);
  if (brag) for (let j = 0; j < 12; j++) {   // 주인공 뒤로 뻗치는 빛살
    const a = j / 12 * 6.283 + time * 0.4, R = Math.max(w, h); g.fillStyle = 'rgba(255,214,120,.15)'; g.beginPath(); g.moveTo(me, gy - 40 * c);
    g.lineTo(me + Math.cos(a) * R, gy - 40 * c + Math.sin(a) * R); g.lineTo(me + Math.cos(a + 0.24) * R, gy - 40 * c + Math.sin(a + 0.24) * R);
      g.fill(); }
  const other = w - Math.max(w * 0.17, 40 * c);
  if (i >= 6) doll(g, 'keeper', other, gy + 20 * c, 88 * c, { dir: -1, breathe: time, shadow: false });
  else if (i === 1 || i === 3 || i === 5) put(g, 'dad', other, gy + 20 * c + Math.sin(time * 2.2) * c * 0.6, 98 * c, { flip: true,
    rot: i > 1 ? 0.03 : 0 });
  if (i < 2) put(g, 'hero_cook', me, gy + 20 * c, 92 * c, { sx: 1.05, sy: 0.96 + Math.sin(time * 2.2) * 0.01 });
  else doll(g, 'hero', me, gy + 20 * c - hop, 92 * c, { breathe: time, shadow: false });
  if (brag) {   // 낚싯대를 치켜든다
    const q = c * 1.3, pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14;
      pts.push([me + (19 + 46 * t) * q, gy + 14 * c - hop - (26 + 66 * t - 12 * t * t) * q,
      -0.95 + t * 0.35]); }
    rod(g, pts, q, false); fist(g, me + 18 * q, gy + 14 * c - hop - 25 * q, q);
  }
  box(g, -20, gy + 10 * k, w + 40, h, '#0f0b09'); const ch = 120 * k, cw = ch * wide('counter');
    strip(g, 'counter', w / 2 - cw / 2, gy, cw, ch, -20, w + 20);
  fade(g, -20, gy + ch - 2, w + 40, h - gy - ch + 30, '#1b1210', '#0b0808'); fade(g, -20, gy + ch * 0.3, w + 40, ch * 0.72, 'rgba(10,7,7,0)',
    'rgba(10,7,7,.75)');
  put(g, 'block', me + 50 * c, gy + 26 * k, 44 * c);
  if (i < 2) fish(g, 'ingeo', me + 22 * c, gy - 6 * k, 19 * c, false, Math.sin(time * 2) * 0.6 + 0.01);   // 도마 위에서 나를 보는 물고기
  else if (i === 2) { const t = M.t, x = me + 40 * c - t * 190 * c, y = gy - 30 * k - Math.sin(Math.min(3.1, t * 3)) * 110 * c; g.save();
    g.translate(x, y);
    g.rotate(0.7 - t * 1.2); if (t < 1.1) fish(g, 'ingeo', -20 * c, 0, 21 * c, false, time * 14); g.restore();
    for (let j = 0; j < 7; j++) circ(g, x + (seedy(j) - 0.3) * 60 * c, y + (20 + seedy(j + 9) * 50) * c, (1 + seedy(j + 4) * 2) * c,
      `rgba(210,238,255,${0.8 - t * 0.6})`); }
  vignette(g, w, h, 0.5);
}
function tank(g, x, y, h, time, k) {   // 수족관. 유리 안은 그림에서 잰 자리다
  const w = h * wide('aquarium'), gx = x - w * 0.43, gt = y - h * 0.76, gw = w * 0.86, gh = h * 0.66; put(g, 'aquarium', x, y, h);
  g.save(); g.beginPath(); g.rect(gx, gt, gw, gh); g.clip();
  ['ingeo', 'bungeo', 'gaksi', 'ssogari'].forEach((n, j) => { const p = time * (0.3 + j * 0.09) + j * 1.9, back = Math.cos(p) < 0,
    l = h * (0.4 - (j === 2 ? 0.14 : j * 0.02));
    g.save(); g.translate(x + Math.cos(p + 1.57) * gw * 0.28, gt + gh * (0.18 + j * 0.22)); if (!back) g.scale(-1, 1);
      swim(g, n, 0, 0, l, time * 5 + j); g.restore(); });
  for (let j = 0; j < 8; j++) circ(g, gx + gw * (0.1 + seedy(j) * 0.1), y - h * 0.12 - ((time * 26 + j * 17) % (gh / k)) * k,
    (1.2 + seedy(j + 3) * 1.6) * k, 'rgba(236,252,255,.75)');
  fade(g, gx, gt, gw, gh, 'rgba(190,255,250,.1)', 'rgba(10,60,80,.34)'); g.restore();
}
let eye = null, sea = null, seaKey = '';   // eye: 지금 지도의 가운데에 둔 [경도, 위도]
const near = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))), TOP = 84, LOW = -66;   // 지도에 담은 위도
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
const HOME = { at: [128, 36] };   // 처음 그 호수
// 지도는 글자판 위쪽에 보인다. 고른 곳이 가운데에 오도록 천천히 밀려 간다
function map(g, M, world, w, h, time, k) {
  const room = Math.max(90, (document.getElementById('shopTop').offsetTop || h * 0.5) - 4), s = Math.max(w / 360, (room + 20) / 104), x0 = w / 2 / s,
    y0 = room / 2 / s, sel = M.sub === 'back' ? HOME : PLACES[M.shop?.sel ?? 0], [a, b] = sel ? sel.at : [0, 20],
    want = [near(a, x0 - 180, 180 - x0), near(b + 4, LOW + y0,
      TOP - y0)];
  eye = eye ? eye.map((v, i) => v + (want[i] - v) * 0.09) : want;
  const X = (v) => w / 2 + (v - eye[0]) * s, Y = (v) => room / 2 - (v - eye[1]) * s;
  box(g, -20, 0, w + 40, h + 20, '#17100c'); g.drawImage(chart(s), X(-180), Y(TOP));
  const got = PLACES.filter((p) => world.done[p.id]), open = got.length + TRIP.open;
  g.strokeStyle = '#8c2f1c'; g.lineWidth = 3 * k; g.setLineDash([8 * k, 8 * k]); g.lineDashOffset = -time * 14; g.beginPath();
  got.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p.at[0]), Y(p.at[1]))); g.stroke(); g.setLineDash([]);
  PLACES.forEach((p, i) => {
    const x = X(p.at[0]), y = Y(p.at[1]), on = world.done[p.id], n = MARK[p.id], can = i < open, r = (p === sel ? 46 : 36) * k, z = Math.min(r,
      r * 1.3 / wide(n));
    glow(g, x, y - 8 * k, (p === sel ? 52 : 30) * k, '255,236,170', p === sel ? 0.85 + Math.sin(time * 4) * 0.1 : 0.4);
    put(g, n, x, y + 6 * k, z, { tone: can ? null : '#3a3022', a: can ? 1 : 0.55 });
    if (on) {   // 도장: 붉은 테 안에 그곳의 큰 물고기
      g.save(); g.translate(x + 17 * k, y - 2 * k); g.rotate(-0.25); circ(g, 0, 0, 12 * k, 'rgba(240,226,184,.92)'); g.strokeStyle = '#a8281a';
        g.lineWidth = 2.6 * k;
      g.beginPath(); g.arc(0, 0, 12 * k, 0, 7); g.stroke(); swim(g, p.fish[2].id, 0, 0, 20 * k, 0, { tone: '#a8281a' }); g.restore();
    }
    if (p === sel) put(g, 'pin', x - 2 * k, y - z + 8 * k - Math.abs(Math.sin(time * 3)) * 6 * k, 28 * k);
  });
  if (got.length === PLACES.length) { const x = X(HOME.at[0]), y = Y(HOME.at[1]), q = (time * 0.7) % 1; glow(g, x, y, 26 * k, '90,160,240', 0.8);
    circ(g, x, y, 5 * k, '#2f6fb4'); g.strokeStyle = `rgba(47,111,180,${1 - q})`; g.lineWidth = 2.4 * k; g.beginPath(); g.arc(x, y, (6 + q * 22) * k, 0, 7);
    g.stroke(); }   // 찍은 적 없는 젖은 점
  fade(g, -20, room - 34 * k, w + 40, 36 * k, 'rgba(14,10,9,0)', 'rgba(14,10,9,.96)'); box(g, -20, room + 1, w + 40, h, 'rgba(14,10,9,.96)');
    vignette(g, w, h, 0.35);
}
