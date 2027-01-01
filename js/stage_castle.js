// 네스호: 무너진 성의 돌 난간. 높은 곳에서 내려다보고, 물은 낮고, 하늘과 안개가 넓다. 네시가 솟으면 눈높이가 맞는다
import { cover, put, strip, wide } from './art.js';
import { backdrop } from './draw_world.js';
import { afar, watch } from './draw_nessie.js';
import { mist, nightLake, nightSky } from './scene.js';
import { box, fade, glow, mirror, oval, seedy, slab } from './shapes.js';

export const CASTLE = {
  pre: 'ns',
  lay(P) {
    const { w, h, c, tall } = P; P.gy = Math.round(h * (tall ? 0.37 : 0.42)); P.wy = P.water = Math.round(h * (tall ? 0.5 : 0.53));
    P.near = [P.tip + 50 * c, P.wy + (tall ? 50 : 36) * c]; P.far = [w * 0.94, P.wy + 16 * c]; P.lamp = [P.tip + 6 * c, P.gy - 46 * c, 0.56];
    P.foot = P.near[1] + 30 * c;   // 성벽이 물에 닿는 높이
  },
  back(g, P, M) {
    const { w, h, k, c, time, dim, wy, lamp } = P;
    nightSky(g, w, h, wy, k, time, dim, 0, false); nightLake(g, w, h, wy, k, time, dim, lamp[0], false);
    backdrop(g, M, { w, h, wy, k, time, dim: 1, bare: true });
    const x = w * 0.84, y = wy + 6 * k, tall = 74 * k, top = y - tall * 0.86, a = time * 0.5;   // 건너편 등대: 빛이 안개를 훑는다
    for (const s of [0, Math.PI]) { const q = Math.cos(a + s), l = w * 0.9 * q; g.save(); g.globalAlpha = 0.24 * dim * Math.abs(q);
      const b = g.createLinearGradient(x, 0, x + l, 0);
      b.addColorStop(0, 'rgba(255,240,196,.95)'); b.addColorStop(1, 'rgba(255,240,196,0)'); g.fillStyle = b; g.beginPath(); g.moveTo(x, top - 2 * k);
      g.lineTo(x + l, top - 34 * k); g.lineTo(x + l, top + 30 * k); g.lineTo(x, top + 3 * k); g.fill(); g.restore(); }
    put(g, 'ns_light', x, y, tall); glow(g, x, top, 20 * k * (1 + 0.3 * Math.abs(Math.sin(a))), '255,236,180', 0.8 * dim);
    if (M.watcher && M.bite?.twin && M.sub === 'fight') watch(g, M, P); else if (!M.nes && M.bite?.kind !== 'nessie') afar(g, { w, y: wy + 8 * k, k, time });
    for (let i = 0; i < 5; i++) mist(g, w * 1.1, wy - (i * 34 - 30) * k, k * (1.5 - i * 0.12), time * (0.7 + i * 0.16) + i * 41, 0.17);   // 층층이 지나는 안개
    if (dim < 1) box(g, -20, 0, w + 40, h + 20, `rgba(2,4,12,${(1 - dim) * 0.5})`);
  },
  floor(g, P) {
    const { w, h, gy, c, k, tip, foot, time, tx } = P, end = tip + 16 * c;
    put(g, 'ns_tower', Math.min(-30 * c, tx - 104 * c), gy + 6 * c, Math.min(230 * c, gy * 1.05));
    g.save(); g.beginPath(); g.moveTo(-20, gy); g.lineTo(end, gy);   // 물까지 내려가는 성벽. 가장자리는 돌마다 들쭉날쭉하다
    for (let y = gy, i = 0; y < foot; y += 15 * c, i++) { const o = (seedy(i + 2) * 7 + (y - gy) * 0.04) * 1 * c * 0.6; g.lineTo(end - 7 * c + o, y);
      g.lineTo(end - 7 * c + o, Math.min(foot, y + 15 * c)); }
    g.lineTo(-20, foot); g.closePath(); g.clip(); const s = 190 * c;
    for (let y = gy; y < foot; y += s) for (let x = end - s; x > -20 - s; x -= s) cover(g, 'ns_stone', x, y, s + 1, s + 1, 0.5, 0.5);
    fade(g, -20, gy, w, foot - gy, 'rgba(4,6,12,.15)', 'rgba(4,8,14,.72)'); const l = g.createLinearGradient(end - 46 * c, 0, end, 0);
      l.addColorStop(0, 'rgba(4,6,12,0)');
    l.addColorStop(1, 'rgba(4,6,12,.5)'); g.fillStyle = l; g.fillRect(end - 46 * c, gy, 50 * c, foot - gy);
      glow(g, tip, gy + 30 * c, 110 * c, '255,170,80', 0.3); g.restore();
    mirror(g, end - 6 * c, foot - 1, Math.min(h - foot, 190 * c), time, c);   // 물에 비친 성벽
    for (let i = 0; i < 5; i++) slab(g, -20, foot + (i * 7 - 2) * c, end + (6 - i * 6 + Math.sin(time * 1.3 + i * 2) * 5) * c, 2 * c, 1,
      `rgba(176,204,220,${0.34 - i * 0.06})`);
    const tall = 40 * c, tile = tall * wide('ns_top'); strip(g, 'ns_top', end + 4 * c - tile, gy - 3 * c, tile, tall, -20, end + 4 * c);
    for (let i = 0; i < 3; i++) oval(g, tip - i * 40 * k, gy + 2 * c, 30 * c, 3 * c, 'rgba(255,196,120,.07)');
  },
  hut(g, { tx, gy, c }, x, lit) {   // 성벽의 아치 문
    oval(g, tx + x, gy + 2 * c, 60 * c, 5 * c, 'rgba(0,0,0,.45)'); put(g, 'ns_arch', tx + x, gy + 5 * c, 124 * c);
      if (lit) glow(g, tx + x, gy - 36 * c, 38 * c, '255,176,90', lit);
  },
  light(g, { tip, gy, c, out, time }) {   // 난간 끝에 꽂은 횃불
    const x = tip + 6 * c, f = 1 + Math.sin(time * 15) * 0.07 + Math.sin(time * 6.1) * 0.07; oval(g, x, gy + 2 * c, 11 * c, 3 * c, 'rgba(0,0,0,.5)');
    put(g, 'ns_torch', x, gy + 3 * c, 64 * c, { part: out ? [0, 0.5, 1, 0.5] : null, sx: 1 + Math.sin(time * 13) * 0.03 }); if (out) return;
    glow(g, x, gy - 48 * c, 52 * c * f, '255,176,84', 0.7); glow(g, x, gy - 48 * c, 15 * c * f, '255,240,190', 0.6);
    for (let i = 0; i < 6; i++) { const p = (time * 0.6 + seedy(i)) % 1; slab(g, x + Math.sin(i * 5 + time * 2) * (6 + p * 12) * c,
      gy - (58 + p * 60) * c, 1.8 * c, 1.8 * c, 1,
      `rgba(255,190,90,${1 - p})`); }
  },
  front(g, { w, wy, h, k, time }) { mist(g, w, wy + (h - wy) * 0.5, k * 1.9, time * 1.3 + 70, 0.13); },
};
