// 못 낚을 것들과 뜻밖의 밤 그리기: 건져 올린 물건, 물에서 떠오르는 달, 별똥별, 하늘에서 내려온 낚싯줄에 낚인 나
import { doll } from './doll.js';
import { has, put, wide } from './art.js';
import { box, circ, glow, oval, seedy } from './shapes.js';
import { sky } from './sky.js';

// 아틀라스에 그림이 아직 없으면 이 선 그림을 쓴다. 가로세로 100칸 안의 [길, 색]
const INK = '#14100f';
const ART = {
  clock: [['M28 8h44l6 12v72H22V20z', '#6d4528'], ['M34 48h32v34H34z', '#2a2f38'], ['M50 50v22', '#d9ab4c'], ['M44 72a6 6 0 1 0 12 0a6 6 0 1 0-12 0z',
    '#e0b04a'],
    ['M33 29a17 15 0 1 0 34 0a17 15 0 1 0-34 0z', '#f1e3c0'], ['M50 30V19M50 30h-10', '#14100f'], ['M26 92l-6 6h60l-6-6z', '#5a3820']],
  jar: [['M30 24C8 38 12 84 32 94h36c20-10 24-56 2-70z', '#6b3a26'], ['M26 14h48l4 12H22z', '#8a5236'],
    ['M22 56q28 10 56 0', '#4c2719'], ['M28 40q6-8 14-8', '#a86c4a']],
  moon: [['M8 50a42 42 0 1 0 84 0a42 42 0 1 0-84 0z', '#f6eecb'], ['M26 36a9 8 0 1 0 18 0a9 8 0 1 0-18 0z',
    '#dccf9f'], ['M54 60a12 10 0 1 0 24 0a12 10 0 1 0-24 0z', '#dccf9f'],
    ['M34 70a5 5 0 1 0 10 0a5 5 0 1 0-10 0z', '#dccf9f']],
  gate: [['M20 8h60v86H20z', '#7a5230'], ['M35 8v86M50 8v86M65 8v86', '#3b2616'], ['M16 24h68v8H16zM16 70h68v8H16z',
    '#3f4349'], ['M52 50a9 9 0 1 0 18 0a9 9 0 1 0-18 0z', '#c29a4c'],
    ['M40 40l3 8M44 38l3 8', '#d9c49a']],
  raft: [['M4 66h92v12H4zM8 54h86v12H8zM4 78h90v10H4z', '#8a6238'], ['M22 54v34M76 54v34', '#d9c49a'],
    ['M40 34h22l-3 20H43z', '#4a4d55'], ['M44 34q2-16 8-20q-1 8 6 20z', '#ff9a3c']],
  octo: [['M28 44C14 60 20 90 36 96h28c16-6 22-36 8-52l-4-8H32z', '#b9774a'], ['M34 24a18 18 0 1 1 34 0v14H34z',
    '#c2564a'], ['M34 40q-22-4-24 10M68 40q20-6 24 12M44 42q-6 18-18 18', '#c2564a'],
    ['M42 26a4 5 0 1 0 8 0a4 5 0 1 0-8 0zM54 26a4 5 0 1 0 8 0a4 5 0 1 0-8 0z', '#fff4dc'], ['M24 62q26 8 52 0', '#7d4a2b']],
  pipes: [['M22 50q28-16 54 6q8 30-22 36q-38 2-32-42z', '#7a2f35'], ['M36 46L26 6M52 44L50 4M66 50L78 10', '#2b1c14'], ['M30 62h42M44 48v42M60 50v40',
    '#d9b25a'], ['M70 78l18 16', '#2b1c14']],
  naga: [['M50 4q34 34 26 62q-8 28-26 28t-26-28q-6-26 26-62z', '#e0452c'], ['M50 34q18 22 14 38q-5 14-14 14t-14-14q-3-16 14-38z',
    '#ffb457'], ['M50 58q8 10 6 18q-6 8-12 0q-2-8 6-18z', '#fff3cf']],
  cat: [['M34 30L32 10l12 10h12l12-10l-2 20q6 10 0 18q16 20 12 46H28q-4-28 10-46q-6-8-4-18z', '#8f8776'], ['M42 32l6 3M58 32l-6 3', '#14100f'],
    ['M40 52q10 6 20 0', '#d9b25a'], ['M42 94V72M58 94V72', '#5c5648']],
  llama: [['M30 92V58q-4-10 6-12l12 0V16l6-8l4 8l12 2v10l-10 2v20q8 8 6 42h-8V68H40v24z', '#e6b53e'], ['M36 54q10 6 22 0', '#fff0b0'],
    ['M58 18h2', '#14100f']],
  clam: [['M6 60q44-50 88 0q-14 34-44 34T6 60z', '#7d8c8a'], ['M12 58q10-10 18 0q10-12 20 0q10-12 20 0q8-10 18 0q-38 16-76 0z',
    '#2f7fb8'], ['M18 64q32 14 64 0', '#8fe0e6'], ['M30 90L22 68M50 94V72M70 90l8-22', '#56615f']],
  skin: [['M6 84q24 14 40-6t0-36t16-30t32 4l-4 12q-16-8-20 2t4 28t-16 40T8 96z',
    '#cfc8a4'], ['M20 90l4-8M36 86l-2-10M48 66l-10-2M46 48l-8 4M54 28l-8-4M70 18l-2-8', '#8f8862'], ['M84 18h3', '#14100f']],
  tusk: [['M8 88Q20 20 90 10Q58 28 46 50T26 94z', '#eadfc0'], ['M20 82Q32 40 70 22', '#b9a67c'], ['M8 88l8-10l12 6l-2 10z', '#9fd0e0']],
  crab: [['M22 52q28-28 56 0q4 26-28 28T22 52z', '#c4432e'], ['M24 50Q6 40 12 20M76 50q18-10 12-30M26 66L6 74M30 74L12 92M74 66l20 8M70 74l18 18', '#c4432e'],
    ['M4 22q4-16 18-12q-6 4-4 10q-4 8-14 2zM96 22Q92 6 78 10q6 4 4 10q4 8 14 2z', '#e0654a'], ['M42 46v-8M58 46v-8', '#14100f'],
      ['M38 62q12 6 24 0', '#7a241a']],
  horn: [['M4 46h52q20 0 36-18v44Q76 54 56 54H4z', '#e0aa3a'], ['M26 54v20q0 8 8 8h20q8 0 8-8V54', '#b47f22'], ['M34 46V34M42 46V34M50 46V34',
    '#fff0c0'], ['M2 42v16', '#fff0c0']],
  hook: [['M52 6v52q0 22-18 22t-16-20l10 6', '#cfd6df'], ['M46 6a6 6 0 1 0 12 0a6 6 0 1 0-12 0z', '#cfd6df'], ['M48 50q26-8 40 8q-6 18-30 16q-14-2-10-24z',
    '#f0a08c'], ['M58 56q14-2 24 4', '#fff0e6']],
};
const LINES = new Set(['#14100f', '#d9ab4c', '#4c2719', '#3b2616', '#d9c49a', '#2b1c14', '#d9b25a', '#7d4a2b', '#5c5648', '#8f8862',
  '#56615f', '#b9a67c', '#7a241a', '#a86c4a', '#fff0c0', '#fff0e6', '#8fe0e6']);
