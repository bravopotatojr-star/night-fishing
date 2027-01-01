// 잠수: 호수 속에서 비싼 물고기를 손으로 잡는다. 빛을 비추면 물고기는 달아나고, 손님은 다가온다. 화면을 모른다
import { DIVE as V, FISH } from './rules.js';

export function makeDive({ rand, io, day }) {
  const between = ([a, b]) => a + (b - a) * rand(), list = FISH.filter((f) => f.bait === 'deep');
  const M = { kind: 'dive', day, t: 0, air: V.air, x: V.width / 2, y: 12, vx: 0, vy: 0, dir: 1, went: false, ones: [], got: [], hits: 0, daze: 0,
    close: 0, over: 0, how: '' };
  let beat = 0, told = 0, next = V.more, breath = 0;
  function put(guest, x) {
    const f = list[Math.floor(rand() * list.length)], y = between(f.deep), side = rand() < 0.5 ? -1 : 1;
    M.ones.push({ guest, f, x: x ?? V.width / 2 + side * (140 + rand() * (V.width / 2 - 220)), y, dir: rand() < 0.5 ? -1 : 1, w: rand() * 6,
      speed: 26 + rand() * 20, seen: 0, awake: false, wait: 0 });
  }
  for (const f of list) for (let i = 0; i < f.school; i++) { put(false); const o = M.ones.at(-1); o.f = f; o.y = between(f.deep); }
  for (let i = 0; i < V.guests; i++) put(true);

  function leave(how) {   // up(올라옴) out(숨이 다함) drag(손님에게 끌려감)
    M.how = how; M.over = 1.3;
    if (how !== 'up') { io.fail(); io.shake(); io.sfx('low'); io.feel('seat'); M.got = []; } else { io.sfx('splash'); io.feel('strike'); }
    io.say(how === 'up' ? (M.got.length ? `물 위로 올라왔다. ${M.got.length}마리! 상점에 팔자.` : '빈손으로 올라왔다.')
      : how === 'out' ? '숨이 다했다. 정신을 차려 보니 선착장이다. 잡은 것을 모두 놓쳤다.' : '차가운 손이 나를 물 밖으로 내던졌다. 잡은 것이 없다.');
  }
  function grab(o) {
    const cm = Math.round(between(o.f.cm));
    M.got.push([o.f.id, cm]); io.caught(o.f.id, cm);
    io.sfx('grab', M.got.length); io.feel('grab'); io.fx('grab', { x: o.x, y: o.y, s: `${o.f.name} ${cm}cm` });
  }
  function touched(o) {
    M.hits++; M.daze = 0.9; M.air = Math.max(1, M.air - V.bite);
    M.vx = (M.x < o.x ? -1 : 1) * 260; M.vy = -60;
    io.fail(); io.shake(); io.sfx('stare'); io.sfx('low'); io.feel('rise'); io.fx('touch', { x: o.x, y: o.y });
    if (M.got.length) { M.got.pop(); io.say('물고기가 아니었다! 놀라서 한 마리를 놓쳤다.'); } else io.say('물고기가 아니었다! 숨이 크게 줄었다.');
    if (M.hits >= V.lives) leave('drag');
  }
  function swim(o, dt) {
    const dx = o.x - M.x, dy = o.y - M.y, d = Math.hypot(dx, dy) || 1;
    o.w += dt; o.gone = Math.max(0, (o.gone || 0) - dt);
    if (d < V.lamp) o.seen += dt;
    let vx = o.dir * o.speed, vy = Math.sin(o.w * 0.8) * 8;
    if (o.guest && !o.gone && d < V.sense && M.daze <= 0) {   // 손님은 잠깐 가만히 있다가 곧장 다가온다
      o.wait += dt;
      const s = o.wait < 0.7 ? 0 : V.chase + (d < 120 ? V.rush : 0) + day * 4;
      vx = -dx / d * s; vy = -dy / d * s;
    } else if (!o.guest && d < V.lamp * 0.92) {   // 물고기는 빛에서 달아난다. 구석에 몰리면 지친다
      const s = o.f.flee * Math.max(0.35, 1 - o.seen * V.tire);
      vx = dx / d * s; vy = dy / d * s * 0.7;
    }
    if (Math.abs(vx) > 4) o.dir = Math.sign(vx);
    o.x += vx * dt; o.y += vy * dt;
    if (o.x < 40 || o.x > V.width - 40) { o.x = Math.max(40, Math.min(V.width - 40, o.x)); o.dir *= -1; }
    o.y = Math.max(o.guest ? 110 : o.f.deep[0] - 60, Math.min(V.depth - 40, o.y));
    if (o.guest) M.close = Math.max(M.close, 1 - d / V.sense);
    if (d > (o.guest ? V.touch : V.reach) || M.daze > 0) return true;
    if (o.guest) { if (o.gone) return true; o.gone = 5; o.wait = 0; o.x = Math.max(60, Math.min(V.width - 60, o.x + Math.sign(dx || 1) * 330));
      touched(o); return true; }
    grab(o); return false;
  }
  M.step = () => `dive${M.got.length}h${M.hits}y${Math.floor(M.y / 160)}x${Math.floor(M.x / 260)}`;
  M.progress = () => (M.from?.picked || 0) + M.got.length;
  M.hum = () => {   // 가까이 온 손님은 손에서 심장처럼, 모자란 숨은 잔떨림으로 느껴진다
    const p = M.t % 0.8, b = p < 0.12 || (p > 0.2 && p < 0.3) ? 1 : 0;
    return [M.close * 0.9 * b, M.air < V.low ? 0.35 * b : 0];
  };
  M.tick = (dt, inp) => {
    if (M.over > 0) { if ((M.over -= dt) <= 0) io.surface(M); return; }
    M.t += dt; M.air -= dt; M.daze = Math.max(0, M.daze - dt); M.close = 0;
    if (told === 0) { told = 1; io.say('누르면 떠오르고, 놓으면 가라앉는다. 달아나면 물고기, 다가오면 손님이다.'); }
    if (told === 1 && M.air < V.low) { told = 2; io.say('숨이 모자란다. 올라가자!'); }
    const c = M.daze > 0 ? 0 : 1, to = inp.dir * V.swim * c, up = inp.a && c ? -V.rise : V.sink;
    M.vx += (to - M.vx) * Math.min(1, dt * 4); M.vy += (up - M.vy) * Math.min(1, dt * 3.4);
    if (inp.dir) M.dir = Math.sign(inp.dir);
    M.x = Math.max(30, Math.min(V.width - 30, M.x + M.vx * dt)); M.y = Math.max(0, Math.min(V.depth - 26, M.y + M.vy * dt));
    if (M.y > 90) M.went = true;
    if (inp.aHit) { io.sfx('kick'); io.fx('kick', { x: M.x, y: M.y }); io.feel('nibble'); }
    M.ones = M.ones.filter((o) => swim(o, dt));
    if (M.over > 0) return;
    if ((next -= dt) <= 0) { next = V.more; put(true, M.x < V.width / 2 ? V.width - 60 : 60); }   // 오래 있을수록 손님이 는다
    if ((beat -= dt) <= 0 && (M.close > 0.25 || M.air < V.low)) { beat = 0.85 - M.close * 0.4; io.sfx('heart'); }
    if ((breath -= dt) <= 0) { breath = 2.6; io.sfx('bubble'); io.fx('bubble', { x: M.x, y: M.y }); }
    if (M.air <= 0) leave('out'); else if (M.went && M.y <= 6) leave('up');
  };
  M.print = () => JSON.stringify(M.ones.map((o) => [Math.round(o.x), Math.round(o.y)]));
  return M;
}
