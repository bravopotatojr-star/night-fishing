// 누가 오나: 밤마다, 곳마다 다른 손님의 생김새와 버릇. 그리고 그 밤의 기분(무서운 밤, 우스운 밤, 편안한 밤). 화면을 모른다
/* peek 텐트 앞에서, lure 나오라고 꾀는 말, knock [두드리는 횟수, 사이], stay 더 머무는 초, sfx 두드리는 소리, gone 갈 때, sat 뒤에 앉을 때 */
const BASE = { peek: '"계세요?" 텐트 앞에 서 있다.', lure: '"똑똑. 갔어요. 이제 나와도 돼요."', knock: [3, 0.42], stay: 0, sfx: 'knock',
  gone: '그림자가 작아진다.', fool: '두드린 것은 사람이 아니었다. 그것이 뒤에 앉았다.', sat: '구경 온 것은 사람이 아니었다. 그대로 뒤에 앉았다.' };
const who = (id, o) => ({ ...BASE, id, ...o });
export const GHOSTS = {
  0: who('well', { come: '누가 온다. 발과 그림자를 잘 보자.', gone: '"장독 뚜껑을 덮고 나왔어야 했는데." 물 쪽으로 미끄러져 간다. 이제 나가도 된다.' }),
  1: who('bride', { come: '잔칫집에서 오는 길이라며 누가 온다.', peek: '"내 신 한 짝 못 보셨어요?" 텐트 앞에서 바닥을 더듬는다.', lure: '"아, 여기 있네." 조용해졌다. …아직 숨소리가 난다.',
    knock: [1, 0.5], stay: 1.2, sfx: 'soft', gone: '"그날도 대문이 안 열렸지." 콧노래가 멀어진다.', sat: '신을 찾던 이가 뒤에 앉았다. 신은 처음부터 없었다.' }),
  2: who('lantern', { come: '초롱을 든 심부름꾼이 온다.', peek: '"불 좀 빌립시다." 초롱이 꺼졌다. 밖이 깜깜하다.', lure: '"불 켰습니다. 나와 보십시오." 밖은 아직 깜깜하다.', knock: [2, 0.9], stay: 0.6,
    dark: true, gone: '"젖어도 안 꺼지는 불이 있다던데." 파란 불이 물 위로 걸어간다.', sat: '초롱이 꺼졌다. 뒤에서 누가 불을 달라고 한다.' }),
  3: who('elder', { come: '갓을 쓴 어른이 천천히 온다.', peek: '"어흠. 안에 몇이나 계신가?" 헛기침을 한다.', lure: '"하나, 둘, 셋… 넷." 텐트 안에는 나 혼자다.', knock: [3, 0.7], stay: 1,
    gone: '"잔치가 몇 시에 끝나는가." 절을 한 번 하고 간다.', sat: '"실례하네." 어른이 뒤에 앉았다. 갓 밑이 비어 있다.' }),
  nile: who('nile', { peek: '머리 긴 이가 텐트 앞에 섰다. 두드리지 않는다.', lure: '아버지 목소리다. "얘야, 나다. 나와 보렴."', knock: [2,
    1.1], stay: 0.8, sfx: 'whisper', gone: '"고양이가 안 보여." 머리카락 끄는 소리가 강으로 간다.',
    fool: '부른 것은 아버지가 아니었다. 그것이 뒤에 앉았다.' }),
  amazon: who('boto', { peek: '젖은 모자가 텐트 앞에 섰다. 물이 똑똑 떨어진다.', lure: '"한 곡만 추고 가지 그래." 발장단이 들린다.', knock: [4, 0.28] }),
  missi: who('boat', { peek: '"표 좀 봅시다." 텐트 앞에서 가위질 소리가 난다.', lure: '"빈자리가 하나 있습니다. 지금 타시면 됩니다."', knock: [2,
    0.6], stay: 0.8, sfx: 'tock', gone: '"악단이 안 타서 배가 못 떠납니다." 발소리가 물 위로 간다.',
    sat: '검표원이 뒤에 앉았다. 손에 내 이름이 적힌 표가 있다.' }),
};
// 넷째 밤에는 어른이 올 때마다 다르다: 세고, 더 세고, 말이 없다. 그 사이에 초롱 든 이가 온다
const ELDER = GHOSTS[3], LAST = [ELDER, GHOSTS[2], { ...ELDER, come: '갓을 쓴 어른이 또 온다.', peek: '"어흠. 아까보다 늘었구먼." 텐트 앞에서 손가락을 꼽는다.',
  lure: '"하나, 둘, 셋, 넷… 다섯." 마지막은 내 바로 뒤에서 들린다.' },
{ ...ELDER, come: '갓을 쓴 어른이 온다. 이번에는 헛기침도 없다.', peek: '아무 말 없이 서 있다.', lure: '', knock: [0, 1], stay: 2.4, gone: '한참 서 있다가 그냥 간다.' }];
// nth는 그 밤에 온 귀신의 차례
// 또 만나면 다른 말을 한다. met은 지금까지 그 귀신을 만난 횟수라, 다음에 다시 가도 이어진다
const MORE = {
  missi: [{ peek: '"표에 구멍이 없군요." 가위가 천 바로 앞에서 딸깍한다.', lure: '"이름만 말씀하십시오. 적어 드리지요."' },
    { peek: '"모자를 맡아 두었습니다." 천 밑으로 밀짚모자 그림자가 들어온다.', lure: '', gone: '모자는 없다. 배표 한 장만 있다. 날짜가 오늘이다.' }],
  nile: [{ lure: '내 목소리다. "아버지, 저예요. 열어 주세요."' }, { peek: '부르지 않는다. 내가 숨 쉬는 박자에 맞춰 밖에서도 숨을 쉰다.', lure: '' }],
  amazon: [{ peek: '"이번엔 느린 곡이야." 발장단이 내 심장과 같다.' }], 0: [{ peek: '"아까도 계셨지요?" 두드리지 않는다.', lure: '"계시네. 숨소리가 들려요."' }],
};
// 돌려줄 것: 귀신마다 못 떠나는 까닭이 하나 있다(gone의 말). 그것을 건져 온 밤에 숨어 있으면 저절로 건네고, 그이는 이름을 말하고 떠난다
export const GIVE = {
  well: { item: 'jar', name: '순이', line: '된장독을 천 밑으로 밀어 주었다. "…뚜껑이 덮여 있네." 한참 안고 있다가 이름을 말했다. "순이예요."',
    seat: '순이가 앉았다. 손에서 된장 냄새가 난다.' },
  bride: { item: 'gate', name: '연화', line: '대문 한 짝을 밖에 세워 주었다. 끼익, 하고 열린다. "이제 나갈 수 있네요. 연화예요."', seat: '연화가 앉았다. 신을 두 짝 다 신었다.' },
  lantern: { item: 'naga', name: '막동이', line: '붉은 불씨가 떠올라 초롱으로 들어갔다. 젖은 초롱이 환하다. "막동이라고 합니다. 이제 길이 보입니다."',
    seat: '막동이가 앉았다. 초롱이 켜져 있다.' },
  elder: { item: 'clock', name: '윤 어른', line: '괘종시계를 내밀었다. "아홉 시 십오 분. 잔치는 벌써 끝났구먼." 갓을 벗고 이름을 말한다. "윤덕수일세."',
    seat: '윤 어른이 앉았다. 더는 수를 세지 않는다.' },
  nile: { item: 'cat', name: '바스마', line: '돌고양이를 내밀었다. 가르랑 소리에 머리 긴 이가 처음으로 고개를 든다. "바스마예요. 얘를 찾고 있었어요."' },
  boat: { item: 'horn', name: '헨리', line: '트럼펫을 내밀었다. 배에서 한 곡이 울린다. "이제 다 탔습니다. 헨리라고 합니다." 표에 구멍을 뚫고 간다.' },
};
export const givenTo = (bag, item) => { const k = Object.keys(GIVE).find((id) => GIVE[id].item === item && bag.back?.[id]); return k ? GIVE[k].name : ''; };
// 첫 호수에 돌려줄 것이 내게 있나
export const owed = (bag) => Object.keys(GIVE).find((id) => GIVE[id].seat && bag.odd?.[GIVE[id].item] && !bag.back?.[id]);
export const keyOf = (day, place) => (place ? place.id : day);
export const ghostOf = (day, place, nth = 0, met = 0, back = {}) => {
  const g = place ? GHOSTS[place.id] || BASE : day === 3 ? LAST[Math.min(nth, 3)] : GHOSTS[day] || BASE, more = MORE[keyOf(day,
    place)], i = more ? met % (more.length + 1) : 0;
  if (back[g.id]) return BASE;   // 이름을 말하고 떠난 이는 다시 오지 않는다. 모르는 이가 온다
  return i ? { ...g, ...more[i - 1] } : g;
};
// 무섭지 않은 손님: 귀신처럼 그림자가 없지만 해코지하지 않는다. 숨으면 선물을 두고 가고, 맞이하면 장난을 친다
export const DOK = { come: '누가 콧노래를 부르며 온다. 그림자가 없는데, 메밀묵 냄새가 난다.', leave: '"어이쿠, 잠들었나?" 도깨비가 머리맡에 미끼를 한 줌 두고 갔다.', kg: 3,
  play: ['도깨비다! 방망이로 물을 톡 치자 물고기가 바구니로 뛰어든다. +3칸', '도깨비다! "씨름 한 판!" 내가 이겼다. 미끼를 한 줌 내놓고 간다.', '도깨비다! 미끼 통을 뒤섞어 놓고 배를 잡고 웃는다.'] };
