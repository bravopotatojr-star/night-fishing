// 밤 그리기: 자리(stage.js) 위에 손님, 다가오는 구경꾼, 나와 줄을 놓는다
import { ease as fit } from './ease.js';
import { NIGHT as N, VISIT } from './rules.js';
import { doll } from './doll.js';
import { drawLine, strain } from './line.js';
import { climb, eyes, inside, lunge, stare } from './scare.js';
import { beast, tangle } from './draw_beast.js';
import { hooked, meteors, rising } from './draw_odd.js';
import { has } from './art.js';
import { box, buoy, circ, crowd, ease, fish, glow, guest, oval, put, slab, text } from './shapes.js';
import { below, greet } from './draw_nessie.js';
import { hands, mist, vignette } from './scene.js';
import { view } from './draw_world.js';
import { stageOf, wear } from './stage.js';
import { gaze } from './layers.js';
import { orb } from './keep.js';
import { finale, waters } from './finale.js';
import { clock, sky, still } from './sky.js';
import { leaves } from './weather.js';

export function drawNight(g, S, w, h, time, fx) {
  // 놓친 놈을 기다리는 동안 물이 숨을 죽인다: slow는 거의 멎은 물의 시계, hush는 숨죽인 만큼
  const M = S.M, slow = fx.flow ?? time, hush = ease(M.lull || 0), P = stageOf(M, w, h, slow), { k, c, wy, gy, home, tip, tx, set } = P, hide = ease(M.hide),
    me = home + (tx - home) * hide;
  const out = P.out = S.phase === 'over' || (M.over && M.over[0] === 'over'), pet = M.place?.beast,
    sit = pet || M.calm ? 0 : M.seats; P.dim = out ? 0.25 : (1 - sit * 0.16) * (1 - 0.24 * hush);   // 마지막 밤과 괴담 없는 곳에서는 등불이 어두워지지 않는다
  fx.tip = P.tip; fx.water = P.water; fx.surf = P.water; fx.fogy = P.fogy || 0; fx.pit = P.pit || (P.hole && [P.hole[0], 30 * k]); fx.hud = null;
    fx.look ||= [P.near[0], P.near[1]];
  finale(M, slow); clock(M, time); gaze(M, fx.side || 0, time); crowd(M); set.back(g, P, M); waters(g, P); meteors(g, M.meteor, w, h);
    hands(g, w, h, P.water, k, slow, out && !pet ? 9 : sit * 2, P.down);
    set.trees?.(g, P, M);
  if (sky.dawn > 0.01) { g.globalCompositeOperation = 'screen'; box(g, -20, 0, w + 40, h, `rgba(150,96,84,${sky.dawn * 0.34 * P.dim})`);
    g.globalCompositeOperation = 'source-over'; }   // 새벽빛이 산과 물에도 든다
  mist(g, w, wy, k, slow, 0.1 + sit * 0.05);
  if (M.place?.nessie) below(g, M, P);
  M.duo?.draw?.(g, P, M, time, fx);   // 함께 하는 밤: 물 건너의 친구
  if (out) fx.outAt ??= time; else fx.outAt = null;
  const near = M.sub === 'fight' && M.dist < 0.35, calm = M.visitor || near ? Math.sin(time * 23) * 0.05 : Math.sin(slow * 7) * 0.012;
  if (!out) glow(g, P.lamp[0], P.lamp[1], Math.min(w, h) * (P.lamp[2] - sit * 0.1) * (1 + calm), P.lamp[3] || '255,170,80', 0.5 - 0.22 * hush);
  set.floor(g, P, M);
  if (fx.knock > 0) fx.knock -= 1 / 60;
  set.hut(g, P, fx.knock > 0 ? Math.sin(time * 70) * 3 * k : 0, hide > 0.5 ? 0.5 : 0);
  if (S.bag.set) buoy(g, w * 0.3, wy + 40 * k, k * 1.1, time, false);
  if (M.sub === 'fight' && M.bite.fish.id === 'juin' && M.bite.kind === 'fish') {   // 이 물의 주인: 물 밑의 커다란 그림자가 줄을 따라온다
    const [x, y] = P.splash(Math.max(0, M.dist)), s = (40 + 16 * (1 - M.dist)) * k; g.save(); g.beginPath(); g.rect(-20, wy + 6 * k, w + 40, h); g.clip();
    g.globalAlpha = Math.min(0.8, M.time * 0.4); glow(g, x + s, y + s * 0.7, s * 3.2, '255,196,90', 0.16 + 0.1 * Math.sin(time * 1.6));
    fish(g, 'juin', x + s * 0.4, y + s * 0.75, s, true, time * (1.4 + M.pull * 4)); g.restore(); }
  if (M.freed > 0 && M.freed < 7) {   // 보내 준 주인이 선착장 밑을 지나간다
    g.save(); g.beginPath(); g.rect(-20, wy + 24 * k, w + 40, h); g.clip(); g.globalAlpha = Math.min(0.9, M.freed, 7 - M.freed);
    fish(g, 'juin', w * 1.1 - M.freed / 7 * (w * 1.15 + 330 * k), wy + 124 * k, 52 * k, false, time * 3);
    if (M.young) fish(g, 'juin', w * 1.1 - 100 * k - M.freed / 7 * (w * 1.15 + 330 * k), wy + 112 * k, 20 * k, false, time * 4); g.restore();
  }
  if (M.pass && M.pass.t < 4) {   // 밤 끝에 배 밑을 지나가는 그림자. 달빛이 등을 따라 흐른다
    const q = M.pass, t = q.t / 4, r = Math.max(30, q.size * 2) * k, x = w * 1.1 - t * (w * 1.2 + r * 5), y = wy + 108 * k; g.save(); g.beginPath();
      g.rect(-20, wy + 20 * k, w + 40, h); g.clip();
    glow(g, x + r * 1.6, y - r * 0.2, r * 4, '150,190,220', 0.2); g.globalAlpha = 0.82 * Math.min(1, q.t * 2, (4 - q.t) * 2);
      fish(g, q.id, x, y, r, true, time * 3); g.restore(); }
  for (let i = 0; i < (M.lights || 0); i++) { const x = w * (0.5 + i * 0.045), y = wy - (3 + (i % 3) * 3) * k; glow(g, x, y, 16 * k, '255,214,130',
    0.7); circ(g, x, y, 2 * k, '#fff0c0'); }   // 물속 마을에 하나씩 켜지는 불
  set.light(g, P, M); if (hush > 0.01) orb(g, P.lamp[0], P.lamp[1] + 6 * c, 44 * c, 40 * c, '6,9,20', 0.4 * hush);   // 불꽃도 반으로 잦아든다
  if (M.sat?.length > 3) { const seat = P.seat; P.seat = (i) => seat(i * 0.67); }   // 넷이 다 오는 마지막 밤에는 조금씩 붙어 앉는다
  if (pet) for (let i = 0; i < M.seats; i++) tangle(g, P.seat(i), gy, c);
  else for (let i = M.seats - 1, tight = Math.max(0, 1 - (P.seat(0) - P.seat(1)) / (30 * c)); i >= 0; i--) {   // 자리가 좁으면(tight) 뒤의 손님이 어깨너머로 눈을 내민다
    oval(g, P.seat(i), gy + 2 * c, 20 * c, 3.5 * c, 'rgba(0,0,0,.5)');
    const lean = near ? (0.35 - M.dist) * 26 * k * Math.abs(Math.sin(time * 2.6 + i)) : Math.sin(time * 0.35 + i) * 2 * k;   // 다 끌려오면 어깨너머로 내다본다
    const who = M.sat?.[i]; if (who) {   // 마지막 밤: 이름을 찾은 이는 제 모습으로 앉는다
      doll(g, 'visitor', P.seat(i) + lean * 0.4, gy + 3 * c, 62 * c, { feet: true, shadow: false, dir: 1, breathe: time + i * 2, wear: 'vis_' + who });
      if (who === 'lantern') { const x = P.seat(i) + lean * 0.4 - 23 * c, y = gy - 33 * c; ember(g, x, y, c); }
        continue; }
    guest(g, P.seat(i) + lean, gy - (near ? 23 : 19) * c + Math.sin(time * 1.1 + i) * c - i * tight * 24 * c, 20 * c,
      Math.sin(time * 0.9 + i * 2) > 0.97 ? 0.1 : near ? 1.4 : 1, i ? -tight * 0.9 : 0);
  }
  visitor(g, M, gy + 3 * c, home, c, time);
  fx.dye(M.place && view(M.place)?.sky); const R = strain(M, fx, time); fx.side = R.side; const at = me + R.slide * c;   // 줄에 맞서 뒤로 기대고, 세게 당기면 조금씩 끌려간다
  const hung = M.sub === 'hooked'; if (hung) fx.fly = null; if (hung) hooked(g, M, { x: at, y: gy + 3 * c, c, w, h, time, wear: wear(M.place, 'me'), k });
  rising(g, M, P.splash(Math.max(0, M.dist), R.side), k, time, fx);
  if (hide < 0.97 && !hung) doll(g, 'hero', at, gy + 3 * c, 62 * c, { dir: hide > 0 && M.inside ? -1 : 1, breathe: time, wear: wear(M.place, 'me'),
    walk: hide > 0 ? { beat: 0.18, pace: (home - tx) / VISIT.hide, sum: time } : null,
    rot: -R.lean - R.sway });
  if (M.nes) greet(g, M, P);
  P.time = time; if (!hung) drawLine(g, M, S, P, { me: at, hide, fx, R });   // 줄과 찌는 제 빠르기 그대로다
  if (pet && (M.sub === 'climb' || M.sub === 'stare')) {
    const p = M.sub === 'climb' ? 1 - M.t / N.climb : 1 - M.t / N.stare;
    beast(g, pet[0], ...(P.hole || [P.near[0] + 24 * c, P.near[1] + 12 * c]), c * 1.1, time, ease(p / 0.16) * (1 - ease((p - 0.86) / 0.14)), !!P.hole);
  }
  else if (M.sub === 'climb') climb(g, M, P);
  if (!pet && M.sub === 'stare') stare(g, M, P);
  if (out) box(g, -20, 0, w + 40, h, 'rgba(1,3,10,.42)');
  P.time = slow; leaves(g, M, w, h, wy, k); set.front(g, P, M);
  fx.draw(g, undefined, undefined, k);
  if (out && !pet && M.seats >= 3) eyes(g, { w, h, wy: P.water, k, time, since: time - fx.outAt });
  if (hide > 0.3) inside(g, M, { w, h, k, time, a: Math.min(1, (hide - 0.3) * 1.6), fx });
  if (M.visitor?.dark && hide > 0.3) { box(g, -20, 0, w + 40, h, `rgba(2,3,12,${0.78 * hide})`); glow(g, w * 0.5, h * 0.4, 70 * k, '90,150,255',
    0.25 + 0.1 * Math.sin(time * 5)); }
  vignette(g, w, h, Math.min(1, 0.5 + sit * 0.12 + (M.sub === 'fight' ? Math.max(0, M.tension - 0.6) * 0.8 : 0)));
  if (!M.calm && !(out && !pet && M.seats >= 3) && (hide < 0.3 || M.sub === 'fight') && !P.show && !(M.freed > 0 && (M.freed < 7 || M.over))) { g.save();
    fx.flat?.();
    fx.hud = trace(g, M, S, w, h, P.trace);
    g.restore(); }
  lunge(g, fx, w, h); still(); crowd(null);
  return me;
}
// 구경꾼은 사람이든 귀신이든 같은 얼굴이다. 발과 그림자만 다르다. 정체가 드러나면 눈이 비고 검게 흐른다
// 막동이의 초롱에 들어간 붉은 불씨
function ember(g, x, y, c) { glow(g, x, y, 34 * c, '255,150,70', 0.9); oval(g, x, y, 4.6 * c, 4.6 * c, 'rgba(255,186,96,.92)');
  glow(g, x, y, 10 * c, '255,236,190', 1); }
