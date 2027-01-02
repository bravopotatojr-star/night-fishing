// 글자와 단추: 상태를 읽어 화면의 글자판에 옮긴다. 물고기 사전도 여기서 만든다
import { givenTo } from './ghosts.js';
import { hourWord } from './sky.js';
import { MINE, ODDS } from './odd.js';
import { isGrand } from './next.js';
import { ease } from './ease.js';
import { held, LORE } from './creel.js';
import { thing } from './draw_odd.js';
import { lureName, lureOn } from './lures.js';
import { LANGS, lang, onLang, setLang, sweep, t } from './lang.js';
import * as sound from './sound.js';
import { fetchVoice, utter } from './voice.js';
import { TONGUE } from './tongue.js';
import { ASKS, BAITS, DAYS, FISH, SEATS_MAX, TIPS } from './rules.js';
import { has, hear, missed, shown, swim, wide } from './art.js';
import { wear } from './stage.js';
import './logo.js';
import { put as paint } from './shapes.js';
import { VILLAGE } from './story.js';
import { NESSIE, PLACES, WILD } from './world.js';
import { MARK } from './draw_world.js';
import { layout } from './draw_map.js';

const tr = t, $ = (id) => document.getElementById(id), put = (id, s0) => { const e = $(id), s = t(s0); if (e.textContent !== s) e.textContent = s; };
const see = (id, on, how = 'block') => { const v = on ? how : 'none', e = $(id); if (e.style.display !== v) e.style.display = v; };
const DARK = '#2b2622';   // 아직 모르는 것은 그림자만
const USE = { worm: '파기', berry: '흔들기', fly: '잡기', shop: '들르기', dive: '잠수', trap: '통발', npc: '말 걸기', shoe: '줍기', dock: '낚시',
  clue: '살펴보기', bowl: '떡밥', man: '말 걸기', kin: '말 걸기', catch: '줍기', stall: '들르기', shore: '낚시', lamp: '켜기', mate: '짝!' };
const KNEAD = { pour: '물 붓기', knead: '누르기' };

// 말하는 이의 얼굴과 상점 물건의 그림
const FACES = { [ASKS.shoe.name]: 'child', [ASKS.spoon.name]: 'grandpa', '상점 아저씨': 'keeper', '뱃사공 귀신': 'boatman', 나: 'hero', 아버지: 'dad' };
const GOODS = { sell: 'coins', tip: 'scroll', trap: 'tong', suit: 'helmet', leave: 'door', home: 'tent', tip1: 'tipper', line: 'spool', reel: 'reel',
  knead: 'tub', cake: 'oilcake', ...MARK }, BAIT = ['worm', 'berry', 'firefly', 'redbean', 'oilcake'];

