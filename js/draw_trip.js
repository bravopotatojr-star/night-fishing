// 횟집에서의 선언과 도착한 첫 순간 그리기. 세계 지도는 draw_map.js
import { cover, has, loaded, put, shown, strip, swim, wide } from './art.js';
import { doll } from './doll.js';
import { LOCAL, wear } from './stage.js';
import { fist, rod } from './line.js';
import { drawMap } from './draw_map.js';
import { box, circ, fade, fish, glow, oval, seedy, text } from './shapes.js';
import { mist, vignette } from './scene.js';

export function drawTrip(g, S, w, h, time) {
  const M = S.M, k = Math.max(0.8, Math.min(1.4, Math.min(w * 1.2, h) / 560));
  if (M.sub === 'vow') shop(g, M, w, h, time, k); else if (M.sub === 'map' || M.sub === 'back') drawMap(g, M, S.world(), w, h, time);
    else village(g, M, w, h, time, k, LOCAL(M.to));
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
