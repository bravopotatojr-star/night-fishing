// 거꾸로 낚이는 밤: 하늘에서 낚싯줄이 내려와 나를 낚는다. 물고기처럼 버둥대면 끌려 올라가고, 손님처럼 고르게 당기면 위에서 줄을 끊는다. 화면을 모른다
export const HOOKED = { at: 4, lure: 7, climb: 17, gap: [0.45, 2.1], even: 0.24, need: 5, tug: 0.03, show: 3.2 };   // need 번 고르게 당기면 끊어 준다
export function makeHooked({ M, io, bag, done }) {
  let t = 0, last = -1, span = 0, part = '';
  const H = {
    start() { H.came = true; H.felt = H.told = false; M.sub = 'hooked'; M.up = 0; M.bow = 0; M.same = 0; M.trace = []; M.time = 0; t = 0; part = 'lure';
      M.hung = part; M.pull = M.tension = 0;
      M.msg = ''; io.sfx('glass', 0); io.say('하늘에서 줄이 하나 내려온다. 바늘에 아버지가 뜬 회가 한 점 걸려 있다.'); },
    tick(dt, inp) {
      t += dt; M.time += dt; M.bow = Math.max(0, M.bow - dt * 3.4); M.pull = M.bow * 0.8; M.hung = part;
      if (Math.floor(M.time * 25) !== Math.floor((M.time - dt) * 25)) M.trace.push([M.time, M.pull]);
      const hit = inp.aHit || (inp.lift > 0.75 && !H.was); H.was = inp.lift > 0.4;
      if (part === 'lure') {
        if ((hit && t > 1) || t > HOOKED.lure) { part = 'rise'; t = 0; last = -1; io.sfx('strike'); io.feel('strike'); io.shake(); io.sfx('twang', 1);
          io.say(hit ? '덥석. …내가 걸렸다! 위에서 누가 감는다.' : '안 먹고 버텼더니 바늘이 옷깃을 걸었다! 위에서 누가 감는다.'); }
        return;
      }
      if (part === 'rise') {
        M.up = Math.min(1, M.up + dt / HOOKED.climb); M.tension = 0.3 + M.bow * 0.3;
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) io.sfx('reel', 0.3);
        if (t > 2.2 && !H.told) { H.told = true; io.say('물고기는 지친다. 손님은 지치지 않고 똑같이 당긴다. 위에 있는 이도 그걸 알까?'); }
        if (hit) {
          const gap = last < 0 ? 1 : t - last, ok = gap > HOOKED.gap[0] && gap < HOOKED.gap[1];
          if (ok && span && Math.abs(gap - span) < HOOKED.even * span) M.same++; else M.same = ok ? 1 : 0;
          if (ok) span = span && M.same > 1 ? span * 0.6 + gap * 0.4 : gap; else span = 0;
          last = t; M.bow = 1; M.up = Math.max(0, M.up + (ok ? -HOOKED.tug : HOOKED.tug));   // 마구 버둥대면 더 빨리 올라간다
          io.sfx('tug', 0.8); io.feel('tug', 0.7, 200);
          if (M.same >= HOOKED.need) { part = 'free'; t = 0; io.sfx('cut'); io.sfx('snap'); io.feel('snap'); io.say('"…손님이네." 위에서 누가 줄을 끊었다.'); return; }
          if (M.same >= 2) H.felt = true;
          if (M.same === 2) io.say('위에서 감는 손이 멈칫한다. 그대로, 고르게.');
        }
        if (M.up >= 1) { part = 'seen'; t = 0; io.sfx('breath'); io.say('구름 위에 밀짚모자를 쓴 커다란 내가 앉아 있다. 나를 자로 잰다. "41cm. 작네." 도로 놓아주었다.'); }
        return;
      }
      if (part === 'free' || t > HOOKED.show) M.up = Math.max(0, M.up - dt * 1.9);
      if (M.up > 0 || t < 0.6) return;
      const how = part === 'free' ? 'hook' : 'me'; bag.odd ||= {}; bag.odd[how] = (bag.odd[how] || 0) + 1; M.hung = ''; M.trace = []; M.pull = M.tension = 0;
      io.sfx('splash'); io.sfx('bell'); io.feel('land'); io.shake();
      done(how === 'hook' ? '풍덩. 선착장으로 돌아왔다. 옷깃에 하늘에서 온 바늘이 걸려 있다. 사전에 적었다.' : '풍덩. 선착장으로 돌아왔다. 오늘 낚인 것은 나였다. 사전에 적었다.');
    },
    gauge: () => (part === 'rise' && H.felt ? ['손님인 척', Math.min(1, M.same / HOOKED.need)] : null),
  };
  return H;
}
