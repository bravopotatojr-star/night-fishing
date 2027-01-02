// 떡밥: 반죽대에서 재료를 다섯까지 섞고, 꾹 눌러 물을 붓고, 박자에 맞춰 주무른다. 밤에 던지면 재료마다의 효과가 난다. 화면을 모른다
import { DOUGH as D } from './rules.js';
import { step } from './shop.js';

// 반죽대의 재료 고르기. 상점과 같은 창, 같은 글쇠를 쓴다
export function makeBench({ M, bag, io, start }) {
  const mix = D.items.map(() => 0), have = (i) => (i < 4 ? M.baits[i] : bag.cake || 0), many = () => lumps(mix);
  const W = { bench: true, name: '떡밥 반죽대', sel: 0, cols: 3, mix, have, line: HELP };
  let lock = 0.3;
  const called = (i) => M.bait?.(i)?.name || D.items[i].name;   // 여행지에서는 그곳 미끼의 이름으로
  W.items = () => [
    ...D.items.map((o, i) => ({ kind: 'mix', i, name: i < 4 ? called(i) : o.name, line: o.line, state: mix[i] ? `${mix[i]}/${have(i)} 넣음` : `${have(i)}개`,
      on: mix[i], off: !have(i), price: 0 })),
    { kind: 'knead', name: '반죽하기', line: many() ? `재료 ${many()}/${D.most} · ${D.balls[many()]}덩이까지` : '재료를 먼저 넣자', price: 0, off: !many() },
    { kind: 'leave', name: '나가기', line: '다음에 만들자', price: 0 },
  ];
  function pick(i) {
    const o = W.items()[i]; W.sel = i;
    if (o.kind === 'leave') { M.shop = null; io.sfx('tick'); return; }
    if (o.off) {
      const shop = i === 4 && !M.day ? '깻묵은 둘째 날부터 상점에서 판다.' : `${o.name}은 상점에서 판다.`;
      W.line = o.kind === 'knead' ? '재료를 하나라도 넣어야 한다.' : i > 2 ? shop : `${o.name}가 없다. 물가에서 모으자.`;
      io.sfx('no'); io.feel('no'); return;
    }
    if (o.kind === 'knead') { M.shop = null; start(mix); return; }
    // 누를 때마다 하나씩 더, 더 못 넣으면 도로 꺼낸다
    mix[i] = mix[i] < have(i) && many() < D.most ? mix[i] + 1 : 0; io.sfx(mix[i] ? 'dig' : 'tick', 1);
      io.feel('pick'); const s = effects(mix);
    W.line = s.length ? `이 떡밥은… ${s.join(', ')}.` : HELP;
  }
  W.key = (k) => {
    if (lock > 0) return;
    const n = W.items().length, to = step(k, W.sel, n, W.cols);
    if (to >= 0) { W.sel = to; io.sfx('tick'); io.feel('nibble'); } else if (k === 'a' || k === 'ok') pick(W.sel);
      else if (k === 'b' || k === 'c') pick(n - 1);
    else if (k.startsWith('bait') || k.startsWith('buy')) { const i = +k.replace(/\D/g, ''); if (i < n) pick(i); }
  };
  W.tick = (dt) => { lock = Math.max(0, lock - dt); };
  return W;
}
const HELP = '재료를 골라 넣자. 같은 것을 또 넣으면 그 효과가 세진다. 모두 다섯까지.', lumps = (mix) => mix.reduce((a, n) => a + +n, 0);
const effects = (mix) => D.items.flatMap((o, i) => (mix[i] ? [mix[i] > 1 ? `${o.line} (×${mix[i]})` : o.line] : []));
// 같은 재료를 거듭 넣을수록 세지지만 조금씩 덜 는다. 확률은 커지고, 줄이는 값(빨리 물기, 귀신)은 더 준다
export const strong = (o, n) => Object.fromEntries(Object.entries(o.does).map(([k, v]) => { const f = D.again[Math.min(D.most, +n)];
  return [k, k === 'fast' || k === 'guest' ? v ** f : Math.min(0.9, v * f)]; }));
