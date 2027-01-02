// 줄 끝의 힘과 낚싯대: 달리기와 쉬기, 미리 까딱이는 예고, 버티기, 뛰기와 처박기, 발밑의 마지막 달리기, 당겼다 눕히기. 화면을 모른다
import { FIGHT as F } from './rules.js';

export const PULL = {
  nudge: [0.3, 0.1],            // 달리기 전에 초릿대가 까딱이는 시간과 힘
  big: [0.92, 0.14, 0.75, 0.6, 0.05],   // 크기에 따라: 힘의 바탕과 더하기, 당기는 시간의 바탕과 더하기, 지침
  tire: [1, 0.5],               // 한 번 달릴 때마다 지치는 만큼: 그냥, 세우고 버티면 더. 1보다 작으면 안 지치는 손님과 헷갈린다
  read: 0.85,                  // 당기는 시간의 이만큼이 지나기 전에 손을 떼면 잘 읽은 당김이다
  brace: 0.5,                   // 끝까지 세우고 버티면 끌려가는 거리가 이만큼 준다
  last: [0.3, 0.4, 12],         // 이만큼 가까워지면 마지막으로 날뛴다, 남는 지침, 이 크기부터
  hop: [0.5, 1.1, 0.8, 0.14], // 뛸 확률, 떠 있는 시간, 그 안에 눕히면 산다, 세우고 있으면 멀어지는 거리
  dive: 1.3, again: 0.25,       // 처박을 때 세우지 않으면 끌려가는 배, 이 밑으로 눕혀야 다음 당기기로 친다
  lift: 0.2,                    // 세우는 동안 감는 힘
  slow: 0.65,                   // 짧게 당기는 작은 물고기: 당김이 끝난 뒤라도 이 초 안에 떼면 읽은 것이다
  back: [1.7, 0.14, 0.15, { leap: [0.58, 0.85], dive: [0.34, 0.5], shake: [0.45, 0.72] }],   // 되돌아 달려오기: 초, 다가오는 거리, 늘어진 줄을 감아 들이는 빠르기,
    // 이 사이의 거리에서. 뛰는 놈은 일찍, 처박는 놈은 발밑 가까이에서 온다
};
// 한 번 달릴 때의 모양. 줄의 떨림만 보고도 누구인지 알게: 뛰는 놈은 봉우리 둘, 처박는 놈은 대번에 솟아 천천히 주는 비탈,
// 머리를 흔드는 놈은 톱니, 작은 놈은 뾰족한 산, 큰 놈은 서서히 부풀어 끝에서 가장 세다, 나머지는 윗면이 편평한 산
export function shape(f, x) {
  const flat = Math.min(1, Math.sin(Math.PI * x) * 1.6);
  if (f.way === 'leap') return flat * (1 - 0.4 * Math.exp(-(((x - 0.5) / 0.12) ** 2)));
  if (f.way === 'dive') return Math.min(1, x * 8, (1 - x) * 8) * (1 - 0.4 * x);
  if (f.way === 'shake') return flat * (0.84 + 0.16 * Math.cos(x * Math.PI * 8));
  if (f.kg <= 2) return Math.sin(Math.PI * x);
  return f.big ? Math.min(1, 0.55 + 0.5 * x, x * 8, (1 - x) * 7) : flat;
}
// 왼쪽 스틱, 손가락, 글쇠를 한 가지로. 패드에서는 스틱만 본다
export const raise = (inp) => Math.max(inp.lift || 0, !inp.pad && inp.dir < 0 ? 1 : 0);

