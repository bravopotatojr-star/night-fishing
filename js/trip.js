// 넷째 날 뒤: 횟집에서 강태공을 선언하고, 세계 지도에서 갈 곳을 고르고, 도착해 그곳 이야기를 듣는다. 화면을 모른다
import { FRIEND, GIVE } from './ghosts.js';
import { hintOf, missed, owing, small, tideLine } from './next.js';
import { MOON } from './rules.js';
import { TONGUE } from './tongue.js';
import { ruleOf } from './calm.js';
import { BACK } from './last.js';
import { BAG, PLACES, TRIP, VOW, WET } from './world.js';

export function makeTrip({ io, world, first, wet, seen, bag, tide, dark = 0.5, from = false, feast = '', soon = '' }) {
  const M = { kind: 'trip', sub: '', t: 0, talk: null, shop: null, to: null, stab: null, seen, hum: () => null };
  const stamps = () => Object.keys(world.done).length, open = (i) => i < stamps() + TRIP.open, all = () => stamps() === PLACES.length;
  const mate = () => (tide?.friend && !bag.quiet ? ' ' + FRIEND[tide.friend].there : '');
  const word = () => { const tonight = tide && tideLine(tide, mate());
    if (feast && stamps() && (!all() || world.last)) return feast;   // 달력의 밤
    if (tide?.cm && world.last) return tonight;   // 내가 놓친 놈이 있는 밤
    if (stamps() && dark > MOON.none && !(all() && !world.last)) return '달이 없는 밤이다. 어느 물이든 큰 놈이 든다.';
    if (all() && world.last) return (tonight && soon ? `${tonight} ${soon}` : tonight) || '모두 다녀왔다. 그래도 물은 밤마다 다르다.';
    if (all()) return '찍은 적 없는 점이 하나 젖어 있다. 처음 그 호수다.';
    if (BAG[stamps()]) return BAG[stamps()][world.lord || 'none'];
    return stamps() ? (tonight || '다음은 어느 물로 갈까?') : '호수 셋, 강 다섯, 바다 셋. 어디부터 갈까?';
  };
  // 그곳에서 만난 물고기. 셋을 다 만나면 핀이 금빛이 된다
  const met = (p) => p.fish.filter((f) => seen(f.id)), full = (p) => met(p).length === p.fish.length;
  const note = (p) => {
    const own = !bag.quiet && Object.keys(GIVE).find((k) => GIVE[k].at === p.id && bag.odd?.[GIVE[k].item] && !bag.back?.[k]);
      if (own) return owing(bag, own);
    const gone = missed(world, p);
    if (p === tide?.place) return (gone || (tide.fish.big ? `오늘 밤 이 물: ${tide.fish.name}. 떡밥에 큰 놈이 든다.` : `오늘 밤 이 물: ${tide.fish.name}. 큰 놈이 든다.`)) + mate();
    if (gone) return gone;
    if (!world.done[p.id]) return p.line;
    const n = met(p).length, top = met(p).reduce((a, f) => (seen(f.id)[1] > a[1] ? [f.name, seen(f.id)[1]] : a), ['', 0]);
    const more = hintOf(bag, p); if (more) return `물고기 ${n}/${p.fish.length}. 아직 모르는 것: ${more}`;
    const s = small(bag, p); if (s) return s;
    return full(p) ? `물고기를 모두 만났다. 가장 큰 것은 ${top[0]} ${top[1]}cm` : top[1] ? `물고기 ${n}/${p.fish.length}. 가장 큰 것은 ${top[0]} ${top[1]}cm` : p.line; };
  const was = () => PLACES.find((p) => p.id === world.was);   // 첫 화면이 말한 곳에 핀을 먼저 놓는다
  M.tide = all() && !world.last ? 'home' : tide?.place.id; M.full = (id) => { const p = PLACES.find((q) => q.id === id); return !!p && full(p); };
  function talk(sub, lines) { M.sub = sub; M.talk = { lines, i: 0, who: '' }; M.t = 0; }
  function map() {
    M.sub = 'map'; M.talk = null; M.t = 0; M.stab = null;
    let lock = 0.4;
    const W = { name: '세계 지도', sel: all() && !world.last ? PLACES.length : stamps() === PLACES.length ? Math.max(0,
      PLACES.indexOf(tide?.place)) : from && missed(world, was()) ? PLACES.indexOf(was()) : Math.max(0,
        PLACES.findIndex((p, i) => open(i) && !world.done[p.id])), cols: 3,
      purse: () => `도장 ${stamps()}/${PLACES.length}`,
      line: word() };
    W.items = () => [...PLACES.map((p, i) => ({ kind: 'place', id: p.id, name: p.name, on: !!world.done[p.id], off: !open(i), price: 0,
      state: world.done[p.id] ? `도장 · ${world.done[p.id]}칸` : open(i) ? p.type : '아직', line: open(i) ? p.line : '도장을 더 모으자' })),
    ...(all() ? [{ kind: 'home', name: '처음 그 호수', on: !!world.last, off: false, price: 0, state: world.last ? '다녀옴' : '젖은 점', line: '곧은 바늘 하나만 챙긴다' }] : []),
    { kind: 'leave', name: '횟집으로', line: '잠깐 쉰다', price: 0 }];
    const spot = (i) => (i < PLACES.length ? PLACES[i].at : [128, 36]), sites = () => W.items().length - 1;
    // 왼쪽과 오른쪽은 지도에서 그쪽 옆 나라로(끝에서는 지구를 한 바퀴 돈다), 위와 아래는 그쪽으로 가장 가까운 곳으로
    function toward(k) {
      const ids = Array.from({ length: sites() }, (_, i) => i).sort((a, b) => spot(a)[0] - spot(b)[0]), n = ids.length, me = spot(W.sel);
      if (k === 'left' || k === 'right') return ids[(ids.indexOf(W.sel) + (k === 'left' ? -1 : 1) + n) % n];
      const way = k === 'up' ? 1 : -1, far = (i) => (spot(i)[1] - me[1]) * way + Math.abs(spot(i)[0] - me[0]) * 2;
      return ids.filter((i) => (spot(i)[1] - me[1]) * way > 3).sort((a, b) => far(a) - far(b))[0] ?? W.sel;
    }
    function look(i) {
      const o = W.items()[i]; W.sel = i; io.sfx(o.off ? 'no' : 'tick'); io.feel('nibble');
      W.name = o.name; W.line = o.kind === 'home' ? o.line : o.off ? '도장을 하나 모을 때마다 한 곳이 더 열린다.' : note(PLACES[i]);
    }
    function pick(i) {
      const o = W.items()[i]; W.sel = i;
      if (o.kind === 'leave') { io.sfx('tick'); io.home(); return; }
      if (o.kind === 'home') { M.shop = null; io.sfx('page'); talk('back', BACK); return; }
      if (o.off) { W.line = '아직 갈 수 없다. 도장을 하나 모을 때마다 한 곳이 더 열린다.'; io.sfx('no'); io.feel('no'); return; }
      M.to = PLACES[i]; M.stab = { i, t: 0 }; io.sfx('tick');   // 핀을 꽂는다. 꽂히고 나면 떠난다
    }
    W.key = (k) => {
      if (lock > 0) { lock = 0.4; return; }   // "다음"을 이어 누르던 손이 멎을 때까지. 같은 자리에 "횟집으로"가 있다
      if (M.stab) return;
      const n = W.items().length;
      if ({ left: 1, right: 1, up: 1, down: 1 }[k]) look(toward(k)); else if (k === 'a' || k === 'ok') pick(W.sel);
      else if (k === 'b' || k === 'c') pick(n - 1);
      else if (k.startsWith('bait') || k.startsWith('buy')) { const i = +k.replace(/\D/g, '');
        if (i >= n) return; if (i === W.sel || i === n - 1) pick(i); else look(i); }   // 처음 누르면 고르고, 한 번 더 누르면 꽂는다
    };
    W.still = () => lock > 0 || !!M.stab;
    W.tick = (dt) => { lock = Math.max(0, lock - dt); };
    M.unhaunt = () => { if (M.shop === W && W.name === '세계 지도') W.line = word(); else if (M.shop === W && W.sel < PLACES.length &&
      open(W.sel)) W.line = note(PLACES[W.sel]); };   // 귀신을 켜고 끄면 지도의 말도 바뀐다
    M.shop = W;
  }
  M.step = () => `trip${M.sub}${M.talk ? M.talk.i : ''}${M.shop ? 's' + M.shop.sel : ''}${M.to?.id || ''}`;
  M.progress = () => 300 + stamps();
  M.print = () => 'trip' + stamps();
  M.tick = (dt, inp) => {
    M.t += dt; M.shop?.tick(dt);
    if (M.stab) {
      const was = M.stab.t, [fall, land] = TRIP.stab; M.stab.t += dt;
      if (was < fall && M.stab.t >= fall) { io.sfx('pin'); io.feel('rod'); io.shake(); }
      if (M.stab.t < land) return;
      const p = M.to; M.stab = null; M.shop = null; io.sfx('page');
      const say = p.say.map((q, i) => [p.who, q, TONGUE[p.id].say[i], TONGUE[p.id].lang]), h = hintOf(bag, p);
      // 다시 온 곳에서는 한마디만 듣고 바로 간다. 내 말은 그곳에서 아직 모르는 것
      if (world.done[p.id]) { world.calls = (world.calls || 0) + 1; io.enter(p, [say[world.calls % say.length],
        ['나', p === tide?.place || missed(world, p) ? note(p) : h ? `아직 모르는 것: ${h}` : small(bag, p) || ruleOf(p, bag)]]); return; }
      io.enter(p, [...say, ['나', ruleOf(p, bag)]]); return;
    }
    if (!M.talk || !inp.aHit) return;
    io.sfx('tick'); M.t = 0;
    if (++M.talk.i < M.talk.lines.length) {
      if (M.sub === 'vow' && M.talk.i === 2) { io.sfx('fish', 24); io.feel('land'); io.shake(); }   // 나는 강태공이 될 거야!
      return;
    }
    if (M.sub === 'back') io.last(); else { world.vowed = true; map(); }
  };
  if (first) talk('vow', wet ? [...VOW, WET] : VOW); else map();
  return M;
}
