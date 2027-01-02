// 낚은 물고기의 뒷일: 바구니로 날아가 쏙 들어가거나, 꼬리로 물을 치고 헤엄쳐 돌아간다. 줄을 새로 던져도 하던 움직임은 끝까지 간다
import { circ, fish, glow, long, put } from './shapes.js';
import { caught } from './shade_fish.js';
import { fits } from './creel.js';
import { wild } from './world.js';

export const FLY = { air: 0.62, rest: 0.75, slap: 0.45, swim: 1.9, leap: 0.75 };   // 바구니까지 나는 시간, 바구니가 남는 시간, 물을 치는 시간, 헤엄쳐 가는 시간, 먼 데서 뛰는 시간
const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;

// f.at: 마지막으로 그린 자리 [x, y, 반지름, 기울기]. 바구니에 넣을 것이면 날고, 놓아준 것이면 헤엄친다
export function part(fx, f) {
  if (!f?.at || f.taken || f.sent || !f.id) return; f.sent = true; const pack = fits(f.id); if (!pack && !f.freed && !wild(f.id)?.free) return;
  (fx.hauls ||= []).push({ id: f.id, gold: f.gold, big: f.big || 0, from: [...f.at], t: 0, pack, hit: false, far: false });
}
export function drawHauls(g, fx, { k, time, dt, home, gy, wl, far, w, down, near }) {
  const list = fx.hauls; if (!list?.length) return;
  for (const q of list) { q.t += dt; if (q.pack) toBasket(g, fx, q, { k, time, x: home + 52 * k, y: gy + 6 * k });
    else toWater(g, fx, q, { k, time, wl, far, w, down }); }
  fx.hauls = list.filter((q) => q.t < (q.pack ? FLY.air + FLY.rest : near ? FLY.slap : FLY.slap + FLY.swim + FLY.leap));
      // near: 함께 하는 밤에는 친구에게 헤엄쳐 가는 그림이 따로 있다
}
// 대 끝에서 바구니까지 둥글게 날아가며 한 바퀴 돈다. 입구 바로 앞에서 쏙 작아진다
function toBasket(g, fx, q, { k, time, x, y }) {
  const u = Math.min(1, q.t / FLY.air), s = q.t - FLY.air, full = s > 0 ? Math.max(0, 1 - s / 0.45) : 0, out = Math.min(1, (FLY.rest - s) / 0.25),
    pop = Math.min(1, q.t / 0.14), squash = Math.sin(full * 9) * full * 0.2, mouth = y - 38 * k;
  g.save(); g.globalAlpha = Math.max(0, out); glow(g, x, y - 34 * k, (60 + 40 * full) * k, '150,240,210', 0.25 + 0.5 * (s > 0 ? full : u));
  g.translate(x, y); g.scale(pop * (1 + squash), pop * (1 - squash)); put(g, 'basket', 0, 0, 48 * k); g.restore();
  if (s > 0) { if (!q.hit) { q.hit = true; fx.burst(x, mouth, 14, { c: '#bff5dc', up: 230 * k, wide: 120 * k, r: 2.6 * k, life: 0.8 });
    fx.punch = Math.max(fx.punch, 0.35); } return; }
  const [x0, y0, r0, a0] = q.from, at = (p) => [mix(x0, x, p), mix(y0, mouth, p) - Math.sin(Math.PI * p) * (70 * k + Math.abs(x0 - x) * 0.22)],
    e = u * (0.55 + 0.45 * u),
    size = 1 - ease((u - 0.45) / 0.55) * 0.86, [px, py] = at(e), lift = Math.max(0, r0 * 1.6 - py);
  for (let i = 1; i < 7; i++) { const p = e - i * 0.05; if (p < 0) break; const [bx, by] = at(p); circ(g, bx + Math.sin(i * 5) * 5 * k, by + lift,
    (3.4 - i * 0.4) * k, `rgba(200,240,255,${0.7 - i * 0.1})`); }
  if (q.gold) glow(g, px, py, r0 * 3 * size, '255,186,60', 0.6);
  g.save(); g.translate(px, py + lift); g.rotate(a0 - (Math.PI * 2 + a0 - Math.PI / 2) * ease(u)); caught(g, q.id, -r0 * 0.55 * size, 0, r0 * size,
    { wag: time * 24, time, live: 1 }); g.restore();
}
// 꼬리로 물을 치고, 몸을 돌려 물속으로 비치며 멀어지고, 먼 데서 한 번 뛴다
function toWater(g, fx, q, { k, time, wl, far, w, down }) {
  const [x0, y0, r, a0] = q.from, L = r * long(q.id), t = q.t, mid = x0 + (down ? 0 : L / 2 - r * 0.9), s = (t - FLY.slap) / FLY.swim;
  if (t < FLY.slap) {   // 물 위는 또렷하게, 물 아래는 비치게 두 번 그린다
    const p = t / FLY.slap, a = a0 + Math.sin(p * 15) * 0.16 * (1 - p), y = mix(y0, wl + r * 0.8, ease(p));
    if (!q.hit) { q.hit = true; fx.ring(mid, wl, 90 + q.big * 30);
      fx.burst(mid + (down ? 0 : L * 0.4), wl, 16 + q.big * 9, { up: (240 + q.big * 90) * k, wide: (90 + q.big * 50) * k, r: 3.4 * k }); }
    for (const wet of [1, 0]) { g.save(); g.beginPath(); g.rect(-60, wet ? wl : -60, w + 120, wet ? L + r * 4 : wl + 60); g.clip();
      g.globalAlpha = (wet ? 0.5 : 1) * (1 - ease((p - 0.55) * 2.2)); g.translate(x0, y); g.rotate(a);
      caught(g, q.id, 0, 0, r, { wag: time * 22, time, live: 1 }); g.restore(); }
    return;
  }
  if (down) { if (s < 1) { g.save(); g.globalAlpha = 0.5 * (1 - s); g.translate(x0, wl + (20 + s * 90) * k); g.rotate(-Math.PI / 2);
    caught(g, q.id, 0, 0, r * (1 - s * 0.5), { wag: time * 14, time, live: 0.8 }); g.restore(); } return; }
  const e = 0.25 * s + 0.75 * s * s, z = mix(1, 0.34, s), x = mix(mid, far[0], e), y = mix(wl + 14 * k, far[1], e) + Math.sin(t * 5) * 3 * k * z;
  if (s < 1) {   // 물속으로 비치는 몸. 처음에 몸을 돌리고, 갈수록 작고 흐려진다
    const turn = mix(1, -1, ease(s / 0.16)), a = Math.min(1, s * 8, (1 - s) * 3.5), R = Math.min(r, 26 * k) * z;
    g.save(); g.globalAlpha = 0.72 * a; g.translate(x, y); g.scale(Math.abs(turn) < 0.12 ? 0.12 : turn, 0.72); g.rotate(-0.06);
    fish(g, q.id, -R * (long(q.id) / 2 - 0.9), 0, R, true, time * 13); g.restore();
    if (t > (q.next || 0)) { q.next = t + 0.3; fx.ring(x - 12 * k * z, y - 3 * k, (34 + R / k) * z); fx.burst(x - R * 2, y, 2, { up: 60 * k * z,
      wide: 30 * k, r: 1.8 * k, life: 0.5 }); }
    return;
  }
  const u = (t - FLY.slap - FLY.swim) / FLY.leap, h = Math.sin(Math.PI * u), R = Math.min(r * 0.42, 15 * k), [fx1, fy1] = far;   // 고맙다는 듯 먼 데서 한 번 뛴다
  if (!q.far) { q.far = 1; fx.burst(fx1, fy1, 12, { up: 190 * k, wide: 60 * k, r: 2.4 * k }); fx.ring(fx1, fy1, 60); }
  g.save(); g.beginPath(); g.rect(-60, -60, w + 120, fy1 + 60); g.clip(); g.translate(fx1 - 18 * k + u * 36 * k, fy1 - h * 44 * k + R); g.scale(-1, 1);
    g.rotate((u - 0.5) * -1.9);
  caught(g, q.id, -R * (long(q.id) / 2 - 0.9), 0, R, { wag: time * 20, time, live: 1 }); g.restore();
  if (u > 0.86 && q.far === 1) { q.far = 2; fx.burst(fx1 + 18 * k, fy1, 10, { up: 150 * k, wide: 70 * k, r: 2.4 * k }); fx.ring(fx1 + 18 * k, fy1, 70); }
}