export function makePanels() {
  let open = false, scroll = 0, face = '';
  let ring = -1;
  const label = () => { for (const id of ['mute', 'mute2']) put(id, sound.isOn() ? '소리 끄기' : '소리 켜기'); };
  label();
  const hush = () => { sound.flip(); label(); };
  for (const id of ['mute', 'mute2']) $(id).addEventListener('click', (e) => { if (e.detail) hush(); });
  const speech = () => { for (const id of ['tongue', 'tongue2']) $(id).textContent = `Language: ${LANGS.find((q) => q[0] === lang())[1]}`; };
  for (const id of ['tongue', 'tongue2']) $(id).addEventListener('click', () => { const i = LANGS.findIndex((q) => q[0] === lang());
    setLang(LANGS[(i + 1) % LANGS.length][0]); });
  onLang(() => { sweep(); label(); speech(); open = false; document.title = t('밤낚시'); }); speech();
  function pic(draw, n = 1) {
    const c = document.createElement('canvas'); c.width = 264 * n; c.height = 140 * n;
    const g = c.getContext('2d'), go = () => {   // 그림 장이 아직 안 와서 비었으면, 장이 하나 풀릴 때마다 그 칸만 다시 그린다
      const was = missed(); g.setTransform(2 * n, 0, 0, 2 * n, 0, 0); g.clearRect(0, 0, 132, 70); g.imageSmoothingQuality = 'high'; draw(g);
      c.late = missed() > was ? go : null; }; go(); return c;
  }
  function card(got, name, line, draw, big, gold, n = 1) {
    const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p');
    d.className = got ? 'card' + (big ? ' grand' : '') + (gold ? ' gold' : '') : 'card none'; b.textContent = got ? t(name) : '？？？'; p.textContent = t(line);
    d.append(pic(draw, n), b, p); if (n > 1) d.classList.add('long');
    if (got) d.addEventListener('click', () => d.firstChild.replaceWith(pic(draw, d.classList.toggle('zoom') ? 3 : n)));   // 누르면 크게 본다
    return d;
  }
  // 지금 가진 물고기. 사람보다 긴 놈은 두 칸에 크게 그린다
  function fillBag(S) {
    const list = held(S), all = list.reduce((a, q) => a + q.price, 0), lore = card(true, '', LORE, magic);
    lore.classList.add('lore');
    put('bookHead', !list.length ? '요술 바구니 · 비어 있다' : all ? `요술 바구니 · ${list.length}마리 · 팔면 ${all}냥` : `요술 바구니 · ${list.length}마리`);
    $('cards').replaceChildren(lore, ...list.map((q) => { const long = q.cm >= 100;
      const d = card(true, q.f.name, q.price ? `${q.cm}cm · ${q.f.kg}칸 · ${q.price}냥` : `${q.cm}cm · ${q.f.kg}칸`,
        (g) => still(g, q.id, Math.min(124, 44 + Math.sqrt(q.cm) * 7)), isGrand(q.f, [0, q.cm]), false, long ? 2 : 1);
      if (q.tonight) { const i = document.createElement('i'); i.textContent = t('오늘 밤'); d.append(i); } return d; }));
  }
  function fill(S) {
    put('leaf', S.leaf === 'bag' ? '사전 보기' : '바구니 보기'); see('leaf', S.M, ''); see('pair2', S.leaf !== 'bag', 'flex'); if (S.leaf === 'bag') { fillBag(S);
      return; }
    const town = S.stories.village || 0, met = Object.keys(ASKS).filter((k) => S.stories[k] || S.bag.helped[k]);
    const all = [...FISH, ...WILD], n = all.filter((f) => S.bag.fish[f.id]).length, mark = Object.keys(S.world().done).length,
      tales = Object.keys(ASKS).length + 1;
    const gold = all.filter((f) => S.bag.fish[f.id]?.[2]).length, odds = [...ODDS, ...MINE], rare = odds.filter((o) => S.bag.odd[o.id]).length,
      told = met.length + (town ? 1 : 0), tips = S.bag.tips.length;
    put('bookHead', `${t(`물고기 사전 ${n}/${all.length} · 금빛 ${gold} · 도장 ${mark}/${PLACES.length}`)} · ${
      t(`별난 것 ${rare}/${odds.length} · 사연 ${told}/${tales} · 팁 ${tips}/${TIPS.length}`)}`);
    $('cards').replaceChildren(
      ...FISH.map((f) => {
        const o = S.bag.fish[f.id], bait = BAITS.find((b) => b.id === f.bait)?.name;
        const only = f.big ? '반딧불이를 넣은 떡밥에만 문다.' : f.rare ? `깻묵을 넣은 떡밥에만 문다.${f.deep ? ' 깊은 물속에도 산다.' : ''}` : '',
          hint = f.hint || (only ? `${only}${f.rod ?? f.day ? ` ${DAYS[f.rod ?? f.day]}부터 나온다.` : ''}` : bait ? `${bait}를 좋아한다.${f.day ? ` ${
          DAYS[f.day]}부터 나온다.` : ''}` : '깊은 물속에 산다. 잠수복이 있어야 한다.');
        return card(!!o, f.name, o ? (isGrand(f, o) ? '큰 놈! ' : '') + `${o[0]}마리 · 가장 큰 것 ${o[1]}cm · ${f.kg}칸${o[2] ? ' · 금빛' : ''}` : hint,
          (g) => still(g, f.id, f.big ? 122 : Math.min(116,
          62 + f.size * 4), !o), isGrand(f, o), o?.[2]);
      }),
      ...WILD.map((f) => {
        const o = S.bag.fish[f.id];
        return card(!!o, f.name, o ? (isGrand(f, o) ? '큰 놈! ' : '') + `${f.place} · ${o[0]}마리 · 가장 큰 것 ${o[1]}cm${o[2] ? ' · 금빛' : ''}` :
          `${f.place}에 산다.${f.big ? ' 떡밥에만 문다.' : ''}`,
          (g) => still(g, f.id, Math.min(122, 62 + f.size * 3), !o), isGrand(f, o), o?.[2]);
      }),
      card(!!S.bag.fish.nessie, NESSIE.name, S.bag.fish.nessie ? `네스호에 산다. ${S.bag.fish.nessie[0]}번 만났다. 길이는 재지 못했다.`
        : '네스호의 큰 그림자. 줄이 느리고 크게 당기면 버텨 보자.', (g) => paint(g, 'nes', 66, 69, 66, { tone: S.bag.fish.nessie ? null : DARK })),
      ...[...ODDS, ...MINE].map((o) => { const on = !!S.bag.odd[o.id], at = PLACES.find((p) => p.id === o.at)?.name || (o.at >= 0 ? '첫 호수' : '어디선가');
        const to = on && givenTo(S.bag, o.id); return card(on, o.name, to ? `${to}에게 돌려주었다.` : on ? o.book : `${t(at)} · ${t(o.hint)}`,
          (g) => thing(g, o.id, 66, 35, 60, { tone: on ? null : DARK })); }),
      ...Object.keys(ASKS).map((k) => card(met.includes(k), ASKS[k].name, met.includes(k) ? ASKS[k].book : '아직 사연을 모른다. 낮에 물가를 살펴보자.', (g) => paint(g,
        k === 'shoe' ? 'child' : 'grandpa', 66, 68, 64, { tone: met.includes(k) ? null : DARK }))),
      card(town > 0, VILLAGE.name, town > 1 ? VILLAGE.all : town ? VILLAGE.some : VILLAGE.none, (g) => house(g, town)),
      ...TIPS.map((q, i) => { const on = S.bag.tips.includes(i); return card(on, q.name, on ? q.text : '상점 아저씨가 알려 준다.', (g) => keeper(g, on)); }),
    );
  }
  function magic(g) {   // 도깨비불이 도는 바구니
    const q = g.createRadialGradient(66, 26, 4, 66, 30, 62); q.addColorStop(0, '#58d6a8cc'); q.addColorStop(1, '#58d6a800'); g.fillStyle = q;
      g.fillRect(0, 0, 132, 70);
    paint(g, 'basket', 66, 68, 52); for (const [x, y, r] of [[40, 14, 2.4], [56, 6, 1.8], [72, 11, 2.8], [90, 5, 1.7], [98, 20, 2.2]]) {
      g.fillStyle = '#1f9a74'; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.fill(); g.fillStyle = '#e9fff4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }
  function still(g, id, w, dark) {   // 넙치는 눈이 오른쪽에 있는 물고기라 머리를 오른쪽에 두어야 등이 위다
    const q = Math.min(w, 62 * wide(id)); if (id === 'neopchi') { g.translate(132, 72); g.rotate(Math.PI); }
    swim(g, id, 66, 36, q, 0, { tone: dark ? DARK : null }); }
  function house(g, n) {
    paint(g, 'house2', 34, 68, 46, { tone: n ? null : DARK }); paint(g, n > 1 ? 'spring' : 'house1', 84, 70, 60, { tone: n ? null : DARK });
  }
  function keeper(g, on) { paint(g, 'keeper', 66, 68, 64, { tone: on ? null : DARK }); }
  function icon(n) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 104; g.imageSmoothingQuality = 'high';
    const h = Math.min(100, 100 / wide(n)); paint(g, n, 52, 52, h, { ay: 0.5 }); return c;
  }
  function speak(name, to) {   // 말하는 이가 바뀔 때만 얼굴을 다시 그린다
    if (face === name) return;
    const man = to && name === to.who && wear(to, 'man'), own = man && has(man), n = FACES[name] || (own ? man : to && MARK[to.id]), c = $('face'),
      g = c.getContext('2d');
    see('face', n); if (!n || shown(n)) face = name; if (!n) return;   // 그곳의 장이 아직 안 풀렸으면 다음에 다시 그린다
    g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, 176, 176); if (own) { paint(g, n, 88, 4, 262, { ay: 0 }); return;
      } const h = Math.min(168, 168 / wide(n)); paint(g, n, 88, 88, h, { ay: 0.5 });
  }
  // 세계 지도: 단추는 지도 위의 핀 자리에 보이지 않게 놓이고, 고른 곳은 아래 쪽지에 적힌다
  let charted = false, door = null;
  // 나가기는 물건 칸에서 빼어 창 오른쪽 위에 따로 둔다
  const exit = (e) => { if (door === e) return; if (door) { door.className = ''; for (let i = 0; i < 13; i++) $('goods').append($('buy' + i)); }
    door = e; if (e) $('shopTop').append(e); };
  function pins(W) {
    const list = W.items(), n = list.length - 1, L = layout(innerWidth, innerHeight, W.sel, n > PLACES.length);
    put('shopName', W.name); put('purse', W.purse()); put('shopLine', W.line);
    for (let i = 0; i < 13; i++) { see('buy' + i, i <= n, ''); if (i > n) continue;
      const e = $('buy' + i), o = list[i], out = i === n, q = L.spots[i], s = o.name + (o.state || '') + lang();
      if (e.dataset.s !== s) { e.dataset.s = s; e.replaceChildren(out ? t(o.name) : ''); e.setAttribute('aria-label', `${t(o.name)} ${t(o.state || '')}`);
        e.className = out ? 'exit' : 'spot'; }
      if (!out) { const x = `${Math.round(q.x)}px`, y = `${Math.round(q.y)}px`; if (e.style.left !== x) e.style.left = x;
        if (e.style.top !== y) e.style.top = y; }
      else if (e.style.left) e.style.left = e.style.top = ''; }
  }
  function shop(M, bag) {
    const far = M.sub === 'map'; if ($('shop').classList.toggle('chart', far) !== charted) { charted = far; exit(null); for (let i = 0; i < 13; i++) {
      const e = $('buy' + i); e.dataset.s = e.style.left = e.style.top = ''; e.className = ''; e.removeAttribute('aria-label'); } }
    if (far) { pins(M.shop); return; }
    M.shop.cols = innerHeight <= 480 ? 5 : innerWidth > 780 ? 4 : 3;
    const list = M.shop.items(); put('shopName', M.shop.name); for (let i = 0; i < 13; i++) see('buy' + i, i < list.length, '');
    put('purse', M.shop.purse ? M.shop.purse() : `${bag.money}냥`); put('shopLine', M.shop.line);
    exit($('buy' + (list.length - 1)));
    list.forEach((o, i) => {
      const e = $('buy' + i), s = `${o.name}\n${o.state ? o.state : o.done ? '샀다' : o.price ? o.price + '냥' : o.kind === 'tip' ? '공짜' : ''}\n${o.line}`;
      if (e.dataset.s !== s + lang()) { e.dataset.s = s + lang(); const [a, b, c] = s.split('\n'); e.replaceChildren(...[['b', a], ['i', b], ['span',
        c]].filter((q) => q[1]).map(([t, v]) => { const d = document.createElement(t); d.textContent = tr(v); return d; }));
      const at = M.kind === 'trip' && M.to;
        e.prepend(icon(o.kind === 'bait' || o.kind === 'mix' ? (at && o.i < 3 ? lureName(at,
          o.i) : BAIT[o.i]) : GOODS[o.id === 'tip' ? 'tip1' : o.id || o.kind])); }
      e.classList.toggle('leave', e === door); e.classList.toggle('pick', i === M.shop.sel); e.classList.toggle('in', !!o.on);
      e.classList.toggle('dim', !!(o.done || o.off || o.price > bag.money));
    });
  }
  function title(S) {
    put('head', '밤낚시'); put('next', ''); put('nick', lang() === 'ko' ? '' : '밤낚시'); put('line', !S.ask ? S.was() || '줄 끝에 있는 것이 물고기인지 아닌지, 끌어올리기 전에 알아내자.'
      : S.travels() ? '도장과 사전은 그대로 있다. 첫 호수의 네 밤을 다시 할까?' : '지금까지 한 날은 지워진다. 첫째 날부터 다시 할까?');
    put('ok', S.goOn()); see('again', S.canGoOn()); see('pair', true, 'flex');
    put('again', S.anew());
  }
  // 그림이 늦게 오면 사전과 얼굴과 물건을 다시 채운다
  hear((n) => { face = ''; for (const c of document.querySelectorAll('#cards canvas')) c.late?.(); if (n && n !== 'far') return; open = false;
    for (let i = 0; i < 13; i++) $('buy' + i).dataset.s = ''; });
  return {
    hush,
    show(S) {
      const M = S.M, play = S.phase === 'play', town = play && M.sub === 'town', day = play && (M.kind === 'day' || town),
        night = play && M.kind === 'night', dive = play && M.kind === 'dive',
        trip = play && M.kind === 'trip' && !town, deep = trip || (play && M.kind === 'deep');
      const talk = (day || deep) && M.talk, store = (day || trip) && M.shop, idle = night && (M.sub === 'ready' || M.sub === 'after') && !M.over,
        fight = night && M.sub === 'fight',
        still = night && (M.sub === 'climb' || M.sub === 'stare');
      const under = () => `잡은 물고기 ${M.got.length} · 깊이 ${Math.round(M.y / 40)}m`;
      const more = () => `${S.bag.feed ? ` · 떡밥 ${S.bag.feed.n}` : ''}${S.bag.cake ? ` · 깻묵 ${S.bag.cake}` : ''}`;
      const chores = () => `미끼 ${M.baits.reduce((a, n) => a + n, 0)}개 · 등불 ${M.lit()}/4${M.clean < 1 ? ` · 쓰레기 ${4 - M.left()}/4` : ''}`;
      const townly = () => M.duo
        ? `${hourWord(M)} · ${M.to.name} · ${S.bag.money}냥\n${chores()}` : `${M.to.name} · ${S.bag.money}냥${more()}\n${chores()}`;
      put('hud', !play || store || deep || M.calm || M.taste ? '' : dive ? under() : town ? townly()
        : day ? `${DAYS[S.day]} · ${S.bag.money}냥${S.bag.bottles ? ` · 빈 병 ${
        S.bag.bottles}` : ''}${M.baits[3] ? ` · 팥알 ${M.baits[3]}` : ''}${S.bag.feed ? ` · 떡밥 ${S.bag.feed.n}` : ''}${S.bag.cake ? ` · 깻묵 ${
          S.bag.cake}` : ''}\n지렁이 ${M.baits[0]} 산딸기 ${M.baits[1]} 반딧불이 ${M.baits[2]}`
        : M.duo ? hourWord(M) : M.place && S.bag.quiet && !M.place.beast ? `${hourWord(M)}\n바구니 ${M.kg}/${M.need}칸`
        : `${hourWord(M)}\n바구니 ${M.kg}/${M.need}칸 · ${M.place?.beast ? '엉킴' : '손님'} ${M.seats}/${SEATS_MAX}`);
      document.body.classList.toggle('scenic', night && M.watching()); document.body.classList.toggle('sunk', deep && !trip);   // 그곳만의 장면을 볼 때는 글을 아래로 내린다
      put('msgText', night && !M.watching() ? M.msg : ''); put('cap', play && !store && S.cap ? S.cap.text : '');
      see('talk', talk, 'flex'); if (talk) { const l = M.talk.lines[M.talk.i], two = Array.isArray(l); put('who', two ? l[0] : M.talk.who);
        const far = two && l[3] && l[2], own = far && lang() !== 'ko' && l[3].startsWith(lang());   // 그곳 말이 내가 고른 말이면 한 번만 보여 준다
        put('said', own ? l[2] : two ? l[1] : l); see('local', far && !own); if (far && !own) { put('local', l[2]); $('local').lang = l[3]; }
        speak(two ? l[0] : M.talk.who, M.to); utter(far, M.to?.id); } else if (night && M.place) { const s = S.cap?.text, T = TONGUE[M.place.id];
            // 밤에 다가온 이의 말
          for (const q of [T.good, T.home]) if (s?.startsWith(`"${q}"`)) utter(q, M.place.id); } else { utter(''); if (town) fetchVoice(M.to.id); }
      see('shop', store, 'flex'); if (store) shop(M, S.bag);
      const chart = store && trip && !M.stab && !M.shop.items()[M.shop.sel].off;
      const may = play && !still && !store && M.sub !== 'part' && M.sub !== 'pass' && !M.still && (!deep || M.talk);
      see('a', chart || may); $('a').classList.toggle('rest', !!M?.taste && M.sub === 'wait');   // 첫 줄에서는 누를 때까지 흐리게 둔다
      const NOW = { revive: '붙잡기', bite: '챔질!', hooked: M?.hung === 'lure' ? '먹기' : '당기기' };
      const nightly = () => (M.over ? '계속' : night && M.watching() ? '…' : idle
        ? ['던지기', '담기', '보내 주기'][M.holds?.() || 0] : fight ? '감기' : (night && NOW[M.sub]) || '…');
      const where = () => (M.shop.items()[M.shop.sel].kind === 'home' ? '가기' : '핀 꽂기'),
        work = () => (M.dough ? KNEAD[M.dough.phase] : M.dig ? '찌르기' : M.near ? USE[M.near.type] : '…');
      if (play) put('a', chart ? where() : talk ? '다음' : dive ? '떠오르기' : !day ? nightly() : work());
      $('a').dataset.pad = fight || M?.sub === 'revive' ? '오른쪽 스틱' : 'A'; $('a').classList.toggle('now', night && M.sub === 'bite');
      const rope = day && !talk && !store && M.near?.type === 'trap' && M.ready();
      see('b', rope || M?.sub === 'part' || (fight && M.cutOpen() && M.hide === 0)); $('b').classList.toggle('mid', !!rope);
      const feed = night && M.canFeed() && !M.watching(); if (feed) see('b', true); $('b').classList.toggle('feed', feed); put('b',
        feed ? `떡밥 ${M.feed.n}` : M?.duo ? '놓아주기' : '끊기');
      see('trap', night && M.canTrap());
      const by = document.body.dataset.by, pulls = fight && !(M.hop > 0) && M.hide === 0 && (M.place || S.day > 0) && (S.bag.pulled || 0) < 6;   // 손에 익을 때까지만
      see('pull', pulls); if (pulls) put('pull', by === 'pad' ? '왼쪽 스틱: 낚싯대 당기기' : by === 'touch'
        ? ease.left ? '◀로 밀면 낚싯대 당기기' : '◀ 이쪽으로 밀면 낚싯대 당기기' : '←: 낚싯대 당기기');
      $('pull').classList.toggle('on', night && M.lift > 0.5);
      see('c', night && !still && !M.over && (M.visitor || M.inside)); put('c', night && M.inside ? '나가기' : '텐트');
      const rod = night && by === 'touch' && M.hide === 0 && !M.over && ['wait', 'bite', 'fight'].includes(M.sub);   // 밤에는 같은 조이스틱이 낚싯대다
      see('walk', rod || dive || (day && !talk && !store && !M.dough), 'flex'); $('walk').classList.toggle('rod', rod);
      see('baits', idle && !M.holds?.() && !M.calm && !M.taste && !M.watching() && !M.visitor && M.hide === 0);
      if (idle) {
        const say = M.water(), heard = say && S.cap?.left > 0 && S.cap.text.startsWith(say.split('.')[0]), wet = heard ? '' : say;
            // 위에서 말하는 동안은 여기서 또 말하지 않는다
        put('baitLine', wet || M.tease?.() || M.bait(M.pick).line); $('baitLine').classList.toggle('sign', !!wet); lureOn($('baits'), M.place);
        BAITS.forEach((b, i) => { put('bait' + i, M.duo ? M.bait(i).name : `${M.bait(i).name}\n${M.baits[i]}개`);
          $('bait' + i).classList.toggle('pick', i === M.pick);
          $('bait' + i).disabled = !M.baits[i]; });
      }
      // 사전과 바구니: 줄을 잡은 동안은 열 수 없지만 사라지지 않고 흐려진다. 없어지면 메뉴가 사라진 줄 안다
      const free = (day && !talk && !store && !M.dough) || (idle && !M.visitor && !M.watching() && !M.calm),
        keep = night && !still && !M.watching() && !M.calm && !M.over;
      see('bagBtn', (free || keep) && !M.taste); see('bookBtn', S.phase === 'title' || free || keep);
      for (const id of ['bagBtn', 'bookBtn']) $(id).classList.toggle('rest', !free && S.phase !== 'title');
      const p = S.panel;
      see('panel', !!p || S.phase === 'title', 'flex'); $('panel').classList.toggle('title', !p);
      if (p) { put('head', p.head); put('nick', ''); put('line', p.line); put('next', p.next || ''); put('ok', p.ok || '');
        see('again', !!(p.map || p.no)); if (p.map || p.no) put('again', p.no || '세계 지도로');
        see('pair', false);
        } else if (S.phase === 'title') title(S);
      see('ok', !p || !!p.ok, '');
      const book = S.phase === 'book';
      see('book', book, 'flex');
      if (book && open !== S.leaf) { fill(S); scroll = 0; $('cards').scrollTop = 0; }
      if (book && S.scroll !== scroll) { $('cards').scrollTop += (S.scroll - scroll) * 130; scroll = S.scroll; }
      open = book && S.leaf;
      $('a').classList.toggle('on', night && M.reeling); $('a').classList.toggle('ring', !!fight);
      if (fight) { const v = Math.min(1, Math.round((M.tension || 0) * 25) / 25); if (v !== ring) $('a').style.setProperty('--pull', ring = v); }
      $('c').classList.toggle('on', night && M.hide > 0);
    },
  };
}
