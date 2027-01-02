// 함께 하는 밤의 규칙: 한 어장을 나눠 쓴다. 놓아준 물고기도 끊어 낸 귀신도 친구의 줄로 간다. 내 줄 끝은 친구들만 안다. 지는 일은 없고, 동이 트면 끝난다.
// 어장은 집 안 서버(duo_pond.mjs)가 맡고, 줄을 당기는 싸움은 여기서 한다.
// 혼자 하는 밤(night.js)을 감싸기만 한다. 낚는 규칙의 수는 그대로다. 화면과 통신을 모른다
import { FIGHT as F } from './rules.js';
import { heft } from './pull.js';
import { PLACES, TRIP } from './world.js';
import { WARM } from './ghosts.js';
import { rng } from './rng.js';

export const DUO = {
  night: 540, late: 20, stay: 8,   // 하룻밤의 길이(초), 동이 텄을 때 하던 싸움을 기다려 주는 시간, 동튼 물가를 보여 주는 시간
  swim: 3, sign: 3,                // 물고기가 물을 건너는 시간, 등불 신호가 보이는 시간
  light: 5, tame: 1.2,             // 한 번 비춘 등불이 머무는 시간, 그동안 물고기가 1초에 더 지치는 만큼
  big: 0.3, gap: 2,                // 큰 물고기가 물 확률, 그 사이의 줄 수
  kind: 2,                         // 줄이 너그러운 정도. 혼자 할 때 같은 밤을 세 번째 하는 것과 같다
  tell: 30, signs: 0.75,           // 물 위의 낌새가 바뀌는 사이, 낌새가 보이는 비율. 둘이 같은 것을 본다
  soon: 25, rest: 5, view: 16,   // 처음 풍경이 나올 수 있는 때, 함께 쉬면 보이기까지, 다음 풍경까지
};
// 등불로 보내는 여섯: 앞의 둘과 뒤의 둘은 그림이다(duo_face.js). 마을에서는 가운데 두 말이 바뀌고 번호는 6, 7이다
export const CHAT = ['좋아!', '싫어!', '잡아!', '잡지 마!', '하하!', '깜짝이야!', '이리 와!', '같이 가자!', '자랑!'];
const TELL = ['same', 'clock', 'comes', 'echo'];   // 귀신의 버릇. 줄의 힘을 잘 읽으면 혼자서도 안다
// 괴담이 없고 밤의 장면이 고운 여섯 곳. 파도가 거센 베링해, 네시의 호수, 귀신이 오는 세 강은 뺐다
export const WATERS = ['medi', 'titicaca', 'coral', 'tumen', 'mekong', 'baikal'];
// 그곳의 밤에서 찾아오는 이와 저절로 나오는 장면을 뺀다. 물의 성질과 그곳의 낚시는 그대로 둔다
export const waterOf = (i) => {
  const p = PLACES.find((q) => q.id === WATERS[i % WATERS.length]);
  return { ...p, visits: [], beast: null, rule: '내 줄 끝에 무엇이 물었는지는 친구들 눈에만 보인다.', view: p.scene, scene: null };
};
const SUB = ['ready', 'after', 'wait', 'bite', 'fight', 'revive'], calmSub = (o) => o < 2;
const SAY = {
  start: '놓아준 것은 친구의 줄로 간다. 물고기든, 귀신이든.',
  sent: '놓아준 것이 친구에게 헤엄쳐 간다.',
  came: '친구 쪽에서 검은 그림자가 건너온다.',
  over: '끊어 낸 귀신이 친구의 줄로 건너간다.',
  ghost: '친구의 줄 끝에 귀신이 매달렸다. 친구에게는 안 보인다.',
  boo: '친구가 귀신을 낚아 올렸다!',
  calm: '뒤에 앉은 귀신이 물고기를 구경하고 사라졌다.',
  big: '친구의 줄에 큰 물고기가 물었다. 등불을 비춰 주자.',
  lit: '친구의 등불이 물속을 비춘다.',
  sign: '친구도 지금 같은 낌새를 보고 있다.',
  took: '친구가 내 선물을 낚았다!',
  half: '가만히 쉬고 있으면, 물이 무언가 보여 준다.',
  dawn: '동이 튼다.',
  here: '건너편에 친구의 등불이 켜졌다.', gone: '친구가 등불을 끄고 돌아갔다.',
};

