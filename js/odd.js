// 낚시로는 못 잡을 것들: 곳마다 다른 물건과 생물이 저마다 다른 느낌으로 줄을 당긴다. 물고기도 손님도 아니다. 화면을 모른다
import { FIGHT as F } from './rules.js';

export const ODD = { at: [2, 5], chance: 0.55, again: 3, tire: 9, tell: 4.5 };   // 몇 번째 던질 때 처음 무나, 이미 건진 곳에서 또 물 확률, 놓치면 몇 번 뒤에
/* at 곳(home은 첫 호수, 숫자는 그 밤), feel 줄의 느낌, kg 바꿔 받는 물고기, hint 아직 못 건졌을 때 사전에 적힌 말, first 물었을 때, got 건졌을 때, book 사전 */
export const ODDS = [
  { id: 'clock', at: 0, feel: 'clock', kg: 2, name: '괘종시계', hint: '물속에서 시간이 간다.', first: '똑, 똑. 줄이 초를 센다.',
    got: '괘종시계다! 아직 간다. 물속에서도 한 번도 안 멈췄나 보다.', book: '잠긴 마을에서 나왔다. 시계는 늘 밤 아홉 시 십오 분에 맞춰져 있다.' },
  { id: 'jar', at: 1, feel: 'jar', kg: 4, name: '된장독', hint: '들수록 가벼워진다.', first: '꿀렁. 올릴수록 가벼워진다.',
    got: '된장독이다! 뚜껑을 열었다. …아직 맛있다. 냄새를 맡고 물고기가 모여든다.', book: '몇 해 묵은 된장인지 아무도 모른다. 상점 아저씨가 찍어 먹고 눈을 감았다.' },
  { id: 'moon', at: 2, feel: 'moon', kg: 3, name: '달', hint: '무게가 없다.', first: '아무 무게가 없다. 그런데 줄 끝이 환하다.',
    got: '달을 건졌다. 물에 뜬 달이 아니라, 진짜 달이다. 한참 안고 있다가 하늘로 던져 올렸다.', book: '두 손으로 안으면 미지근하다. 밤에는 돌려주어야 한다.' },
  { id: 'gate', at: 3, feel: 'gate', kg: 3, name: '대문', hint: '열렸다 닫혔다 한다.', first: '끼이익. 줄 끝에서 문이 여닫힌다.',
    got: '대문 한 짝이 통째로 올라왔다. 안쪽에서 누가 두드린 자국이 있다.', book: '잠긴 마을의 대문. 세워 두면 밤마다 조금 열려 있다.' },
  { id: 'raft', at: 'tumen', feel: 'raft', kg: 3, name: '뗏목', hint: '통나무처럼 구른다.', first: '굴러간다. 아주 길고 둥근 것이다.',
    got: '뗏목이 통째로 올라왔다! 화로에 아직 불이 있다. 사공이 웃으며 연어를 얹어 준다.', book: '백두산 나무를 엮어 내려보내던 떼. 화로에는 감자가 익고 있었다.' },
  { id: 'octo', at: 'medi', feel: 'octo', kg: 3, name: '항아리 속 문어', hint: '당기면 매달리고, 쉬면 놓는다.', first: '당길수록 꽉 붙는다. 잠깐 쉬면 힘을 뺀다.',
    got: '옛 항아리에 문어가 산다. 항아리는 못 내놓겠단다. 대신 도미를 하나 건네준다.', book: '이천 년 된 집에 산다. 눈이 마주치면 뚜껑을 닫는다.' },
  { id: 'pipes', at: 'ness', feel: 'pipes', kg: 2, name: '백파이프', hint: '숨을 쉬다가 운다.', first: '부우우. 줄이 숨을 쉰다.',
    got: '백파이프다! 물이 빠지며 저 혼자 한 곡을 끝까지 분다. 네시가 멀리서 듣고 있다.', book: '등지기 말로는 할아버지 것이라고 한다. 비 오는 날 혼자 운다.' },
  { id: 'naga', at: 'mekong', feel: 'naga', kg: 3, name: '나가의 불덩이', hint: '가라앉지 않고 떠오른다.', first: '줄이 거꾸로 온다. 무언가 떠오른다.',
    got: '붉은 불덩이가 물에서 솟아 소리 없이 하늘로 올라간다. 하나, 둘, 셋. 아주머니가 손을 모은다.', book: '비 오는 철이 끝나는 보름밤에 강에서 오른다고들 한다. 뜨겁지 않다.' },
  { id: 'cat', at: 'nile', feel: 'cat', kg: 3, name: '돌고양이', hint: '가르랑거린다.', first: '가르르르. 줄이 고르게 떤다. 겁나지 않는다.',
    got: '돌로 깎은 고양이다. 손에서 아직 가르랑거린다. 박물관에 보내기로 했다.', book: '삼천 년쯤 강바닥에서 잤다. 박물관에서도 밤마다 자리가 조금 바뀐다.' },
  { id: 'llama', at: 'titicaca', feel: 'llama', kg: 2, name: '작은 금 라마', hint: '작은데 아주 무겁다.', first: '작다. 그런데 꿈쩍도 안 한다.',
    got: '손가락만 한 금 라마다. 호수에 바친 것이란다. 아이와 함께 도로 물에 놓아주었다.', book: '옛사람들이 호수에 드린 선물. 사진만 남겼다.' },
  { id: 'clam', at: 'coral', feel: 'clam', kg: 3, name: '대왕조개', hint: '감을 때마다 깨문다.', first: '감으면 덥석 문다. 조금씩 달래자.',
    got: '문만 한 대왕조개다! 안쪽이 파랗게 반짝인다. 간지럼을 태우니 바늘을 퉤 뱉는다.', book: '백 살쯤 되었다. 사람을 물지는 않는다. 바늘은 문다.' },
  { id: 'skin', at: 'amazon', feel: 'skin', kg: 3, name: '큰뱀의 허물', hint: '끝이 없다.', first: '가볍다. 그런데 감아도 감아도 온다.',
    got: '허물이다. 배보다 길다. …그럼 주인은 어디 있지?', book: '배로 네 척 길이. 뱃사람은 그날 밤 노를 젓지 않았다.' },
  { id: 'tusk', at: 'baikal', feel: 'tusk', kg: 3, name: '매머드 엄니', hint: '얼음에 박혀 있다. 대를 세워 깨자.', first: '박혀 있다. 대를 세우고 버티자.',
    got: '매머드 엄니다! 얼음 구멍에 걸려 할아버지와 둘이서 끌어냈다.', book: '만 년 전에 이 얼음 위를 걷던 이의 것. 할아버지는 모자걸이로 쓰자고 한다.' },
  { id: 'crab', at: 'bering', feel: 'crab', kg: 5, name: '대왕게', hint: '옆으로 두 번씩 꼬집는다.', first: '딱딱. 옆으로 간다. 두 번씩 꼬집는다.',
    got: '다리를 펴면 나보다 큰 게다! 선장이 냄비를 꺼낸다. 게가 냄비를 꼬집고 달아났다. 냄비도 가져갔다.', book: '왼쪽 집게에 아직 냄비가 걸려 있다.' },
  { id: 'horn', at: 'missi', feel: 'horn', kg: 3, name: '트럼펫', hint: '줄에서 가락이 들린다.', first: '가락이다. 줄 끝에서 누가 분다.',
    got: '트럼펫이다! 늙은 연주자가 물을 털고 한 곡 분다. 안개 속 배에서 손뼉 소리가 난다.', book: '안쪽에 이름이 새겨져 있다. 백 년 전 그 배의 악단이다.' },
];
export const MINE = [   // 거꾸로 낚인 밤에 얻는 것
  { id: 'me', name: '나', hint: '아직 낚인 적이 없다.', book: '재어 보고 놓아주었다고 한다. 누가 재었는지는 모른다.' },
  { id: 'hook', name: '하늘에서 온 바늘', hint: '위를 보자.',
    book: '손님인 척했더니 위에서 줄을 끊었다. 미끼는 아버지가 뜬 회 한 점.' },
];
export const oddOf = (id) => ODDS.find((o) => o.id === id);
const beat = (t, gap, len) => (t % gap < len ? Math.sin((t % gap) / len * Math.PI) : 0);
const NOTES = [0, 0.3, 0.6, 1.05, 1.2, 1.8, 2.1];

