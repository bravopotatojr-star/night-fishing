// 여행지마다 하나씩인 그곳의 낚시(world.js의 trick). 손님이 물어도 똑같이 흉내 내므로 이것만으로는 가려낼 수 없다. 화면을 모른다
import { heft } from './pull.js';
export const TRICK = {
  rob: [1, 0.5],                 // 아마존강: 몇 번째 줄부터, 한 줄마다 분홍 돌고래가 가로챌 확률 (한 밤에 한 번)
  lull: [2.5, 1.8, 0.9, 1.6],   // 센 물살 초, 바위 뒤 초, 센 물살에서 감는 힘, 바위 뒤에서 감는 힘
  steal: [2.2, 0.6],              // 몇 초 뒤, 한 밤에 한 번 일어날 확률
  rock: [2.6, 1.7, 0.6, 0.13, 0.82],   // 시작하는 초, 버틸 수 있는 시간, 버텨야 하는 시간, 돌려세우면 끌려오는 거리, 쓸린 줄이 견디는 힘
  leap: [3, 4.6, 1, 0.6, 0.8],    // 첫 번째 초, 사이, 거품이 오르는 시간, 솟아 있는 시간, 그때 감으면 줄에 더해지는 힘
  keep: [1.7, 0.08],              // 쉬어도 되는 시간, 빠지며 멀어지는 거리
  eat: { long: 3, slap: 2.4, run: [1.3, 1.2], tow: 0.1, again: 1.2 },   // 삼키기를 기다리는 시간, 후려치고 돌아올 때까지의 시간, 끌고 가다 멈추는 시간, 1초에 끌고 가는 거리, 일찍 챘을 때 다시 무는 시간
  lure: 0.6, mother: [0.4, 0.6, 5], revive: 1.8,
};
export function makeTrick({ place, M, io, rand }) {
  const k = place?.trick, T = { gauge: null, limit: 1, warn: false, now: false }, is = (kind) => k?.kind === kind && k.fish.includes(M.bite?.fish.id);
  const still = () => M.hushed?.();   // 아는 목소리가 부르는 동안에는 아무 일도 겹치지 않는다
  let done = false, step = 0, idle = 0, brace = 0, at = 0, eat = -1, told = '', stolen = false, primed = false, robbed = false;
  const shout = (i, sfx) => { const [own, ko] = k.say[i]; told = own ? `\u2068"${own}"\u2069 ${ko}` : ko; io.say(told); if (sfx) io.sfx(sfx, 1); };
  T.cast = () => { done = T.now = false; step = idle = brace = 0; at = TRICK.leap[0]; eat = -1; T.limit = 1; T.warn = false; T.gauge = null; };
  // 산 미끼: 작은 것을 낚은 바로 다음에는 떡밥 없이도 큰 것이 온다
  T.lured = () => { const go = primed && rand() < TRICK.lure; primed = false; return go; };
  T.landed = (f) => { if (k?.kind === 'lure' && k.fish.includes(f.id)) { primed = true; shout(0, 'talk'); } };
  // 아마존강: 낚아 올린 작은 물고기를 분홍 돌고래가 가로챈다. 큰 놈, 귀한 놈, 마지막 줄은 건드리지 않는다
  T.robs = (f, b) => { if (place?.id !== 'amazon' || robbed || M.n < TRICK.rob[0] || b.again || M.last1) return false;
    if (f.big || f.rare || rand() > TRICK.rob[1]) return false;
    robbed = true; M.took = 0.01; return true; };
  T.splash = (dt) => { const was = M.took; M.took += dt; for (const s of [0.35, 1.5]) if (was < s && M.took >= s) { io.sfx('splash');
    io.feel('tug', 0.8, 160); } };
  // 먹게 둔다: 아직 삼키는 중이면 'wait', 너무 일찍 채면 'early', 다 삼켰으면 null
  T.eat = (dt, hit) => {
    if (!is('eat') || eat === 0) return null;
    const run = k.run, all = run ? TRICK.eat.run[0] + TRICK.eat.run[1] : k.slap ? TRICK.eat.slap : TRICK.eat.long;
    if (eat < 0 && k.slap) {   // 황새치: 먼저 주둥이로 한 번 세게 후려치고, 물이 조용해졌다가 돌아와서 문다
      eat = all; io.sfx('splash', 0.8); io.feel('tug', 0.9, 160); io.fx('tug', { amp: 1.5 }); if (!done) { done = true; shout(0); } return 'wait';
    }
    if (eat < 0) { eat = all; step = 0; if (!done) { done = true; shout(0, 'drag'); } io.feel('nibble'); io.fx('nib'); return 'wait'; }
    if (hit) { eat = -1; return 'early'; }
    eat = Math.max(0, eat - dt); if (run && eat > TRICK.eat.run[1]) M.dist = Math.min(0.92, M.dist + TRICK.eat.tow * dt);   // 줄이 정말 멀어진다
    if (!k.slap && Math.floor(eat * 7) !== Math.floor((eat + dt) * 7) && !(run && eat < TRICK.eat.run[1])) { io.sfx('drag', 0.5); io.fx('nib'); }
    if (run && !step && eat < TRICK.eat.run[1]) { step = 1; io.sfx('bell'); }   // 뚝 멈추고, 안개 너머에서 종이 울린다
    if (!eat) { if (k.say[1]) { shout(1); T.now = true; } return null; }
    return 'wait';
  };
  // 힘겨루기 한 박자. lift는 낚싯대를 세운 만큼. 돌려주는 것: 감는 힘, 줄에 더해지는 힘
  T.fight = (dt, power, lift) => {
    const out = { power, pull: 0 }, t = M.time; T.warn = false;
    if (is('lull')) {
      const [hard, calm, slow, fast] = TRICK.lull, c = t % (hard + calm), rest = c > hard;
      T.gauge = ['바위 뒤', rest ? 1 - (c - hard) / calm : 0]; out.power = power * (rest ? fast : slow);
      if (rest && !done && M.pull < 0.1) { done = true; shout(0); }
    }
    if (is('steal') && !M.bite.again && !stolen && !done && t > TRICK.steal[0]) {
      done = true;
      if (rand() < TRICK.steal[1]) {
        stolen = true; const f = place.fish.find((q) => q.big), b = M.bite;
        b.fish = f; b.stole = k.fish[0]; heft(b, f, rand()); b.rest = f.rest; b.i = -1; b.s = null; M.dist = Math.min(0.85, M.dist + 0.2);
        shout(0, 'low'); io.feel('rise'); io.fx('tug', { amp: 1.2 });
      }
    }
    if (is('rock') && !still()) {
      const [from, span, need, gain, worn] = TRICK.rock;
      if (!step && t > from && M.pull < 0.1) { step = 1; idle = 0; brace = 0; shout(0, 'creak'); io.feel('tug', 0.8, 300); }
      if (step === 1) {
        idle += dt; if (lift > 0.5 || power > 0.2) brace += dt; T.gauge = ['버티기', Math.min(1, brace / need)];
        if (brace >= need) { step = 2; T.gauge = null; M.dist -= gain; shout(1, 'splash'); io.fx('tug', { amp: 1.3 }); io.feel('land');
          } else if (idle > span) {
          step = 2; T.gauge = null; T.limit = worn; shout(2, 'creak'); io.feel('no');
        }
      }
    }
    if (is('leap') && t > at) {
      const [, gap, warn, up, load] = TRICK.leap, c = t - at; T.warn = true;
      if (!step) { step = 1; if (!done) { done = true; shout(0, 'bubble'); } else io.sfx('bubble'); io.feel('nibble'); io.fx('nib'); }
      if (step === 1 && c > warn) { step = 2; io.sfx('splash'); io.sfx('breath'); io.feel('land'); io.fx('tug', { amp: 1.4 }); io.shake(); }
      if (step === 2 && power > 0.2) out.pull = load;
      if (c > warn + up) { at = t + gap; step = 0; io.unsay?.(told); }   // 잠수가 끝나면 손을 떼라는 말도 지운다
    }
    if (is('keep')) {
      idle = power > 0.1 || M.pull > 0.1 ? 0 : idle + dt; T.gauge = [`깊이 ${Math.max(0, Math.round(M.dist * 90))}m`, 1 - idle / TRICK.keep[0]];
      if (idle > TRICK.keep[0]) { idle = 0; M.dist += TRICK.keep[1]; shout(0, 'no'); io.feel('no'); }
    }
    if (is('mother') && !M.bite.again && !done && M.dist < TRICK.mother[0]) { done = true; if (rand() < TRICK.mother[1]) { M.bite.mother = true;
      heft(M.bite, M.bite.fish, rand()); shout(0, 'talk'); } }
    return out;
  };
  T.revives = (f) => k?.kind === 'revive' && k.fish.includes(f.id);
  T.shout = shout;
  return T;
}