// 줄이 터지는 소리와 흔들림을 스르르 풀리는 것으로 바꾼다. 바구니를 채운 칸도, 놓친 놈도 적지 않는다
export const softIo = (io, end) => Object.create(io, { end: { value: end }, shake: { value() {} }, fail: { value() {} }, lost: { value() {} },
  topped: { value() {} },
  sfx: { value: (n, ...a) => io.sfx(n === 'snap' ? 'bubble' : n, ...a) }, feel: { value: (n, ...a) => io.feel(n === 'snap' ? 'cut' : n, ...a) },
  fx: { value: (n, o) => io.fx(n === 'snap' ? 'cut' : n, { ...o, kg: 0 }) } });

// sea: 함께 나눠 가진 물의 씨앗. send(말, 받을 자리): 자리가 없으면 모두에게 간다.
// told: 한 번 말한 것은 다시 말하지 않는다. was: 이어받는 것 { t 시각(0.1초), v 본 풍경의 수, mine 내가 만난 물고기 }
export function pairUp({ M, io, seed, sea = 0, send, round, was = {}, told = {} }) {
  const rand = rng(seed), tick = M.tick, place = M.place, small = place.fish.filter((f) => !f.big),
    bigs = place.fish.filter((f) => f.big), whale = bigs[sea % bigs.length];   // 큰 놈은 밤마다 다르다. 물의 씨앗은 모두 같아서 모두에게 같은 놈이다
  const say = (k, always) => { if (always || !told[k]) { told[k] = true; io.say(SAY[k]); } };
  // mine 내가 만난 물고기 [이름, 길이, 선물인가], hauls 자리마다 친구가 만난 것, crew 물 건너에 있는 친구들(오는 이와 가는 이까지), wide 여럿이 서 있는 정도(0~1)
  // lines: 어장이 알려 준 저마다의 줄 끝 { 자리: [번호, 귀신인가] }. 내 것은 화면에 쓰지 않는다
  const D = { M, round, lines: {}, town: null, bonus: 0, boast: 0, time: (was.t || 0) / 10, mine: was.mine || [],
    hauls: [[], [], [], []], crew: [], seat: was.seat || 0, help: 0,
    wide: 0, calm: false,
    over: null, call: null, swims: [],
    get here() { return D.crew.some((q) => q.here); }, get his() { return D.hauls.flat(); }, get come() { return Math.max(0, ...D.crew.map((q) => q.come)); },
    stat: { sent: 0, got: 0, big: 0, bigGot: 0, lit: 0, view: 0, ghost: 0, sat: 0 } };
  let n = M.n, late = 0, stay = 0, lastBig = -9, calm = 0, wait = DUO.rest, views = was.v || 0, owe = [], owed = 0, slot = -1,
    turn = -1, seen = 0;
  M.duo = D; M.need = DUO.night; M.kg = Math.min(DUO.night, D.time); M.baits = [9, 9, 9, 0]; M.cutOpen = () => true;
  const LURE = ['무엇이든 잘 문다.', '이곳 낚시꾼의 미끼다.', '큰 놈이 온다.'], baitOf = M.bait; M.bait = (i) => ({ ...baitOf(i), line: LURE[i] || '' });
  // 손님이 없는 밤이라 잠잠한 물도 수상하지 않다. 이것도 둘이 같은 때에 본다
  M.water = () => (M.chose ? '' : M.sign ? M.sign.say : D.calm ? '물이 잠잠하다. 아무 미끼나 좋다.' : '');

  function bite(f, q, came = false) {
    return heft({ kind: 'fish', fish: f, rest: f.rest, tells: [], i: -1, s: null, bait: M.pick, came }, f, q, f.tire ?? (F.tire[0] + F.tire[1]) / 2);
  }
  const sort = (i) => small[i] || whale, LIKES = ['worm', 'berry', 'fly'];
  // 어장에 던졌다고 알린다. 대답이 오기 전에는 여기서 고른 것을 물려 둔다. 서버가 잠깐 없어도 밤은 이어진다
  const ask = () => send({ k: 'h', e: sea, r: D.round, c: small.length, m: small.reduce((a, f, i) => a | (f.bait === LIKES[M.pick] ? 1 << i : 0),
    0) });
  function given(m) {
    if (M.sub !== 'wait' || D.over) return;
    if (!m.g) { M.bite = bite(sort(m.i), m.q / 100, !!m.v); return; }
    M.bite = { ...bite(small[m.i % small.length], m.q / 100, !!m.v), kind: 'guest', tells: [TELL[Math.floor(rand() * TELL.length)]] };
  }
  function choose(b, read) {   // read: 낌새에 맞는 미끼였다. 그 미끼를 좋아하는 놈이 크게 온다
    if (M.n > 0 && M.n - lastBig > DUO.gap && rand() < DUO.big + D.bonus * 0.15) { lastBig = M.n; return bite(whale, rand()); }
    if (b.kind === 'fish') return b; const like = small.filter((f) => f.bait === LIKES[M.pick]), list = like.length ? like : small;
    return bite(list[Math.floor(rand() * list.length)], read ? Math.max(rand(), rand(), rand()) : rand());
  }
  const done = (h) => send({ k: 'e', e: sea, h }), go = () => { done(1); return D.here; };   // 줄이 끝났다, 물을 건너간다. 누구에게 갈지는 어장이 정한다
  // 줄 하나가 끝났다. 내가 놓아준 것과, 재어 보고 돌려보낸 귀한 물고기가 건너간다. 건너온 귀한 물고기는 거기서 제집으로 간다
  function ended(b, how) {
    M.baits = [9, 9, 9, 0]; if (M.pick < 0) M.pick = 0;
    if (b.kind === 'guest') {
      if (how !== 'late') D.stat.ghost++; if (how === 'land') { D.stat.sat++; done(0); } else if (how === 'late') done(2); else if (go()) say('over');
      return;
    }
    if (b.fish.big) D.stat.big++; if (how === 'late') done(2);
    if (how === 'land') {
      const f = b.fish, [id, cm] = M.haul.at(-1), name = f.name; if (f.big) D.stat.bigGot++;
      D.boast = 9; if (D.mine.length < 99) { D.mine.push([id, cm, b.came ? 1 : 0]); tell(D.mine.length - 1); }
      if (M.sub === 'revive') M.msg = `${name} ${cm}cm! 지쳐 있다. 꾹 눌러 머리를 물살 쪽으로 붙잡아 주자.`;
      else if (b.came) { M.msg = `친구가 보내 준 ${name} ${cm}cm!`; io.sfx('bell'); }
      else M.msg = `${name} ${cm}cm를 만났다!${f.free === true ? ' 보호받는 물고기라 재어 보고 놓아주었다.' : f.free || ''}`;
      if (f.free && !b.came) { if (go()) say('sent'); } else done(0);
      if (M.seats) { M.seats = 0; say('calm'); }
    } else if (how === 'cut') M.msg = go() ? SAY.sent : '놓아주었다. 물결이 하나 남는다.';
    else if (how === 'snap' || how === 'gone') M.msg = go() ? '줄이 스르르 풀렸다. 물고기가 친구에게 헤엄쳐 간다.' : '줄이 스르르 풀렸다. 물고기가 천천히 돌아간다.';
  }
  // 물 위의 낌새: 같은 씨앗과 같은 시간에서 정하므로 말을 주고받지 않아도 모두 같은 것을 본다
  function tell1() {
    if ((round === 1 && M.n < 1) || !calmSub(SUB.indexOf(M.sub)) || M.watching()) return;   // 처음 던질 때는 안내만 보인다
    const now = Math.floor(D.time / DUO.tell), had = M.sign;
    const r = rng(sea * 31 + now + 1), on = r() < DUO.signs, i = Math.floor(r() * 3); M.sense(on ? i : -1); D.calm = !M.sign;
    if (now !== turn) { turn = now; M.chose = false; }   // 물이 새로 말하면 미끼의 말 대신 그것을 보여 준다
    if (now !== slot && M.sign && !had) { slot = now; if (++seen === 2 && D.here) say('sign'); }
  }
  const tell = (i, w) => { const [f, q, g] = D.mine[i]; if (D.here) send({ k: 'f', n: i, f, q, g }, w); };
  // 쉬고 있으면(친구가 있으면 함께 쉬는 친구가 하나라도 있을 때) 그곳의 풍경이 보인다. 처음은 그곳만의 장면, 그다음은 별똥별
  function view(dt) {
    const both = calmSub(SUB.indexOf(M.sub)) && (!D.here || D.crew.some((q) => q.here && calmSub(q.far.o) && !q.far.z)); calm = both &&
      D.time > DUO.soon ? calm + dt : 0;
    if (!calm) { wait = DUO.rest; return; } if (calm < wait) return; wait = calm + DUO.view; D.stat.view++;
    if (!views++) { M.scene = 0.01; M.sub = 'after'; M.t = TRIP.show; M.msg = ''; io.say(place.view[0]); io.sfx(place.view[1], 1); io.feel('rise'); return; }
    M.meteor = 0.01; M.msg = ''; io.say(WARM.away[1][(round + views) % 3]); io.sfx('glass', 2);
  }
  M.tick = (dt, inp) => {
    const had = M.bite, over = M.over, read = M.sign?.i === M.pick, up = M.sub === 'climb'; inp.cHit = false;
      if (over && (stay += dt) > DUO.stay) inp.aHit = true;
    if ((inp.aHit || inp.a) && !M.watching()) { calm = 0; wait = DUO.rest; }
    if (D.help > 0) { D.help -= dt; if (M.sub === 'fight') M.bite.wear = (M.bite.wear || 0) + dt * DUO.tame; }
    M.kg = -99; tick(dt, inp); M.kg = Math.min(DUO.night, D.time);   // 바구니 대신 시간이 찬다
    if (over) return;
    if (up && M.sub !== 'climb') { M.seats = 1; M.msg = M.msg.replace(/ \(\d\/\d\)$/, ''); }   // 귀신은 하나만, 다음 물고기를 낚을 때까지 구경하다 간다
    if (M.sub === 'wait' && M.bite !== had) { M.bite = choose(M.bite, read); ask(); }
    if (M.n !== n) { n = M.n; ended(M.bite, M.last.how); }
    if (D.time > DUO.night / 3 && M.sub === 'after' && !views) say('half');
    view(dt); tell1();
    if (D.time < DUO.night) return;
    late += dt; if (!['ready', 'after', 'wait'].includes(M.sub) && late < DUO.late) return;
    M.close('clear'); M.trace = []; D.over = 'clear'; say('dawn', true); M.msg = '';
    M.over = ['clear', D.his.length ? '오늘 밤 함께 만난 물고기들.' : D.mine.length ? '오늘 밤 만난 물고기들.' : '찌만 바라본 밤도 좋다.'];
  };
  // 그림과 밤의 시간: 내가 쉬거나 글을 쓰는 동안에도 흐른다
  D.clock = (dt) => {
    if (!D.over) D.time += dt;   // 누가 쉬든, 마을에 있든 밤은 멈추지 않고 함께 흐른다
    D.boast = Math.max(0, D.boast - dt); const fade = (o, k) => { if (o[k] && (o[k].t += dt) > DUO.sign) o[k] = null; }; fade(D, 'call');
    for (const q of D.crew) { const c = q.come; q.come = q.here && !q.town ? Math.min(8, c + dt) : Math.max(0, Math.min(3, c) - dt * 1.3);
      if (q.here && !q.town && !q.met) { q.met = true; if (!D.over) { say('here', true); io.sfx('glass', 1);
        } } else if (q.here && c < 5 && q.come >= 5) say('start');
      if (!q.here && !q.come && !D.over) say('gone', true);   // 잠깐 끊긴 것은 말하지 않는다
      if (q.town) { const T = q.town, d = T.x - T.at; T.clap = Math.max(0, T.clap - dt);
        T.at += Math.abs(d) > 260 ? d : Math.sign(d) * Math.min(Math.abs(d), dt * (210 + Math.abs(d) * 2));
        if (T.going = T.move || Math.abs(d) > 4) T.walk += dt; }   // 들은 자리로 부드럽게 따라 걷는다
      if (q.boo > 0) q.boo -= dt; fade(q, 'sign'); for (const p of q.pops) p.t += dt; q.pops = q.pops.filter((p) => p.t < 2.4); }
    D.crew = D.crew.filter((q) => q.here || (q.come && !q.town)); D.wide = Math.max(0, Math.min(1, D.wide + (D.crew.length > 1 ? dt : -dt)));
    for (const q of D.swims) q.t += dt; D.swims = D.swims.filter((q) => q.t < DUO.swim);
    if (owe.length && (owed += dt) > 0.3) { owed = 0; tell(...owe.shift()); }
  };
  // 내 모습 한 줄. g: 1 물고기가 물렸다, 2 큰 물고기다. y: 친구가 보낸 것이다
  D.state = (rest) => { const o = SUB.indexOf(M.sub), fight = M.sub === 'fight';
    if (D.town) return D.town.state(round, sea);
    return { k: 's', i: round, e: sea, t: Math.min(999, Math.floor(D.time)), o: o < 0 ? 1 : o, d: Math.round(Math.max(0, Math.min(1.5, M.dist)) * 100),
      p: Math.round(Math.max(0, Math.min(1, M.pull)) * 100), z: rest ? 1 : 0, g: !fight ? 0 : M.bite.fish.big ? 2 : 1,
      y: fight && M.bite.came ? 1 : 0 }; };
  D.hear = (m) => {   // m.w: 말한 이의 자리
    if (m.k === 'b') { if (m.v) D.stat.got++; given(m); return; }   // 어장의 대답: 내 줄에 물 것, 저마다의 줄 끝, 건너가는 것
    if (m.k === 'p') { const old = D.lines; D.lines = {}; for (const [w, i, g] of m.l) D.lines[w] = [i, g];
      if (!D.over && D.crew.some((q) => q.here && D.lines[q.w]?.[1] && !old[q.w]?.[1])) { say('ghost'); io.sfx('low'); } return; }
    if (m.k === 'y') { const Q = D.crew.find((q) => q.w === m.a); if (Q?.here && !D.over) { Q.boo = 2.6; say('boo', true); io.sfx('climb'); io.feel('rise');
      } return; }
    if (m.k === 'g') { const to = m.a === D.seat ? 1 : m.b === D.seat ? 0 : 2; D.swims.push({ to, t: 0, f: sort(m.i).id,
      g: m.g, w: to === 0 ? m.a : m.b, a: m.a });
      if (to === 1) D.stat.sent++; else if (to === 0) { say('came'); io.sfx('bubble'); } return; }
    const Q = D.crew.find((q) => q.w === m.w);
    if (m.k === 'l') { if (m.e !== sea || !Q) return; const T = Q.town ||= { at: m.x, walk: 0, clap: 0 }; Object.assign(T, { x: m.x, dir: m.d ? 1 : -1,
      move: !!m.m }); return; }
    if (m.k === 'v') { D.town?.know(m.j, m.n, m.w); return; }
    if (m.k === 'a') { D.town?.hear(m, Q); return; }
    if (m.k === 's') { if (m.e !== sea || !Q) return; if (Q.town) { Q.town = null; if (D.town) io.say('친구가 먼저 물가에 앉았다.'); } Q.far = m;
     
      if (m.g === 2 && !Q.big && !D.over) { say('big'); io.sfx('nibble'); } Q.big = m.g === 2;
    } else if (m.k === 'f') { const his = D.hauls[m.w], old = his[m.n]; his[m.n] = [m.f, m.q, m.g]; if ((old?.[0] === m.f && old[1] === m.q) ||
      !(Q?.come >= 8)) return;   // 오기 전에 낚은 것은 장에만 적는다
      Q.pops.push({ t: 0, f: m.f }); if (m.g) { say('took'); io.sfx('bell'); }
    } else if (Q && (m.k === 'w' || m.k === 'c')) {
      Q.sign = { t: 0, i: m.k === 'c' ? m.i : -1 }; io.sfx('glass', 1); io.feel('bell');
      if (M.sub === 'fight') { D.help = DUO.light; D.stat.lit++; say('lit'); } }
  };
  // 등불: 짧게 흔들면 인사이자 불빛, i가 있으면 짧은 말
  D.wave = (i = -1) => { if (i === 8) D.boast = 0; D.call = { t: 0, i }; io.sfx('tick'); };
  // w 자리의 친구가 이 밤에 왔다, 갔다. slot: 물 건너에서 서는 자리
  D.link = (w, on) => {
    let Q = D.crew.find((q) => q.w === w); if (!!Q?.here === on) return; calm = 0; wait = DUO.rest;
    if (!on) { Q.here = false; Q.far = { ...Q.far, o: 0, z: 0, g: 0, y: 0 }; owe = owe.filter((q) => q[1] !== w); return; }
    if (!Q) { Q = { w, slot: [0, 1, 2].find((s) => !D.crew.some((q) => q.slot === s)) ?? 0, come: 0, met: false, sent: 0, big: false, sign: null, pops: [],
      far: { o: 0, d: 0, p: 0, n: 0, z: 0, g: 0, y: 0 } }; D.crew.push(Q); D.hauls[w] = []; }   // 새로 앉은 사람의 장은 빈 장에서 시작한다. 그가 곧 제 것을 알려 준다
    Q.here = true; owe.push(...D.mine.map((_, i) => [i, w]));   // 떨어져 있던 동안의 것도 하나씩 알려 준다
  };
  // 시계는 서버의 것을 따른다. 조금 다르면 그대로 두고, 벌어지면 맞춘다
  D.follow = (m) => { const d = m.t / 10 - D.time; if (!D.over && (d > 0.4 || d < -1.5)) D.time += d; D.town?.know(m.j, m.n); };
  // 줄은 그대로 두고 물의 시각과 낌새만 먼저 있던 친구의 밤에 맞춘다
  D.tune = (m) => { sea = m.e; round = D.round = m.i; D.time = m.t / 10; views = m.v; turn = slot = -1; };
  D.save = () => ({ t: Math.min(9999, Math.round(D.time * 10)), v: Math.min(99, views), mine: D.mine });
  return D;
}
