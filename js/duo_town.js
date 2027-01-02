// 함께 걷는 마을: 혼자 하는 마을(village.js)을 그대로 쓰고, 그 위에 친구와 나누는 것을 얹는다. 함께 줍고, 함께 등불을 켜고, 떡밥을 나누고, 손뼉을 마주친다.
// 기다리라고 붙잡지 않는다. 화면을 모른다
import { TRIP } from './world.js';
import { TONGUE } from './tongue.js';
import { lotsOf, packed } from './dough.js';
import { makeVillage } from './village.js';

export const WALK = { touch: 62, clap: 0.7, start: 96, side: 46, share: 1 };
// touch: 손뼉이 닿는 거리, side: 처음 설 때 옆 사람과의 사이, share: 누가 떡밥을 만들면 친구들이 저마다 받는 덩이
const MIX = TRIP.mix.map(Number);

// D: 함께 하는 밤(duo.js). send(말, 받을 자리), go(해낸 일의 수, 미끼, 떡밥): 물가에 닿았다
export function makeWalk({ io, bag, place: p, D, seat = 0, send, go, baits = TRIP.baits }) {
  const T = TONGUE[p.id], lines = p.say.map((s, i) => [p.who, s, T.say[i], T.lang]), did = new Set(); let made = 0, sum = 0, told = 0;
  const near = Object.create(io, { depart: { value: (_, b, feed) => go(did.size, b, feed) },
    say: { value: (s, n) => { if (!told++ && mates().length) io.say('친구와 함께 마을을 둘러보자. 물가는 오른쪽 끝이다.'); else io.say(s, n); } } });
  const M = makeVillage({ io: near, bag, place: p, lines, baits, lots: [{ mix: MIX, n: TRIP.lumps }], known: true }), walk = M.tick;
  const mates = () => D.crew.filter((q) => q.here && q.town);
  Object.assign(M, { duo: D, x: WALK.start + seat * WALK.side, clap: 0, need: D.M.need, done: (k) => did.add(k) });
  Object.defineProperty(M, 'kg', { get: () => Math.min(M.need, D.time) });   // 마을에서도 같은 시계가 간다
  let lumps = bag.feed?.n || 0, owe = 0;   // owe: 반죽하거나 가게에 있는 동안 온 떡밥
  M.more = () => mates().filter((q) => Math.abs(q.town.at - M.x) < WALK.touch).map((q) => ({ type: 'mate',
    w: q.w, x: q.town.at, id: 'mate' + q.w, left: 1 }));
  function clap(Q) { M.clap = Q.town.clap = WALK.clap; M.dir = Math.sign(Q.town.at - M.x) || 1; io.sfx('strike'); io.feel('land');
    io.fx('pick', { x: (Q.town.at + M.x) / 2 }); io.say('짝! 손뼉을 마주쳤다.'); }
  M.act = (o) => { if (o.type !== 'mate') return false; send({ k: 'a' }, o.w); clap(D.crew.find((q) => q.w === o.w)); return true; };
  M.step = ((old) => () => 'walk' + old())(M.step);
  M.tick = (dt, inp) => { M.clap = Math.max(0, M.clap - dt); const busy = !!M.dough;
    walk(dt, M.clap > 0.3 ? { ...inp, dir: 0 } : inp);
    if (busy && !M.dough && (bag.feed?.n || 0) > lumps) { made++; did.add('dough'); if (mates().length) io.say('떡밥이 다 됐다. 친구들에게도 한 덩이씩 나눠 주었다.'); }
    lumps = bag.feed?.n || 0; if (owe && !M.shop && !M.dough && !M.talk) { owe--; gift(); } };
  // 모두가 해낸 것은 서버가 센다. j: 주운 것과 켠 등불, n: 만든 떡밥, w: 방금 만든 사람
  M.know = (j = 0, n = 0, w = seat) => { M.take(j); if (w !== seat && n > sum && !M.shop && !M.dough) gift(); else if (w !== seat && n > sum) owe++;
    sum = Math.max(sum, n); };
  function gift() { bag.feed = packed([...lotsOf(bag.feed), { mix: MIX, n: WALK.share }]); lumps = bag.feed.n; did.add('dough'); io.sfx('pick');
    io.feel('pick'); io.say('친구가 만든 떡밥 한 덩이를 받았다.'); }
  M.hear = (m, Q) => { if (m.k === 'a' && Q?.town && M.clap <= 0) clap(Q); };   // 친구의 손뼉
  M.state = (i, e) => ({ k: 'l', i, e, t: Math.min(999, Math.floor(D.time)), x: Math.round(M.x), d: M.dir > 0 ? 1 : 0,
    m: M.moving ? 1 : 0, j: M.mask(), n: Math.min(20, made) });
  return M;
}
