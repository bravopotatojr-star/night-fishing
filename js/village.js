// 여행지의 마을: 물가로 가는 길에 마을을 걷는다. 마을 사람을 만나 부탁을 들어주고, 길의 등불을 켜고, 그곳 미끼를 줍고, 장터와 반죽대에 들른다. 서두를 것은 없다. 화면을 모른다
// 함께 하는 마을(duo_town.js)도 이것을 쓴다
import { makeBench, makeDough, packed } from './dough.js';
import { BAITS, DAY, SHOP } from './rules.js';
import { step } from './shop.js';
import { LOCALS, baitName } from './local.js';
import { KIN, TONGUE } from './tongue.js';
import { FAVOR } from './favor.js';

export const TOWN = { width: 1500, start: 130, reach: 52, hail: 74, few: 2, catch: 2, gift: 1, act: 0.3, junk: [320, 510, 690, 850, 1000,
  1200], litter: 4, pay: 1, lamps: [510, 845, 1008, 1300], lit: 2, tip: 4,   // lamps 켤 등불의 자리, lit 다 켜면 받는 미끼, tip 부탁을 들어준 삯
 
  at: { stall: 250, man: 420, catch: [600, 930], kin: 760, bowl: 1080, shore: 1380 } };

// 장터: 낚싯대 부품과 미끼. 상점과 같은 창, 같은 글쇠를 쓴다
function makeMarket({ M, bag, io, p }) {
  let lock = SHOP.lock; const L = LOCALS[p.id], name = (i) => baitName(p, i, BAITS[i].name);
  const W = { name: L.shop, sel: 0, cols: 3, line: `"${L.hi[1]}"` };
  if (M.junk) {   // 주운 것은 가게에서 값을 쳐 준다
    const pay = M.junk * TOWN.pay; W.line = `"${L.junk} ${M.junk}개, 고마워요. ${pay}냥 받아요."`; bag.money += pay; M.junk = 0; io.sfx('coin'); io.feel('buy');
      io.wallet(); }
  W.items = () => [
    ...SHOP.baits.map((b) => ({ kind: 'bait', i: b.i, n: b.n, name: `${name(b.i)} ${b.n}개`, line: `지금 ${M.baits[b.i]}개 있다`, price: b.price })),
    { kind: 'cake', name: '깻묵', line: `떡밥 재료. ${bag.cake || 0}개 있다`, price: SHOP.cake.price },
    ...SHOP.rods.map((r) => ({ kind: 'rod', id: r.id, name: r.name, line: r.line, price: r.price, done: !!bag.rod[r.id] })),
    { kind: 'leave', name: '나가기', line: '마을로 돌아간다', price: 0 }];
  function buy(i) {
    const o = W.items()[i], no = (line) => { W.line = line; io.sfx('no'); io.feel('no'); }; W.sel = i;
    if (o.kind === 'leave') { M.shop = null; io.sfx('tick'); return; }
    if (o.done) { no('벌써 달려 있다.'); return; }
    if (bag.money < o.price) { no(`${o.price - bag.money}냥 모자라다.`); return; }
    bag.money -= o.price; M.picked++; io.feel('buy'); io.sfx(o.kind === 'rod' ? 'rod' : 'coin'); W.line = `${o.name}, 잘 샀다.`;
    if (o.kind === 'rod') bag.rod[o.id] = true; else if (o.kind === 'cake') bag.cake = (bag.cake || 0) + 1; else M.baits[o.i] += o.n;
    io.wallet();
  }
  W.key = (k) => {
    if (lock > 0) return;
    const n = W.items().length, to = step(k, W.sel, n, W.cols);
    if (to >= 0) { W.sel = to; io.sfx('tick'); io.feel('nibble'); } else if (k === 'a' || k === 'ok') buy(W.sel); else if (k === 'b' || k === 'c') buy(n - 1);
    else if (k.startsWith('bait') || k.startsWith('buy')) { const i = +k.replace(/\D/g, ''); if (i < n) buy(i); }
  };
  W.tick = (dt) => { lock = Math.max(0, lock - dt); };
  return W;
}

