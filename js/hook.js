// 시험 약속(docs/CONTRACT.md). ?test=1일 때만 붙는다. 상태를 읽고, 다음에 누를 것을 말할 뿐 게임을 바꾸지 않는다
import { STARTS } from './rules.js';

export function hook({ game, muted, isReady }) {
  const { S } = game, tap = (act) => ({ act, ms: 60 }), hold = (act) => ({ act, hold: true });
  // 상점: 팔고, 팁 하나 듣고, 부품과 모자란 미끼를 사고 나온다. 패드는 칸을 옮겨 가며 고른다
  function dive(M) {   // 가까운 물고기를 쫓고, 손님이 오면 비키고, 숨이 모자라기 전에 올라온다
    const out = [], near = (list) => list.map((o) => [Math.hypot(o.x - M.x, o.y - M.y), o]).sort((p, q) => p[0] - q[0])[0];
    const bad = near(M.ones.filter((o) => o.guest && !o.gone)), prey = near(M.ones.filter((o) => !o.guest && o.y < 700));
    const home = M.air < M.y / 150 + 9 || M.got.length >= 4 || !prey;
    let dx = home ? 0 : prey[1].x - M.x, up = home || prey[1].y < M.y - 6;
    if (bad && bad[0] < 150) { dx = M.x - bad[1].x || 1; up = home || bad[1].y > M.y; }
    if (up) out.push(hold('a'));
    if (Math.abs(dx) > 8) out.push(hold(dx > 0 ? 'right' : 'left'));
    return out;
  }
  function shop(M, mode) {
    if (M.shop.bench) {   // 하나씩은 남기고 있는 재료를 다 넣는다
      const W = M.shop, l = W.items(), j = l.findIndex((o) => o.kind === 'mix' && !o.on && W.have(o.i) > (o.i < 2 ? 1 : 0)),
        to = j < 0 ? l.findIndex((o) => o.kind === 'knead') : j;
      if (l[to].off) return mode === 'pad' ? tap('b') : tap('buy' + l.findIndex((o) => o.kind === 'leave'));
      return mode !== 'pad' ? tap('buy' + to) : W.sel === to ? tap('a') : tap(W.sel < to ? 'right' : 'left');
    }
    const list = M.shop.items(), can = (o) => !o.done && !o.off && o.price <= S.bag.money, few = M.baits.reduce((a, b) => a + b, 0) < 14;
    const wish = {
      sell: true, tip: !M.tipped, trap: true, suit: true, leave: false,
      bait: few, rod: S.day < 2 || S.bag.suit, cake: S.day > 0 && !S.bag.cake && !S.bag.feed,
    };
    let i = list.findIndex((o) => can(o) && wish[o.kind] && !(o.kind === 'bait' && o.i % 3) && !(o.i === 3 && (M.baits[3] || S.day < 1)));
    if (i < 0) i = list.findIndex((o) => o.kind === 'leave');
    if (mode !== 'pad') return tap('buy' + i);
    return M.shop.sel === i ? tap('a') : tap(M.shop.sel < i ? 'right' : 'left');
  }
  function day(M, mode) {
    if (M.talk) return tap('a');
    if (M.shop) return shop(M, mode);
    if (M.dough) {
      const Q = M.dough;
      
      if (Q.phase === 'pour') return Q.wet < 0.62 ? hold('a') : null;
      return Q.ring > 0.88 ? tap('a') : null;
    }
    if (M.dig) return Math.abs(Math.sin((M.dig.t + 0.04) * M.dig.w)) < 0.2 ? tap('a') : null;
    if (M.drops.length) {
      const d = M.drops[0];
      return Math.abs(d.to - M.x) < 14 ? null : { act: d.to > M.x ? 'right' : 'left', hold: true };
    }
    const bag = S.bag, open = M.things.filter((o) => o.left && o.type !== 'bottle'), late = M.t > M.len - 17;
    const want = (o) => {
      if (o.type === 'bowl') return false;   // 다 모은 뒤 맨 나중에 들른다
      if (o.type === 'clue') return !!bag.story.joined;
      if (o.type === 'npc') return !bag.asked[o.ask] || (o.ask === 'shoe' && M.shoe);
      if (o.type === 'shoe') return bag.asked.shoe;
      if (o.type === 'fly') return M.dusk();
      if (o.type === 'trap') return bag.set ? M.ready() && !bag.set.guest : bag.trap && M.day < 3;
      if (o.type === 'dive') return bag.suit && !M.dived;
      if (o.type === 'shop') return M.day > 0 && !M.shopped;
      return o.type !== 'dock';
    };
    if (!late && !M.dusk() && !open.some(want)) return null;   // 반딧불이를 기다린다
    const first = open.find((o) => o.type === 'npc' && want(o) && (!M.shoe || o.ask === 'shoe'));
    const list = open.filter(want).sort((p, q) => Math.abs(p.x - M.x) - Math.abs(q.x - M.x)),
      last = open.find((o) => o.type === (M.shopped ? 'dock' : 'shop')),
      errand = open.find((o) => o.type === 'shop' && want(o)) || open.find((o) => (o.type === 'trap' || o.type === 'dive') && want(o)),
      brew = M.t < M.len - 4 && M.baits[0] + M.baits[1] > 5 && open.find((o) => o.type === 'bowl'),
      to = late ? brew || last : errand || first || list[0] || brew || last;
    if (Math.abs(to.x - M.x) < 28) return to.type === 'fly' && !M.lit(to) ? null : M.near === to ? tap('a') : { act: to.x > M.x ? 'right' : 'left', ms: 40 };
    return hold(to.x > M.x ? 'right' : 'left');
  }
  // 마을: 사람을 만나고 미끼를 줍고, 장터에서 살 수 있는 부품 하나를 사고, 물가로 간다
  function town(M, mode) {
    if (M.talk) return tap('a');
    if (M.shop?.bench || M.dough) return day(M, mode);
    if (M.shop) { const l = M.shop.items(), j = l.findIndex((o) => o.kind === 'rod' && !o.done && o.price <= S.bag.money), i = j < 0 ? l.length - 1 : j;
      return mode !== 'pad' ? tap('buy' + i) : i === l.length - 1 ? tap('b') : M.shop.sel === i ? tap('a') : tap(M.shop.sel < i ? 'right' : 'left'); }
    const rich = S.bag.money > 7 && M.things.some((o) => o.type === 'stall' && o.left) && !M.seen1, to = (rich && M.things[0])
      || M.things.find((o) => o.left && ['man', 'catch', 'kin'].includes(o.type)) || M.things.find((o) => o.type === 'shore');
    if (Math.abs(to.x - M.x) > 24) return hold(to.x > M.x ? 'right' : 'left');
    if (M.near !== to) return { act: to.x > M.x ? 'right' : 'left', ms: 40 }; if (to.type === 'stall') M.seen1 = true; return tap('a');
  }
  let tired = false;
  function night(M, win) {
    if (M.calm) return M.sub === 'ready' ? tap('a') : M.sub === 'part' ? tap('b') : null;
    if (M.sub === 'climb' || M.sub === 'stare') return null;   // 보고만 있는 장면
    const v = M.visitor, out = [], idle = M.sub === 'ready' || M.sub === 'after';
    if (win && v?.ghost && v.mode !== 'go' && v.x > 0.5) return M.inside ? null : tap('c');
    if (M.inside) return tap('c');
    if (M.hide > 0 || (idle && M.t > 0)) return null;
    if (M.watching()) return null;   // 장면을 보여 주는 동안에는 단추가 없다
    if (idle && win && M.canFeed()) return tap('b');
    if (idle) {
      const i = win && M.sign ? M.sign.i : [3, 0, 2, 1].find((k) => M.baits[k] > 0);
      return i == null || i === M.pick || M.over || v ? tap('a') : tap('bait' + i);
    }
    if (M.sub === 'hooked') return M.hung === 'rise' && M.bow < 0.02 ? tap('a') : null;
    if (M.sub === 'bite') return tap('a');
    if (M.sub === 'revive') return hold('a');
    if (M.sub !== 'fight' || (win && M.warn())) return null;
    const b = M.bite;
    if (win && b.kind === 'guest' && M.time > 3 && M.cutOpen()) return tap('b');
    const g = win && M.gauge(); if (g && g[0] === '숨') { tired = g[1] < 0.25 || (tired && g[1] < 0.7); if (tired) return null; }   // 높은 호수에서는 숨을 고르며 감는다
    if (M.tension < 0.72 && !(M.pull > 0.7 && M.tension > 0.5)) out.push(hold('a'));
    return out;
  }
  window.__game = {
    version: 1,
    ready: isReady,
    starts: () => STARTS.filter((s) => s.id !== 'd3'),   // 지금 단계의 시작점은 둘까지. 셋째 날은 첫날에서 이어 간다
    state: () => ({
      phase: S.panel?.more ? 'clear' : S.phase, at: S.at, step: S.phase === 'play' ? S.M.step() : S.phase, progress: S.M ? S.day * 1000 + S.M.progress() : 0,
      fails: S.fails, shake: S.shake, seed: S.seed, muted,
    }),
    controls: () => ({
      a: { key: 'Space', pad: 'A', touch: '#a' }, b: { key: 'KeyX', pad: 'X', touch: '#b' }, c: { key: 'KeyC', pad: 'B', touch: '#c' },
      left: { key: 'ArrowLeft', pad: 'LEFT', touch: '#left' }, right: { key: 'ArrowRight', pad: 'RIGHT', touch: '#right' },
      trap: { key: 'KeyT', pad: 'LB', touch: '#trap' },
      ok: { key: 'Enter', pad: 'A', touch: '#ok' }, book: { key: 'KeyB', pad: 'Y', touch: '#bookBtn' },
      menu: { key: 'Escape', pad: 'START', touch: '#menuBtn' },
      shut: { key: 'KeyB', pad: 'Y', touch: '#shut' }, bag: { key: 'KeyI', pad: 'BACK', touch: '#bagBtn' },
        leaf: { key: 'ArrowRight', pad: 'RIGHT', touch: '#leaf' },
      bait3: { key: 'Digit4', pad: 'RIGHT', touch: '#bait3' },
      bait0: { key: 'Digit1', pad: 'RIGHT', touch: '#bait0' }, bait1: { key: 'Digit2', pad: 'RIGHT', touch: '#bait1' }, bait2: { key: 'Digit3',
        pad: 'RIGHT', touch: '#bait2' },
      ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['buy' + i, { key: i < 9 ? 'Digit' + (i + 1) : i === 9 ? 'Digit0' : 'Key' + 'QWE'[i - 10],
        pad: 'A', touch: '#buy' + i }])),
    }),
    bot(goal, mode) {
      if (S.lock > 0) return null;
      if (S.phase === 'book') return tap('shut');
      if (S.phase !== 'play') return tap('ok');
      if (S.M.sub === 'town') return town(S.M, mode);
      if (S.M.kind === 'trip') {
        const W = S.M.shop, l = W?.items(), i = l && l.findIndex((o) => !o.on && !o.off);   // 아직 도장이 없는 첫 곳으로
        if (W?.still()) return null;
        if (W) return S.M.stab ? null : mode !== 'pad' ? tap('buy' + i) : W.sel === i ? tap('a') : tap('right');
        return S.M.talk ? tap('a') : null;
      }
      if (S.M.kind === 'deep') return S.M.talk ? tap('a') : null;
      return S.M.kind === 'dive' ? dive(S.M) : S.M.kind === 'day' ? day(S.M, mode) : night(S.M, goal === 'win');
    },
    log: () => S.log,
    saved: game.saved,
    fingerprint: () => (S.M ? S.M.print() : 'title'),
  };
}
