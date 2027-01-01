// 다음이 궁금해지는 한마디: 아직 못 본 것 하나, 진 밤에 가장 많이 속은 까닭 하나. 모두 늘어놓지 않는다. 화면을 모른다
import { ODDS } from './odd.js';
import { FISH } from './rules.js';

const HOME = ['갈대밭 쪽 하늘에서 줄 하나가 내려왔다가, 도로 올라갔다.', '물속에 달이 하나 더 떠 있었다. 하늘의 달과 모양이 달랐다.'];
const oddAt = (id) => ODDS.find((o) => o.at === id);
// 그곳에서 아직 모르는 것. 다 알면 빈 글
export function hintOf(bag, place) {
  const o = oddAt(place.id);
  if (o && !bag.odd?.[o.id]) return o.hint;
  if (place.fish.some((f) => f.big && !bag.fish[f.id])) return '떡밥에만 무는 큰 것이 아직 밑에 있다.';
  return place.fish.some((f) => !bag.fish[f.id]) ? '아직 못 만난 물고기가 있다.' : '';
}
// 밤을 넘긴 뒤에 붙이는 말. 첫 호수에서는 다음 밤에 정말 만날 것만 말한다
export function after(bag, place, day) {
  if (place) { const s = hintOf(bag, place); return s && ` 아직 모르는 것 하나: ${s}`; }
  const seen = day === 0 ? bag.odd?.me && bag.odd?.hook : bag.odd?.moon;
  return HOME[day] && !seen ? ' ' + HOME[day] : '';
}
// 마지막 한 줄에 무는 것: 이 밤에 올 수 있는데 아직 못 만난 물고기 가운데 가장 큰 것. 큰 것과 귀한 것은 떡밥이 남았을 때만
export function unmet({ bag, place, day, feed }) {
  const list = place ? place.fish : FISH.filter((f) => f.day <= day && f.amp && f.id !== 'juin' && !f.deep);
  return list.filter((f) => !bag.fish[f.id] && (feed || !(f.big || f.rare))).sort((a, b) => b.kg - a.kg)[0] || null;
}
const WHY = {
  same: '지치지 않는 줄에 속았다. 당김이 낮아지지 않으면 끊자.',
  clock: '시계 같은 줄에 속았다. 쉬는 때를 하나, 둘 세어 보자.',
  comes: '스스로 다가오는 줄에 속았다. 손을 떼도 오면 끊자.',
  echo: '따라 하는 줄에 속았다. 감지 말고 기다려 보자. 조용하면 끊자.',
  come: '발이나 그림자가 없는 이를 그냥 두었다. 이번에는 텐트에 숨자.',
  fish: '물고기를 자꾸 끊어 보냈다. 당김이 낮아지면 믿고 감자.',
};
export const whyOf = (fooled) => { const [k, n] = Object.entries(fooled).sort((a, b) => b[1] - a[1])[0] || []; return n && WHY[k] ? ' ' + WHY[k] : ''; };
