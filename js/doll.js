// 걷는 인형: 몸, 모자, 두 발을 따로 그린다. 땅에 닿은 발은 걷는 빠르기만큼 뒤로 밀려 미끄러지지 않는다. 발 없는 이는 발을 아예 그리지 않는다
import { PARTS } from './atlas.js';
import { dress } from './garb.js';
import { oval, put, stroke } from './shapes.js';

// 키를 1로 볼 때: legs 다리 색과 뒷다리 색, wide 다리 굵기, hip 엉덩이 사이, low 배 밑의 높이, big 신발을 키우는 배,
// foot 섰을 때 앞발과 뒷발, tilt 신발 바로 세우기, neck 발목
const LOOK = {
  hero: { body: 'hero_b', hat: 'hero_h', shoe: 'hero_f', legs: ['#57a5d6', '#2d5f88'], wide: 0.075, hip: 0.07, low: 0.16,
    foot: [-0.12, 0.14], big: 1.22, tilt: 0, neck: [-0.045, 0.125] },
  keeper: { body: 'keeper0', shoe: 'keeper_f', legs: ['#d09c84', '#8a6152'], wide: 0.095, hip: 0.06, low: 0.13,
    foot: [-0.1, 0.13], big: 1.2, tilt: -0.07, neck: [-0.045, 0.05] },
  visitor: { body: 'visitor0', shoe: 'visitor_f', legs: ['#a89a80', '#625848'], wide: 0.09, hip: 0.06, low: 0.12,
    foot: [-0.1, 0.12], big: 1.2, tilt: -0.05, neck: [-0.045, 0.05] },
};
const TAU = Math.PI * 2, ease = (t) => t * t * (3 - 2 * t), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

