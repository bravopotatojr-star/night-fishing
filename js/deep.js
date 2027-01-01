// 셋째 밤 끝: 물속 손에 끌려가 잠긴 마을을 보고, 물가에서 뱃사공 귀신의 이야기를 듣는다. 화면을 모른다
import { TALE } from './story.js';

const DRAG = 5.2, SHORE = 0.8;   // 끌려가는 시간, 물가에서 정신을 차리는 시간(초)
export function makeDeep({ io, day, haul }) {
  const M = { kind: 'deep', day, haul, sub: 'drag', t: 0, len: DRAG, talk: null, pic: '' };
  let beat = 0, told = 0, breath = 0;
  M.step = () => `deep${M.sub}${M.talk ? M.talk.i : ''}`;
  M.progress = () => 200 + (M.sub === 'shore' ? 1 + (M.talk?.i || 0) : 0);
  M.hum = () => (M.sub === 'drag' ? [0.5 + 0.4 * Math.abs(Math.sin(M.t * 5)), 0.15] : null);
  M.print = () => 'deep' + day;
  M.tick = (dt, inp) => {
    M.t += dt;
    if (M.sub === 'drag') {
      if (told === 0) { told = 1; io.say('물속에서 손이 올라와 발목을 잡았다!'); io.sfx('climb'); io.sfx('low'); io.feel('rise'); io.shake(); }
      if (told === 1 && M.t > 2.6) { told = 2; io.say('물속에… 마을이 있다.'); }
      if ((beat -= dt) <= 0) { beat = 0.55; io.sfx('heart'); }
      if ((breath -= dt) <= 0) { breath = 1.1; io.sfx('bubble'); io.fx('bubble'); }
      if (M.t >= DRAG) { M.sub = 'shore'; M.t = 0; io.sfx('splash'); io.feel('land'); }
      return;
    }
    if (!M.talk && M.t > SHORE) { M.talk = { lines: TALE, i: 0 }; io.sfx('breath'); return; }
    if (!M.talk || !inp.aHit) return;
    io.sfx('tick');
    if (M.talk.i + 1 >= TALE.length) { io.risen(M); return; }
    M.pic = TALE[++M.talk.i][2]; M.t = 1;
    if (M.pic === 'feast') io.sfx('low'); else if (M.pic === 'flood') io.sfx('splash');
  };
  return M;
}