// lines는 그곳 사람이 할 말(처음이면 모두, 다시 오면 한마디), baits는 가져온 미끼, lots는 챙겨 온 떡밥
export function makeVillage({ io, bag, place: p, lines, baits, lots, known, tidy = false }) {
  const A = TOWN.at, things = [['stall', A.stall], ['man', A.man], ['catch', A.catch[0]], ['kin', A.kin], ['catch', A.catch[1]], ['bowl', A.bowl],
    ['shore', A.shore], ...(tidy ? [] : TOWN.junk.filter((_, i) => i !== p.id.length % 6 && i !== (p.id.length + 3) % 6).map((x) => ['junk',
      x])),
      ...TOWN.lamps.map((x) => ['lamp', x])].map(([type, x],
      i) => ({ id: type + i, type, x, left: 1 }));
  const M = { kind: 'trip', sub: 'town', to: p, t: 0, x: TOWN.start, dir: 1, walk: 0, moving: false, busy: 0, things, near: null, baits: [...baits],
    talk: null, shop: null, dough: null, drops: [], picked: 0, errand: 0, junk: 0, clean: tidy ? 1 : 0, bait: (i) => ({ ...BAITS[i],
      name: baitName(p, i, BAITS[i].name) }), day: 1, hum: () => null };
  bag.feed = packed(lots); const man = things[1]; let foot = 0, told = false;
  const tell = (say, then) => { M.talk = { lines: say, i: 0, then, who: '' }; M.moving = false; io.sfx('talk'); };
  const hail = () => { man.left = 0; tell(lines); };
  const local = TONGUE[p.id].lang, pal = KIN[p.id];
  const gift = () => { M.baits[1] += TOWN.gift; M.picked++; io.sfx('pick'); io.feel('pick'); io.say(`${p.bait} ${TOWN.gift}개를 받았다.`); };
  const favor = FAVOR[p.id];
  // errand: 0 아직, 1 들고 가는 중, 2 전했다
  const carry = () => { gift(); M.errand = 1; io.say(`맡은 것: ${favor.what}. 가게에 갖다 주자.`); };
  const hand = (then) => { M.errand = 2; M.picked++; bag.money += TOWN.tip; io.wallet(); io.sfx('coin'); io.feel('buy');
    io.say(`${favor.what}, 잘 전했다. ${TOWN.tip}냥을 받았다.`); then(); };
  const go = () => { io.sfx('page'); io.depart(p, M.baits, bag.feed); };
  function use(o) {
    M.busy = TOWN.act;
    if (o.type === 'man') { if (o.left) hail(); else tell([lines.at(-2) || lines[0]]); return; }
    if (o.type === 'kin') { const first = o.left; o.left = 0; tell(first ? [[pal.who, pal.ko, pal.say, local],
      [pal.who, favor.ask[1], favor.ask[0], local]] : [[pal.who, M.errand === 1 ? favor.ask[1] : pal.ko, M.errand === 1 ? favor.ask[0] : pal.say, local]],
        first ? carry : null); return; }
    if (o.type === 'lamp') { o.left = 0; io.sfx('berry'); io.feel('pick'); io.fx('pick', { x: o.x }); lit(); return; }
    if (o.type === 'catch') {
      o.left = 0; M.baits[1] += TOWN.catch; M.picked++; io.sfx('berryAll'); io.feel('berryAll'); io.fx('pick', { x: o.x });
      io.say(`${p.bait} ${TOWN.catch}개를 얻었다. 이곳 물고기가 가장 좋아하는 미끼다.`); return;
    }
    if (o.type === 'stall') { const L = LOCALS[p.id], enter = () => { M.shop = makeMarket({ M, bag, io, p }); io.sfx('talk'); };
      if (M.errand === 1) { o.left = 0; tell([[L.who, favor.ty[1], favor.ty[0], local]], () => hand(enter)); return; }   // 처음에는 주인이 제 말로 맞이한다
      if (o.left) { o.left = 0; tell([[L.who, L.hi[1], L.hi[0], local]], enter); } else enter(); return; }
    if (o.type === 'bowl') { M.near = null; M.moving = false; M.shop = makeBench({ M, bag, io, start: (mix) => {
      M.dough = makeDough({ M, bag, io, mix, done: () => { M.dough = null; M.busy = TOWN.act; M.picked++; io.wallet(); } }); } }); return; }
    if (M.act?.(o)) return; if (man.left) { hail(); M.talk.then = go; return; }   // 물가로 먼저 달려왔어도 이 물의 이야기는 듣고 간다
    go();
  }
  // 길의 등불: 다 켜면 환해진 길에 고맙다며 미끼를 놓고 간다
  const dark = () => things.filter((o) => o.type === 'lamp' && o.left).length, dirty = () => things.filter((o) => o.type === 'junk' && o.left).length;
  M.lit = () => TOWN.lamps.length - dark(); M.left = dirty;
  function lit(far = false) { if (dark()) { if (!far && M.lit() === 1) io.say('길에 등불이 켜졌다. 넷을 다 켜 보자.'); return; }
    M.baits[2] += TOWN.lit; io.sfx('berryAll'); io.feel('land'); io.say(`길이 환해졌다. 누가 고맙다며 ${M.bait(2).name} ${TOWN.lit}개를 놓고 갔다.`); M.done?.('lamp'); }
  function neat() {
    const L = LOCALS[p.id], thank = () => { bag.cake = (bag.cake || 0) + 1; io.wallet(); io.sfx('pick'); io.feel('land');
      io.say('마을이 말끔해졌다. 깻묵 한 덩이를 받았다.'); };
    io.tidied(p); M.done?.('junk'); if (M.talk || M.shop || M.dough) thank(); else tell([[L.who, L.fact]], thank);
  }
  // 친구가 해낸 것: 주운 것과 켠 등불의 표시를 받는다. 삯은 주운 사람 것이지만 다 해낸 답례는 모두가 받는다
  const marks = () => things.filter((o) => o.type === 'junk' || o.type === 'lamp');
  M.mask = () => marks().reduce((a, o, i) => a | (o.left ? 0 : 1 << i), 0);
  M.take = (mask) => { const d = dark(), j = dirty(); marks().forEach((o, i) => { if (o.left && mask >> i & 1) { o.left = 0;
    io.fx(o.type === 'lamp' ? 'pick' : 'junk', { x: o.x }); } });
    if (d && d !== dark()) lit(true); if (j && j !== dirty()) { M.clean = 1 - dirty() / TOWN.litter; if (!dirty()) neat(); } };
  function sweep() {   // 버려진 것은 지나가기만 해도 줍는다. 다 주우면 마을이 환해지고 고맙다는 말을 듣는다
    for (const o of things) if (o.type === 'junk' && o.left && Math.abs(o.x - M.x) < 24) {
      o.left = 0; M.junk++; M.picked++; M.clean = 1 - dirty() / TOWN.litter;
      io.sfx('bottle'); io.feel('bottle'); io.fx('junk', { x: o.x }); const L = LOCALS[p.id];
      if (M.clean < 1) { if (M.junk === 1) io.say(`${L.junk} 하나를 주웠다. 가게에서 값을 쳐 준다.`); return; }
      neat();
    }
  }
  const open = (o) => (o.left && o.type !== 'junk') || ['man', 'kin', 'stall', 'bowl', 'shore', 'mate'].includes(o.type);
  const nearest = () => [...things, ...(M.more?.() || [])].filter((o) => open(o) && Math.abs(o.x - M.x) < TOWN.reach).sort((a,
    b) => far(a) - far(b))[0] || null, far = (o) => Math.abs(o.x - M.x) + (o.type === 'mate' ? 99 : 0);   // 볼일이 있는 곳에서는 손뼉보다 볼일이 먼저다
  const inShop = () => (M.shop ? 'shop' + (M.shop.mix?.reduce((a, n) => a + n, 0) ?? '') + M.shop.sel : M.dough ? M.dough.phase + M.dough.n : '');
  M.step = () => `town${p.id}${M.picked}${M.talk ? 'talk' + M.talk.i : ''}${Math.floor(M.x / 200)}${inShop()}`;
  M.progress = () => 320 + M.picked; M.print = () => 'town' + p.id;
  M.tick = (dt, inp) => {
    M.t += dt;
    if (M.talk) {
      M.moving = false; if (!inp.aHit) return; io.sfx('tick'); const q = M.talk; if (++q.i < q.lines.length) return; M.talk = null; q.then?.(); return; }
    if (M.shop) { M.shop.tick(dt); return; }
    if (M.dough) { M.dough.tick(dt, inp); return; }
    if (!told) { told = true; io.say(known ? '물가는 오른쪽 끝이다.' : '마을을 지나 물가로 가자. 물가는 오른쪽 끝이다.'); }
    M.busy = Math.max(0, M.busy - dt); const way = M.busy > 0 ? 0 : inp.dir; M.moving = way !== 0;
    if (way) {
      M.dir = Math.sign(way); M.walk += dt; M.x = Math.max(60, Math.min(TOWN.width - 60, M.x + way * DAY.speed * dt));
      if ((foot += dt) > 0.36) { foot = 0; io.sfx('soft'); }
    }
    if (man.left && M.x > man.x - TOWN.hail && M.x < man.x + TOWN.hail) { hail(); return; }   // 지나가면 먼저 말을 건다
    sweep(); if (M.talk) return;
    M.near = nearest(); if (inp.aHit && M.near && M.busy <= 0) use(M.near);
  };
  return M;
}
