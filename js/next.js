// 다음이 궁금해지는 한마디: 아직 못 본 것 하나, 진 밤에 가장 많이 속은 까닭 하나. 모두 늘어놓지 않는다. 화면을 모른다
import { GIVE, owed } from './ghosts.js';
import { ODDS, oddOf } from './odd.js';
import { FIGHT, FISH } from './rules.js';

const HOME = ['갈대밭 쪽 하늘에서 줄 하나가 내려왔다가, 도로 올라갔다.', '물속에 달이 하나 더 떠 있었다. 하늘의 달과 모양이 달랐다.'];
// 이 길이를 넘으면 큰 놈이다. 사전과 지도에 금빛으로 남는다
export const grandOf = (f) => Math.ceil(f.cm[0] + (f.cm[1] - f.cm[0]) * FIGHT.grand);
export const isGrand = (f, got) => !!got && f.cm?.length === 2 && got[1] >= grandOf(f);
const oddAt = (id) => ODDS.find((o) => o.at === id);
// 그곳에서 아직 모르는 것. 다 알면 빈 글
export function hintOf(bag, place) {
  const o = oddAt(place.id);
  if (o && !bag.odd?.[o.id]) return o.hint;
  if (place.fish.some((f) => f.big && !bag.fish[f.id])) return '떡밥에만 무는 큰 것이 아직 밑에 있다.';
  if (place.fish.some((f) => !bag.fish[f.id])) return '아직 못 만난 물고기가 있다.';
  return '';
}
// 다 만난 곳에서는 아직 큰 놈을 못 만난 물고기 하나를 말한다
export function small(bag, place) {
  if (hintOf(bag, place)) return '';
  const f = place.fish.find((q) => !isGrand(q, bag.fish[q.id])), far = (q) => (bag.fish[q.id][1] - q.cm[0]) / (q.cm[1] - q.cm[0]);
  if (!f) {   // 모두 큰 놈까지 만났으면 금빛으로 못 낚은 하나(쉬운 큰 것부터), 그다음은 끝까지 가장 먼 기록 하나
    const g = [...place.fish].sort((a, b) => b.size - a.size).find((q) => !bag.fish[q.id][2]); if (g) return `${g.name}, 금빛으로는 아직이다. 당길 때마다 손을 떼 보자.`;
    const q = [...place.fish].sort((a, b) => far(a) - far(b))[0]; return far(q) < 0.97 ? `${q.name} ${bag.fish[q.id][1]}cm. 이 물에는 ${q.cm[1]}cm까지 산다.`
      : '기록이 다 찼다. 그래도 하루에 한 번, 책에 없는 크기가 온다.'; }
  return f ? `${f.name}, 아직 작은 것만 만났다. ${grandOf(f)}cm부터 큰 놈이다.` : ''; }
// 오늘 밤의 물: 날마다 갈 수 있는 물 한 곳에서 물고기 하나가 크게 든다. 진짜 날짜로 정해져 누구에게나 같다
const roll = (a, b) => { let h = (a * 2654435761 + b * 40503) >>> 0; h = ((h ^ (h >>> 15)) * 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
export function tideOf(places, night) {
  const p = places[night % places.length];   // 차례로 돌아 이틀 내리 같은 물이 되지 않는다
  return { place: p, fish: p.fish[roll(night, 97) % p.fish.length] };
}
// 모두 다녀온 뒤에는 내가 놓친 놈이 오늘 밤의 물을 정한다. 그날 동안은 바뀌지 않는다. 없으면 null
export function mineOf(places, night, world) {
  if (Object.keys(world?.done || {}).length < places.length) return null;
  if (world.mine?.[0] !== night) { const all = places.filter((p) => world.lost?.[p.id]), l = all.length > 1 ? all.filter((p) => p.id !== world.was) : all,
    p = l[night % l.length]; world.mine = p ? [night, p.id, world.lost[p.id][0]] : [night]; }
  const p = places.find((q) => q.id === world.mine[1]), fish = p?.fish.find((f) => f.id === world.mine[2]), o = p && world.lost?.[p.id];
  return fish ? { place: p, fish, cm: o?.[0] === fish.id ? o[1] : 0, saw: !!o?.[2] } : null;   // 낚고 나면 cm이 0이다
}
export const tideLine = (T, mate = '') => (T.cm && T.saw
  ? `오늘 밤 ${T.place.name}: 배 밑을 지나간 ${T.fish.name} ${T.cm}cm.`
  : T.cm ? `오늘 밤 ${T.place.name}: 지난번에 놓친 ${T.fish.name} ${T.cm}cm.`
  : `오늘 밤 ${T.place.name}: ${T.fish.name}, 큰 놈이 든다.`) + (mate || '');
// 내가 놓친 가장 큰 놈은 그 물에 그대로 있다
export function missed(world, p) { const o = p && world?.lost?.[p.id], f = o && p.fish.find((q) => q.id === o[0]);
  return f ? o[2] ? `${p.name}에서 배 밑을 지나간 ${f.name} ${o[1]}cm가 아직 거기 있다.` : `${p.name}에서 놓친 ${f.name} ${o[1]}cm가 아직 거기 있다.` : ''; }
// 누가 찾던 것이 내 가방에 있다
export function owing(bag, id = owed(bag)) { if (!id) return ''; const o = oddOf(GIVE[id].item).name;
  return GIVE[id].where ? `${GIVE[id].where}에 이것을 찾던 이가 있다: ${o}.`
    : `첫 호수에 이것을 찾던 이가 있다: ${o}.`; }
// 밤을 넘긴 뒤에 붙이는 말. 첫 호수에서는 다음 밤에 정말 만날 것만 말한다
export function after(bag, place, day) {
  if (place) { const s = hintOf(bag, place), last = small(bag, place),
      id = Object.keys(GIVE).find((k) => GIVE[k].item === oddAt(place.id)?.id && bag.odd?.[GIVE[k].item] && !bag.back?.[k]);
    if (id && !bag.quiet) return ' ' + owing(bag, id);   // 그 물건을 얻은 곳에서만 말한다
    return s ? ` 아직 모르는 것 하나: ${s}` : last && ' ' + last; }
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
  snap: '줄이 자꾸 터졌다. 초릿대가 까딱하면 손을 떼자.',
  fish: '물고기를 자꾸 끊어 보냈다. 당김이 낮아지면 믿고 감자.',
};
// full: 손님 셋이 앉아서 졌나. 아니면 미끼가 떨어져 졌으니 물고기를 놓친 까닭만 말한다
export const whyOf = (fooled, full) => { const [k, n] = Object.entries(fooled).reverse().filter(([q]) => full !== (q === 'fish' || q === 'snap')).sort((a,
  b) => b[1] - a[1])[0] || []; return n && WHY[k] ? ' ' + WHY[k] : ''; };
