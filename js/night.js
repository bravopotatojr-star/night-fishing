// 밤의 규칙: 미끼를 골라 던지고, 줄의 당김을 읽어 끌어올리거나 끊는다. 화면을 모른다
import { makeStow } from './creel.js';
import { ASKS, BAITS, FIGHT as F, FIRST, FISH, LORD, NIGHT as N, NIGHTS, MOON, ROD, SEATS_MAX, DOUGH, TRAP, TELLS, VISIT } from './rules.js';
import { makeVisitors } from './visitor.js';
import { makeSign, SIGN } from './sign.js';
import { makeFeed } from './dough.js';
import { STORY } from './story.js';
import { makeWater } from './water.js';
import { makeTrick, TRICK } from './trick.js';
import { TONGUE } from './tongue.js';
import { baitName } from './local.js';
import { heft, makePull, raise, heavyOf } from './pull.js';
import { FRIEND, MOOD, WARM, moodOf } from './ghosts.js';
import { HOOKED, makeHooked } from './hooked.js';
import { ODD, feelOf, makeOdd } from './odd.js';
import { NESSIE, TRIP, wild } from './world.js';
import { unmet, whyOf } from './next.js';
import { QUIET, ruleOf, settleDown } from './calm.js';

const SHARP = ['단번에 알아봤다! ', '두 번 만에 알아봤다! '];   // 빨리 알아본 만큼 다음 물고기가 바로 온다
const LATE = '늦었다. 멀리 끌고 간다.';
// 찌를 건드리는 버릇: 뛰는 놈은 대번에 물고, 처박는 놈은 천천히, 작은 놈은 빠르게 건드린다. 손님도 똑같이 흉내 낸다
const tapOf = (f) => (f?.way !== 'shake' && f?.way) || (f?.kg <= 2 ? 'small' : 'plain');
export function makeNight({ rand, io, day, bag, baits, dark = 0.5, place = null, seen = false,
  tries = 0, stamps = 0, taste = false, kept = 0, tide = null, friend = '', feast = '',
  lost = null, hunt = false, top = false }) {   // place: 세계 여행에서 간 곳. hunt: 놓친 놈이 오늘 밤의 물을 정했나. 그러면 마지막 한 줄에 온다
  const R = place ? { ...place, first: ['fish'], both: false } : taste ? FIRST : NIGHTS[day], between = ([a, b]) => a + (b - a) * rand();
  const M = {
    kind: 'night', day, place, sub: 'ready', t: 0, n: 0, kg: 0, need: R.need, baits: [...baits], pick: 0, seats: bag.follow ? 1 : 0, bite: null, dist: 0,
      tension: 0, pull: 0,
    trace: [], msg: '미끼를 골라 던지자.', last: null, over: null, visitor: null, hide: 0, reeling: false, time: 0, caught: [], haul: [], bell: 0, air: 0,
      nib: 0, mark: 0, inside: false, lift: 0, lull: 0, flow: 0, reads: 0, slack: 0, gold: [], taste, fooled: {}, last1: 0,
  };
  if (kept) M.kg = kept;   // 진 밤에 잡은 것 가운데 통에 남은 것
  const fool = (k) => { const n = (M.fooled[k] || 0) + 1; delete M.fooled[k]; M.fooled[k] = n; };   // 마지막에 속은 것이 맨 뒤에 온다
  const story = bag.story || {}; if (!place) story.lord = null;   // 다시 하는 밤에는 주인도 다시 온다
  const rod = bag.rod || {}, tight = rod.line ? ROD.line : 1, wind = rod.reel ? ROD.reel : 1;
  if (bag.follow) M.msg = bag.follow === 'first' ? '어젯밤 그것이 벌써 뒤에 앉아 있다.' : '통발에 있던 손님이 벌써 뒤에 앉아 있다.';
  if (taste) M.msg = ''; else if (hunt && lost) M.msg = '그놈은 밤이 깊어야 온다. 바구니부터 채우자.';
  let teach = false, soon = 0, gasp = 5, drag = 0, click = 0, creak = 0, run = 0, bag3 = [], low = 9, spoonAt = 3, lordAt = 0, nesAt = NESSIE.at, twinAt = -1,
    held = true, pending = '', heart = 0;
  const seatWord = () => (M.seats >= SEATS_MAX ? '' : ` (${M.seats}/${SEATS_MAX})`), beast = place?.beast, still = () => !!(place && bag.quiet),
    none = () => still() && !beast; let shy = !!place?.sure;   // beast: 손님 대신 오는 그곳 짐승, still: 귀신을 꺼 둔 밤, none: 손님도 없는 밤
  const is = (w) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이' : '가');
  const mood = MOOD[M.mood = moodOf({ day, place, rand, seen })], odd = makeOdd({ rand, bag, day, place, more: mood.odd }); let star = mood.warm ? 4 : -1;
  const V = makeVisitors({ rand, io, M, day, mood, sit: (why) => { fool('come'); M.msg = why + seat(); if (M.seats >= SEATS_MAX) end('over'); }, both: R.both,
    dark: place?.quirk === 'boat' ? 1 : dark, ghosts: mood.ghosts && (!place || !!place.ghosts), tongue: place && TONGUE[place.id], place,
      met: bag.met ||= {}, bag, friend, still }); if (friend && !still()) V.show('friend', 0.01);
        // 유령 증기선에서는 거의 귀신만 내린다
  const more = Math.max(0, dark * 2 - 1) * MOON.more, hook = (MOON.hook[0] + (MOON.hook[1] - MOON.hook[0]) * dark) * mood.hook
    * (place && !place.ghosts ? TRIP.beast : 1);   // 달이 어두울수록 자주 온다
  const sky = !mood.ghosts || still() ? '' : dark > MOON.none ? '달이 없는 밤이다. 귀신도 큰 놈도 자주 온다.' : dark < MOON.full ? '보름달이 밝다. 귀신이 덜 온다.' : '';
  if (sky && !bag.follow && !taste) M.msg = day ? sky : `${sky} ${M.msg}`;
  // 낚는 법과 힘겨루기의 말은 목소리를 덮지 않고, 그 물고기가 끝나면 지운다
  let word = ''; const soft = Object.create(io, { say: { value: (s) => { if (!M.hushed()) { word = s; io.say(s); } } } });
  const water = place && makeWater({ place, M, io, rand, still }), trick = makeTrick({ place, M, io: soft, rand });
  if (water) water.call = () => { if (!M.visitor) V.call('대답한 쪽으로 누가 걸어온다.'); };
  M.heard = () => { const was = bag.heard; bag.heard = true; return was; }; M.hushed = () => (water?.hush || 0) > 0;
  M.gift = (id) => { const f = wild(id), cm = Math.round(between(f.cm)); M.kg += f.kg; M.caught.push(id); M.haul.push([id, cm]); io.caught(id, cm); };
  if (place && !(hunt && lost)) M.msg = ruleOf(place, bag);
  // 줄은 천천히 팽팽해지고 빨리 풀린다. 다시 하는 밤은 말없이 조금씩 더 너그러워진다
  const kind = Math.max(F.kind[1], 1 - F.kind[0] * tries), way = Math.min(1, place ? 0.4 + stamps * 0.01 : day * 0.13),
    rise = (F.rise[0] + (F.rise[1] - F.rise[0]) * way) * kind,
    grace = (F.grace[0] + (F.grace[1] - F.grace[0]) * way) / kind;   // 첫 밤이 가장 너그럽고, 도장이 쌓여도 아주 조금만 팽팽해진다
  const ASK = '끌어올릴까, 끊어 보내 줄까.'; let asked = true;   // 주인이 걸린 순간의 물음
  let torn = 0, rested = false;   // 첫 밤에 손을 떼어 보고도 터진 횟수. 그만큼 그 밤의 줄이 질겨진다. 내내 누르기만 하면 그대로다
  let strain = 0, gap = 0, piled = 0, tug = 0;
  const mine = place?.trick ? place.fish.filter((f) => place.trick.fish.includes(f.id)) : [],
    low1 = mine.filter((f) => !f.big), own = low1.length ? low1 : mine; let met = false;
  const pull = makePull({ first: !place && day === 0 && !taste,
    M, io: soft, rand, late: !!place, nod: () => !!bag.signs && !bag.signs.nod && !!(bag.signs.nod = 1),
    turns: (b) => !!place && b.kind === 'fish' && !!b.fish.big && !(place.trick?.fish.includes(b.fish.id) && !['eat',
      'revive'].includes(place.trick.kind)) });
  const feed = makeFeed({ M, bag, io }), sign = makeSign({ M, io, rand, place, day, bag, first: R.first, taste, tries, none });   // 낮에 만든 떡밥, 물 위의 낌새
  M.pick = Math.max(0, M.baits.findIndex((q) => q > 0));

  function seat() {
    io.fail(); io.shake(); io.feel('seat'); io.sfx(beast ? 'splash' : 'low');
    if (M.seats === SEATS_MAX - 1 && bag.bell) { bag.bell = false; M.bell = 2; io.sfx('bell');
      return beast ? ' 방울이 울리자 줄이 스르르 풀렸다.' : ' 그때 방울이 울렸고, 그것은 물러났다.'; }
    if (M.came && M.seats === SEATS_MAX - 1) return ' 바구니를 들여다보더니, 그냥 돌아간다.';   // 이미 채운 밤을 마지막 손님에게 빼앗기지 않는다
    M.seats++; if (!beast) { io.fx('seat'); io.sfx('scare'); }
    return seatWord();
  }
  // 다 만난 물의 밤 끝: 내 기록보다 큰 놈이 배 밑을 지나간다. 다음에 오면 그놈이 정말 있다
  function pass() {
    if (!place || lost || M.freed || M.nes || taste || M.duo || place.fish.some((f) => !bag.fish[f.id]) || rand() > 0.6) return '';
    const list = place.fish.filter((f) => f.size >= 14 && bag.fish[f.id][1] < f.cm[1] * 1.5), f = list[Math.floor(rand() * list.length)]; if (!f) return '';
    const cm = Math.max(bag.fish[f.id][1] + 1, Math.round(bag.fish[f.id][1] * (1.01 + 0.03 * rand())));
    io.lost?.(f.id, cm, true); M.pass = { id: f.id, size: f.size, t: 0 }; io.sfx('low'); M.msg = '배 밑으로 큰 그림자가 지나간다.';
      return `배 밑을 지나간 것은 ${f.name}, ${cm}cm쯤. 다음에 오면 있을 것이다.`;
  }
  function end(how) {
    if (how !== 'clear') io.sfx('out');
    M.over = how === 'clear' ? ['clear', `바구니 ${M.kg}칸을 채웠다. ${
      M.bite?.again && M.last?.how === 'land' ? (lost[2] ? '그림자의 주인을 데려왔다. 이 물에 빚이 없다.' : '놓쳤던 그놈을 데려왔다. 이 물에 빚이 없다.')
        : pass() || (still() && place.ghosts ? QUIET.after : place?.after) || (beast ? `엉킨 줄 ${M.seats}번.`
          : M.seats ? `뒤에 앉은 손님 ${M.seats}명.` : '아무도 뒤에 앉지 않았다.')}`]
      : ['over', (M.seats >= SEATS_MAX ? (beast ? '줄이 모두 엉켰다.' : '손님 셋이 앉자 등불이 꺼졌다.') : `미끼가 떨어졌다. 바구니는 ${M.kg}칸뿐이다.`) + whyOf(M.fooled,
        M.seats >= SEATS_MAX)];
    M.sub = 'after'; M.t = M.freed ? 6 : M.pass ? 3.6 : M.nes ? 3.5 : (M.last?.lord || M.bite?.again || M.bite?.fake) && M.last?.how !== 'late' ? 4 : 1;
      M.visitor = null; M.inside = false;
      M.pull = M.tension = 0;
  }
  function tellOf() {
    if (!bag3.length) bag3 = R.tells.map((n) => [rand(), n]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    return bag3.pop();
  }
  const up = makeHooked({ M, io, bag, done: (s) => { M.sub = 'after'; M.t = 0.8; M.msg = s; io.learned(); } });
  const tides = place?.fish.find((q) => q.big && q.id === tide), old1 = lost && place?.fish.find((q) => q.id === lost[0]); let owe = !!old1 && !hunt;
      // 지난번에 놓친 놈
  const share = (f, cm) => Math.max(0, Math.min(1, (cm - f.cm[0]) / (f.cm[1] - f.cm[0])));
  const was = (f) => share(f, Math.max(lost[1], ...M.haul.filter((h) => h[0] === f.id).map((h) => h[1] + 1)));   // 놓쳤을 때의 크기. 오늘 더 큰 놈을 낚았으면 그보다 크다
  function makeBite() {
    if (M.last1) {   // 마지막 한 줄: 아직 못 만난 물고기. 네 번에 한 번은 손님이다
      const own = hunt && old1 === M.goal, best = bag.fish[M.goal.id] && share(M.goal, bag.fish[M.goal.id][1]), f = rand() < 0.25 && !none() ? null : M.goal,
        b = { kind: f ? 'fish' : 'guest', fish: M.goal,
        rest: M.goal.rest, tells: f ? [] : [tellOf()],
        i: -1, s: null, bait: M.pick };
      b.again = own && !!f; b.fake = own && !f; b.near = own;   // 손님도 그놈인 척한다
      const top1 = own ? Math.max(lost[1], bag.fish[M.goal.id]?.[1] || 0) : bag.fish[M.goal.id]?.[1] || 0;
      if (top1 >= M.goal.cm[1]) b.cm = Math.max(top1 + 1, Math.round(top1 * (1.01 + 0.02 * rand())));   // 책에 적힌 크기를 넘은 놈
      heft(b, M.goal, own ? was(M.goal) : best ? Math.min(1, Math.max(best + 1.01 / (M.goal.cm[1] - M.goal.cm[0]),
        best + (1 - best) * (0.15 + 0.6 * rand()))) : rand(), M.goal.tire ?? between(F.tire)); return b;
    }
    const must = shy && M.kg + 8 >= R.need, o = !taste && !must && odd.due(M.n); if (o) {   // must: 수달과 논병아리는 밤마다 꼭 온다
      run = 0; return odd.bite(o, M.pick); }
    const hit = sign.hit() || sign.eased(); let kind = (sign.sure() ? 'fish' : sign.eased() ? 0 : R.first[M.n]) || (run >= N.guestRun ? 'fish'
      : rand() < BAITS[M.pick].guest * hook * (hit ? SIGN.mimic : sign.still()) * (feed.now()?.guest ?? 1) ? 'guest' : 'fish');
    if (water?.safe()) kind = 'fish'; if (taste) kind = M.caught.length || M.n > 3 ? 'guest' : 'fish';
    if (place?.nessie && M.n === nesAt) kind = 'nessie';
    const twin = place?.nessie && M.n === twinAt && !none(); if (twin) kind = 'guest'; else if (kind === 'guest' && none()) kind = 'fish';   // 네시와 똑같이 무겁다
    if (!place && day > 0 && bag.asked.spoon && !bag.helped.spoon && M.n >= spoonAt) kind = 'thing';
    run = kind === 'guest' ? run + 1 : 0;
    const eats = BAITS[M.pick].eats || [BAITS[M.pick].id], list = place ? place.fish.filter((f) => !f.big).map((f) => ({ ...f,
      often: (eats.includes(f.bait) ? 1 : TRIP.likes) * (f.often ?? 1) * (f.id === tide ? 2 : 1) }))
      : FISH.filter((f) => eats.includes(f.bait) && f.day <= day && !f.big && !f.rare),
      lord = !place && FISH.find((f) => f.bait === 'lord' && f.day <= day);
    const now = feed.now() || {}, calls = !!story.truth || !!now.big;   // 주인은 까닭을 알거나 큰 떡밥을 던져야 온다
    let f = (place && trick.lured() && place.fish.find((q) => q.big)) || special(now) || choose(list, rand());
    if (taste) f = FISH.find((q) => q.id === 'pirami');
    // 그곳의 낚시를 하룻밤에 한 번은 겪는다: 둘째 줄부터, 큰 물고기라면 떡밥을 던진 줄에서
    if (own.length && !met && (own[0].big ? now.big || now.rare : M.n > 0)) { f = own[Math.floor(rand() * own.length)]; if (kind === 'fish') met = true; }
    // 오늘 밤 이 물의 물고기가 떡밥에만 오는 놈이면, 낚을 때까지 떡밥 줄에는 손님 대신 그 물고기가 온다
    if (tides && !M.caught.includes(tides.id) && !twin && kind !== 'nessie' && (now.big || now.rare)) { kind = 'fish'; f = tides; run = 0; }
    // 놓친 놈은 그 물에 그대로 있다: 첫 줄에, 큰 놈은 떡밥을 던진 첫 줄에 그 크기로 다시 문다
    const again = owe && !twin && !must && kind !== 'nessie' && (!old1.big || now.big || now.rare); if (again) { kind = 'fish'; f = old1; run = 0; }
    if (lord && calls && kind !== 'thing' && M.kg >= LORD.at && M.n >= lordAt) { kind = 'fish'; f = lord;
      lordAt = M.caught.includes(f.id) ? 1e9 : M.n + LORD.again;
      if (lordAt < 1e9) io.say(story.truth ? '물결이 멎었다. 이 물의 주인이다.' : '물결이 멎었다. 아주 큰 것이 올라온다.'); else f = choose(list, rand()); }
    if (must) kind = 'guest'; if (kind === 'nessie' || twin) f = NESSIE;
    const b = { kind, fish: f, rest: f.rest, tells: [], i: -1, s: null, bait: M.pick, twin }, lure = BAITS[M.pick].size || 0;
    let q = rand(); if (M.sharp) q = Math.max(q, rand()); if (lure > 0) q = Math.max(q, rand()); else if (lure < 0 && !f.big) q *= 0.5;
        // 반딧불이는 큰 놈을, 팥알은 작은 놈을 부른다
    if (sign.hit()) q = Math.max(q, rand(), rand());
    b.bold = sign.bold() && kind === 'fish';   // 잠잠한 물: 꺼리는 미끼는 안전하고, 아니면 꼭 큰 놈이거나 손님이다
    if (rand() < dark * 2 - 1) q = Math.max(q, rand(), rand());   // 달이 없는 밤에는 귀신만큼 큰 놈도 자주 온다
    if (f.id === tide) q = Math.max(q, rand(), rand());   // 오늘 밤 물때
    if (again) { b.again = b.near = true; heft(b, f, was(f), f.tire ?? between(F.tire)); return b; }
    heft(b, f, Math.max(b.bold ? F.grand + 0.01 + (1 - F.grand) * 0.5 * rand() : 0, (day === 0 && M.n < 2 ? q * 0.4 : q) ** (f.few || 1)),
      f.tire ?? between(F.tire));
    if (kind === 'guest') { shy = false; b.tells = M.n < 3 && day === 0 ? ['same', 'clock'] : [tellOf()]; }
    return b;
  }
  // often이 큰 물고기일수록 자주 문다
  function choose(list, p) {
    let left = p * list.reduce((a, f) => a + (f.often ?? 1), 0);
    return list.find((f) => (left -= f.often ?? 1) < 0) || list[0];
  }
  // 떡밥을 던진 동안에만 무는 크고 귀한 물고기
  function special(now) {
    if (place) return (now.big || now.rare) && rand() < TRIP.big ? choose(place.fish.filter((f) => f.big), rand()) : null;
    const open = (f) => (f.rod ?? f.day) <= day && f.id !== 'juin' && f.amp;
    if (now.big && rand() < now.big) return choose(FISH.filter((f) => f.big && open(f)), rand());
    if (now.rare && rand() < now.rare) return choose(FISH.filter((f) => f.rare && open(f)), rand());
    return null;
  }
  function cast() {
    if (feast === 'star' && M.n % 2) { M.sharp = true; M.meteor = 0.01; io.sfx('glass', 2); }   // 별이 쏟아지는 밤
    if (M.last1) M.last1 = 2; M.sub = 'wait'; M.hasty = 0;
      M.t = between(taste || (!place && day === 0 && M.n < 2) ? F.soon : F.wait) * (M.fed ? feed.now().fast ?? DOUGH.wait : 1)
        * (M.sharp ? 0.4 : feast === 'haji' ? 0.6 : 1);
      const read = sign.hit(), eased = sign.eased(), bold = sign.bold(); M.air = F.air;
      M.mark = 0; M.bite = makeBite(); const [nib, slow] = F.nibble[tapOf(M.bite.fish)];
      M.nib = M.fed && feed.now().fast ? 0 : nib; M.slow = slow; M.sharp = false; M.bite.feed = feed.now(); if (M.fed) M.fed--; M.trace = [];
      M.last = null; M.msg = day || place || taste ? '' : M.n < 2 ? '찌가 쑥 들어가면 누르자.' : M.n === 2 ? '물고기는 지치고, 쉬는 때가 들쭉날쭉하다. 아니면 끊어라.' : '';
    teach = place ? M.n === 0 && !bag.pulled : day === 0 && !M.caught.length && M.bite.kind === 'fish';   // 첫 물고기를 낚을 때까지 곁에서 말해 준다
    water?.cast(M.n); trick.cast(); M.dist = F.startDist + (water?.far || 0);
      M.tension = M.pull = M.time = M.lift = strain = piled = tug = M.flow = M.reads = 0; rested = false; M.gold = []; pull.cast(); low = 9;
    io.sfx('cast'); io.feel('cast'); io.fx('cast');
    if (M.n === star) { star = -1; M.meteor = 0.01; const s = WARM[place ? 'away' : 'home'][1]; io.say(place ? s[Math.floor(rand() * s.length)] : s);
      io.sfx('glass', 2); return; }
    if ((read || eased) && ['fish', 'guest'].includes(M.bite.kind)) { M.t *= SIGN.wait; M.msg = read || none() ? '낌새를 읽었다. 금세 문다.'
      : '손님이 싫어하는 미끼다. 물이 풀린다. 금세 문다.'; } if (M.bite.fish.id === 'juin') M.msg = ''; else if (bold && !M.msg && !none()) M.msg = '잠잠한 물에 던졌다. 큰 놈이거나, 손님이다.';
      M.sign = null;
    if (M.last1) return;
    if (!M.came && (R.visits.includes(M.n) || (more && M.n > 3 && V.idle() && rand() < more))) V.call();
  }
  // 줄 끝의 일이 끝났다. how: land(끌어올림) cut(끊음) snap(터짐) gone(달아남)
  function finish(how) {
    const b = M.bite, f = b.fish, why = b.kind === 'guest' ? ' ' + (beast ? TELLS[b.tells[0]].replace(' 나를 따라 하고 있었다.', '') : TELLS[b.tells[0]]) : '';
    io.unsay?.(ASK); let s = '', next = 'after', t = 0.5; if (word) { io.unsay?.(word); word = ''; }
    if (b.again && how !== 'late') owe = false; if (b.kind === 'guest' && how === 'late') shy = !!place?.sure;
    if (b.again && how === 'land') {
      const more = (b.cm || Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * b.q)) > lost[1];   // 오늘 낚은 놈보다 크게 왔다
      io.say((lost[2] ? '배 밑을 지나가던 그놈이다!' : more ? '놓쳤던 그놈이다! 그새 더 컸다.' : '놓쳤던 그놈이다!') + (friend && !still() ? ' ' + FRIEND[friend].got : ''),
        friend && !still() ? 4 : 0); io.sfx('bell'); }
    if (b.kind === 'odd') {
      M.glow = 0;
      if (how === 'land') {
        const o = b.odd, old = bag.odd?.[o.id]; bag.odd ||= {}; bag.odd[o.id] = (old || 0) + 1; io.learned(); odd.done(); M.baits[b.bait]--; M.kg += o.kg;
        s = `${o.got} +${o.kg}칸`; t = 2.6; io.sfx('splash'); io.sfx('bell'); io.feel('land'); io.shake(); io.fx('land', { id: f.id, size: f.size, kg: o.kg });
      } else { odd.lost(M.n); s = '물고기도 손님도 아니었다. 무엇이었을까. 또 물지도 모른다.'; }
    } else if (f.id === 'juin' && b.kind === 'fish' && (how === 'land' || how === 'cut')) { story.lord = how === 'cut' ? 'free' : 'took'; lordAt = 1e9; }
    if (b.kind === 'odd') { /* 위에서 다 했다 */ } else if (story.lord === 'free' && f.id === 'juin') {   // 신을 보내 주면 물고기를 몰아다 주고, 앉아 있던 손님도 데려간다
      M.kg += STORY.free; M.seats = 0; M.freed = 0.01; io.sfx('bell'); io.sfx('rise'); io.feel('land');
      s = '이 물의 주인을 보내 주었다. 손님들이 따라 떠나고, 물고기가 바구니로 뛰어든다.';
    } else if (b.kind === 'fish') {
      if (how !== 'late') M.baits[b.bait]--;
      if (how === 'land') {
        const [lo, hi] = b.mother ? [150, f.cm[1]] : f.cm, cm = b.cm || Math.round(lo + (hi - lo) * b.q), old = bag.fish[f.id],
          kg = f.kg + (b.q > F.grand ? 1 : 0);
        const took = trick.robs(f, b); if (!took) { M.kg += kg; M.caught.push(f.id); M.haul.push([f.id, cm]);
          } const gold = M.flow > 0 && M.flow === M.reads, newGold = gold && !bag.fish[f.id]?.[2];
          io.caught(f.id, cm, gold);
          io.sfx('fish', f.size); io.feel('land'); trick.landed(f); if (took) M.sharp = true; else t = Math.max(t, stow.land(f.id));
        if (gold) { M.sharp = true; io.sfx('glass', 3); }   // 그 줄의 당김을 모두 잘 읽고 낚으면 다음 입질이 빠르고 크다. 잘 끊은 것과 같은 값
        if (b.bold && bag.signs && !bag.signs.bold) { bag.signs.bold = 1; io.say('잠잠한 물에 겁 없이 던졌더니, 정말 큰 놈이다!'); }
        io.fx('land', { id: f.id, size: f.size, kg: took ? 0 : kg, taken: took, cm, lay: !took && (cm >= 100 || !!f.free), freed: !!f.free, gold, newGold });
        const freed = f.free === true ? ' 보호받는 물고기라 재어 보고 놓아주었다.' : f.free || '';
        const mark = !old ? ' 사전에 새로 적었다.' : cm <= old[1] ? '' : cm > hi ? ' 책에도 없는 크기다!' : ' 가장 큰 기록이다!';
        s = `${f.name} ${cm}cm! ${kg > f.kg ? '큰 놈이다! ' : ''}${kg}칸.${mark}${b.stole ? ` 입에 아직 ${
          wild(b.stole).name}를 물고 있다.` : ''}${freed}`;
        if (took) { t = 2.4; s = `첨벙! 분홍 돌고래가 낚아채 갔다! ${f.name} ${cm}cm, 사전에는 적었다. 미안했는지 다음 물고기를 몰아온다.`; }
        if (trick.revives(f)) { next = 'revive'; M.ease = 0; s = `${f.name} ${cm}cm! ${kg}칸. 지쳐 있다. 꾹 눌러 머리를 물살 쪽으로 붙잡아 주자.`; }
        if (f.id === 'juin') { t = 4; s = `이 물의 주인을 끌어올렸다. ${cm}cm. ${story.truth ? '눈을 감지 않고 나를 본다.' : '등에 기와집이 얹혀 있다.'}`; }   // 낚시 점수처럼 말하지 않는다
        else if (b.feed?.more && !place && rand() < b.feed.more) {   // 지렁이 떡밥: 작은 물고기가 함께 튀어든다
          const s2 = FISH.find((q) => q.id === 'pirami'), c2 = Math.round(between(s2.cm));
          M.kg += s2.kg; M.haul.push([s2.id, c2]); io.caught(s2.id, c2); io.sfx('berry', 2); s += ` ${s2.name}도 따라왔다! +${s2.kg}칸`;
        }
      } else if (how === 'cut' && b.mother) {   // 어미를 보내 주면 선장이 제 대구를 나눠 준다
        const cm = Math.round(between([150, f.cm[1]])); io.caught(f.id, cm); M.kg += TRICK.mother[2]; io.sfx('splash'); trick.shout(1, 'talk');
        s = `${f.name} ${cm}cm를 보내 주었다. 선장이 모자를 벗고 제 대구를 나눠 준다. +${TRICK.mother[2]}칸`;
      } else { io.fail(); if (how === 'cut') fool('fish'); if (place && how !== 'late') io.lost?.(f.id,
        b.cm || Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * b.q));
        s = b.again ? '첨벙! 그놈이었다. 물속에서 한 번 돌아보고 간다.' : how === 'cut' ? '첨벙! 꼬리가 달아난다. 물고기였다.' : ''; }
    } else if (b.kind === 'guest') {
      if (how === 'land') {
        fool(b.tells[0]); const who = beast && `${beast[1]}${is(beast[1]).endsWith('이') ? '이' : ''}다!`; next = 'climb'; t = N.climb;
        pending = beast ? `물고기가 아니었다. ${who} 풀어 주느라 줄이 엉켰다.${why}` : `물고기가 아니었다.${why}`;
        io.sfx(beast ? 'splash' : 'climb'); io.shake(); io.feel('rise'); io.fx('rise');
      } else {
        if (how === 'cut') { next = 'stare'; t = N.stare; M.sharp = !taste && b.i <= 1; if (M.sharp) io.sfx('glass', 3);
          pending = (M.sharp ? SHARP[Math.max(0, b.i)] : '') + ( beast ? `잘 끊었다. ${is(beast[1])} 한 번 돌아보고 간다.${why}`
          : b.twin ? `잘 끊었다. 네시가 조용히 가라앉는다.${why}` : `잘 끊었다. 미끼가 그대로 떠올랐다.${why}`); io.sfx(beast ? 'bubble' : 'stare'); } else { io.fail();
            s = `물고기가 아니었다.${why}`; }
      }
    } else if (b.kind === 'nessie') {
      if (how === 'land') { t = 3.5; twinAt = M.n + NESSIE.twin; s = meet(); } else { nesAt = M.n + NESSIE.again; s = '커다란 등이 천천히 돌아누웠다. 네시였을까? 미끼는 그대로다.'; }
    } else if (how === 'land') {
      bag.helped.spoon = true; io.sfx('bell'); io.feel('land'); io.fx('land', { size: 14 });
      const led = M.seats > 0; if (led) M.seats--;
      s = `놋숟가락이다! ${ASKS.spoon.name}가 물 위에서 고개를 숙이고 간다.${led ? ' 손님 하나를 데려갔다.' : ''}`;
    } else { spoonAt = M.n + 2; s = '묵직한 것이 가라앉았다. 다시 물지도 모른다.'; }
    if (how === 'cut') { io.sfx('cut'); io.feel('cut'); io.fx('cut', { gold: b.kind === 'guest' && M.sharp }); }
    if (how === 'snap') { if (b.kind !== 'guest') fool('snap'); io.fail(); if (!place && day === 0 && rested) torn = Math.min(F.mercy[2], torn + 1);
      io.shake();
      io.feel('snap'); io.fx('snap'); io.sfx('snap');
      s = b.kind === 'guest' ? `줄이 터졌다! ${s}` : `줄이 터졌다! 초릿대가 까딱하면 손을 떼자. ${s}`; }
    if (how === 'late') { io.sfx('miss'); io.feel('gone'); io.fx('nib'); s = '놓쳤다. 미끼는 그대로다. 다시 던지자.'; }
    if (how === 'gone') { io.sfx('cut'); io.feel('gone'); io.fx('cut'); s = b.kind === 'guest' ? `멀리 가 버렸다. ${s}` : `멀리 달아났다. 물고기가 쉴 때 더 많이 감자. ${s}`; }
    M.n++;
    M.last = { how, kind: b.kind, size: f.size, fake: b.fake, lord: f.id === 'juin' };
    M.msg = s; M.sub = next; M.t = t; M.pull = M.tension = M.lift = 0; M.reeling = false;
    if (next === 'after') { settle(); sign.next(b.again && how === 'land' || M.last.lord); }
  }
  // 네시가 얼굴을 보여 준다: 물고기를 물어다 주고, 뒤에 앉은 손님 하나가 놀라 달아난다
  function meet() {
    const g = wild(NESSIE.gift), cm = Math.round(between(g.cm)), met = bag.fish.nessie;
    io.caught('nessie', 0); io.caught(g.id, cm); M.kg += g.kg; M.caught.push(g.id); M.haul.push([g.id, cm]); M.nes = 0.01;
    io.sfx('rise'); io.sfx('low'); io.feel('land'); io.shake(); io.fx('land', { id: g.id, size: g.size, kg: g.kg, cm });
    const fled = M.seats > 0; if (fled) M.seats--;
    const hi = met ? '네시가 또 왔다!' : '네시다!';
    return `긴 목이 물 위로 솟았다. ${hi} 한참 눈을 맞추더니, 입에 문 ${g.name}를 발치에 툭 내려놓고 소리 없이 가라앉는다.` + ` ${g.name}는 재어 보고 놓아주었다.` + ` +${g.kg}칸${
      fled ? ' 손님 하나가 놀라 달아났다.' : ''}`;
  }
  // 바구니가 찼는데 아직 못 만난 물고기가 있으면 벌 없이 한 번 더 던진다. 첫 호수의 마지막 밤은 주인의 것이다
  // 사전이 다 찬 물에서도 하루에 한 번은, 기록이 끝에서 가장 먼 물고기가 내 기록보다 크게 온다. 모두 끝에 닿았으면 책에 없는 크기로 온다
  const daily = () => { const far = (q) => share(q, bag.fish[q.id][1]), over = (q) => bag.fish[q.id][1] / q.cm[1],
    f = top && place?.fish.filter((q) => bag.fish[q.id] && over(q) < 1.5).sort((a, b) => far(a) - far(b) || over(a) - over(b))[0];
    if (f) io.topped?.(); return f || null; };
  function lastLine() {
    const own = hunt && lost && M.pick >= 0 && old1;
    M.goal = own || (place || day < 3) && !M.freed && M.pick >= 0 && (unmet({ bag, place, day, feed: M.feed.n > 0 }) || daily()); if (!M.goal) return false;
    M.last1 = 1; M.visitor = null; M.inside = false; M.t = 1;
    io.say(own ? '바구니가 찼다. 물이 조용해진다. 그놈일까. 마지막 한 줄.'
      : (M.goal.big || M.goal.rare) ? '바구니가 찼다. 남은 떡밥을 다 뿌리고, 마지막 한 줄만 던져 보자.' : '바구니가 찼다. 이 밤은 넘겼다. 마지막 한 줄만 던져 보자.');
    io.sfx('bell'); return true;
  }
  function settle() {
    if (!M.baits[M.pick]) M.pick = M.baits.findIndex((q) => q > 0);
    const owed = M.kg >= R.need && !place && day === 3 && story.truth && !story.lord && M.baits.some((q) => q > 0) && M.seats < SEATS_MAX;
    if (M.last1 === 2) { if (M.last.fake) M.msg = '그놈이 아니었다. 손님이 그놈 흉내를 냈다. 진짜는 아직 밑에 있다.'; else if (M.last.how !== 'land') M.msg += ' 다음에 오면 또 물 것이다.';
      end('clear'); return; }
    // 첫 밤과 넷째 밤은 그 밤의 귀신이 한 번 다녀가야 끝난다. 빨리 채운 사람도 나중에 이름을 부를 이를 만나 둔다
    if (M.kg >= R.need && !place && (day === 0 || day === 3) && !taste && !M.last1 && M.came !== 2 && (M.came || !V.met()) && M.seats < SEATS_MAX) {
      if (!M.came) { M.came = 1; V.call('바구니는 찼다. 그런데 누가 온다.', M.last.lord ? 4 : 0.8); } return; }
    if (M.kg >= R.need && !owed && !M.last1 && !taste && lastLine()) return;
    if (M.last1) return;
    if (owed) { lordAt = Math.min(lordAt, M.n); if (!M.owed) { M.owed = true; io.say('바구니는 찼다. 그래도 아직 못 간다. 이 물의 주인이 기다린다.'); } }   // 까닭을 안 밤은 주인을 만나야 끝난다
    else if (M.kg >= R.need) end('clear');
    else if (M.seats >= SEATS_MAX || M.pick < 0) { M.pick = Math.max(0, M.pick); end('over'); }
    else if (place?.scene && !place.boto && !(still() && place.ghosts) && !M.scene && !M.visitor && M.kg >= R.need * place.scene[2]) M.t = soon = TRIP.soon;
  }
  // 바구니가 반쯤 찼을 때 한 번: 그곳에서만 보는 장면. 그동안은 아무도 오지 않는다
  function show() {
    M.scene = 0.01; M.t = TRIP.show; held = false; io.say(place.scene[0]); io.sfx(place.scene[1], 1); io.feel('rise');
    if (place.quirk === 'deep' || place.quirk === 'wave') io.shake();
  }
  // 찌를 보는 때: 톡톡 건드리는 동안 당기면 헛챔질, 쑥 들어갈 때 당기면 챔질이다
  function float(dt, inp, free) {
    const arm = raise(inp), yank = low < 0.22 && arm > 0.75, hit = (inp.aHit || yank) && free;   // 왼쪽 스틱을 확 젖혀도 챔질이다
    low = arm < 0.3 ? 0 : yank ? 9 : low + dt; if (hit) pull.strike(arm);
    if (M.air > 0) { M.air -= dt; if (M.air <= 0) { io.sfx('plop'); io.feel('plop'); io.fx('plop'); } return; }
    if (M.sub === 'wait' && (M.inside || V.near())) return;   // 누가 다가오는 동안에는 물고기도 숨을 죽인다
    M.t -= dt;
    if (M.sub === 'bite') {
      if (hit) { M.dist -= F.quick * (0.6 + 0.8 * M.t / F.window); io.sfx('strike'); io.feel('strike'); io.fx('strike'); M.sub = 'fight'; M.msg = '';
        asked = M.bite.fish.id !== 'juin' || !story.truth;
        } else if (M.t <= 0) {
        if (place || day || M.n > 1) { finish('late'); return; }   // 첫날 두 번만 봐준다
        M.dist += F.late; M.sub = 'fight'; M.msg = LATE;
      }
      return;
    }
    const eat = M.t <= 0 && !M.nib ? trick.eat(dt, hit) : null;   // 삼킬 때까지 기다려야 하는 물고기
    if (eat === 'early') { M.t = TRICK.eat.again; M.msg = '너무 빨랐다. 빈 바늘이다. 다시 물 때까지 기다리자.'; io.sfx('miss'); io.fx('nib'); return; }
    if (eat) return;
    if (hit) {   // 서둘러 누르면 조금 늦게 문다. 자꾸 눌러도 한 번 던질 때 정해진 만큼만 늦어진다
      const late = Math.min(F.early, F.earlyAll - M.hasty * F.early); M.hasty++; if (late > 0) M.t += late;
      M.msg = M.hasty > 2 ? '손을 떼고 찌만 보자. 쑥 들어가면 그때 한 번!' : '아직이다. 찌가 쑥 들어갈 때!'; io.sfx('miss'); io.fx('nib'); return; }
    if (M.t > 0) return;
    if (M.nib > 0) { M.nib--; M.t = between(F.nibbleGap) * (M.slow || 1); io.sfx('nibble'); io.feel('nibble'); io.fx('nib'); return; }
    if (!trick.now) io.unsay?.();   // 그곳 사람이 방금 "지금!" 하고 외쳤으면 그 말은 남긴다
    M.sub = 'bite'; M.t = F.window; M.msg = '지금! 챔질!';
    io.sfx('bite'); io.feel('bite'); io.fx('bite');
  }
  function fight(dt, inp, free) {
    const b = M.bite; M.heavy = b.heavy ??= heavyOf(b); if (b.twin && !M.watcher && M.time > 2.6) { M.watcher = 0.01;
      io.say('네시가 저기 있다. 멀리서 내 줄을 보고 있다. 그럼 줄 끝에 있는 것은?'); io.sfx('breath'); }
    const want = !free ? 0 : inp.a ? 1 : inp.wind > 0.2 ? inp.wind : 0, hold = want > 0, W = water?.fight(dt, want), K = trick.fight(dt,
      W ? W.power : want, M.lift),
      rod1 = pull.haul(dt, inp, free, K.power), power = K.power * rod1.slow;   // 단추는 온 힘, 스틱은 돌리는 만큼
    M.time += dt; if (!asked && M.time > 0.7) { asked = true; io.say(ASK, 7); } M.reeling = hold; if (!hold && M.time > 1) rested = true;
      M.angle = hold && !inp.a ? inp.turn : null;
    M.pull = b.odd ? feelOf(M, soft, b, dt, hold) : pull.pulling(dt, b, hold || rod1.up > 0, hold);
    if (b.kind === 'guest' && !b.said && M.time > 65) { b.said = true; io.say('팔이 저리다. 이 줄은 조금도 지치지 않는다.'); }   // 안 끊으면 끝나지 않는 줄이 있다
    const fed = b.kind === 'guest' && M.time > 100; if (fed && !b.come) { b.come = true; io.say('줄이 스스로 감긴다. 저쪽에서 줄을 타고 온다. 지금 끊자!'); io.sfx('low'); }
    if (b.odd && !b.said && M.time > ODD.tell) { b.said = true; io.say(b.odd.first); }
    const away = fed || b.tells.includes('comes') ? -F.creep : pull.away(b) * (b.odd ? 0.25 : 1) + (W?.loose || 0),
      mix = (tense, loose, p = power) => loose + (tense - loose) * p;
    M.dist -= mix(F.reel * wind * (1 - 0.9 * Math.min(1, M.pull)), -away) * dt / M.heavy;
    if (hold) {
      click += dt * (1.2 - M.pull) * (0.3 + 0.7 * power);
      if (click > 0.1) { click = 0; io.sfx('reel', M.tension); }
    } else if (M.pull > 0.35 && (drag -= dt) <= 0) { drag = 0.05; io.sfx('drag', M.pull); }   // 줄이 풀려 나가는 소리
    if (fed) M.dist -= F.creep * dt;
    if (M.hide > 0) M.dist = Math.max(M.dist, 0.12);   // 숨어 있는 동안에는 줄을 타고 올라오지 못한다
    if (b.i === 0) M.mark = Math.max(M.mark, M.pull);
    if (b.near && M.time > 1.2 && M.pull > 0.4) { b.near = false; io.say('이 당김, 낯익다.'); }
    const more = (W?.pull || 0) + K.pull + rod1.load;
    // 당기는 동안 한 번도 안 놓으면 줄에 힘이 쌓여 점점 팽팽해진다. 한 번 놓아주면 도로 풀린다
    if (M.pull > 0.12) tug += dt; else if (tug) { piled = !hold ? 0 : tug > F.pile[1] ? piled + 1 : piled; tug = 0; }
    let goal = mix(F.hold + F.holdPull * tight * M.pull, F.free + F.freePull * M.pull, Math.min(1, power)) + more + (tug && hold ? piled * F.pile[0] : 0);
    if (M.slack > 0) goal = 0.02;   // 되돌아 달려오는 동안은 줄이 늘어져 있다
    M.tension += (goal - M.tension) * Math.min(1, (goal > M.tension ? rise * (1 - F.mercy[0] * torn) : F.fall) * dt);
    strain = M.tension >= Math.min(water?.limit ?? 1, trick.limit) ? strain + dt : 0;   // 끝까지 팽팽해져도 잠깐은 버틴다. 그사이 손을 떼면 산다
    creak = Math.max(0, creak - dt);
    if (M.tension < 0.3) M.taut = false; else if (M.tension > 0.48 && !M.taut) { M.taut = true; io.sfx('twang', M.tension); io.feel('taut');
      }   // 줄이 팅 하고 팽팽해진다
    if (M.tension > 0.78 && !creak) { creak = 0.25; io.sfx('creak', M.tension); }
    if (M.dist < 0.35 && (heart -= dt) <= 0) { heart = 0.45 + M.dist; io.sfx('heart'); }
    if (Math.floor(M.time * 25) !== Math.floor((M.time - dt) * 25)) M.trace.push([M.time, M.pull]);
    if (!place && day === 0 && M.n === 0 && b.i === 0 && b.s?.t < 1) M.tension = Math.min(M.tension, 0.95);   // 맨 처음 한 번은 손을 뗄 틈을 준다
    if (M.time > 1.5 && M.msg === LATE) M.msg = '';
    if (teach) M.msg = b.i > 5 || M.warn() ? '' : M.hop > 0 ? '뛴다! 대를 숙이자.' : M.pull > 0.1
      ? place ? '당긴다! 감기를 멈추고, 대를 세워 버티자.' : '당긴다! 감는 손을 떼자.'
      : inp.pad ? '쉰다. 왼쪽 스틱을 놓으며 오른쪽 스틱을 돌리고, 다시 당기자.'
        : place?.trick?.fish.includes(b.fish.id) && place.trick.kind === 'keep' ? '쉰다. 멈추지 말고 고르게 감자.' : place ? '쉰다. 대를 눕히면서 감고, 다시 세우자.' : '쉰다. 꾹 눌러 감자.';
    if (M.lift > 0.9) bag.pulled = (bag.pulled || 0) + dt;
    if (inp.bHit && free && M.cutOpen()) finish('cut');
    else if (strain > grace * (1 + F.mercy[1] * torn)) finish('snap');
    else if (M.dist <= 0) finish('land');
    else if (M.dist >= 1) { if (b.odd) M.dist = 0.98; else finish('gone'); }   // 못 낚을 것은 달아나지 않는다
  }
  // 놓아주기 전에: 머리를 물살 쪽으로 붙잡아 숨을 돌리게 한다. 꾹 누르거나 릴을 쥐고 있으면 된다
  function revive(dt, inp, free) {
    const held = free && (inp.a || inp.wind > 0.2 || inp.lift > 0.5), was = M.ease;
    M.ease = Math.max(0, was + (held ? dt : -dt * 0.4)); M.reeling = held;
    if (held && Math.floor(M.ease * 2.5) !== Math.floor(was * 2.5)) { io.sfx('bubble'); io.feel('nibble'); }
    if (M.ease < TRICK.revive) return;
    M.sub = 'after'; M.t = 0.6; M.ease = 0; M.reeling = false; M.sharp = true; M.msg = '천천히 꼬리를 젓더니, 깊은 물로 돌아갔다. 강이 답한다. 다음 물고기는 빨리, 크게 문다.';
    trick.shout(0, 'splash'); io.feel('land'); io.fx('tug', { amp: 1 }); settle();
  }
  M.unhaunt = () => { if (still()) settleDown({ M, place, water, settle, next: sign.next }); }; M.close = end; M.sense = sign.show;   // 함께 하는 밤(duo.js)이 쓴다
  M.canTrap = () => !!bag.set && (M.sub === 'ready' || M.sub === 'after') && !M.over && !M.visitor && M.hide === 0;
  M.trap = () => {   // 못 기다리고 밤에 건지면 물고기는 없다
    if (!M.canTrap()) return;
    const old = bag.set;
    bag.set = null; bag.trap = true;
    io.sfx('strike'); io.feel('trap'); io.fx('trapped');
    if (old.guest || rand() < TRAP.night) { M.msg = '통발에서 하얀 손이 나왔다! 뒤에 앉았다.' + seat(); io.sfx('climb'); settle(); return; }
    M.msg = '비어 있다. 아침까지 기다려야 했다.'; io.sfx('no');
  };
  M.canFeed = feed.open; M.watching = () => M.scene > 0 && M.scene < TRIP.show && M.sub === 'after' && M.t > 0;
  M.cutOpen = () => day > 0 || (taste ? M.bite?.kind === 'guest' && M.time > 2.5 : M.n >= 2);
  M.choose = (i) => { if (!M.watching() && (M.sub === 'ready' || M.sub === 'after') && !M.over && M.baits[i] > 0) { M.pick = i; M.chose = true;
    io.sfx('tick'); } };
  M.turn = (d) => { for (let k = 1; k < 4; k++) { const i = (M.pick + d * k + 4) % 4; if (M.baits[i] > 0) { M.choose(i); return; } } };
  M.step = () => `n${M.n}${M.sub}${M.visitor ? M.visitor.mode : ''}`;
  M.progress = () => 100 + M.kg;
  // 패드로 이어지는 떨림 [묵직한 모터, 잔떨림 모터]: 줄이 당기는 만큼, 감는 만큼, 터질 것 같은 만큼
  M.hum = () => {
    if (M.sub === 'fight' && M.hide === 0) {
      const near = Math.max(0, M.tension - 0.4) * 0.9 * (0.7 + 0.3 * Math.sin(M.time * 50)),
        tick = M.reeling ? 0.12 + 0.2 * Math.abs(Math.sin(M.angle == null ? M.time * 26 : M.angle * 3)) : 0;   // 스틱으로는 톱니가 걸리는 자리마다
      return [Math.min(1, M.pull * 0.8), Math.min(1, tick + near + M.pull * 0.15)];
    }
    if (M.visitor?.mode === 'peek') return [M.visitor.t % 0.9 < 0.12 || (M.visitor.t % 0.9 > 0.22 && M.visitor.t % 0.9 < 0.34) ? 0.6 : 0, 0];   // 심장 소리
    return null;
  };
  const stow = makeStow(M, io, bag, taste);
  M.tick = (dt, inp) => {
    M.bell = Math.max(0, M.bell - dt); if (M.freed) { M.freed += dt; if (story.truth) M.lights = Math.min(9, (M.freed - 1.5) * 1.8);
      }   // 까닭을 알고 보내 주면 물 건너 마을에 불이 하나씩 켜진다
    stow.tick(dt); if (M.nes) M.nes += dt; if (M.took) trick.splash(dt); if (M.scene) M.scene += dt; if (M.watcher) M.watcher += dt;
      if (M.meteor) M.meteor += dt;
    if (M.sub === 'hooked') { up.tick(dt, inp); return; }
    if (soon > 0 && (soon -= dt) <= 0 && M.sub === 'after' && !M.over && !M.visitor) show();
    if (M.seats && !beast && !M.over && (gasp -= dt) <= 0) { gasp = 10 - M.seats * 2; io.sfx('behind', M.seats); }   // 뒤에 앉은 것의 숨
    if (M.sub === 'climb' || M.sub === 'stare') {
      M.t -= dt;
      if (M.t > 0) return;
      M.msg = pending;
      if (M.sub === 'climb') M.msg += (beast ? '' : ' 뒤에 앉았다.') + (taste || M.last1 ? '' : seat()); if (taste && M.last.how === 'land') { M.seats = 1;
        io.sfx('scare');
        io.fx('seat'); }
      M.sub = 'after'; M.t = 0.4; settle(); sign.next();   // 손님 줄 뒤에도 물은 말해 준다
      return;
    }
    if (M.pass) M.pass.t += dt;
    if (M.over) {
      M.hide = Math.max(0, M.hide - dt / VISIT.hide); M.t -= dt; if (M.t <= 0 && inp.aHit) io.end(...M.over);
      return;
    }
    if (place?.hold && M.scene && !held) {   // 증기선이 선 동안에는 아무것도 누르지 않는다
      const moved = inp.aHit || inp.bHit || inp.cHit || inp.dir || inp.lift > 0.3 || inp.wind > 0.2;
      if (M.scene > 1 && moved) { held = true; M.scene = 99; M.t = 0.5; io.say('눈이 마주쳤다. 창문 하나가 비었다.'); io.sfx('stare'); io.shake();
        V.call('빈 창의 손님이 이쪽으로 걸어온다.', 3, '"아까 눈이 마주쳤지요." 텐트 앞에 서 있다.'); return; }
      if (M.scene > TRIP.show - 0.2) { held = true; io.say('창이 하나씩 꺼진다. 빈자리가 하나 있다. 내 밀짚모자가 걸려 있다.'); io.sfx('breath'); }
    }
    if (taste && (M.sub === 'ready' || M.sub === 'after')) {   // 저절로 다시 던져지고, 이상한 줄이 끝나면 아침이 된다
      gap += dt; const over = M.last?.kind === 'guest'; if (gap > FIRST.rest[!M.n ? 0 : over ? 2 : 1]) { if (over) io.tasted(M.last.how); else { gap = 0;
        cast(); } } return; }
    if (inp.cHit && !taste) { M.inside = !M.inside; io.sfx('tent'); io.feel('hide'); M.reeling = false; }   // 한 번 누르면 들어가고, 다시 누르면 나온다
    M.hide = Math.max(0, Math.min(1, M.hide + (M.inside ? dt : -dt) / VISIT.hide));
    V.tick(dt, M.hide > 0.9, M.sub === 'bite' || M.sub === 'fight' || M.sub === 'revive' || !!M.watching() || !!M.last1
      || (M.sub === 'wait' && M.bite.fish?.id === 'juin'));   // 넘긴 밤의 마지막 한 줄에는 아무도 새로 오지 않는다
    if (M.over) return;
    if (M.came === 1 && (M.sub === 'ready' || M.sub === 'after') && V.idle() && M.hide === 0) { M.came = 2; settle(); if (M.over) return; }
    const free = M.hide === 0; if (M.sub === 'ready' || M.sub === 'after') sign.tick(dt);
    M.lull = Math.max(0, Math.min(1, M.lull + (hunt && M.last1 && !M.over && /ready|after|wait/.test(M.sub) ? dt : -dt * 3)));   // 그놈을 기다리는 동안 물이 숨을 죽인다
    if (M.sub === 'wait' || M.sub === 'bite') float(dt, inp, free); else if (M.sub === 'fight') fight(dt, inp, free);
      else if (M.sub === 'revive') revive(dt, inp, free);
    else if (inp.bHit && feed.open()) feed.toss();
    else {
      M.t -= dt; if (M.watching() && !place.hold && M.scene > 2.5 && inp.aHit) M.t = 0;   // 다 보았으면 눌러서 넘긴다
      else if (inp.aHit && stow.skip()) { /* 들어 보이던 것을 바로 담거나 보낸다 */ }
      else if (inp.aHit && M.t <= 0 && free) { if (!place && day === 1 && M.n >= HOOKED.at && !(bag.odd?.me && bag.odd?.hook) && !M.over
      && !up.came && !M.visitor) up.start(); else if (M.pick >= 0) cast(); }   // 미끼 없이 손님을 기다리는 동안에는 던지지 못한다
    }
  };
  M.holds = () => (M.sub === 'after' ? stow.on : 0); M.tease = () => sign.tease(); M.see = () => Math.min(N.see[M.seats], water?.see ?? 99);
    M.warn = () => trick.warn || water?.hush > 0;
  M.gauge = () => (M.sub === 'hooked' ? up.gauge() : M.sub === 'revive' ? ['숨',
    Math.min(1, M.ease / TRICK.revive)] : (M.sub === 'fight' && (trick.gauge || water?.gauge)) || null);
  // 미끼 칸 위의 한 줄: 물이 하는 말. 미끼를 바꾸면 그 미끼의 말
  M.water = () => (M.chose ? '' : M.sign ? M.sign.say : sign.calm() ? (none() ? '물이 잠잠하다. 아무 미끼나 좋다.' : '물이 잠잠하다. 수상하다.') : '');
  M.bait = (i) => {
    if (!place) return BAITS[i];
    const b = { ...BAITS[i], name: baitName(place, i, BAITS[i].name) }; if (none()) return { ...b, name: i === 1 ? place.bait : b.name, line: QUIET.lure[i] };
    return i === 1 ? { ...b, name: place.bait, line: '이곳 물고기가 가장 좋아하는 미끼' }
      : i === 2 ? { ...b, line: '큰 놈이 온다. 이상한 것도 꼬인다' } : i === 3 && beast ? { ...b, line: '작은 물고기가 문다. 이상한 것은 안 문다' } : b;
  }; M.rain = () => water?.rain || 0;
  M.print = () => JSON.stringify([M.baits, day, place?.id]);
  return M;
}
