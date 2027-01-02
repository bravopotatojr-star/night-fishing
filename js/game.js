// 화면의 흐름(첫 화면, 낮, 밤, 사전, 끝)과 공통 상태. 놀이는 day.js와 night.js에 있다
import { lotsOf, packed } from './dough.js';
import { nightNo } from './moon.js';
import { FRIEND, friendOf } from './ghosts.js';
import { FEAST, feast, soon } from './almanac.js';
import { after, hintOf, mineOf, missed, owing, tideLine, tideOf } from './next.js';
import { ASKS, DAYS, FEEL, FIRST, FISH, freed, MIN_TEXT_MS, MS_PER_CHAR, NIGHT, PANEL_LOCK, SHAKE_SEC, SHOP, STARTS } from './rules.js';
import { rng } from './rng.js';
import { makeDay } from './day.js';
import { makeNight } from './night.js';
import { makeDive } from './dive.js';
import { makeDeep } from './deep.js';
import { STORY, ending } from './story.js';
import { makeTrip } from './trip.js';
import { makeVillage, TOWN } from './village.js';
import { makeLast } from './last.js';
import { PLACES, TRIP, wild } from './world.js';
import { worth } from './shop.js';
import { SAY } from './calm.js';

export function makeGame({ seed, at, sound, rumble, store, dark = () => 0.5, drawn = () => true }) {
  const saved = store.get();
  const bag = { fish: saved.fish || {}, helped: {}, asked: {}, bell: false, money: SHOP.start, bottles: 0, rod: {}, haul: [], tips: saved.tips || [],
    odd: saved.odd || {}, back: saved.back || {}, chat: saved.chat || {}, signs: saved.signs, quiet: !!saved.quiet,   // quiet: 여행에서는 귀신을 꺼 둔다
    trap: false, set: null, suit: false, follow: false, earned: 0, story: {} };
  const last = DAYS.length - 1, KEEP = ['helped', 'asked', 'bell', 'money', 'bottles', 'rod', 'haul', 'trap', 'set', 'suit', 'earned', 'story',
    'cake', 'beans', 'feed'];
  // 여행을 떠난 뒤에 네 밤을 다시 하면 그 날과 가방은 따로 적는다(again). 도장과 여행 가방은 그대로 남는다
  const part = () => {
    if (saved.world && saved.day > 0 && saved.day <= last) { saved.again = { day: saved.day, bag: saved.bag }; saved.day = 'end'; } }; part();
  const mid = (d) => (d > 0 && d <= last ? d : 0), due = () => mid(saved.day), redo = () => mid(saved.again?.day);   // 이어 할 날
  const S = { phase: 'title', at: null, day: 0, M: null, panel: null, cap: null, fails: 0, shake: 0, lock: 0, tries: 0, seed, bag,
    stories: saved.stories || {}, log: [], fx: [], freeze: 0, scroll: 0, ask: false };
  const inp = { a: false, b: false, c: false, dir: 0, aHit: false, bHit: false, cHit: false }, held = { left: false, right: false };
  let two = null;   // 함께 하는 동안 판의 단추를 받는 쪽(duo_ui.js)
  let brew = null, clock = 0, baits = null, bell = false, back = null, place = null, twice = false;   // place: 세계 여행에서 낚시하는 곳
  // 다른 기기에서 이어진 기록으로 갈아 끼운다. 첫 화면에서만 (account.js)
  function take(v) { for (const k of Object.keys(saved)) delete saved[k]; Object.assign(saved, v); Object.assign(bag, { fish: saved.fish || {},
    tips: saved.tips || [],
    odd: saved.odd || {}, back: saved.back || {}, chat: saved.chat || {}, signs: saved.signs, quiet: !!saved.quiet });
    S.stories = saved.stories || {}; part(); }
  const note = (type, o) => { if (S.log.length < 5000) S.log.push({ type, t: Math.round(clock * 1000), ...o }); };
  const pack = () => JSON.parse(JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, bag[k]]))));
  const keep = (where) => {
    Object.assign(saved, { fish: bag.fish, stories: S.stories, tips: bag.tips, odd: bag.odd, back: bag.back, chat: bag.chat, signs: bag.signs,
      quiet: bag.quiet });
    if (where != null && twice && where !== 'end') saved.again = { day: where, bag: pack() };
    else if (where != null) {
      if (twice) { bag.money += saved.bag?.money || 0; bag.rod = { ...saved.bag?.rod, ...bag.rod }; saved.again = null; }   // 다시 번 돈은 여행 가방에 보탠다
      saved.day = where; saved.bag = pack();
    }
    store.set(saved);
  };
  const io = {
    sfx: (name, v = 1) => { sound(name, v); note('sfx', { name }); },
    // 손맛 하나: 진동과 잠깐 멈춤이 함께 온다. long은 진동만 있는 휴대폰에서 울릴 시간
    feel(name, v = 1, long = 0) {
      const [ms, strong, weak, stop] = FEEL[name];
      rumble(ms, Math.min(1, strong * v), Math.min(1, weak * v), long); note('rumble', { ms });
      S.freeze = Math.max(S.freeze, stop);
    },
    fx: (name, o) => { if (S.fx.length < 40) S.fx.push({ name, ...o }); },   // 화면이 그릴 일
    learned: () => keep(),
    drawn,   // 손님의 그림이 와 있는가
    fail: () => { S.fails++; },
    shake: () => { S.shake = SHAKE_SEC; },
    say(text, least = 0) { hush('user'); S.cap = { text, shown: 0, left: Math.max(least * 1000, MIN_TEXT_MS, [...text].length * MS_PER_CHAR) / 1000 }; },
    caught(id, cm, gold) { const o = bag.fish[id] || [0, 0], n = (o[2] || 0) + (gold ? 1 : 0);   // 셋째 수는 금빛으로 낚은 횟수
      bag.fish[id] = n ? [o[0] + 1, Math.max(o[1], cm), n] : [o[0] + 1, Math.max(o[1], cm)];
      const L = saved.world?.lost, w = place && L?.[place.id]; if (w && w[0] === id && cm >= w[1]) delete L[place.id]; keep(); },
    topped() { saved.world.top = nightNo(); },
    lost(id, cm, saw) { const L = place && saved.world && (saved.world.lost ||= {});
      if (L && place.fish.some((f) => f.id === id) && !(L[place.id]?.[1] >= cm)) {
      L[place.id] = saw ? [id, cm, 1] : [id, cm]; keep(); } },
    next: night, end, home: title,
    tasted(how) {   // 첫 줄에서 고른 것이 그날 밤까지 남는다
      const sat = how === 'land'; saved.tasted = true; bag.follow = sat && 'first'; bag.gift = !sat; keep();
      show('clear', sat ? '그것이 뒤에 앉았다' : how === 'cut' ? '줄을 끊었다' : '그것이 줄을 놓았다',
        sat ? '돌아보지 않고 텐트까지 걸었다. 발소리가 하나 더 들렸다.' : '미끼가 그대로 떠올랐다. 줄 끝에 있던 것은 무엇이었을까?', '첫째 날로'); S.first = true; },
    chatted() { bag.chat.day = nightNo(); },
    recall() {   // 이름을 찾은 이들이 기억해 주는 것: 내가 만난 가장 큰 물고기, 가짓수, 떠나온 밤, 지난번 물
      const all = [...FISH, ...PLACES.flatMap((p) => p.fish)].filter((f) => bag.fish[f.id]?.[1]),
        f = all.sort((a, b) => bag.fish[b.id][1] - bag.fish[a.id][1])[0];
      const was = PLACES.find((p) => p.id === saved.world?.was); if (!f || !was || was === place) return null;
      return { top: f.name, cm: bag.fish[f.id][1], kinds: all.length, nights: saved.nights || 1,
        names: ['하나', '둘', '셋', '넷', '다섯', '여섯'][Object.keys(bag.back).length - 1],
        many: all.reduce((a, b) => (bag.fish[b.id][0] > bag.fish[a.id][0] ? b : a)).name, was: was.name };
    },
    last() { place = null; S.fx.length = 0; S.M = makeLast({ io, lord: saved.world.lord, back: bag.back ||= {}, odd: bag.odd }); S.phase = 'play';
      S.panel = null;
      S.lock = PANEL_LOCK;
      clear(); note('start', { at: S.at }); },
    finale(head, line) { saved.world.last = true; keep(); show('end', head, line, '다시 물가로'); },
    // 마을에 들어간다. 낚시는 마을 끝의 물가에서 시작한다
    enter(p, lines) { const b = [...TRIP.baits]; b[1] = TOWN.few; b[3] += saved.beans || 0; S.fx.length = 0;
      S.M = makeVillage({ io, bag, place: p, lines, baits: b, lots: [{ mix: TRIP.mix.map(Number), n: TRIP.lumps + (saved.extra || 0) }],
        known: !!saved.world.done[p.id], tidy: !!saved.world.tidy?.[p.id] }); S.lock = PANEL_LOCK; clear(); },
    tidied(p) { (saved.world.tidy ||= {})[p.id] = 1; keep(); },   // 한 번 치운 마을은 다시 와도 깨끗하다
    wallet() { if (!twice) saved.bag = pack(); keep(); },   // 여행하면서 산 것을 적는다
    depart(p, b, feed) { place = p; saved.nights = (saved.nights || 0) + 1; keep(); baits = [...b]; brew = feed;
      bell = true;
      S.tries = 0; night();
      note('start', { at: S.at }); },
    dive(day) { S.fx.length = 0; S.M = makeDive({ rand: rng(seed * 53 + S.day * 11), io, day: S.day }); S.M.from = day; clear(); },
    learn(n) { S.stories.village = Math.max(S.stories.village || 0, n); keep(); },   // 마을의 비밀: 1 들었다, 2 밝혔다
    risen() { bag.story.met = true; io.learn(1); end('clear', '물가에서 눈을 떴다. 바구니는 그대로 있다.'); },
    surface(dive) { S.fx.length = 0; S.M = dive.from; S.M.back(dive.got); keep(); clear(); },
  };
  io.unsay = (text) => { if (!text || S.cap?.text === text) hush('done'); };   // 그 말이 아직 떠 있으면 지운다. 말을 안 적으면 무엇이든
  function hush(by) { if (S.cap) note('text', { text: S.cap.text, ms: S.cap.shown * 1000, by }); S.cap = null; }
  function clear() { inp.a = inp.b = inp.c = inp.aHit = inp.bHit = inp.cHit = false; }
  function show(phase, head, line, ok) { hush('user'); S.phase = phase; S.panel = { head, line, ok }; S.lock = PANEL_LOCK; clear(); }
  // 같은 곳에 다시 가도 다른 밤이 되게, 곳과 몇 번째 여행인지를 함께 섞는다
  const tide = () => ({ ...(mineOf(PLACES, nightNo(), saved.world) || tideOf(PLACES.slice(0, Object.keys(saved.world?.done || {}).length + TRIP.open),
    nightNo())), friend: saved.quiet || saved.chat?.day === nightNo() ? '' : friendOf(saved.back, saved.chat) });
  const dice = () => rng(seed * 31 + S.day * 7 + S.tries * 977 + (place ? (PLACES.indexOf(place) + 1) * 7919 + saved.nights * 104729 : 0));
  function begin(i) {
    place = null; S.day = i; S.at = STARTS.filter((s) => s.day <= i).at(-1).id; S.tries = 0;
    S.fx.length = 0;
    S.M = makeDay({ rand: dice(), io, day: i, bag });
    note('start', { at: S.at });
    S.phase = 'play'; S.panel = null; clear();
  }
  function night() {
    let gave = false;
    if (!baits) { baits = [...S.M.baits]; bell = bag.bell;   // 첫 밤을 미끼 한둘로 맞아 배울 새도 없이 지는 일은 없게 한다
      const few = place || S.day ? 0 : FIRST.least - baits.reduce((a, b) => a + b, 0); if (few > 0) { baits[0] += few; gave = true; } }
    const day1 = place && feast(); if (day1) { (saved.world.cal ||= {})[day1] = nightNo(); if (day1 === 'long' && !S.tries) baits[3] += 3; }   // 달력의 밤
    if (place) bag.feed = brew && JSON.parse(JSON.stringify(brew));
    bag.bell = bell;   // 다시 할 때 쓴 방울도 돌려준다
    S.fx.length = 0;
    S.M = makeNight({ rand: dice(), io, day: S.day, bag, baits, dark: dark(), place, seen: !!(place && saved.world?.done[place.id]), tries: S.tries,
      stamps: Object.keys(saved.world?.done || {}).length, kept: S.tries ? S.kept : 0, ...(place && tide().place === place ? { tide: tide().fish.id,
        friend: tide().friend, hunt: !!tide().cm } : {}), feast: day1 || '',
      top: !!place && (!!day1 || tide().place === place) && saved.world.top !== nightNo(), lost: place && saved.world?.lost?.[place.id] });
    S.phase = 'play'; S.panel = null; S.lock = PANEL_LOCK; clear(); if (gave) io.say('상점 아저씨가 지렁이를 조금 챙겨 주었다.');
  }
  function end(how, line) {
    for (const k of Object.keys(ASKS)) if (bag.helped[k]) S.stories[k] = true;
    if (how === 'over') {
      if (bag.follow === 'first') bag.follow = false;   // 첫 줄의 벌은 한 번뿐이다
      S.kept = Math.min(5, Math.floor(S.M.kg / 3));   // 잡은 것의 셋에 하나는 통에 남는다
      const short = NIGHT.retryBaits - baits.reduce((a, b) => a + b, 0);
      if (short > 0) baits[0] += short;   // 미끼가 모자라 못 깨는 일은 없게 한다
      show('over', '밤을 넘기지 못했다', line + (S.kept ? ` 통에 물고기 ${S.kept}칸이 남아 있다.` : '') + (short > 0 ? ' 지렁이를 조금 더 챙겼다.' : ''),
        S.kept ? `${S.kept}칸부터 다시` : '이 밤 다시'); S.panel.map = !!place; return;
    }
    if (place) { stamp(line); return; }
    if (S.M.baits) { bag.beans = S.M.baits[3]; bag.feed = packed(lotsOf(S.M.feed)); }   // 쓰고 남은 팥알과 떡밥은 챙긴다
    if (S.day === STORY.drag && !bag.story.met) { S.fx.length = 0; S.M = makeDeep({ io, day: S.day, haul: S.M.haul }); clear(); return; }
    baits = null; bag.haul.push(...S.M.haul.filter(([id]) => !freed(id))); bag.follow = false;
    if (S.day < last) { keep(S.day + 1); show('clear', '아침이 왔다',
      line + (S.day || !S.M.baits.some((n) => n > 0) ? '' : bag.beans || bag.feed ? ' 지렁이와 열매는 물고기에게 주고, 팥알과 떡밥은 챙겼다.' : ' 남은 미끼는 물고기에게 뿌려 주었다.'),
        `${DAYS[S.day + 1]}로`);
        S.panel.next = after(bag, null, S.day).trim(); } else {
      const [head, tale] = ending(bag.story, Object.keys(ASKS).filter((k) => bag.helped[k]).length);
      if (saved.world) Object.assign(saved.world, { lord: bag.story.lord || null, last: false });   // 네 밤을 다시 하면 마지막 끝도 다시 정해진다
      saved.beans = Math.min(TRIP.hold[0], Math.max(saved.beans || 0, bag.beans || 0)); saved.extra = Math.min(TRIP.hold[1], Math.max(saved.extra || 0,
        bag.feed?.n || 0));
      keep('end'); show('end', head, `${tale} (모두 ${bag.earned}냥을 벌었다)`, '그런데…'); S.panel.more = true;
    }
  }
  // 넷째 날을 끝낸 뒤: 강태공이 되겠다며 세계로 떠난다. 도장은 저장에 남는다
  const roam = () => !!saved.world || saved.day === 'end';
  function travel(from) {
    saved.world ||= { done: {} }; if (saved.world.lord === undefined) saved.world.lord = bag.story.lord || null; place = null; baits = null;
    Object.assign(bag, { set: null, follow: false, cake: 0, suit: false }); S.day = DAYS.length - 1; S.at = STARTS.at(-1).id;
    S.fx.length = 0; S.M = makeTrip({ io, world: saved.world, first: !saved.world.vowed, wet: bag.story.lord === 'took',
      seen: (id) => bag.fish[id], bag, tide: tide(), dark: dark(), from, feast: FEAST[feast()]?.[1], soon: soon() });
    S.phase = 'play'; S.panel = null; S.lock = PANEL_LOCK; clear();
  }
  // 여행에서 간직한 물고기는 상점 아저씨가 사고, 그 돈으로 다음 물의 떡밥을 저절로 더 싼다
  function sell() {
    const kept = S.M.haul.filter(([id]) => wild(id) && !wild(id).free), purse = saved.bag || bag, cost = TRIP.more[0],
      left = Math.min(TRIP.hold[1], S.M.feed.n);
    saved.beans = Math.min(TRIP.hold[0], S.M.baits[3]); saved.extra = left;   // 쓰고 남은 팥알과 떡밥도 다음 물로 가져간다
    const most = Math.min(TRIP.more[1], TRIP.hold[1] - left); if (!kept.length) return ''; const pay = kept.reduce((a, q) => a + worth(q),
      0), n = Math.min(most, Math.floor(((purse.money || 0) + pay) / cost));
    purse.money = (purse.money || 0) + pay - n * cost; if (!twice) bag.money = purse.money; saved.extra = left + n;
    return n ? ` 물고기를 팔아 다음 물의 떡밥을 ${n}덩이 더 쌌다.` : ` 물고기를 ${pay}냥에 팔았다.`;
  }
  function stamp(line) {
    const done = saved.world.done; baits = null;
    done[place.id] = Math.max(done[place.id] || 0, S.M.kg); saved.world.was = place.id; const sold = sell(); keep();
    show('clear', `${place.name} 도장을 찍었다`, line + sold, '세계 지도로'); S.panel.next = missed(saved.world, place) || after(bag, place).trim();
  }
  function title() { hush('user'); two = null; S.bag = bag; S.phase = 'title'; S.at = null; S.M = null; place = null; S.panel = null; S.ask = false;
    S.lock = PANEL_LOCK; }
  // 함께 하는 밤의 문. 가방을 따로 써서 날과 돈은 그대로다. 사전만 함께 채운다
  const pair = {
    show(who, phase, head, line, ok, no) { two = who; show(phase, head, line, ok); S.panel.no = no; },
    open(who, water, salt, tries) {   // who.io: 부드럽게 바꾼 소리와 떨림
      const P = purse(); two = who; place = null;
      S.bag = who.bag = { signs: { nod: 1 }, fish: bag.fish, odd: bag.odd, back: bag.back, tips: bag.tips, money: P.money || 0, rod: { ...P.rod },
        cake: P.cake || 0,
        bottles: 0, haul: [], helped: {}, asked: {}, bell: false, story: {}, feed: null, set: null };
      S.day = S.tries = 0; S.fx.length = 0; hush('user');
      const at = Object.create(who.io(io), { wallet: { value: count }, tidied: { value(p) { if (saved.world) io.tidied(p); } } });
      S.M = makeNight({ rand: rng(salt), io: at, day: 0, bag: S.bag, baits: [...TRIP.baits], dark: 0.5, place: water, tries });   // 달이 없는 날에도 찾아오는 이가 없다
      S.phase = 'play'; S.panel = null; S.lock = PANEL_LOCK; clear(); note('start', { at: S.at }); return at;
    },
    // 동틀 녘: 간직한 물고기를 팔고, 여행 중이면 같은 기준으로 도장을 찍는다. mine: [이름, 길이]
    dawn(id, mine) {
      const p = PLACES.find((q) => q.id === id), kept = mine.filter(([f]) => wild(f) && !wild(f).free), pay = kept.reduce((a, q) => a + worth(q), 0),
        kg = mine.reduce((a, [f]) => a + (wild(f)?.kg || 0), 0), new1 = saved.world && kg >= p.need && !saved.world.done[id];
      if (saved.world && kg >= p.need) saved.world.done[id] = Math.max(saved.world.done[id] || 0, kg); S.bag.money += pay; count();
      return (pay ? ` 물고기를 ${pay}냥에 팔았다.` : '') + (new1 ? ` ${p.name} 도장을 찍었다.` : '');
    },
    home: title,
  };
  // 함께 하기의 지갑: 세계를 여행하는 중이면 여행 가방을 같이 쓴다. 아직 첫 호수의 네 밤이면 그 이야기의 돈과 섞이지 않게 따로 둔다
  const purse = () => (saved.world ? (saved.bag ||= pack()) : (saved.duo ||= { money: SHOP.start, rod: {}, cake: 0 }));
  function count() { const P = purse(), { money, rod, cake } = S.bag; Object.assign(P, { money, rod: { ...rod }, cake });
    if (saved.world && !twice) Object.assign(bag, { money, rod: { ...rod }, cake }); keep(); }
  function fresh(from) {
    twice = roam(); const old = twice ? saved.again?.bag : saved.bag, b = from && old ? JSON.parse(JSON.stringify(old)) : {}; S.ask = false;
    Object.assign(bag, { helped: {}, asked: {}, bell: false, money: SHOP.start, bottles: 0, rod: {}, haul: [], trap: false, set: null, suit: false,
      earned: 0, follow: false, story: {}, cake: 0, beans: 0, feed: null }, b); baits = null;
    if (!from && !saved.tasted && !roam()) { S.day = 0; S.at = STARTS[0].id; S.tries = 1; S.fx.length = 0;
      S.M = makeNight({ rand: dice(), io, day: 0, bag, baits: FIRST.baits, dark: 0.5, tries: 1, taste: true }); S.phase = 'play'; S.panel = null; clear();
        note('start', { at: S.at }); return; }
    begin(from);
  }
  S.canGoOn = () => due() > 0 || roam();
  S.goOn = () => (due() ? `혼자 이어 하기 (${DAYS[due()]})` : roam() ? '혼자 낚시 여행' : '혼자 하기');
  S.anew = () => (S.ask ? (roam() ? '그래, 네 밤 다시' : '그래, 처음부터') : !roam() ? '처음부터' : redo() ? `첫 호수 이어 하기 (${DAYS[redo()]})` : '첫 호수의 네 밤 다시');
  S.travels = roam;
  S.was = () => {   // 첫 화면의 한마디: 지난번 물에서 아직 모르는 것, 돌려줄 것, 오늘 밤의 물때 차례로
    if (!roam() || due()) return '';
    const p = PLACES.find((q) => q.id === saved.world?.was), h = p && hintOf(saved, p);
    if (S.stampsAll() && !saved.world.last) return '찍은 적 없는 점이 하나 젖어 있다. 처음 그 호수다.';
    const c = feast();
    if (c) return `오늘 밤: ${FEAST[c][0]}. 한 해에 며칠 오지 않는 밤이다. 달력의 밤 ${Object.keys(saved.world?.cal || {}).length}/${Object.keys(FEAST).length}`;
    const T = tide(), m = !T.cm && missed(saved.world, p);
      return m || (T.cm ? tideLine(T, T.friend && ' ' + FRIEND[T.friend].there) : '') || (h ? `지난번 물: ${p.name}. 아직 모르는 것: ${h}` : (!saved.quiet &&
        owing(saved))
      || tideLine(T, T.friend && ' ' + FRIEND[T.friend].there));
  };
  S.stampsAll = () => Object.keys(saved.world?.done || {}).length >= PLACES.length;
  S.world = () => saved.world || { done: {} };
  function confirm() {
    if (S.lock > 0) return;
    io.sfx('tick');
    S.ask = false; if (two && S.phase !== 'book') { two.ok(); return; }
    if (S.phase === 'title' && !due() && roam()) { twice = false; Object.assign(bag, JSON.parse(JSON.stringify(saved.bag || {}))); travel(true); }
    else if (S.phase === 'title') fresh(due());
    else if (S.phase === 'over') { S.tries++; night(); note('start', { at: S.at }); }
    else if (S.phase === 'clear') { if (place) travel(); else if (S.first) { S.first = false; begin(0); } else begin(S.day + 1); }
    else if (S.phase === 'end') travel();
    else if (S.phase === 'book') book();
  }
  // 사전과 요술 바구니는 한 권이다. leaf가 펼친 쪽
  function book(leaf = 'book') {
    if (S.phase === 'book') { S.phase = back.phase; S.panel = back.panel; back = null; S.lock = PANEL_LOCK; return; }
    if (S.phase === 'play' && S.M.kind === 'night' && S.M.sub !== 'ready' && S.M.sub !== 'after') return;   // 줄을 잡고는 못 본다
    if (S.M?.visitor || S.M?.shop || S.M?.kind === 'dive' || S.M?.kind === 'deep' || (S.M?.kind === 'trip' && S.M.sub !== 'town') || S.M?.talk) return;
    S.scroll = 0; S.leaf = leaf;
    back = { phase: S.phase, panel: S.panel };
    S.phase = 'book'; S.panel = null; S.lock = PANEL_LOCK; clear(); io.sfx('page');
  }
  // k: a(큰 단추) b(끊기) c(텐트) left right ok book again bait0~2
  function press(k, down) {
    if (k === 'left' || k === 'right') { held[k] = down; inp.dir = (held.right ? 1 : 0) - (held.left ? 1 : 0); }
    if (k === 'book' || k === 'bag') { if (down) book(k); return; }
    if (S.phase === 'book' && S.M && ['leaf', 'left', 'right'].includes(k)) { if (down) { S.leaf = S.leaf === 'bag' ? 'book' : 'bag'; S.scroll = 0;
      io.sfx('page'); } return; }
    if (S.phase === 'play' && S.M.shop && down) { S.M.shop.key(k); return; }
    if (S.phase === 'book' && down) { if (k === 'up' || k === 'down') S.scroll += k === 'up' ? -1 : 1; else if (k === 'c') book(); }
    if (k === 'down') { if (down && S.phase === 'play' && S.M.sub === 'fight') return; k = 'c'; }   // 싸울 때 ↓는 대 눕히기다. 텐트는 C
    if (k === 'trap') { if (down && S.phase === 'play' && S.M.kind === 'night') S.M.trap(); return; }
    if (S.phase === 'play') {
      const M = S.M;
      if (down && M.kind === 'night') { if (k.startsWith('bait')) M.choose(+k[4]); else if (k === 'left') M.turn(-1); else if (k === 'right') M.turn(1); }
      if (k === 'ok') k = 'a';
      if (k !== 'a' && k !== 'b' && k !== 'c') return;
      if (down && !inp[k]) inp[k + 'Hit'] = true;
      inp[k] = down;
      return;
    }
    if (!down) return;
    if (two && S.phase !== 'book' && (k === 'b' || k === 'c' || k === 'again')) { if (S.lock <= 0) { io.sfx('tick'); two.no(); } return; }
    if (k === 'b' && (S.canGoOn() || S.panel?.map)) k = 'again';
    if (k === 'again' && S.phase === 'over' && S.panel.map && S.lock <= 0) { io.sfx('page'); travel(); return; }
    if (k === 'again' && S.phase === 'title' && S.lock <= 0) {   // 지금까지 한 것을 덮을 때는 한 번 묻는다
      io.sfx('tick'); if (roam() && redo()) fresh(redo()); else if (S.ask || !S.canGoOn()) fresh(0); else { S.ask = true; S.lock = PANEL_LOCK; } return; }
    if (k === 'ok' || k === 'a') confirm();
  }
  // 패드: 오른쪽 스틱으로 릴을 돌리고, 왼쪽 스틱으로 낚싯대를 당긴다
  function crank(wind, turn, pad, lift = 0) { inp.wind = wind; inp.turn = turn; inp.pad = pad; inp.lift = lift; }
  function letGo() { inp.a = inp.b = inp.c = false; inp.wind = inp.lift = 0; held.left = held.right = false; inp.dir = 0; }
  function tick(dt) {
    clock += dt;
    S.shake = Math.max(0, S.shake - dt);   // 떨림을 줄이는 곳은 여기 하나뿐
    S.lock = Math.max(0, S.lock - dt);
    if (S.phase !== 'play') return;
    if (S.freeze > 0) { S.freeze -= dt; return; }   // 맞는 순간 잠깐 멈춘다. 누른 것은 잊지 않는다
    if (S.cap) { S.cap.shown += dt; if (S.cap.shown > S.cap.left) hush('auto'); }
    const M = S.M, t = M.t; M.tick(dt, inp);
    if (S.hold && S.hold === M.kind + (M.sub || '')) M.t = t;   // 배우는 동안에는 해 볼 때까지 기다려 준다
    inp.aHit = inp.bHit = inp.cHit = false;
  }
  const i = STARTS.findIndex((s) => s.id === at);
  if (i > 0) { bag.haul = SHOP.sample.map((h) => [...h]); bag.set = { day: STARTS[i].day - 1, guest: false }; bag.money += SHOP.suit.price; }
  if (at === 'w1') { (saved.world ||= { done: {} }).vowed = false; travel(); note('start', { at }); } else if (i >= 0) begin(STARTS[i].day);
  // 멈춤 메뉴에서: 하던 밤을 두고 세계 지도로
  const back2map = () => { io.sfx('page'); twice = false; Object.assign(bag, JSON.parse(JSON.stringify(saved.bag || {}))); travel(); };
  // 여행 중 귀신 켜고 끄기. 하던 밤에도 바로 듣는다. 첫 호수의 이야기는 그대로다
  const quiet = () => { bag.quiet = !bag.quiet; keep(); S.M?.unhaunt?.(); if (S.phase === 'play') io.say(SAY[bag.quiet ? 1 : 0]); };
  return { S, pair, quiet, take, title: () => (S.phase === 'title' && !S.ask) || S.phase === 'pair', home: title, roam: back2map, inp, press, crank,
    letGo, tick, saved: () => (saved.day == null ? null : String(saved.day)) };
}
const KEY = 'night-fishing';
export const browserStore = {
  get: () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
  set: (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저 */ } },
};
