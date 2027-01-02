// 물 위의 낌새: 던지기 전에 물이 먼저 말해 준다. 맞는 미끼를 꿰면 금세, 크게 문다.
// 그래도 가끔은 손님이 낌새를 흉내 내니 줄은 읽어야 한다. 낌새 없이 잠잠한 물은 더 수상하니, 손님이 싫어하는 미끼가 답이다
import { BAITS, FISH } from './rules.js';
export const SIGN = { often: 0.75, mimic: 0.55, still: [1.4, 1.1], wait: 0.5, beat: 1.25 };
    // 낌새가 보이는 비율, 낌새를 흉내 내는 손님, 잠잠할 때 손님이 느는 만큼(첫 호수, 여행지), 맞혔을 때 기다림, 물 위 몸짓의 사이
const SAY = ['바닥에서 흙탕이 피어오른다.', '물가에 열매가 퐁당 떨어진다.', '날벌레가 물을 스친다.'];
const TRY = ['지렁이가 어떨까?', '산딸기가 어떨까?', '반딧불이가 어떨까?'];

export function makeSign({ M, io, rand, place, day, bag, first, taste, tries = 0, none = () => false }) {   // none: 손님이 없는 밤
  const IDS = ['worm', 'berry', 'fly'], list = place ? place.fish : FISH.filter((f) => f.day <= day);
  const can = IDS.map((id) => list.some((f) => f.bait === id && !f.big && !f.rare)); let t = 0;
  const calm = () => !M.duo && !M.sign && !M.last1 && !taste && M.n > 0 && !!(place || day), mild = (i) => BAITS[i].guest < (place ? 0.2 : 0.4);
    // 여행지에서는 팥알만
  const text = (i) => (place && i === 1 ? `떠내려온 ${place.bait}. 무언가 채 갔다.` : i === 2 && place?.id === 'baikal' ? '얼음 밑 불빛에 새우가 모인다.' : SAY[i]);
  // 낌새 하나를 물 위에 띄운다. 처음 보는 낌새만 답까지 말해 준다
  const lay = (i, quiet) => { const told = (bag.signs ||= {})[i]; M.sign = { i, say: text(i) }; if (!quiet) bag.signs[i] = 1;
    if (!told && !quiet && !(place && i === 1)) io.say(text(i) + ' ' + (place ? `${M.bait(i).name}, 지금이 어떨까?` : TRY[i])); };
  const tell = () => {   // 잠잠한 물의 답은 한 번 따를 때까지만 말해 준다. 여행지의 답(팥알)은 따로 배운다
    const key = place ? 'away' : 'calm', i = (place ? [3] : [1, 3]).find((k) => M.baits[k] > 0);
      if (!calm() || none() || M.over || !bag.signs || bag.signs[key] === 2 || !i) return;
    bag.signs[key] = 1; io.say(i === 1 ? '물이 잠잠하다. 손님이 싫어하는 산딸기가 어떨까?' : '물이 잠잠하다. 손님이 싫어하는 팥알이 어떨까?'); };
  const S = {
    // 다음 던지기의 낌새를 정한다. 지금 꿴 미끼와 다른 것을 더 자주 보여 준다
    next(quiet) { M.chose = false; if (M.duo) return; S.pick(quiet); if (!M.sign && !quiet) tell(); },
    pick(quiet) {
      M.sign = null; t = M.last?.how === 'land' ? 2.6 : 0.3;   // 낚은 것을 보여 주고 나서 보인다
       if (taste || M.last1 || M.over || first[M.n] === 'guest') return;
      const new1 = !bag.signs, l = [0, 1, 2].filter((i) => can[i] && M.baits[i] > 0), other = l.filter((i) => i !== M.pick);
      if (!l.length || (new1 && !other.length) || (M.n < 1 && !place) || (!new1 && rand() > SIGN.often)) return;
      const from = other.length && (new1 || rand() < 0.75) ? other : l, i = from[Math.floor(rand() * from.length)]; lay(i, quiet);
    },
    // 함께 하는 밤: 둘이 같은 때에 같은 낌새를 본다. 맞는 것이 없으면 잠잠하다
    show(i) { if (!can[i]) M.sign = null; else if (M.sign?.i !== i) { t = M.last?.how === 'land' ? 2.6 : 0.3; lay(i); } },
    hit: () => !!M.sign && M.sign.i === M.pick,
    calm, eased: () => calm() && mild(M.pick),   // 잠잠한 물에 손님이 싫어하는 미끼를 꿰었나
    sure: () => { const key = place ? 'away' : 'calm'; return S.eased() && bag.signs?.[key] === 1 && !!(bag.signs[key] = 2); },   // 처음 배운 답을 처음 따른 줄은 꼭 맞는다
    bold: () => calm() && !mild(M.pick),   // 알고도 손님이 꼬이는 미끼를 던졌나. 물고기라면 크게 문다
    // 대담한 미끼를 고르면 그 까닭을 미끼 밑에 보여 준다: 그 미끼를 좋아하는 물고기의 내 기록
    tease() { if (!S.bold() || none() || M.sub === 'fight') return '';
      const f = list.filter((q) => q.bait === BAITS[M.pick].id && !q.big && !q.rare && q.cm && bag.fish?.[q.id]).sort((a, b) => b.size - a.size)[0];
      return f ? `큰 놈 아니면 손님. ${f.name}, ${bag.fish[f.id][1]}cm까지 만났다.` : '큰 놈 아니면 손님'; },
    still: () => (!calm() || tries || mild(M.pick) ? 1 : SIGN.still[place ? 1 : 0]),   // 첫 밤과 다시 하는 밤은 그대로 너그럽다
    tick(dt) { if (M.visitor || M.hide > 0) return; t -= dt;
      if (!M.sign) return;
      if (t <= 0) { t = SIGN.beat * (0.8 + rand() * 0.5);
      io.fx('sign', { i: M.sign.i, home: !place }); } },
  };
  return S;
}
