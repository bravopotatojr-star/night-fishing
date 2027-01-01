// 넷째 날 뒤: 횟집에서 강태공을 선언하고, 세계 지도에서 갈 곳을 고르고, 도착해 그곳 이야기를 듣는다. 화면을 모른다
import { TONGUE } from './tongue.js';
import { BACK } from './last.js';
import { BAG, PLACES, TRIP, VOW, WET } from './world.js';

export function makeTrip({ io, world, first, wet }) {
  const M = { kind: 'trip', sub: '', t: 0, talk: null, shop: null, to: null, hum: () => null };
  const stamps = () => Object.keys(world.done).length, open = (i) => i < stamps() + TRIP.open, all = () => stamps() === PLACES.length;
  const word = () => {
    if (all()) return '찍은 적 없는 점이 하나 젖어 있다. 처음 그 호수다.';
    if (BAG[stamps()]) return BAG[stamps()][world.lord || 'none'];
    return stamps() ? '다음은 어느 물로 갈까?' : '호수 셋, 강 다섯, 바다 셋. 어디부터 갈까?';
  };
  function talk(sub, lines) { M.sub = sub; M.talk = { lines, i: 0, who: '' }; M.t = 0; }
  function map() {
    M.sub = 'map'; M.talk = null; M.t = 0;
    let lock = 0.4;
    const W = { name: '세계 지도', sel: all() && !world.last ? PLACES.length : Math.max(0, PLACES.findIndex((p, i) => open(i) && !world.done[p.id])), cols: 3,
      purse: () => `도장 ${stamps()}/${PLACES.length}`,
      line: word() };
    W.items = () => [...PLACES.map((p, i) => ({ kind: 'place', id: p.id, name: p.name, on: !!world.done[p.id], off: !open(i), price: 0,
      state: world.done[p.id] ? `도장 · ${world.done[p.id]}칸` : open(i) ? p.type : '아직', line: open(i) ? p.line : '도장을 더 모으자' })),
    ...(all() ? [{ kind: 'home', name: '처음 그 호수', on: !!world.last, off: false, price: 0, state: world.last ? '다녀옴' : '젖은 점', line: '곧은 바늘 하나만 챙긴다' }] : []),
    { kind: 'leave', name: '횟집으로', line: '잠깐 쉰다', price: 0 }];
    function pick(i) {
      const o = W.items()[i]; W.sel = i;
      if (o.kind === 'leave') { io.sfx('tick'); io.home(); return; }
      if (o.kind === 'home') { M.shop = null; io.sfx('page'); talk('back', BACK); return; }
      if (o.off) { W.line = '아직 갈 수 없다. 도장을 하나 모을 때마다 한 곳이 더 열린다.'; io.sfx('no'); io.feel('no'); return; }
      const p = M.to = PLACES[i]; M.shop = null; io.sfx('page'); io.feel('rod');
      talk('arrive', [...p.say.map((q, i) => [p.who, q, TONGUE[p.id].say[i], TONGUE[p.id].lang]), ['나', p.rule]]);
    }
    W.key = (k) => {
      if (lock > 0) { lock = 0.4; return; }   // "다음"을 이어 누르던 손이 멎을 때까지. 같은 자리에 "횟집으로"가 있다
      const n = W.items().length, go = { left: -1, right: 1, up: -W.cols, down: W.cols }[k];
      if (go) { W.sel = (W.sel + go + n) % n; io.sfx('tick'); io.feel('nibble'); } else if (k === 'a' || k === 'ok') pick(W.sel);
      else if (k === 'b' || k === 'c') pick(n - 1);
      else if (k.startsWith('bait') || k.startsWith('buy')) { const i = +k.replace(/\D/g, ''); if (i < n) pick(i); }
    };
    W.still = () => lock > 0;
    W.tick = (dt) => { lock = Math.max(0, lock - dt); };
    M.shop = W;
  }
  M.step = () => `trip${M.sub}${M.talk ? M.talk.i : ''}${M.shop ? 's' + M.shop.sel : ''}${M.to?.id || ''}`;
  M.progress = () => 300 + stamps();
  M.print = () => 'trip' + stamps();
  M.tick = (dt, inp) => {
    M.t += dt; M.shop?.tick(dt);
    if (!M.talk || !inp.aHit) return;
    io.sfx('tick'); M.t = 0;
    if (++M.talk.i < M.talk.lines.length) {
      if (M.sub === 'vow' && M.talk.i === 2) { io.sfx('fish', 24); io.feel('land'); io.shake(); }   // 나는 강태공이 될 거야!
      return;
    }
    if (M.sub === 'back') io.last(); else if (M.sub === 'arrive') io.depart(M.to); else { world.vowed = true; map(); }
  };
  if (first) talk('vow', wet ? [...VOW, WET] : VOW); else map();
  return M;
}
