// 여행지마다 하나씩 다른 물의 성질. 밤 낚시(night.js)의 힘겨루기에 끼어든다. 화면을 모른다
const NAMES = { breath: '숨', gnaw: '줄', snag: '산호', wave: '파도' };
export function makeWater({ place, M, io, rand, still = () => false }) {
  const q = place.quirk, W = { gauge: null, see: q === 'fog' ? 2.4 : 99, far: q === 'deep' ? 0.12 : 0, limit: 1, rain: 0, hush: 0, call() {} };
  let left = 1, idle = 0, called = false, at = 0;
  // 던질 때마다: 소나기, 잔챙이, 갉힌 줄을 새로 한다
  W.cast = (n) => {
    left = 1; idle = W.hush = 0; called = false; W.limit = 1; at = 1.6 + rand() * 1.6;
    W.rain = q === 'rain' && n % 3 === 1 ? 1 : 0;
    if (W.rain) { io.say('소나기다! 물고기가 신이 나서 몰려온다.'); io.sfx('splash'); }
    if (q === 'tease' && n % 2 === 1) { M.nib += 2; io.say('잔챙이 떼가 왔다. 찌가 자꾸 까딱인다.'); }
  };
  W.safe = () => W.rain > 0;
  // 힘겨루기 한 박자. power는 감는 힘. 돌려주는 것: 바뀐 힘, 줄에 더해지는 힘, 저절로 멀어지는 빠르기
  W.fight = (dt, power) => {
    const out = { power, pull: 0, loose: 0 };
    if (M.bite.kind === 'nessie' && !called && M.time > 1.4) { called = true; io.say('줄이 아주 느리게, 아주 무겁게 당긴다. 배보다 큰 그림자다.'); io.sfx('low'); }
    if (q === 'flow') out.loose = 0.035 * (1 - M.lift);   // 세우면 물살을 버틴다
    if (q === 'deep') out.power = power * 0.86;
    if (q === 'breath') {
      left = Math.max(0, Math.min(1, left + (power ? -dt / 2.8 * power : dt / 2.2)));
      if (left < 0.2 && !called) { called = true; io.say('숨이 차다. 잠깐 쉬었다가 감자.'); io.sfx('breath'); }
      out.power = power * (left < 0.2 ? 0.6 : 1);
    }
    if (q === 'gnaw' && M.time > 2) {
      left = Math.max(0, left - dt / 12); W.limit = 0.8 + 0.2 * left;
      if (left < 0.5 && !called) { called = true; io.say('피라냐가 줄을 갉는다! 세게 당기면 터진다.'); io.sfx('creak', 0.8); }
    }
    if (q === 'snag') {
      idle = power || M.lift > 0.6 ? 0 : idle + dt; left = Math.max(0, 1 - idle / 1.2);
      if (idle > 1.2) { idle = 0; M.dist += 0.09; if (M.dist < 1) io.say('줄이 산호에 걸렸다! 대를 세우거나 조금씩 감자.'); io.sfx('no'); io.feel('no'); }
    }
    if (q === 'wave') {   // 셋에 하나는 큰 파도다
      const a = M.time * 1.25, up = Math.max(0, Math.sin(a)) * (Math.floor(a / (2 * Math.PI)) % 3 === 1 ? 1 : 0.45); left = 1 - up;
        out.pull = 0.24 * up * (power ? 1 : 0.4);
    }
    if (W.hush > 0) {   // 아는 목소리가 부르는 동안 감으면 대답한 것이 된다
      W.hush -= dt;
      if (W.hush < 2 && power) { W.hush = 0; io.say('"…거기 있구나." 대답해 버렸다. 누가 물가를 걸어온다.'); io.sfx('low'); io.feel('no'); W.call();
        } else if (W.hush <= 0) io.say('목소리가 나를 찾다가 멀어진다.');
    }
    if (q === 'voice' && !still() && !called && M.time > at) {   // 손님일 때 훨씬 자주 부르지만, 물고기일 때도 가끔 들린다
      called = true; if (rand() < (M.bite.kind === 'guest' ? 0.75 : 0.2)) { W.hush = 2.8;
        io.say('"얘야… 회는 누가 뜨고?" 물가에서 여자가 나를 부른다. 아버지 말투다.' + (M.heard() ? '' : ' 손을 떼자.'));
        io.sfx('whisper', place.id + 1); }
    }
    W.gauge = NAMES[q] ? [NAMES[q], left] : null;
    return out;
  };
  return W;
}