// 편안한 밤에 찾아오는 이
export const WARM = { home: ['상점 아저씨가 뜨거운 어묵 국물을 들고 왔다. 둘이서 말없이 찌를 본다. 미끼도 한 줌 주고 간다.', '별똥별이 떨어진다. 하나, 둘… 세다가 그만두었다.'],
  away: ['지나가던 이가 뜨거운 차를 따라 주고 간다. 말은 안 통해도 맛있다. 미끼도 한 줌 준다.', '별똥별이 떨어진다. 어디서 보아도 같은 하늘이다.'] };
/* 그 밤의 기분. 첫 호수는 정해져 있다: 배우는 밤, 우스운 밤, 편안하다가 물에 끌려가는 밤, 무서운 밤. 여행지는 갈 때마다 다르다 */
export function moodOf({ day, place, rand, seen }) {
  if (!place) return ['fear', 'odd', 'calm', 'fear'][day];
  if (!place.ghosts) return rand() < 0.5 ? 'calm' : 'odd';
  return !seen || rand() < 0.6 ? 'fear' : rand() < 0.5 ? 'calm' : 'odd';   // 괴담이 있는 곳도 다시 가면 조용한 밤이 있다
}
export const MOOD = { fear: { hook: 1, ghosts: true, odd: 0 }, odd: { hook: 1, ghosts: true, odd: 0.3, dok: true }, calm: { hook: 0.9,
  ghosts: false, odd: 0.1, warm: true } };