function visitor(g, M, y, home, c, time) {
  const v = M.visitor;
  if (!v) return;
  const x = -30 * c + v.x * (home - 20 * c), bad = v.mode === 'peek' || (v.ghost && v.mode === 'go'), moving = v.mode === 'come' || v.mode === 'go',
    dir = v.mode === 'go' ? -1 : 1, hgt = 68 * c, sway = Math.sin(time * 2.4) * 2 * c, lift = v.feet ? 0 : hgt * 0.13;
  glow(g, x + 22 * c, y - 22 * c, 78 * c, '255,190,104', 0.5);
  oval(g, x + 6 * c, y + 3 * c, 46 * c, 7 * c, 'rgba(255,200,124,.42)');   // 초롱이 비춘 널빤지
  if (v.shadow) { oval(g, x - 4 * c, y + 3 * c, 32 * c, 6.5 * c, 'rgba(4,3,6,.6)'); oval(g, x - 4 * c, y + 3 * c, 26 * c, 5 * c, 'rgba(4,3,6,.75)'); }
    // 그림자가 없으면 발밑이 훤하다
  doll(g, 'visitor', x, y, hgt, { feet: v.feet, shadow: false, dir, breathe: time, wear: has(v.look) ? v.look : wear(M.place,
    'vis'), garb: has(v.look) ? null : v.look.slice(4),
    walk: moving && v.feet ? { beat: 0.55, pace: (home - 20 * c) / (v.mode === 'go' ? VISIT.back : VISIT.walk), at: v.step } : null });
  if (bad) for (const d of [0.02, 0.2]) { const ex = x + dir * d * hgt, ey = y - lift - hgt * 0.72; box(g, ex - 4 * c, ey, 8 * c, 8 * c, '#020206');
    box(g, ex - 2.5 * c, ey + 7 * c, 2 * c, (8 + Math.sin(time * 1.4 + d * 9) * 4) * c, '#020206'); }
  if (v.friend === 'lantern') { ember(g, x - dir * 25 * c, y - 36 * c, c * 1.1); return; }   // 제 초롱이 이미 환하다
  put(g, 'paper', x + dir * 27 * c + sway, y - lift - 34 * c, 34 * c, { ay: 0, rot: sway * 0.04 }); glow(g, x + dir * 27 * c + sway,
    y - lift - 12 * c, 24 * c, '255,214,140', 0.55);
}
const inset = document.createElement('i'); inset.style.cssText = 'position:fixed;width:0;visibility:hidden;height:env(safe-area-inset-bottom)';
let lowAt = -1, lowIs = 0;
function foot() {   // 화면 아래의 막대(홈 표시줄)가 차지하는 높이. 단추와 같은 만큼 올린다
  if (!inset.isConnected) document.body.append(inset);
  if (lowAt !== innerHeight) { lowAt = innerHeight; lowIs = inset.offsetHeight; } return lowIs;
}
// 줄의 떨림: 당긴 힘을 막대로 남긴다. 앉은 손님이 많을수록 짧게만 보인다
function trace(g, M, S, w, h, at) {
  if (!M.trace.length) return null;
  const wide = w > h && w > 560, fight = M.sub === 'fight', low = foot();   // 왼손 자리와 미끼 칸과 오른쪽 세 단추를 비켜 놓는다. 세로에서는 세 단추 위
  const near = fight ? 184 : M.canFeed() ? 412 : 344, far = fight ? 216 : 132, [l, r] = fit.left ? [far, near] : [near, far],
    from0 = Math.max(at ? at[0] : 0, l), to0 = Math.min(at ? at[1] : w, w - r);
  const sw = wide ? Math.max(110, Math.min(520, to0 - from0)) : w - 40, sx = wide ? Math.max(from0, Math.min(to0 - sw, (w - sw) / 2)) : 20,
    sh = Math.min(72, h * (wide ? 0.12 : 0.085)), sy = h - low - (wide ? 44 : 248);
  const now = M.trace.at(-1)[0], live = M.sub === 'fight' || M.sub === 'hooked', see = M.see(), from = live ? Math.max(0, now - see) : 0,
    span = live ? see : Math.max(6, now);
  const bad = M.sub === 'after' && M.last?.kind === 'guest';
  slab(g, sx - 10, sy - sh * 1.12, sw + 20, sh * 1.12 + 26, 12, 'rgba(4,10,22,.5)'); box(g, sx, sy, sw, 2, '#3a4f75');
  g.fillStyle = bad ? '#ff9a8a' : '#8fd0ff';
  const top = new Path2D(), X = (t) => sx + (t - from) / span * sw; let up = false;   // 매끈한 산 모양
  for (const [t, p] of M.trace) { if (t < from) continue; if (p > 0.02) { if (!up) top.moveTo(X(t), sy); top.lineTo(X(t) + 1, sy - p * sh);
    } else if (up) top.lineTo(X(t), sy); up = p > 0.02; }
  if (up) top.lineTo(X(now) + 1, sy);
  g.globalAlpha = 0.75; g.fill(top); g.globalAlpha = 1; g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = bad ? '#ffd0c4' : '#d8f0ff'; g.stroke(top);
  if (M.gold?.length && !bad) {   // 손을 떼고 잘 읽은 당김은 금빛으로 남는다
    const lit = new Path2D(); for (const [a, b] of M.gold) if (b > from) { const x = Math.max(sx, X(a) - 2);
      lit.rect(x, sy - sh * 1.3, X(b) + 3 - x, sh * 1.3); }
    g.save(); g.clip(lit); g.globalAlpha = 0.95; g.fillStyle = '#ffb83a'; g.fill(top); g.globalAlpha = 1; g.strokeStyle = '#fff0c8'; g.stroke(top);
      g.restore(); }
  if (S.bag.rod.tip && M.mark > 0.1) for (let x = 0; x < sw; x += 14) box(g, sx + x, sy - M.mark * sh, 8, 2, '#ffe08a');   // 예민한 초릿대: 첫 힘의 높이
  const o = M.gauge(); if (o) { const x = sx + sw - 90; box(g, x, sy + 10, 90, 7, '#26324a'); box(g, x, sy + 10, 90 * o[1], 7,
    o[1] < 0.3 ? '#ff9a8a' : '#9fe3c0');
    text(g, o[0], x - 8, sy + 19, 14, '#8fa3c0', 'right'); }
  text(g, '줄의 떨림', sx, sy + 19, 14, '#8fa3c0', 'left');
  return [sx - 10, sy - sh * 1.12, sx + sw + 10, sy + 26];   // 마지막 순간에도 이 자리는 어두워지지 않는다
}