const made = {};
export function thing(g, id, x, y, h, { tone = null, rot = 0 } = {}) {   // id는 odd_ 없이
  const n = 'odd_' + id; if (has(n)) { put(g, n, x, y, id === 'skin' ? h * 0.72 : h, { ay: 0.5, tone, rot }); return; }
  if (id === 'me') { doll(g, 'hero', x, y + h / 2, h, { breathe: 0, wear: null }); return; }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(h / 100, h / 100); g.translate(-50, -50); g.lineJoin = g.lineCap = 'round';
  for (const [d, c] of ART[id] || ART.jar) {
    const p = made[d] ||= new Path2D(d), open = !/z/i.test(d); g.lineWidth = open ? 9 : 6; g.strokeStyle = tone || INK; g.stroke(p);
    if (open) { g.lineWidth = LINES.has(c) ? 3.4 : 6; g.strokeStyle = tone || c; g.stroke(p); } else { g.fillStyle = tone || c; g.fill(p); }
  }
  g.restore();
}
export const broad = (id) => (has('odd_' + id) ? wide('odd_' + id) : 1);
// 물속에서 올라오는 달: 줄 끝이 환하고, 하늘에는 달이 없다
export function rising(g, M, at, k, time, fx) {
  const up = M.glow || (fx.fly?.id === 'odd_moon' && M.sub === 'after' ? 1 : 0); sky.gone += (up - sky.gone) * 0.03; if (sky.gone < 0.01) sky.gone = 0;
  if (!M.glow) return;
  const deep = Math.max(0, M.dist), r = (34 + 20 * (1 - deep)) * k * M.glow; glow(g, at[0], at[1] + 12 * k, r * 4.2, '255,240,190', 0.55 * M.glow);
  g.save(); g.globalAlpha = 0.35 + 0.5 * (1 - deep); g.translate(at[0], at[1] + (10 + 22 * deep) * k); g.scale(1, 0.5 + 0.06 * Math.sin(time * 2));
    thing(g, 'moon', 0, 0, r * 1.5); g.restore();
}
export function meteors(g, t, w, h) {
  if (!t || t > 11) return;
  for (let i = 0; i < 12; i++) {
    const s = t - i * 0.75 - seedy(i) * 0.5; if (s < 0 || s > 0.9) continue;
    const x = w * (0.15 + seedy(i + 20) * 0.85) - s * w * 0.22, y = h * (0.05 + seedy(i + 40) * 0.2) + s * h * 0.13,
      l = w * 0.07 * Math.sin(Math.PI * s / 0.9);
    const c = g.createLinearGradient(x, y, x + l, y - l * 0.6); c.addColorStop(0, 'rgba(255,252,230,.95)'); c.addColorStop(1, 'rgba(255,252,230,0)');
    g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.6); g.stroke(); glow(g, x, y, 12, '255,250,220', 0.7);
  }
}
// 하늘에서 내려온 줄. 낚이면 모자째 들려 올라간다. 끝까지 올라가면 구름 위의 커다란 내가 들여다본다
export function hooked(g, M, { x, y, c, w, h, time, wear, k }) {
  const lure = M.hung === 'lure', rise = Math.min(1, M.up || 0), come = lure ? Math.min(1, M.time / 1.6) : 1,
    feet = y - rise * (y - h * 0.12) * 0.8, swing = lure ? 0 : Math.sin(time * 2.1) * 0.12 * (1 + M.bow);
  const hx = lure ? x + 34 * c : x + 4 * c, hy = lure ? (y - 46 * c) * come : feet - 60 * c;
  if (M.hung === 'seen') {
    const a = Math.min(1, M.time % 99 ? 1 : 0), bob = Math.sin(time * 0.9) * 6 * k; box(g, -20, 0, w + 40, h, 'rgba(4,8,20,.55)');
    glow(g, w * 0.5, h * 0.2, h * 0.7, '255,226,160', 0.4 * a); doll(g, 'hero', w * 0.5 - h * 0.34, h * 0.86 + bob, h * 0.95, { breathe: time, wear });
    for (let i = 0; i < 7; i++) oval(g, w * (i / 6), h * 0.9 + seedy(i) * 20 * k, w * 0.14, h * (0.1 + seedy(i + 5) * 0.05), 'rgba(150,170,205,.95)');
    for (let i = 0; i < 5; i++) { box(g, w * 0.5 + 60 * k, h * (0.28 + i * 0.07), (i % 2 ? 10 : 18) * k, 2 * k, '#fff0c8');
      } box(g, w * 0.5 + 60 * k, h * 0.28, 2 * k, h * 0.3, '#fff0c8');
  }
  const big = M.hung === 'seen' ? [w * 0.5 + 30 * k, h * 0.58] : null, px = big ? big[0] : x, py = big ? big[1] : feet;
  g.lineWidth = 1.8 * k; g.strokeStyle = 'rgba(255,250,232,.9)'; g.beginPath(); g.moveTo(big ? px + 4 * c : hx + swing * 60 * k, -10);
    g.quadraticCurveTo(hx + M.bow * 8 * k, (big ? py : hy) * 0.5, big ? px + 4 * c : hx, big ? py - 60 * c : hy); g.stroke();
  if (lure) { glow(g, hx, hy, 40 * k, '255,230,170', 0.5); thing(g, 'hook', hx, hy + 8 * c, 26 * c, { rot: Math.sin(time * 2) * 0.1 }); }
  const kick = lure || M.hung === 'free' ? null : { beat: 0.22, pace: 90 * k * (0.5 + M.bow), sum: time };
  doll(g, 'hero', px, py, 62 * c, { dir: 1, breathe: time, wear, walk: kick, rot: lure ? 0 : swing + M.bow * 0.25 * Math.sin(time * 30) });
}
