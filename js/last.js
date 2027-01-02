// 곧은 바늘의 밤: 도장을 모두 모은 뒤 처음 그 호수에서 보내는 마지막 밤. 찌가 들어가도 누르지 않고 기다린다. 지는 일은 없다. 화면을 모른다
import { GIVE } from './ghosts.js';
import { PLACES } from './world.js';

export const BACK = [['나', '바늘을 곧게 폈다. 오늘은 잡으러 온 게 아니다.'], ['상점 아저씨', '자리는 비워 두었네. …뒷자리도.']];
const SEAT = ['손님이 하나 앉았다. 숨소리가 고르다.', '또 하나 앉았다. 아무도 줄을 보지 않는다.', '손님이 셋 앉았다. 아무도 나를 보지 않는다. 모두 물을 본다.'];
const COME = {
  took: '무거운 것이 바늘 곁에 와서 기다린다. 이제 끊어 보내 줄 수 있다.', free: '이 물의 주인이 떠올랐다. 곁에 작은 것이 하나 따라온다.',
  none: '커다란 것이 떠올라, 먼저 고개를 숙인다.',
};
// 마지막 글. lord: 첫 호수의 주인을 잡았나(took) 보냈나(free)
export const LAST = {
  head: '강태공이 되었다', took: '끊었다. 가방이 처음으로 말랐다. 횟집 벽에 낚싯대를 걸었다. 바늘은 곧게 펴 두었다.',
  free: '비늘을 물에 돌려주었다. 무늬는 두 줄이다. 횟집 벽에 곧은 바늘을 걸었다. 아버지가 묻는다. "그래서 뭘 잡았는데?" "…기다리는 법이요."',
  none: '아무것도 잡지 않았다. 그런데 뒷자리가 따뜻하다. 이제 기다리는 법을 안다.',
};
const T = { air: 0.55, first: 3, wait: 5, bite: 3.4, hush: 6, pass: 6.5, read: 2.5 };
export function makeLast({ io, lord, back = {}, odd = {} }) {
  const fate = lord === 'took' || lord === 'free' ? lord : 'none', no = () => false, off = () => {};
  // 돌려준 이들이 먼저 앉는다. 아직 못 돌려준 것이 가방에 있으면 그이도 와서 오늘 받는다
  const came = Object.keys(GIVE).filter((id) => GIVE[id].seat && (back[id] || odd?.[GIVE[id].item])), all = Math.max(SEAT.length, came.length);
  const sit = (i) => { const id = came[i]; if (!id) return SEAT[Math.min(i, SEAT.length - 1)]; if (back[id]) return GIVE[id].seat; back[id] = true;
    io.learned(); io.sfx('bell'); return GIVE[id].here || GIVE[id].line; };
  const M = { kind: 'night', calm: true, day: 3, place: null, sub: 'ready', t: 0.5, n: 0, kg: 0, need: 0, baits: [1, 0, 0, 0], pick: 0, seats: 0,
    bite: null, dist: 0.6,
    tension: 0, pull: 0, trace: [], msg: '던지고, 기다리자.', last: null, over: null, visitor: null, hide: 0, reeling: false, time: 0, caught: [], haul: [], bell: 0,
    air: 0, nib: 0, mark: 0, inside: false, lift: 0, lights: 0, sat: came, canFeed: no, canTrap: no, watching: no, warn: no, cutOpen: no, water: () => '',
      trap: off, choose: off,
      turn: off,
    bait: () => ({ name: '', line: '' }), see: () => 99, gauge: () => null, rain: () => 0, hum: () => null };
  let miss = 0;   // 세 번 헛치면 낚싯대를 내려놓는다. 눌러 대도 막히지 않는다
  const go = (sub, t, msg) => { M.sub = sub; M.t = t; if (msg) M.msg = msg; };
  M.step = () => `last${M.sub}${M.seats}`;
  M.progress = () => 330 + M.seats * 2 + (M.freed ? 7 : 0);
  M.print = () => 'last' + fate;
  function pass() {
    M.freed = 0.01; M.young = fate === 'free'; io.sfx('rise'); io.sfx('bell'); io.feel('land');
      go('pass', T.pass, fate === 'took' ? '줄이 가벼워졌다.' : COME[fate]);
  }
  M.tick = (dt, inp) => {
    M.time += dt; if (M.freed) M.freed += dt;
    M.lights = Math.min(PLACES.length, M.lights + (M.seats ? dt * 0.7 : 0));   // 다녀온 물의 불빛이 건너편에 하나씩 켜진다
    M.lift += Math.max(-dt * 2, Math.min(dt * 2, (inp.lift || 0) - M.lift));
    if (M.air > 0 && (M.air -= dt) <= 0) { io.sfx('plop'); io.feel('plop'); io.fx('plop'); }
    M.t -= dt; const hit = inp.aHit || (M.lift > 0.7 && M.sub === 'bite');
    if (M.sub === 'ready') { if (inp.aHit && M.t <= 0) { M.air = T.air; go('wait', T.first, '…'); io.sfx('cast'); io.feel('cast'); io.fx('cast'); } return; }
    if (M.sub === 'bite' && hit && miss < 3) {
      M.lift = 0; miss++; io.sfx('miss'); io.fx('nib'); go('wait', T.wait, miss < 3 ? '바늘이 곧다. 아무것도 걸리지 않는다. 그냥 기다리자.' : '낚싯대를 무릎에 내려놓았다. 이제 물만 본다.');
        M.still = miss > 2; return;
    }
    if (M.sub === 'part' && inp.bHit) { io.sfx('cut'); io.feel('cut'); io.fx('cut'); pass(); return; }
    if (M.t > 0 || M.sub === 'part') return;
    if (M.sub === 'wait') { go('bite', T.bite, '찌가 쑥 들어갔다.'); io.sfx('bite'); io.feel('bite'); io.fx('bite'); } else if (M.sub === 'bite') {
      io.sfx('behind', 1); io.feel('nibble'); M.seats++; const s = sit(M.seats - 1), more = M.seats < all, long = s.length > 40 ? T.read : 0;
      go(more ? 'wait' : 'hush', (more ? T.wait : T.hush) + long, s);
    } else if (M.sub === 'hush') { io.sfx('low'); if (fate === 'took') go('part', 0, COME.took); else pass();
      } else if (M.sub === 'pass') io.finale(LAST.head, LAST[fate]);
  };
  return M;
}