// 한 발의 자리. u는 두 걸음 한 바퀴에서의 때(0에 딛는다), d는 땅에 닿아 있는 몫, span은 그동안 밀리는 거리, lift는 드는 높이
export function footAt(u, d, span, lift) {
  if (u < d) {   // 디딘 발: 뒤꿈치부터 닿고 앞꿈치로 민다
    const t = u / d; return { x: span * (0.5 - t), y: 0, rot: t < 0.22 ? -0.34 * (1 - t / 0.22) : t > 0.66 ? 0.55 * ease((t - 0.66) / 0.34) : 0 };
  }
  const t = (u - d) / (1 - d);   // 든 발: 뒤꿈치가 먼저 들리고, 앞으로 나가 앞꿈치를 세운다
  return { x: span * (ease(t) - 0.5), y: lift * Math.sin(Math.PI * Math.pow(t, 0.85)),
    rot: t < 0.3 ? mix(0.55, 0.85, t / 0.3) : mix(0.85, -0.34, ease((t - 0.3) / 0.7)) };
}
// 이름마다 걸음을 기억한다: on 걷는 정도(0~1), s 이번 걸음에서 지난 시간, half 어느 발 차례인가
const gaits = {};
function gaitOf(n, walk, clock) {
  const G = gaits[n] ??= { on: 0, s: 0, half: 0, sum: null, clock, rest: 9, beat: 0.36, pace: 0 }, dt = lim(clock - G.clock, 0, 0.05); G.clock = clock;
  G.rest = walk ? 0 : G.rest + dt; const go = G.rest <= (G.hold || 0);
  if (walk) {
    G.beat = walk.beat; G.pace = walk.pace; G.hold = walk.hold || 0;
    if (walk.at != null) { if (walk.at < G.s) G.half ^= 1; G.s = walk.at; G.sum = null; }   // 규칙이 재는 걸음을 그대로 따른다
    else {
      const more = G.sum == null || walk.sum < G.sum ? 0 : Math.min(0.1, walk.sum - G.sum); G.sum = walk.sum; G.s += more;
      if (G.s > G.beat) { G.s = 0; G.half ^= 1; }   // day.js의 발소리와 같은 셈
    }
  } else if (go) { G.s += dt; if (G.s > G.beat) { G.s = 0; G.half ^= 1; } G.sum = null; } else G.sum = null;
  G.on = lim(G.on + (go ? dt / 0.1 : -dt / 0.14), 0, 1);
  return G;
}
// 발밑이 x, y다. walk가 있으면 걷는다: { beat 한 걸음(초), pace 화면에서의 빠르기, sum 걸은 시간 또는 at 이번 걸음에서 지난 시간, hold 멈춤을 늦게 알아챌 시간 }
// feet가 없으면 발 없이 떠 있고, shadow가 없으면 발밑이 비어 있다. rot은 발을 둔 채 몸만 기울인다. tone을 주면 한 가지 색 그림자다. wear는 그곳의 차림을 한 몸 조각
export function doll(g, n, x, y, h, { walk = null, dir = 1, feet = true, shadow = true, rot = 0, breathe = 0, tone = null, wear = null, garb = null,
  dye = null, key = '' } = {}) {   // key: 같은 그림이 여럿 걸을 때 걸음을 따로 센다. dye: 몸 빛깔만 바꿔 칠하는 함수와 그 다리 색(legs)
  const L = LOOK[n], G = gaitOf(n + key, feet ? walk : null, breathe), on = feet ? ease(G.on) : 0, far = 2 * G.beat * G.pace;
  // 걸음이 빠르면 두 발이 함께 뜨는 순간이 생긴다. 다리가 닿는 만큼만 딛는다
  const d = lim(0.58 * h / Math.max(1, far), 0.3, 0.56), span = Math.min(far * d, h * 0.8),
    lift = h * (d < 0.5 ? 0.085 : 0.06), v = G.s / G.beat, u = (v + G.half) / 2;
  const bounce = (q) => 0.5 - 0.5 * Math.cos(TAU * (q - 0.14)), high = h * (d < 0.5 ? 0.075 : 0.035) * on, up = high * bounce(v) - h * 0.012 * on,
    press = on * Math.max(0, Math.cos(TAU * (v - 0.12))) * 0.045, air = feet ? 0 : h * 0.13 + Math.sin(breathe * 2) * h * 0.02;
  if (shadow) { const s = 1 - up / h; oval(g, x, y, h * 0.36 * s, h * 0.075, 'rgba(0,0,0,.34)');
    oval(g, x, y, h * 0.27 * s, h * 0.05, 'rgba(0,0,0,.5)'); }
  const sq = Math.sin(breathe * 2.2) * 0.012 * (1 - on), sx = 1 - sq + press * 0.7, sy = 1 + sq - press, lean = rot * dir + on * (d < 0.5 ? 0.1 : 0.05);
  g.save(); g.translate(x, y); if (dir < 0) g.scale(-1, 1);
  const cs = Math.cos(lean), sn = Math.sin(lean), foot = (i) => {
    const f = footAt((u + i * 0.5) % 1, d, span, lift), w = h * PARTS[L.shoe][2] * L.big * 0.7, r = f.rot * on;
    return { x: mix(L.foot[i] * h, f.x + h * 0.015 + (i ? 0.012 : -0.012) * h, on),
      y: -f.y * on - Math.abs(Math.sin(r)) * w * 0.62 + (i ? -0.016 : 0.006) * h, rot: r };
  };
  const leg = (i, f) => {   // 엉덩이에서 발목까지. 무릎은 앞으로 굽는다
    const a = f.rot + L.tilt, ax = f.x + h * (L.neck[0] * Math.cos(a) + L.neck[1] * Math.sin(a)),
      ay = f.y + h * (L.neck[0] * Math.sin(a) - L.neck[1] * Math.cos(a));
    const hx = h * mix(L.foot[i] + L.neck[0], (i ? 0.5 : -0.5) * L.hip, on), hy = -(L.low + 0.07) * h - up,
      px = hx * cs - hy * sn, py = hx * sn + hy * cs, bend = on * h * 0.05;
    stroke(g, [px, py, (px + ax) / 2 + bend, (py + ay) / 2 - bend * 0.3, ax, ay], h * L.wide, tone || (dye || L).legs[i], tone || undefined);
  };
  const shoe = (i, f) => { const tall = PARTS[L.shoe][2] * h * L.big; put(g, L.shoe, f.x, f.y, tall, { rot: f.rot + L.tilt, tone: tone || dye });
    if (i && !tone) put(g, L.shoe, f.x, f.y, tall, { rot: f.rot + L.tilt, tone: '#07080d', a: 0.3 }); };   // 뒷발은 조금 어둡게
  const near = feet && foot(0), back = feet && foot(1);
  if (feet) { leg(1, back); shoe(1, back); leg(0, near); }
  const part = (name, dx = 0, dy = 0, r = 0) => { const q = PARTS[name]; put(g, name, q[0] * h + dx, q[1] * h + dy, q[2] * h, { rot: r, tone: tone ||
    dye }); };
  g.save(); g.rotate(lean); g.translate(0, -up - air - L.low * h); g.scale(sx, sy); g.translate(0, L.low * h);
    part(wear && PARTS[wear] ? wear : L.body); if (garb) dress(g, garb, h, tone, breathe);
  if (L.hat && !(wear && PARTS[wear])) part(L.hat, 0, on * lim((bounce(v) - bounce(v - 0.25)) * high * 0.7, -h * 0.03, h * 0.02),
    on * Math.sin(TAU * (v - 0.4)) * 0.045);   // 모자는 한 박자 늦게
  g.restore();
  if (feet) shoe(0, near);
  g.restore();
}
