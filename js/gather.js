// 채집 놀이 셋: 땅파기, 산딸기 받기, 반딧불이 잡기. 낮(day.js)이 불러 쓴다. 화면을 모른다
import { GATHER as G } from './rules.js';

export function makeGather({ M, rand, io, got }) {
  M.dig = null; M.drops = [];
  const swing = (d) => Math.sin(d.t * d.w);
  function dig(o) { M.dig = { o, t: -Math.PI / 2, w: G.dig.speed[0] + rand() * (G.dig.speed[1] - G.dig.speed[0]), p: -1, free: false }; io.sfx('tick'); }
  function stab() {
    const d = M.dig, off = Math.abs(d.p), n = off < G.dig.best ? 2 : off < G.dig.good ? 1 : 0;
    d.o.left--; M.tries++;
    if (n) got(d.o, n);
    io.sfx(n ? 'dig' : 'scrape', n); io.feel(n === 2 ? 'digBest' : n ? 'dig' : 'digMiss');
    io.fx('dug', { x: d.o.x, n });
    M.dig = null;
    if (d.o.left) dig(d.o);
  }
  function shake(o) {
    let at = 0;
    o.left = 0; o.shook = 1;
    for (let i = 0; i < G.berry.count; i++) {   // 다음 것은 걸어서 닿을 만한 곳에 떨어진다
      const go = (rand() < 0.5 ? -1 : 1) * (G.berry.step[0] + rand() * (G.berry.step[1] - G.berry.step[0]));
      at = Math.abs(at + go) > G.berry.far ? at - go : at + go;
      M.drops.push({ o, x: o.x, to: o.x + at, y: 40, v: G.berry.up, wait: i * G.berry.gap, n: i });
    }
    M.combo = 0; M.fell = 0;
    io.sfx('bush'); io.feel('bush'); io.fx('bush', { x: o.x });
  }
  function drop(d, dt) {
    if ((d.wait -= dt) > 0) return true;
    if (d.v === G.berry.up) d.span = (d.to - d.x) / (2 * G.berry.up / G.berry.fall);
    d.v -= G.berry.fall * dt; d.y += d.v * dt; d.x += d.span * dt;
    if (d.v < 0 && d.y < G.berry.hand && d.y > 0 && Math.abs(d.x - M.x) < G.berry.catch) {
      M.combo++; M.fell++;
      const all = M.combo === G.berry.count;
      got(d.o, all ? 2 : 1); io.sfx('berry', M.combo); io.feel(all ? 'berryAll' : 'berry'); io.fx('berry', { x: d.x, y: d.y, n: M.combo, all });
      return false;
    }
    if (d.y > 0) return true;
    M.fell++; io.sfx('splat'); io.fx('splat', { x: d.x });
    return false;
  }
  const lit = (o) => Math.sin(o.wave * G.fly.blink) > G.fly.lit;
  function net(o, reach, lo, hi) {   // 빛날 때 가까이서 휘두르면 겹친 것까지 함께 잡힌다
    const all = M.things.filter((q) => q.type === 'fly' && q.left && Math.abs(q.x - M.x) < reach && lit(q));
    M.tries++; M.swing = 0.25;
    if (all.length) {
      for (const q of all) { q.left = 0; got(q, 1); io.fx('glow', { x: q.x }); }
      io.sfx('net', all.length); io.feel('fly'); return;
    }
    o.home = Math.max(lo, Math.min(hi, o.home + (o.x > M.x ? 1 : -1) * G.fly.away));
    io.sfx('miss'); io.feel('flyMiss');
  }
  return {
    dig, shake, net, lit,
    tick(dt, inp) {
      M.drops = M.drops.filter((d) => drop(d, dt));
      const d = M.dig;
      if (!d) return false;
      d.t += dt; d.p = swing(d);
      if (inp.dir === 0) d.free = true;
      if (inp.aHit) stab(); else if (d.free && inp.dir !== 0) M.dig = null;   // 걸으면 그만둔다
      return true;
    },
  };
}