// 크기 q(0~1)는 물 때 정해진다. 큰 놈일수록 세게, 오래 당기고 더디 지친다
export function heft(b, f, q, tire = b.tire) {
  b.q = q; b.amp = f.amp * (PULL.big[0] + PULL.big[1] * q); b.dur = f.dur * (PULL.big[2] + PULL.big[3] * q);
  b.tire = tire + PULL.big[4] * (q - 0.4); return b;
}
// 몸집에 따라 끌려오는 거리를 나누는 수. 줄 끝이 손님이어도 그 물고기의 몸집을 흉내 내므로 이것으로는 알 수 없다
export function heavyOf(b) {
  if (b.odd || b.kind === 'thing' || !b.fish) return 1;
  const [base, sec, bend, now, lo, hi] = F.heavy, [a, z] = b.fish.cm || [0, 0], cm = b.cm || a + (z - a) * (b.q ?? 0.5);
  return cm > 0 ? Math.max(lo, Math.min(hi, sec * (cm / base) ** bend / now)) : F.lord;
}
export function makePull({ M, io, rand, late, first = false, turns = () => false, nod = () => false }) {
  const between = ([a, b]) => a + (b - a) * rand();
  let top = 0, gain = 0, held = 0, hopAt = 0, told = {};
  const say = (k, s) => { if (!told[k] && M.bite?.fish.id !== 'juin') { told[k] = true; io.say(s); } };
  const P = { cast() { top = gain = held = hopAt = 0; M.hop = M.slack = 0; }, strike(v) { M.lift = top = v; gain = 0; } };
  function surge(b, near) {
    b.i++; b.wear = b.i ? (b.wear || 0) + (PULL.tire[0] + PULL.tire[1] * Math.min(1, held / Math.max(0.1, b.s?.dur || 1))) / (M.heavy || 1) ** 0.7 : 0;
      held = 0;
    if (near) b.wear *= PULL.last[1];
    const even = b.tells.includes('clock'), tired = b.tells.includes('same') ? 1 : b.tire ** b.wear, noise = 1 + (rand() * 2 - 1) * F.noise;
    const long = 0.8 + rand() * 0.4, gap = between(F.gap), echo = b.tells.includes('echo');
    b.s = { t: echo ? 0 : -PULL.nudge[0], hit: false, amp: b.amp * tired * noise, 
      dur: b.dur * (even ? 1 : long * (b.i ? 1 : 1 + F.first * Math.min(1, M.heavy / 3))),   // 첫 달리기가 가장 길다
      rest: Math.max(0.15, b.rest * (even ? 1 : gap * (1 + F.weary * (1 - tired))) - (echo ? 0 : PULL.nudge[0])) };   // 예고는 쉬는 시간 안에서 한다. 박자가 흐려지지 않게
    // 뛰는 것은 물고기뿐이다. 안 뛰었다고 손님은 아니다
    b.s.hop = b.kind === 'fish' && b.fish.way === 'leap' && b.i > 0 && rand() < PULL.hop[0];
  }
  P.pulling = (dt, b, hold, reel) => {
    if (b.back > 0 && b.back < PULL.back[0]) return run(dt, b, reel);
    if (b.kind === 'thing') return F.thing + Math.sin(M.time * 3) * 0.01;
    if (!b.s) surge(b);
    if (late && b.kind === 'fish' && !b.last && b.i > 0 && M.dist < PULL.last[0] && b.fish.size >= PULL.last[2]) {
      b.last = true; surge(b, true); say('last', '발밑에서 마지막 힘을 쓴다! 대를 세우고 버티자.');
    }
    const s = b.s;
    if (b.tells.includes('echo') && !s.hit) {   // 감기 시작해야 따라 당긴다
      b.held = hold ? (b.held || 0) + dt : 0;
      if (b.held < F.echoWait) return 0;
    }
    if (s.t < 0) {   // 까딱: 곧 달린다
      if (!s.hint) { s.hint = true; io.feel('nibble'); io.fx('tug', { amp: 0.2 }); }
      s.t += dt; return PULL.nudge[1];
    }
    if (!s.hit) { s.hit = true; io.sfx('tug', s.amp); io.feel('tug', s.amp, s.dur * 500); io.fx('tug', { amp: s.amp }); }
    s.t += dt;
    const x = s.t / s.dur, pull = x < 1 ? s.amp * shape(b.fish, x) : 0, slow = x >= 1 && !s.off && s.t < PULL.slow;
    if (pull > 0.3) { held += dt * M.lift; s.all = (s.all || 0) + dt;
      if (!reel) s.off = true; else { s.on = (s.on || 0) + dt; if (s.off) s.again = true; } }
    if (slow && !reel) s.off = true;
    if (x >= 1 && s.all && !s.read && (s.off || !slow)) {   // 당기는 동안 한 번 떼고 끝까지 다시 감지 않았으면 잘 읽은 것이다. 막 두드린 손은 아니다. 이어질수록 소리가 높아진다
      s.read = true; M.reads++; const good = s.off && !s.again && (s.on || 0) < Math.max(s.all * PULL.read, PULL.slow); M.flow = good ? M.flow + 1 : 0;
      if (!good && b.fish.dur <= 0.62 && b.i > 0 && nod()) say('nod', '초릿대가 까딱하면 곧 당긴다. 그때 손을 떼자.');   // 평생 한 번
      if (good) { M.gold.push([M.time - s.dur, M.time]); io.sfx('read', M.flow); if (first) say('gold', '금빛이다! 당길 때마다 이렇게 떼면 다음 놈이 크다.'); }
    }
    if (b.fish.way === 'dive' && pull > 0.3) say('dive', '바닥으로 처박는다! 대를 세워 버티자.');
    hop(dt, b, s);
    const near = PULL.back[3][b.fish.way] || PULL.back[3].shake;
    if (x > 0.45 && x < 1 && !b.back && !hopAt && b.i > 0 && M.dist > near[0] && M.dist < near[1]
        && turns(b)) {   // 큰 놈은 싸움 가운데, 당기다 말고 한 번 이쪽으로 달려온다. 떼고 있던 손이 도로 감아야 한다
      b.back = 0.01; M.slack = 0.01; s.read = true; b.from = M.time - s.t; io.sfx('splash'); io.feel('land'); io.fx('tug', { amp: 1.2 });
        say('back', '이쪽으로 달려온다! 줄이 늘어진다. 어서 감자!'); return 0; }
    if (s.t >= s.dur + (b.tells.includes('echo') ? F.echoRest : s.rest)) { surge(b); b.held = 0; }
    return pull;
  };
  // 되돌아 달려온다: 다가온 만큼 줄이 늘어진다. 감아 들인 만큼 내 것이 되고, 못 감은 만큼 도로 간다. 벌은 없다
  function run(dt, b, reel) {
    const [time, far0, take0] = PULL.back, far = far0 / M.heavy ** 0.5, take = take0 / M.heavy ** 0.5; b.back += dt;
      M.dist = Math.max(0.06, M.dist - far * dt / time);
    b.loose = Math.max(0, (b.loose || 0) + far * dt / time - (reel ? take * dt : 0)); M.slack = Math.min(1, 0.25 + b.loose / far * 1.5);
    if (b.back < time) return 0;
    M.slack = 0; M.dist += b.loose; const good = b.loose < far * 0.4;
    if (good) { M.reads++; M.flow++; b.wear += 0.5; M.gold.push([b.from, M.time]); io.sfx('read', M.flow); } else io.sfx('drag', 0.6);
    surge(b); return 0;
  }
  // 물고기가 뛰면 대를 숙여 줄을 늦춘다. 세우고 있으면 바늘이 헐거워진다
  function hop(dt, b, s) {
    if (s.hop && s.t > 0.12) { s.hop = false; hopAt = dt; b.judged = false; io.sfx('splash'); io.feel('land'); io.fx('tug', { amp: 1.3 });
      say('hop', '뛰어오른다! 대를 숙이자.'); }
    if (!hopAt) return;
    hopAt += dt; M.hop = Math.min(1, hopAt / PULL.hop[1]);
    if (!b.judged && hopAt > PULL.hop[2]) {
      b.judged = true;
      if (M.lift > 0.5) { M.dist += PULL.hop[3]; io.say('대를 세운 채라 바늘이 헐거워졌다. 뛸 때는 숙이자.'); io.sfx('no'); io.feel('no'); } else b.wear += 0.5;
    }
    if (hopAt > PULL.hop[1]) { hopAt = M.hop = 0; io.sfx('plop'); io.fx('tug', { amp: 1 }); }
  }
  // 달리는 힘에 끌려가는 빠르기. 세우고 버티면 줄고, 처박는 놈은 세우지 않으면 더 간다
  P.away = (b) => F.run * M.pull * (1 - PULL.brace * M.lift) * (b.fish.way === 'dive' && M.lift < 0.5 && b.kind !== 'thing' ? PULL.dive : 1) + F.drift;
  // 낚싯대를 세워 끌어오고, 눕히면서 감아 거둔다. 눕힐 때 감지 않으면 끌어온 만큼 도로 간다. 떠는 것은 치지 않는다
  P.haul = (dt, inp, free, power) => {
    const goal = free ? raise(inp) : 0, was = M.lift;
    M.lift += Math.max(-dt / F.lower, Math.min(dt / F.raise, goal - was));
    const up = Math.max(0, M.lift - was), down = Math.max(0, was - M.lift);
    if (M.lift < PULL.again) top = M.lift;
    if (M.lift > top) { const got = (M.lift ** 2 - top ** 2) * F.pump / (M.heavy || 1) * (1 - 0.9 * Math.min(1, M.pull)); top = M.lift; gain += got;
      M.dist -= got; }
    if (down && was > 0) { const back = gain * down / was; gain -= back; M.dist += back * (1 - Math.min(1, power * 1.4)); }
    return { up, slow: up / dt * F.raise > 0.3 ? PULL.lift : 1,
      load: M.lift * (F.liftHold + F.liftPull * M.pull) + (up / dt * F.raise) * F.jerk - (down / dt * F.lower) * F.bow };
  };
  return P;
}
