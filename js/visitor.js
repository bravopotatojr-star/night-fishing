// 밤에 다가오는 구경꾼: 사람이면 이야기를 나누고, 귀신이면 텐트에 숨어 지나가기를 기다린다
import { BAITS, MOON, VISIT as V } from './rules.js';

export function makeVisitors({ rand, io, M, sit, both, dark, ghosts = true }) {
  const between = ([a, b]) => a + (b - a) * rand();
  let wait = 0, count = 0;
  function come() {
    const ghost = !ghosts || count === 0 ? false : count === 1 ? true : rand() < MOON.ghost[0] + (MOON.ghost[1] - MOON.ghost[0]) * dark, only = rand() < 0.5;
      // 처음은 사람, 다음은 귀신
    count++;
    M.visitor = { ghost, feet: !ghost || (!both && only), shadow: !ghost || (!both && !only), x: 0, mode: 'come', t: 0, step: 0 };
    if (count === 1) io.say(ghosts ? '누가 온다. 발과 그림자를 잘 보자.' : '누가 낚시 구경을 온다.');
    if (count === 2 && ghosts) io.say('또 누가 온다. 발이나 그림자가 없으면 텐트에 숨자.');
  }
  const leave = (v) => { v.mode = 'go'; };
  function arrive(v, hidden) {
    if (v.ghost && hidden) {
      const knock = rand() < V.knock;
      v.mode = 'peek'; v.t = V.peek + (knock ? V.knockMore : 0); v.knock = knock ? 3 : 0; v.next = v.t - V.knockAt; v.beat = 0; io.sfx('breath');
        io.sfx('whisper', 0);
      io.say('"계세요?" 텐트 앞에 서 있다. 나가지 말자.');
    }
    else if (v.ghost) { M.visitor = null; sit('구경 온 것은 사람이 아니었다. 그대로 뒤에 앉았다.'); }
    else if (hidden) {
      const got = Math.min(M.kg, V.takes);
      leave(v); M.kg -= got; if (got) M.haul.pop(); io.sfx('miss');
      io.say(got ? `"주인 없는 물고기네?" 사람이었다. ${got}근을 가져갔다.` : '"아무도 없나?" 사람이었다. 그냥 돌아간다.');
    }
    else {
      const i = rand() < 0.4 ? 2 : rand() < 0.5 ? 1 : 0;
      v.mode = 'stay'; v.t = V.stay; M.baits[i]++;
      io.sfx('talk'); io.say(`"많이 잡으시오." 사람이었다. ${BAITS[i].name}를 나눠 주었다.`);
    }
  }
  return {
    call() { wait = between(V.delay); },
    near: () => !!M.visitor && M.visitor.mode !== 'go',   // 누가 다가오거나 곁에 있다
    idle: () => !M.visitor && wait <= 0,
    tick(dt, hidden, busy) {   // busy: 물고기가 물었거나 끌어올리는 중. 그때는 아무도 새로 오지 않는다
      const v = M.visitor;
      if (!v) { if (!busy && wait > 0 && (wait -= dt) <= 0) come(); return; }
      const walking = v.mode === 'come' || v.mode === 'go';
      if (walking && v.feet && (v.step += dt) > 0.55) { v.step = 0; io.sfx('step', 0.3 + v.x * 0.7); }
      v.t -= dt;
      if (v.mode === 'peek' && (v.beat -= dt) <= 0) { v.beat = 0.9; io.sfx('heart'); }
      if (v.mode === 'come') { v.x += dt / V.walk; if (v.x >= 1) { v.x = 1; arrive(v, hidden); } }
      else if (v.mode === 'go') { v.x -= dt / V.back; if (v.x <= 0) M.visitor = null; }
      else if (v.mode === 'stay') { if (v.t <= 0) leave(v); }
      else if (!hidden) { M.visitor = null; sit(v.fooled ? '두드린 것은 사람이 아니었다. 그것이 뒤에 앉았다.' : '너무 일찍 나왔다. 그것이 웃으며 뒤에 앉았다.'); }
      else if (v.knock && v.t <= v.next) {   // 똑, 똑, 똑
        v.knock--; v.next = v.t - 0.42;
        io.sfx('knock'); io.feel('knock'); io.fx('knock');
        if (!v.knock) io.sfx('whisper', 1);
        if (!v.fooled) { v.fooled = true; io.say('"똑똑. 갔어요. 이제 나와도 돼요."'); }
      }
      else if (v.t <= 0) { leave(v); io.say('돌아간다. 이제 나가도 된다.'); }
    },
  };
}
