// 상점 아저씨: 물고기와 빈 병을 사 주고, 낚싯대 부품과 미끼를 팔고, 낚시 팁을 알려 준다. 화면을 모른다
import { BAITS, DAYS, FISH, SHOP, TIPS } from './rules.js';
import { wild } from './world.js';

// 귀한 물고기일수록, 클수록 비싸다
export function worth([id, cm]) {
  const f = FISH.find((q) => q.id === id) || wild(id), size = (cm - f.cm[0]) / (f.cm[1] - f.cm[0]);
  return Math.max(1, Math.round(f.worth * (SHOP.small + (SHOP.big - SHOP.small) * size)));
}

// 글쇠로 옮겨 다니기. 맨 끝의 나가기는 창 오른쪽 위에 있어, 첫 줄에서 위로 가면 닿고 아래로 가면 물건으로 돌아온다
export function step(k, at, n, cols) {
  const out = n - 1, go = { left: -1, right: 1 }[k]; if (go) return (at + go + n) % n;
  if (k === 'down') return at === out ? 0 : at + cols < out ? at + cols : Math.floor(at / cols) < Math.floor((out - 1) / cols) ? out - 1 : out;
  return k !== 'up' ? -1 : at === out ? out - 1 : at < cols ? out : at - cols;
}

export function makeShop({ M, bag, io }) {
  let lock = SHOP.lock;
  const W = { name: '상점 아저씨', sel: 0, line: '어서 오게. 빈 병을 주워 오면 내가 사 주지.' };
  const free = () => !M.tipped, all = () => bag.tips.length >= TIPS.length;
  if (bag.bottles) {
    const pay = bag.bottles * SHOP.bottle;
    W.line = `빈 병 ${bag.bottles}개, ${pay}냥에 사겠네. 뭐가 필요한가?`;
    bag.money += pay; bag.earned += pay; bag.bottles = 0; io.sfx('coin'); io.feel('buy');
  } else if (M.day > 0 && !M.shopped) W.line = '어젯밤엔 좀 잡았나? 물고기는 내가 사겠네.';
  M.shopped = true;
  const price = () => bag.haul.reduce((a, h) => a + worth(h), 0);
  W.items = () => [
    { kind: 'sell', name: '물고기 팔기', line: bag.haul.length ? `${bag.haul.length}마리에 ${price()}냥` : '팔 물고기가 없다', price: 0, off: !bag.haul.length },
    { kind: 'tip', name: '낚시 팁 듣기', line: all() ? '들은 이야기를 다시 듣는다' : `들은 팁 ${bag.tips.length}/${TIPS.length}`, price: free() || all() ? 0 : SHOP.tip },
    { kind: 'trap', name: '통발', line: M.day < SHOP.trap.day ? `${DAYS[SHOP.trap.day]}부터 판다` : bag.set ? '물속에 있다' : '낮에 던져 두면 다음 날 찬다',
      price: SHOP.trap.price, done: bag.trap || !!bag.set, off: M.day < SHOP.trap.day },
    { kind: 'suit', name: '잠수복', line: M.day < SHOP.suit.day ? `${DAYS[SHOP.suit.day]}부터 판다` : '물속의 비싼 물고기를 잡는다',
      price: SHOP.suit.price, done: bag.suit, off: M.day < SHOP.suit.day },
    ...SHOP.rods.map((r) => ({ kind: 'rod', id: r.id, name: r.name, line: r.line, price: r.price, done: !!bag.rod[r.id] })),
    ...SHOP.baits.map((b) => ({ kind: 'bait', i: b.i, n: b.n, name: `${BAITS[b.i].name} ${b.n}개`,
      line: b.i === 3 ? `귀신이 싫어하는 미끼. ${M.baits[3]}개 있다` : `지금 ${M.baits[b.i]}개 있다`, price: b.price })),
    { kind: 'cake', name: '깻묵', line: M.day < SHOP.cake.day ? `${DAYS[SHOP.cake.day]}부터 판다` : `떡밥 재료. ${bag.cake || 0}개 있다`, price: SHOP.cake.price,
      off: M.day < SHOP.cake.day },
    { kind: 'leave', name: '나가기', line: '물가로 돌아간다', price: 0 },
  ];
  function tip() {
    let i = TIPS.findIndex((_, n) => !bag.tips.includes(n));
    if (i < 0) i = (W.again = ((W.again ?? -1) + 1) % TIPS.length); else { bag.tips.push(i); io.learned(); }
    M.tipped = true; W.line = `"${TIPS[i].text}"`;
    io.sfx('talk'); io.feel('pick');
  }
  function buy(i) {
    const o = W.items()[i];
    W.sel = i;
    if (o.kind === 'leave') { M.shop = null; io.sfx('tick'); return; }
    if (o.kind === 'sell') {
      if (o.off) { W.line = '밤에 잡아 오면 좋은 값에 사지.'; io.sfx('no'); io.feel('no'); return; }
      const pay = price(), best = [...bag.haul].sort((p, q) => worth(q) - worth(p))[0];
      W.line = `모두 ${pay}냥일세! ${FISH.find((f) => f.id === best[0]).name} ${best[1]}cm가 제일 좋구먼.`;
      bag.money += pay; bag.earned += pay; bag.haul = []; M.picked++; io.sfx('sold'); io.feel('rod'); return;
    }
    if (o.off) { W.line = `그건 아직 안 들어왔네. ${DAYS[SHOP[o.kind].day]}에 다시 오게.`; io.sfx('no'); io.feel('no'); return; }
    if (o.done) { W.line = o.kind === 'rod' ? '그건 이미 달아 주었네.' : '그건 하나면 되네.'; io.sfx('no'); io.feel('no'); return; }
    if (bag.money < o.price) { W.line = `${o.price - bag.money}냥 모자라네. 빈 병을 더 주워 오게.`; io.sfx('no'); io.feel('no'); return; }
    bag.money -= o.price; M.picked++;
    if (o.kind === 'tip') { tip(); return; }
    if (o.kind === 'trap' || o.kind === 'suit') {
      bag[o.kind] = true; io.sfx('rod'); io.feel('rod');
      W.line = o.kind === 'trap' ? '선착장 옆에 던져 두고 내일 낮에 건지게. 밤에 건지면 비어 있네.' : '선착장 끝에서 들어가게. 달아나면 물고기, 다가오면… 도망치게.';
      return;
    }
    if (o.kind === 'rod') { bag.rod[o.id] = true; W.line = `${o.name}, 단단히 달았네. 오늘 밤 써 보게.`; io.sfx('rod'); io.feel('rod'); return; }
    if (o.kind === 'cake') { bag.cake = (bag.cake || 0) + 1; W.line = '깻묵일세. 옆 반죽대에서 떡밥에 섞어 보게. 귀한 놈이 온다네.'; io.sfx('coin'); io.feel('buy'); return; }
    M.baits[o.i] += o.n; W.line = `${o.name} 여기 있네.`;
    io.sfx('coin'); io.feel('buy');
  }
  W.cols = 3;
  W.key = (k) => {
    if (lock > 0) return;
    const n = W.items().length, to = step(k, W.sel, n, W.cols);
    if (to >= 0) { W.sel = to; io.sfx('tick'); io.feel('nibble'); } else if (k === 'a' || k === 'ok') buy(W.sel);
    else if (k === 'b' || k === 'c') buy(W.items().findIndex((o) => o.kind === 'leave'));
    else if (k.startsWith('bait') || k.startsWith('buy')) { const i = +k.replace(/\D/g, ''); if (i < n) buy(i); }
  };
  W.tick = (dt) => { lock = Math.max(0, lock - dt); };
  return W;
}
