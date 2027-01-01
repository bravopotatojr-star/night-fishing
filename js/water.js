// 여행지마다 하나씩 다른 물의 성질. 밤 낚시(night.js)의 힘겨루기에 끼어든다. 화면을 모른다
const NAMES = { breath: '숨', gnaw: '줄', snag: '산호', wave: '파도' };
export function makeWater({ place, M, io, rand }) {
  const q = place.quirk, W = { gauge: null, see: q === 'fog' ? 2.4 : 99, far: q === 'deep' ? 0.12 : 0, limit: 1, rain: 0 };
  let left = 1, idle = 0, called = false, at = 0;
  // 던질 때마다: 소나기, 잔챙이, 갉힌 줄을 새로 한다
  W.cast = (n) => {
    left = 1; idle = 0; called = false; W.limit = 1; at = 1.6 + rand() * 1.6;
    W.rain = q === 'rain' && n % 3 === 1 ? 1 : 0;
    if (W.rain) { io.say('소나기다! 물고기가 신이 나서 몰려온다.'); io.sfx('splash'); }
    if (q === 'tease' && n % 2 === 1) { M.nib += 2; io.say('잔챙이 떼가 왔다. 찌가 자꾸 까딱인다.'); }
  };
  W.safe = () => W.rain > 0;
  // 힘겨루기 한 박자. power는 감는 힘. 돌려주는 것: 바뀐 힘, 줄에 더해지는 힘, 저절로 멀어지는 빠르기
  W.fight = (dt, power) => {
    const out = { power, pull: 0, loose: 0 };
    if (M.bite.kind === 'nessie' && !called && M.time > 1.4) { called = true; io.say('배보다 큰 그림자다! 끊지 말고 버텨 보자.'); io.sfx('low'); }
    if (q === 'flow') out.loose = 0.03;
    if (q === 'deep') out.power = power * 0.86;
    if (q === 'breath') {
      left = Math.max(0, Math.min(1, left + (power ? -dt / 4.5 * power : dt / 1.3)));
      if (left < 0.2 && !called) { called = true; io.say('숨이 차다. 잠깐 쉬었다가 감자.'); io.sfx('breath'); }
      out.power = power * (left < 0.2 ? 0.45 : 1);
    }
    if (q === 'gnaw' && M.time > 5) {
      left = Math.max(0, left - dt / 16); W.limit = 0.74 + 0.26 * left;
      if (left < 0.5 && !called) { called = true; io.say('피라냐가 줄을 갉는다! 세게 당기면 터진다.'); io.sfx('creak', 0.8); }
    }
    if (q === 'snag') {
      idle = power ? 0 : idle + dt; left = Math.max(0, 1 - idle / 1.8);
      if (idle > 1.8) { idle = 0; M.dist += 0.09; io.say('줄이 산호에 걸렸다! 조금씩이라도 감자.'); io.sfx('no'); io.feel('no'); }
    }
    if (q === 'wave') { const s = Math.sin(M.time * 1.25); left = 1 - Math.max(0, s); out.pull = 0.2 * Math.max(0, s) * (power ? 1 : 0.4); }
    if (q === 'voice' && !called && M.time > at) {   // 손님일 때 훨씬 자주 부르지만, 물고기일 때도 가끔 들린다
      called = true; if (rand() < (M.bite.kind === 'guest' ? 0.75 : 0.2)) { io.say('누가 내 이름을 부른다.'); io.sfx('whisper', 1); }
    }
    W.gauge = NAMES[q] ? [NAMES[q], left] : null;
    return out;
  };
  return W;
}
