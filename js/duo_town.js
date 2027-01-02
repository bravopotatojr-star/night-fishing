// 함께 걷는 마을: 물가로 가기 전에 한마을을 나란히 걷는다. 함께 줍고, 함께 반죽하고, 손뼉을 마주친다. 기다리라고 붙잡지 않는다. 화면을 모른다
import { BAITS, DAY } from './rules.js';
import { LOCALS, baitName } from './local.js';
import { KIN, TONGUE } from './tongue.js';
import { TOWN } from './village.js';

export const WALK = { knead: 8, press: 0.22, touch: 62, clap: 0.7, start: 96, side: 46, bonus: 2 };
// knead: 모두가 누른 것을 합쳐 이만큼이면 떡밥이 된다, touch: 손뼉이 닿는 거리, side: 처음 설 때 옆 사람과의 사이, bonus: 마을에서 얻을 수 있는 덤의 수
const NAME = { man: '말 걸기', kin: '말 걸기', stall: '가게 주인', shore: '낚시하러 가기', mate: '손뼉 마주치기' };
export const litterOf = (p) => TOWN.junk.filter((_, i) => i !== p.id.length % 6 && i !== (p.id.length + 3) % 6);

// D: 함께 하는 밤(duo.js). send(말, 받을 자리), go(덤): 물가에 닿았다
export function makeWalk({ io, place: p, D, seat = 0, send, go }) {
  const A = TOWN.at, T = TONGUE[p.id], L = LOCALS[p.id], pal = KIN[p.id], junk = litterOf(p), all = (1 << junk.length) - 1;
  const things = [['stall', A.stall], ['man', A.man], ['kin', A.kin], ['bowl', A.bowl], ['shore', A.shore], ...junk.map((x) => ['junk', x])]
    .map(([type, x], i) => ({ id: type + i, type, x, left: 1 })), litter = things.filter((o) => o.type === 'junk'), bowl = things[3], man = things[1];
  const M = { kind: 'trip', sub: 'town', duo: D, to: p, t: 0, x: WALK.start + seat * WALK.side, dir: 1, walk: 0, moving: false, busy: 0, things, near: null,
    baits: [9, 9, 9, 0], talk: null, shop: null, dough: null, drops: [], junk: 0, clean: 0, day: 1, clap: 0, hum: () => null,
    bait: (i) => ({ ...BAITS[i], name: baitName(p, i, BAITS[i].name) }), swept: 0, mine: 0, batter: 0, tidy: false, fed: false,
    need: D.M.need, get kg() { return Math.min(M.need, D.time); } };   // 마을에서도 같은 시계가 간다
  let foot = 0, told = false;
  const tell = (lines, then) => { M.talk = { lines, i: 0, then, who: '' }; M.moving = false; io.sfx('talk'); };
  const mates = () => D.crew.filter((q) => q.here && q.town), bonus = () => +M.tidy + +M.fed;
  function sweep(mask, by) {   // 누가 주웠든 모두의 마을에서 사라진다
    const now = mask & ~M.swept & all; if (!now) return; M.swept |= now;
    junk.forEach((x, i) => { if (!(now >> i & 1)) return; litter[i].left = 0; io.fx('junk', { x }); });
    if (by < 0) { M.junk++; io.sfx('bottle'); io.feel('bottle'); } else io.sfx('pick');
    M.clean = litter.filter((o) => !o.left).length / junk.length;
    if (M.swept === all && !M.tidy) { M.tidy = true; io.sfx('berryAll'); io.feel('land'); io.say('마을이 말끔해졌다! 오늘 밤 큰 놈이 더 잘 온다.'); }
  }
  function knead(sum) {   // 모두의 손을 합친다
    if (sum <= M.batter) return; io.fx('pick', { x: A.bowl }); M.batter = Math.min(WALK.knead, sum);
    if (M.batter === WALK.knead && !M.fed) { M.fed = true; bowl.left = 0; io.sfx('berryAll'); io.feel('land'); io.say('떡밥이 다 됐다! 오늘 밤 큰 놈이 더 잘 온다.'); }
  }
  function clap(Q) { M.clap = Q.town.clap = WALK.clap; M.dir = Math.sign(Q.town.at - M.x) || 1; io.sfx('strike'); io.feel('land');
    io.fx('pick', { x: (Q.town.at + M.x) / 2 });
    io.say('짝! 손뼉을 마주쳤다.'); }
  function use(o) {
    M.busy = TOWN.act;
    if (o.type === 'mate') { send({ k: 'a' }, o.w); clap(D.crew.find((q) => q.w === o.w)); return; }
    if (o.type === 'bowl') { M.busy = WALK.press; M.mine++; io.sfx('soft'); io.feel('nibble'); knead(M.batter + 1); return; }
    if (o.type === 'man') { o.left = 0; tell([[p.who, p.say[0], T.say[0], T.lang]]); return; }
    if (o.type === 'kin') { o.left = 0; tell([[pal.who, pal.ko, pal.say, T.lang]]); return; }
    if (o.type === 'stall') { o.left = 0; tell([[L.who, L.hi[1], L.hi[0], T.lang]]); return; }
    io.sfx('page'); go(bonus());
  }
  const open = (o) => o.type !== 'junk' && (o.type !== 'bowl' || !M.fed);
  const nearest = () => [...things.filter((o) => open(o) && Math.abs(o.x - M.x) < TOWN.reach),
    ...mates().filter((q) => Math.abs(q.town.at - M.x) < WALK.touch).map((q) => ({ type: 'mate', w: q.w, x: q.town.at, id: 'mate' + q.w, left: 1 }))]
    .sort((a, b) => Math.abs(a.x - M.x) - Math.abs(b.x - M.x))[0] || null;
  M.label = (o) => (o.type === 'bowl' ? `함께 반죽하기 ${M.batter}/${WALK.knead}` : NAME[o.type]);
  M.step = () => `walk${p.id}${M.swept}${M.batter}${M.talk ? 'talk' + M.talk.i : ''}${Math.floor(M.x / 200)}`;
  M.progress = () => 320; M.print = () => 'walk' + p.id;
  M.tick = (dt, inp) => {
    M.t += dt; M.clap = Math.max(0, M.clap - dt);
    if (M.talk) { M.moving = false; if (!inp.aHit) return; io.sfx('tick'); const q = M.talk; if (++q.i < q.lines.length) return; M.talk = null; q.then?.();
      return; }
    if (!told) { told = true; io.say(mates().length ? '친구와 함께 마을을 지나 물가로 가자. 물가는 오른쪽 끝이다.' : '마을을 지나 물가로 가자. 물가는 오른쪽 끝이다.'); }
    M.busy = Math.max(0, M.busy - dt); const way = M.busy > 0 || M.clap > 0.3 ? 0 : inp.dir; M.moving = way !== 0;
    if (way) { M.dir = Math.sign(way); M.walk += dt; M.x = Math.max(60, Math.min(TOWN.width - 60, M.x + way * DAY.speed * dt));
      if ((foot += dt) > 0.36) { foot = 0; io.sfx('soft'); } }
    litter.forEach((o, i) => { if (o.left && Math.abs(o.x - M.x) < 24) sweep(1 << i, -1); });
    M.near = nearest(); if (inp.aHit && M.near && M.busy <= 0) use(M.near);
  };
  M.know = (j = 0, n = 0) => { sweep(j, 1); knead(n); };   // 모두가 해낸 것은 서버가 센다
  // 친구의 손뼉
  M.hear = (m, Q) => {
    if (m.k === 'a' && Q?.town && M.clap <= 0) clap(Q);
  };
  M.state = (i, e) => ({ k: 'l', i, e, t: Math.min(999, Math.floor(D.time)), x: Math.round(M.x), d: M.dir > 0 ? 1 : 0,
    m: M.moving ? 1 : 0, j: M.swept, n: Math.min(20, M.mine) });
  return M;
}
