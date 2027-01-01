// 손맛의 그림: 튀는 물방울, 떠오르는 글자, 낚싯대의 휨, 건져 올린 물고기의 포물선. 규칙에는 손대지 않는다
import { stir } from './shade_water.js';
import { box, circ, text } from './shapes.js';

// 물방울: 날아가는 쪽으로 늘어나고, 먹선을 두르고, 한쪽이 반짝인다
function drop(g, x, y, b, k) {
  // 셋으로 갈린다: 0 둥근 알갱이, 1 길게 끌린 줄기, 2 꼭대기에서 둘로 갈라지는 덩이
  const v = Math.hypot(b.vx, b.vy), grow = Math.min(1, 0.25 + b.t * 7), kind = b.kind || 0, r = b.r * k * [0.4, 0.24, 0.5][kind] * grow,
    l = r * (1 + Math.min([0.5, 4.2, 0.8][kind], v / [300, 62, 210][kind])), part = kind === 2 ? Math.max(0, b.t / b.life - 0.3) * r * 5 : 0;
  if (kind === 0) { g.fillStyle = b.c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); return; }
  g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx));
  if (part) { g.fillStyle = b.c; g.beginPath(); g.ellipse(-l * 0.4, -part, r * 0.55, r * 0.5, 0, 0, 7); g.ellipse(l * 0.3, part * 0.8, r * 0.4, r * 0.38,
    0, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(0, 0, l + k * 0.9, r + k * 0.9, 0, 0, 7); g.fillStyle = 'rgba(6,10,20,.16)'; g.fill();
  g.beginPath(); g.ellipse(0, 0, l, r, 0, 0, 7); g.fillStyle = b.c; g.fill();
  g.beginPath(); g.ellipse(l * 0.35, -r * 0.25, l * 0.3, r * 0.3, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.restore();
}
const any = (a, b) => a + (b - a) * Math.random(); // rng-ok
export function makeFx() {
  let bits = [], words = [], v = 0, tint = '#cfe8ff';
  const F = { bend: 0, punch: 0, swing: 9, fly: null, scene: null, hand: 0, scare: 0, outAt: null };
  // x, y는 그리는 쪽이 쓰는 단위 그대로. up은 위로 튀는 빠르기
  F.burst = (x, y, n, { c = tint, up = 200, wide = 90, r = 3, fall = 620, life = 0.8, square = false } = {}) => {
    for (let i = 0; i < n && bits.length < 220; i++) {
      bits.push({ x: x + any(-6, 6), y, vx: any(-wide, wide), vy: -any(up * 0.35, up), r: any(r * 0.5, r * 1.3), fall, t: 0, life: any(life * 0.6,
        life), c, square, kind: square ? 0 : Math.random() < 0.55 ? 0 : Math.random() < 0.6 ? 1 : 2 }); // rng-ok
    }
  };
  F.ring = (x, y, r, c = 'rgba(200,228,255,') => stir(x, y, r / 40) && bits.push({ x, y, ring: r, t: 0, life: 0.7, c });
  F.word = (x, y, s, c = '#fff0b8', size = 20, late = 0) => words.push({ x, y, s, c, size, t: -late });
  // 물방울은 그곳 물빛을 조금 머금는다
  F.dye = (rgb) => { tint = rgb ? `rgb(${rgb.split(',').map((q) => Math.round(+q * 0.34 + 158))})` : '#cfe8ff'; };
  F.kick = (p) => { v += p * 9; };
  F.step = (dt, pull) => {
    v += ((pull - F.bend) * 190 - v * 10) * dt; F.bend += v * dt;   // 용수철: 당기면 휘고 놓으면 튕긴다
    F.swing += dt; F.punch = Math.max(0, F.punch - dt * 5); F.hand = Math.max(0, F.hand - dt * 0.6); F.scare = Math.max(0, F.scare - dt);
    if (F.fly) F.fly.t += dt;
    for (const b of bits) { b.t += dt; if (!b.ring) { b.vy += b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; } }
    for (const w of words) w.t += dt;
    bits = bits.filter((b) => b.t < b.life); words = words.filter((w) => w.t < 1.1);
  };
  F.mute = () => { words = []; };   // 먼저 뜬 글을 지운다
  F.clear = () => { bits = []; words = []; F.fly = F.outAt = null; F.hand = F.scare = 0; F.rope = null; tint = '#cfe8ff'; F.bend = v = 0; F.swing = 9; };
  F.draw = (g, X = (x) => x, Y = (y) => y, k = 1) => {
    for (const b of bits) {
      const p = b.t / b.life;
      if (b.ring) {
        g.lineWidth = 2; g.strokeStyle = `${b.c}${(1 - p) * 0.7})`; g.beginPath();
        g.ellipse(X(b.x), Y(b.y), b.ring * k * (0.3 + p), b.ring * k * (0.3 + p) * 0.26, 0, 0, 7); g.stroke(); continue;
      }
      g.globalAlpha = Math.min(1, (1 - p) * 2);
      if (b.square) box(g, X(b.x) - b.r * k, Y(b.y) - b.r * k, b.r * 2 * k, b.r * 2 * k, b.c); else drop(g, X(b.x), Y(b.y), b, k);
    }
    for (const w of words) {
      if (w.t < 0) continue;
      g.globalAlpha = Math.min(1, (1.1 - w.t) * 2.5);
      const pop = 1 + Math.max(0, 0.14 - w.t) * 4, y = Y(w.y) - 34 * k * (1 - (1 - Math.min(1, w.t)) ** 3);
      text(g, w.s, X(w.x) + 1, y + 2, w.size * pop, 'rgba(0,0,0,.6)'); text(g, w.s, X(w.x), y, w.size * pop, w.c);
    }
    g.globalAlpha = 1;
  };
  return F;
}
