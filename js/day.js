// 낮의 규칙: 물가를 걸으며 미끼와 빈 병을 모으고, 손님의 부탁을 듣고, 상점에 들른다. 화면을 모른다
import { ASKS, DAY as D, DOUGH, FISH, GATHER, TRAP } from './rules.js';
import { makeBench, makeDough } from './dough.js';
import { makeGather } from './gather.js';
import { makeShop } from './shop.js';
import { CLUES, JOIN, LASTNIGHT, STORY, TRUTH, opening } from './story.js';

export function makeDay({ rand, io, day, bag }) {
  const things = [], add = (type, x, o = {}) => things.push({ id: type + things.length, type, x: x + (rand() * 2 - 1) * 60, left: 1, ...o });
  // 흙더미(w)와 덤불(b)은 날마다 자리를 바꾼다. 수는 늘 셋과 둘이다
  [...D.beds[day % D.beds.length]].forEach((c, i) => add(c === 'w' ? 'worm' : 'berry', D.spots[i],
    c === 'w' ? { left: GATHER.dig.tries, bait: 0 } : { bait: 1 }));
  for (const x of D.flies) add('fly', x, { bait: 2, wave: rand() * 6, home: x });
  const [from, step0, loose, many] = D.bottles;
  for (let i = 0; i < many; i++) things.push({ id: 'bottle' + i, type: 'bottle', x: from + i * step0 + rand() * loose, left: 1 });
  if (!bag.helped.shoe) {
    things.push({ id: 'child', type: 'npc', ask: 'shoe', x: D.npc, left: 1 });
    things.push({ id: 'shoe', type: 'shoe', x: D.shoe, left: 1 });
  }
  if (day > 0 && !bag.helped.spoon) things.push({ id: 'old', type: 'npc', ask: 'spoon', x: D.npc + (bag.helped.shoe ? 0 : 130), left: 1 });
  things.push({ id: 'dock', type: 'dock', x: D.dock, left: 1 }, { id: 'shop', type: 'shop', x: D.shop, left: 1 }, { id: 'trap', type: 'trap',
    x: D.trap, left: 1 },
    { id: 'dive', type: 'dive', x: D.dive, left: 1 }, { id: 'bowl', type: 'bowl', x: DOUGH.x, left: 1 });
  const story = bag.story ||= {}, search = day === STORY.search && !!story.met;
  if (search) CLUES.forEach((c, i) => things.push({ id: 'clue' + i, type: 'clue', clue: i, x: c.x, left: 1 }));
  const M = { kind: 'day', day, t: 0, mate: null, len: (day ? D.len : D.first) + (search ? STORY.more : 0), x: D.start, dir: 1, walk: 0, moving: false,
    things,
    baits: [...D.base], talk: null, busy: 0,
    picked: 0, near: null, shoe: false, tries: 0, swing: 0, shop: null, shopped: false, tipped: false, dived: false };
  M.baits[3] += bag.beans || 0;   // 팥알과 떡밥은 하루가 지나도 남는다 (D-242)
  const gift = !!bag.gift;
  if (gift) { M.baits[0] += 3; bag.gift = false; }   // 첫 줄을 끊어 준 답례
  M.ready = () => !!bag.set && bag.set.day < day;   // 어제 던진 통발
  const open = (o) => (o.type === 'trap' ? bag.trap || !!bag.set : o.type === 'dive' ? bag.suit && !M.dived : o.type === 'clue' ? !!story.joined
    : o.type === 'bowl' ? day > 0 || M.baits.some((n) => n >= 4) : true);   // 첫날 둘뿐인 지렁이를 반죽에 쓰지 않게
  let step = 0, told = 0, hint = day > 0;

  const got = (o, n) => { M.baits[o.bait] += n; M.picked++; };
  const play = makeGather({ M, rand, io, got });
  const dusk = () => M.t > (day ? D.flyAt : D.firstFly);
  function nearest() {
    let best = null, gap = 1e9;
    for (const o of things) {
      if (!o.left || o.type === 'bottle' || !open(o) || (o.type === 'fly' && !dusk()) || (o.type === 'shoe' && !bag.asked.shoe)) continue;
      const d = Math.abs(o.x - M.x), r = o.type === 'fly' ? D.flyReach : D.reach;
      if (d < r && d < gap) { best = o; gap = d; }
    }
    return best;
  }
  function talkTo(o) {
    const a = ASKS[o.ask];
    let lines = a.ask, give = false;
    if (o.ask === 'shoe' && M.shoe) { lines = a.thanks; give = true; } else if (bag.asked[o.ask]) lines = a.wait;
    bag.asked[o.ask] = true;
    M.talk = { who: a.name, lines, i: 0, give, from: o };
    io.sfx('talk');
  }
  function next() {
    const t = M.talk;
    io.sfx('tick');
    if (++t.i < t.lines.length) return;
    M.talk = null;
    t.then?.();
    if (t.give) { bag.helped.shoe = true; bag.bell = true; t.from.left = 0; M.picked++; io.sfx('bell'); io.feel('bell'); io.say('구리 방울을 받았다.'); }
  }
  // 넷째 날: 상점 아저씨와 함께 그날의 일을 파헤친다
  const tell = (lines, then) => { M.talk = { lines, i: 0, then }; io.sfx('talk'); };
  const store = () => { M.shop = makeShop({ M, bag, io }); io.sfx('talk'); };
  function clue(o) {
    o.left = 0; M.picked++; io.sfx('pick'); io.feel('pick');
    const all = () => !things.some((q) => q.type === 'clue' && q.left);
    tell(CLUES[o.clue].lines, () => { if (all()) tell(TRUTH, () => { story.truth = true; M.baits[2] += STORY.gift; M.picked++; io.learn(2);
      io.sfx('bell'); io.feel('bell');
      io.say(`반딧불이 ${STORY.gift}마리를 받았다. 오늘 밤, 이 물의 주인이 온다.`); }); });
  }
  const first0 = opening(day, story);
  const was = day === 0 && (gift || bag.follow === 'first') ? [['나', LASTNIGHT[gift ? 1 : 0]]] : [];
  if (first0) M.talk = { lines: [...was, ...first0], i: 0 };
  // 통발: 던지고, 건지고, 줄이 고르게 떨리면(손님) 끊어 버릴 수도 있다
  function trap() {
    if (!bag.set) {
      bag.trap = false; bag.set = { day, guest: rand() < TRAP.guest }; M.picked++;
      io.sfx('cast'); io.feel('cast'); io.fx('trap', { x: D.trap, n: 0 }); io.say('통발을 던졌다. 내일 낮에 건지자.'); return;
    }
    const s = bag.set, full = M.ready();
    bag.set = null; bag.trap = true;
    io.sfx('strike'); io.feel('trap'); io.fx('trap', { x: D.trap, n: full ? 1 : 0 });
    if (!full) { io.say('아직 비어 있다. 하룻밤은 두어야 한다.'); return; }
    M.picked++;
    if (s.guest) { bag.follow = true; io.fail(); io.shake(); io.sfx('climb'); io.feel('seat'); io.say('통발 안에 손님이 웅크리고 있었다! 물고기는 없고, 그것이 밤까지 따라온다.'); return; }
    const list = FISH.filter((f) => f.day <= day && f.bait !== 'deep' && !f.big && !f.rare && !f.free),
      n = TRAP.count[0] + Math.floor(rand() * (TRAP.count[1] - TRAP.count[0] + 1)),
      names = [];
    for (let i = 0; i < n; i++) {
      const f = list[Math.floor(rand() * list.length)], cm = Math.round(f.cm[0] + rand() * (f.cm[1] - f.cm[0]));
      bag.haul.push([f.id, cm]); io.caught(f.id, cm); names.push(f.name);
    }
    io.sfx('fish', 14); io.say(`통발에 ${n}마리! ${names.join(', ')}. 상점에 팔자.`);
  }
  M.cutTrap = () => { bag.set = null; M.tries++; io.sfx('cut'); io.feel('cut'); io.fx('trap', { x: D.trap, n: 0 }); io.say('줄을 끊었다. 통발은 가라앉았다.'); };
  M.back = (got) => { M.picked += got.length; bag.haul.push(...got); };
  function knead(o) {
    
    hint = true; M.near = null; M.moving = false;
    M.shop = makeBench({ M, bag, io, start: (mix) => {
      M.dough = makeDough({ M, bag, io, mix, done: () => { M.dough = null; M.busy = D.act; o.left = 0; M.picked++; } }); } });
  }
  function use(o) {
    M.busy = D.act;
    if (o.type === 'npc') { talkTo(o); return; }
    if (o.type === 'dock') {
      const few = M.baits.reduce((a, b) => a + b, 0);
      if (day === 0 && few < D.few && !M.warned) { M.warned = true; io.sfx('no'); io.say(`미끼가 ${few}개뿐이다. 여섯 개는 있어야 아침까지 버틴다. 그래도 가려면 한 번 더.`); return; }
      io.sfx('tick'); io.next(); return;
    }
    if (o.type === 'shop') {
      if (search && !story.joined) tell(JOIN, () => { story.joined = true; M.mate = M.x; M.picked++; store(); }); else store();
      return;
    }
    if (o.type === 'clue') { clue(o); return; }
    if (o.type === 'trap') { trap(); return; }
    if (o.type === 'bowl') { knead(o); return; }
    if (o.type === 'dive') { M.dived = true; io.sfx('splash'); io.dive(M); return; }
    if (o.type === 'worm') { play.dig(o); return; }
    if (o.type === 'berry') { play.shake(o); return; }
    if (o.type === 'fly') { play.net(o, D.flyCatch, 700, D.width - 120); return; }
    o.left--; M.picked++; M.shoe = true;
    io.sfx('pick'); io.feel('pick'); io.say('작은 고무신 한 짝을 주웠다. 아이에게 돌려주자.');
  }
  function bottles() {   // 빈 병은 지나가기만 해도 줍는다
    for (const o of things) if (o.type === 'bottle' && o.left && Math.abs(o.x - M.x) < 24) {
      o.left = 0; bag.bottles++; M.picked++;
      io.sfx('bottle'); io.feel('bottle'); io.fx('bottle', { x: o.x });
    }
  }
  M.lit = play.lit;
  M.dusk = dusk;
  const inShop = () => (M.shop ? 'shop' + (M.shop.mix?.reduce((a, n) => a + n, 0) ?? '') : M.dough ? M.dough.phase + M.dough.n : '');
  M.step = () => `day${M.picked}${M.talk ? 'talk' + M.talk.i : ''}${dusk() ? 'dusk' : ''}${Math.floor(M.x / 400)}${inShop()}t${M.tries}`;
  M.progress = () => M.picked;
  M.tick = (dt, inp) => {
    if (M.talk) { M.moving = false; if (inp.aHit) next(); return; }
    if (M.shop) { M.moving = false; M.shop.tick(dt); return; }
    if (M.dough) { M.dough.tick(dt, inp); return; }   // 반죽하는 동안 해는 멈춘다
    if (!hint && M.baits.some((n) => n >= 4)) { hint = true; io.say('상점 옆 반죽대에서 떡밥을 만들자. 크고 귀한 물고기는 떡밥에만 온다.'); }
    M.t += dt; M.swing = Math.max(0, M.swing - dt);
    M.busy = Math.max(0, M.busy - dt);
    if (told === 0) { told = 1; io.say(search ? '상점 아저씨에게 어젯밤 일을 물어보자.' : day ? '어젯밤 잡은 물고기를 상점 아저씨에게 팔자.' : '해가 지기 전에 미끼를 모으자. 빈 병은 상점에서 사 준다.'); }
    if (told === 1 && dusk()) { told = 2; io.say('해가 기운다. 반딧불이가 나왔다. 빛날 때 잡자.'); }
    if (told === 2 && M.t > M.len - 10) { told = 3; io.say('곧 밤이다.'); }
    for (const o of things) if (o.type === 'fly') { o.wave += dt; const to = o.home + Math.sin(o.wave * 0.9) * 70; o.x += (to - o.x) * Math.min(1, dt * 3); }
    const busy = play.tick(dt, inp), go = M.busy > 0 || busy ? 0 : inp.dir;
    M.moving = go !== 0;
    if (go) {
      M.dir = Math.sign(go); M.walk += dt;
      M.x = Math.max(60, Math.min(D.width - 40, M.x + go * D.speed * dt));
      step += dt; if (step > 0.36) { step = 0; io.sfx('soft'); }
    }
    if (M.mate != null) { const to = M.x - M.dir * 52, gap = to - M.mate; M.mateGo = Math.abs(gap) > 6;
      if (M.mateGo) M.mate += Math.sign(gap) * Math.min(Math.abs(gap), D.speed * 1.05 * dt); }
    bottles();
    if (inp.bHit && !busy && M.near?.type === 'trap' && M.ready()) { M.cutTrap(); return; }
    M.near = busy ? null : nearest();
    if (busy && M.t < M.len) return;
    if (inp.aHit && M.near && M.busy <= 0) use(M.near);
    else if (M.t >= M.len) { io.say('해가 졌다. 선착장으로 돌아왔다.'); io.next(); }
  };
  const first = JSON.stringify(things.map((o) => [o.id, Math.round(o.x)]));
  M.print = () => first;
  return M;
}