// 재료가 많을수록 물 맞추기가 까다롭고 더 오래 주무른다
export function makeDough({ M, bag, io, mix, done }) {
  const kinds = lumps(mix), near = D.near - kinds * D.fussy;
  const Q = { phase: 'pour', mix, wet: 0, ring: 0, hit: 0, n: 0, beats: kinds + 2, near, show: 0, last: null };
  let free = false, drip = 0;
  function pour(dt, hold, fresh) {
    if (!free && !fresh) { free = !hold; return; }   // 고를 때 누른 손을 떼거나 새로 눌러야 붓는다
    free = true;
    if (hold) {
      Q.wet = Math.min(1, Q.wet + D.pour * dt);
      if ((drip -= dt) <= 0) { drip = 0.09; io.sfx('pour', Q.wet); io.feel('pour'); }
    }
    if ((!hold && Q.wet > 0) || Q.wet >= 1) {
      const off = Math.abs(Q.wet - D.best);
      Q.water = off < near ? 2 : off < D.far ? 1 : 0;
      Q.word = Q.water === 2 ? '물이 딱 맞다!' : Q.water ? '쓸 만하다' : Q.wet < D.best ? '퍽퍽하다' : '질척하다';
      io.sfx(Q.water === 2 ? 'berryAll' : Q.water ? 'tick' : 'splat'); Q.phase = 'knead'; Q.ring = -0.35;
    }
  }
  function knead(dt, hit) {   // 줄어드는 고리가 반죽과 겹칠 때 누른다
    Q.ring += dt / D.beat; Q.show = Math.max(0, Q.show - dt);
    const off = Math.abs(Q.ring - 1);
    if (!(hit && Q.ring > 0.3) && Q.ring < 1 + D.ok) return;
    const ok = hit && off < D.ok; Q.last = ok; Q.show = 0.25; Q.n++; Q.ring = 0;
    if (ok) Q.hit++;
    io.sfx('knead', ok ? 1 : 0.4); io.feel(ok ? 'knead' : 'digMiss'); io.fx('knead', { ok });
    if (Q.n < Q.beats) return;
    const good = Q.water * 0.2 + Q.hit / Q.beats * 0.6, top = D.balls[kinds], fine = good > 0.78, balls = fine ? top : good > 0.42 ? Math.max(1, top - 1) : 1;
    mix.forEach((on, i) => { if (!on) return; if (i < 4) M.baits[i] -= on; else bag.cake -= on; });
    const same = (l) => l.mix.join() === mix.join(), lots = lotsOf(bag.feed), old = lots.find(same);   // 남은 떡밥은 새것 다음에 쓴다
    bag.feed = packed([{ mix: [...mix], n: balls + (old?.n || 0) }, ...lots.filter((l) => l !== old)]);
    io.sfx(fine ? 'sold' : 'pick'); io.feel('berryAll');
    io.say(`떡밥 ${balls}덩이! ${fine ? '찰지게 잘 되었다.' : good > 0.42 ? '쓸 만하다.' : '조금 부스러졌다.'} 밤에 던지자.`);
    done();
  }
  Q.tick = (dt, inp) => { if (Q.phase === 'pour') pour(dt, inp.a, inp.aHit); else knead(dt, inp.aHit); };
  return Q;
}
// 떡밥 그릇: 섞은 것이 다르면 따로 담고 앞의 것부터 쓴다. n은 모두, mix는 지금 쓸 것
export const lotsOf = (f) => (!f?.n ? [] : f.lots || [f]).map((l) => ({ mix: l.mix.map(Number), n: l.n }));
export const packed = (lots) => (lots.length ? { mix: lots[0].mix, n: lots.reduce((a, l) => a + l.n, 0), lots } : null);
// 밤에 떡밥을 던진다. 던지면 두 번 동안 물고기가 모인다
export function makeFeed({ M, bag, io }) {
  const own = packed(lotsOf(bag.feed)) || { mix: [], n: 0, lots: [] };   // 이 밤을 다시 하면 떡밥도 다시 있다
  let sum = null;
  M.feed = own; M.fed = 0;
  return {
    open: () => own.n > 0 && !M.fed && (M.sub === 'ready' || M.sub === 'after') && !M.over && !M.visitor && M.hide === 0,
    toss() {
      sum = Object.assign({}, ...D.items.map((o, i) => (own.mix[i] ? strong(o, own.mix[i]) : {}))); const mix = own.mix;
      if (!--own.lots[0].n) own.lots.shift(); own.n--; own.mix = own.lots[0]?.mix || mix; M.fed = D.casts; io.sfx('cast'); io.feel('cast');
        io.fx('feed', { mix });
      M.msg = `떡밥을 던졌다! ${sum.big && sum.rare ? '크고 귀한 물고기가' : sum.big ? '큰 물고기가' : sum.rare ? '귀한 물고기가' : '물고기가'} 모인다. 두 번뿐이다.`;
    },
    now: () => (M.fed ? sum : null),
  };
}