// 줄의 느낌: dt마다 당기는 힘 0~1을 돌려준다. b.o에 저마다의 상태를 적는다
// 오래 버티면 무엇이든 힘이 빠진다
export function feelOf(M, io, b, dt, hold) {
  return pullOf(M, io, b, dt, hold) * Math.max(0.3, 1 - Math.max(0, b.o.t - ODD.tire) * 0.07);
}
function pullOf(M, io, b, dt, hold) {
  const o = b.o ||= { t: 0, n: -1, grip: 0, rest: 0, ice: 3, far: 2, from: M.dist }, t = o.t += dt;
  const each = (gap, f) => { const n = Math.floor(t / gap); if (n !== o.n) { o.n = n; f(n); } };
  switch (b.odd.feel) {
    case 'clock': each(1, (n) => { io.sfx('tock', n % 2); io.feel('nibble'); }); return 0.2 + 0.3 * beat(t, 1, 0.14);
    case 'jar': each(0.75, () => { io.sfx('bubble'); io.feel('nibble'); }); return 0.14 + 0.5 * Math.max(0, Math.min(1,
      M.dist / o.from)) ** 1.3 + 0.1 * beat(t,
      0.75, 0.3);
    case 'moon': M.glow = Math.min(1, (M.glow || 0) + dt * 0.5); each(2.4, (n) => io.sfx('glass', n)); return 0;
    case 'gate': each(3, () => { io.sfx('creak', 0.8); io.feel('tug', 0.6, 400); }); return 0.28 + 0.5 * beat(t, 3, 0.9);
    case 'raft': return 0.38 + 0.3 * Math.sin(t * 2.2);
    case 'octo':
      if (hold) { o.rest = 0; o.grip = Math.min(1, o.grip + dt * 0.75); } else { o.rest += dt; if (o.rest > 0.35) o.grip = Math.max(0, o.grip - dt * 2.4); }
      if (o.grip > 0.6 && !o.told) { o.told = true; io.sfx('squish'); io.feel('tug', 0.7, 300); } else if (o.grip < 0.2) o.told = false;
      return 0.12 + 0.62 * o.grip ** 2;
    case 'pipes': each(3.2, () => io.sfx('pipes')); return 0.3 + 0.24 * Math.sin(t * Math.PI / 1.6);
    case 'naga': M.dist -= dt * (hold ? 0.03 : 0.075); each(1.6, (n) => { io.sfx('glass', n); io.fx('nib'); }); return 0;   // 저절로 떠오른다
    case 'cat': each(1.3, () => io.sfx('purr')); return 0.24 + 0.1 * Math.sin(t * 60) + 0.04 * Math.sin(t * 2.4);
    case 'llama': return 0.52;
    case 'clam':
      if (hold && !o.held) { o.grip = 0.5; io.sfx('clap'); io.feel('tug', 0.6, 160); } o.held = hold; o.grip = Math.max(0, o.grip - dt);
      return o.grip > 0.1 ? 0.58 : 0.2;
    case 'skin': if (M.dist < 0.2 && o.far > 0) { o.far--; M.dist += 0.5; io.sfx('drag', 1); io.say(o.far ? '아직도 온다.' : '아직도. 도대체 얼마나 긴 걸까.'); } return 0.16;
    case 'tusk':
      if (o.ice > 0) { M.dist = Math.max(M.dist, 0.2 + o.ice * 0.16); if (M.lift > 0.7) o.grip += dt; else if (hold) o.grip += dt * 0.12;
        if (o.grip > 0.5) { o.grip = 0; o.ice--;
        io.sfx('ice'); io.shake(); io.feel('land');
        io.say(o.ice ? '쩌적. 얼음이 조금 깨졌다. 눕혔다가 다시 세우자.' : '빠졌다! 이제 감자.'); o.wait = true; } if (M.lift < 0.2) o.wait = false; if (o.wait) o.grip = 0; }
      return o.ice > 0 ? 0.45 : 0.3;
    case 'crab': { const k = Math.floor(t / 1.25), s = t - k * 1.25; if (o.n !== k) { o.n = k; io.sfx('clap'); io.feel('tug', 0.5, 90);
      M.side = k % 2 ? 1 : -1; }
      return 0.18 + 0.55 * (s < 0.13 || (s > 0.24 && s < 0.37) ? 1 : 0); }
    default: { const q = t % 2.4, i = NOTES.findIndex((n) => q >= n && q < n + 0.2); if (i !== o.n) { o.n = i; if (i >= 0) { io.sfx('horn', i);
      io.feel('nibble'); } }   // horn
      return 0.16 + (i >= 0 ? 0.42 : 0); }
  }
}
// 이 밤에 무엇이 언제 무나. 처음 가는 곳에서는 반드시 한 번 문다
export function makeOdd({ rand, bag, day, place, more = 0 }) {
  const mine = ODDS.find((o) => o.at === (place ? place.id : day)), had = mine && bag.odd?.[mine.id];
  let at = mine && (!had || rand() < ODD.chance + more) ? ODD.at[0] + Math.floor(rand() * (ODD.at[1] - ODD.at[0] + 1)) : -1, last = null;
  return {
    due: (n) => (at >= 0 && n >= at ? mine : null), lost(n) { at = n + ODD.again; }, done() { at = -1; last = mine; }, last: () => last,
    // 물고기 모양의 껍데기. 거리와 힘의 규칙은 물고기와 같다
    bite: (o, pick) => ({ kind: 'odd', odd: o, fish: { id: 'odd_' + o.id, name: o.name, amp: 0, dur: 1, rest: 1, size: 22, kg: o.kg }, tells: [],
      i: -1, s: null, bait: pick, tire: F.tire[0] }),
  };
}
