// 함께 하기의 화면: 방 고르기, 밤 열고 닫기, 오고 가는 친구, 동틀 녘의 한 장, 등불 단추와 짧은 말. 집 안 서버가 내준 판이나, 인터넷판에서 그 서버를 찾았을 때만 불러온다
import { CHAT, DUO, WATERS, pairUp, softIo, waterOf } from './duo.js';
import { FACES } from './duo_face.js';
import { makeNet } from './duo_net.js';
import { makeRoom } from './duo_room.js';
import { makeWalk } from './duo_town.js';
import { LIGHT, drawDuo, drawMates } from './draw_duo.js';
import { KEYS, PAD } from './input.js';
import { lang, onLang, t } from './lang.js';
import { isOn } from './sound.js';
import { shown, swim, wide } from './art.js';
import { PLACES, wild } from './world.js';

const HOLD = 280, SHUT = 4500, NAME = 'night-fishing-talk', KEPT = 'night-fishing-duo-night';
  // 꾹 누르기(ms), 펴 둔 말이 닫히는 시간
const HUE = ['살구', '풀빛', '분홍', '레몬'];   // 자리마다의 빛깔 이름. 닉네임을 안 적은 사람은 이것으로 부른다
const MANY = ['비어 있다', '한 사람이 낚시 중', '둘이 낚시 중', '셋이 낚시 중', '넷이 낚시 중'];
const TALK = ['친구 말: 보기', '친구 말: 소리로도', '친구 말: 끄기'], ARROW = ['↑', '→', '↓', '←', 'Y', 'X'], DIGIT = ['bait0', 'bait1', 'bait2', 'bait3', 'buy4', 'buy5'],
  CROSS = ['up', 'right', 'down', 'left', 'book', 'c'];   // 패드의 Y와 X는 사전과 텐트 단추다
const $ = (id) => document.getElementById(id), make = (tag, id, on, text = '') => { const e = document.createElement(tag); e.id = id;
  e.textContent = text; on.append(e); return e; };
const put = (e, s) => { if (e.textContent !== s) e.textContent = s; }, see = (e, on, how = 'block') => { const v = on ? how : 'none';
  if (e.style.display !== v) e.style.display = v; };

const placeName = (i) => PLACES.find((p) => p.id === WATERS[i]).name;
// 방 고르기의 글쇠: 숫자 1~6, 또는 화살표(십자키)로 옮기고 큰 단추
const STEP = { left: () => -1, right: () => 1, up: (w) => -w, down: (w) => w };

export function makeTogether({ game, at: base, nick = () => '' }) {   // at: 집 안 서버의 주소. 그 서버가 내준 판이면 비어 있다
  const { S, pair } = game, told = {}; KEYS.KeyV = 'lamp'; PAD[5] = 'lamp';
  const long = window.__game && +new URLSearchParams(location.search).get('dawn');
  const skip = window.__game && new URLSearchParams(location.search).get('town') === '0';   // 시험할 때만 마을을 건너뛴다
  if (long) DUO.night = long;   // 시험할 때만 밤의 길이를 정한다
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'duo.css'; document.head.append(css);
  // 첫 화면의 단추, 등불 단추, 여섯 말, 말풍선 둘, 쓰는 칸
  const go = make('button', 'duoBtn', $('sheet')), lamp = make('button', 'lamp', document.body), fan = make('div', 'signs', document.body),
    board = make('div', 'tally', document.body),
    his = ['', 1, 2].map((i) => make('div', 'farSay' + i, document.body)), own = make('div', 'mySay', document.body),
    fit = make('button', 'fit_talk', $('fitBox')), page = make('div',
      'caught', $('sheet'));
      const list = make('div', 'rooms', $('sheet')); $('sheet').insertBefore(list, $('ok'));
      const addr = make('b', 'addr', $('sheet')); $('sheet').insertBefore(addr, $('ok'));
      $('ok').after(go); $('sheet').insertBefore(page, $('ok'));
  $('fitBox').insertBefore(fit, $('fit_buzz').nextSibling); board.setAttribute('role', 'status');
    for (const e of his) { e.className = 'farSay'; e.setAttribute('role', 'status'); }
  const cells = CHAT.slice(0, 6).map((_, i) => { const b = make('button', 'sign' + i, fan); b.append(document.createElement('i'),
    document.createElement('span')); return b; });
  let mode = 0; try { mode = (+localStorage.getItem(NAME) || 0) % 3; } catch { /* 처음 그대로 */ }
  let D = null, now = null, ready = false, next = null, back = false, rests = false, open = 0, held = 0, sent = [],
    read = new WeakSet(),
    drawn = '', saved = 0, count = null, sel = 0, moved = false, asks = 0;
  // next: 서버가 먼저 가 있는 다음 밤. back: 새로 고쳐 돌아왔다
  const room = makeRoom(), sec = () => performance.now() / 1000;
  const doors = WATERS.map((id, i) => { const b = make('button', 'room' + i, list); b.append(document.createElement('b'), document.createElement('span'));
    b.addEventListener('click', (e) => { if (e.detail && S.phase === 'pair' && S.lock <= 0) enter(i); }); return b; });
  const words = () => { put(fit, t(TALK[mode])); };
  const names = {}, called = (w) => names[w] || t(HUE[w]), mine1 = () => { const s = nick(); if (s) net.send({ k: 'n', s }); };
  let said = ''; const count1 = (w) => (w === net.seat ? D.mine.length : D.hauls[w].filter(Boolean).length);
  onLang(words);
  fit.addEventListener('click', () => { mode = (mode + 1) % 3; words(); try { localStorage.setItem(NAME, mode); } catch { /* 이번에만 */ } });

  const live = () => !!D && !D.over, panel = () => !!now && S.phase === 'clear';
  const who = {
    ok() { if (S.phase === 'pair') return; if (next) { begin(next); return; } if (!linked) { begin(fresh(now.d + 1, now.i + 1)); return; }
      ready = true; net.send({ k: 'r', i: now.i }); again(); },
    no() { const out = S.phase === 'pair'; net.stop(); leave(); shut(); if (!out) rooms(); else if (location.hash === '#in') history.back();
      else pair.home(); },
    end(how, line) { ready = false; drawn = ''; pair.show(who, 'clear', '아침이 왔다', line + pair.dawn(WATERS[now.d], D.mine), '다음 물가로', '그만하기'); again(); },
    io: (io) => softIo(io, who.end),
  };
  const net = makeNet({
    full() { if (!now) rooms('그 방은 벌써 넷이다. 다른 방을 고르자.'); },
    who(list) {
      const { gone, came } = room.set(net.seat, list); for (const w of gone) { D?.link(w, false); delete names[w];
        } if (came.length || !linked) setTimeout(mine1, 200);
      if (linked) { again(); return; } linked = true;   // 방금 들어왔다. 서버에 지금의 밤을 묻는다. 하던 밤이 있으면 함께 알려 준다
      const old = now ? sync() : back && kept(); net.send(old ? { k: 'sync', d: old.d, e: old.e, i: old.i, t: old.t, v: 0, b: 1 } : { k: 'j' });
        if (ready) net.send({ k: 'r', i: now.i }); if (!now) setTimeout(alone, 2500);
    },
    lost() { linked = false; for (const w of room.set(net.seat, []).gone) D?.link(w, false); if (!now) alone(); again(); },
    say(m) {
      if (m.k === 'n') { names[m.w] = m.s; return; } if ('bpgyv'.includes(m.k)) { D?.hear(m); return; }   // 뒤의 것은 어장의 말이다
      if (m.k === 'sync') { meet(m); return; }
      if (m.k === 's' || m.k === 'l') { room.heard(m.w, m.i); if (!D) return; if (m.e !== now.e || D.over) { if (m.e !== now.e) D.link(m.w, false);
        return;
        } D.link(m.w, true); }
      if (D && !(m.k === 'f' && room.round(m.w) !== now.i)) D.hear(m);
    },
  }, base);
  let linked = false;
  words();
  const sync = () => { const { t, v } = D.save(); return { k: 'sync', ...now, t, v, b: live() ? 1 : 0 }; };
  function leave() { D = now = null; ready = back = linked = false; room.set(0, []); }
  // 방 고르기: 물가 여섯 곳이 그대로 방이다. 누르면 바로 낚시하고, 같은 방을 누른 사람은 건너편에 나타난다
  function rooms(line) { net.stop(); leave(); list1(line); }
  function list1(line = '아무 방이나 누르면 바로 낚시한다. 같은 방이면 함께다.') { count = null; moved = false;
    pair.show(who, 'pair', '어느 방으로 갈까?', line, '', '첫 화면으로'); look(); }
  function look() { if (S.phase !== 'pair') return; const n = ++asks; net.look().then((q) => { if (n !== asks || S.phase !== 'pair') return; count = q;
    if (!moved && q?.some((k) => k && k < 4)) sel = q.findIndex((k) => k && k < 4); }); }   // 누가 있고 자리가 남은 방을 먼저 골라 둔다
  setInterval(look, 1200);
  function enter(no) { leave(); sel = no; net.start(no); }
  const kept = () => { try { return JSON.parse(sessionStorage.getItem(KEPT)); } catch { return null; } },
    fresh = (d, i) => ({ d: d % WATERS.length, i, e: 1 + Math.floor(Math.random() * 99998) });   // rng-ok 물의 씨앗
  // 혼자서 밤을 연다. 새로 고쳐 돌아왔으면 하던 밤이다
  function alone() { if (!now && net.on) begin((back && kept()) || fresh(net.room, 1)); }
  // 서버가 알려 준 밤. 같은 밤이면 시계만 맞추고, 다른 밤이면 그리로 간다
  function meet(m) {
    if (m.e === now?.e) { next = null; if (D) D.follow(m); again(); return; }
    if (!now || ready || !live() && !panel()) { begin(m); return; }
    if (panel() || (m.i > now.i && !D.town && D.time > DUO.night - 8)) { next = m; again(); return; }   // 나는 아직 아침을 보고 있다. 누르면 따라간다
    if (now.d === m.d && now.i === m.i) { now = { d: m.d, e: m.e, i: m.i }; D.tune(m); } else begin(m);
  }
  function begin({ d, e, i, t = 0, v = 0 }) {
    const o = kept(), salt = e * 4 + net.seat; now = { d, e, i }; ready = false; next = null; shut(); const io = pair.open(who, waterOf(d), salt, DUO.kind);
    D = pairUp({ M: S.M, io, seed: salt * 7, sea: e, send: net.send, round: i, was: { t, v, seat: net.seat, mine: o?.e === e ? o.mine : [] }, told });
    if (!skip && o?.e !== e) { const night = S.M; D.town = makeWalk({ io, bag: S.bag, place: night.place, D, seat: net.seat, send: net.send, go: (n,
      baits, feed) => { D.town = null;
      D.bonus = n; night.baits = [...baits]; if (feed) Object.assign(night.feed, feed); S.fx.length = 0; S.M = night; game.letGo(); } }); S.M = D.town;
        const walk = S.M; walk.mates = (...a) => drawMates(a[0], walk,
      ...a.slice(1)); }
    const at = D; at.draw = (g, P, M, time, fx) => drawDuo(g, P, M, at, time, fx);   // 밤이 끝나고 D를 비운 뒤에도 뒤에 남아 그려진다
    if (window.__game) window.__duo = D;   // 시험할 때만
  }
  // 끝 화면: 혼자면 바로, 여럿이면 모두 "다음 물가로"를 누르면 간다. 오래 쉬는 사람이 있으면 누른 사람끼리 먼저 가고, 그 사람은 누를 때 따라온다
  function again() {
    if (!panel()) return;
    const p = S.panel; p.base ??= p.line; p.ok = ready && linked ? '' : '다음 물가로';   // 끊긴 동안에는 혼자 갈 수 있다
    p.line = p.base + (ready && linked ? ' 친구와 함께 가려고 잠깐 기다린다.' : next ? ' 친구는 다음 물가에 먼저 가 있다.' : '');
  }
  setInterval(again, 250);
  // 동틀 녘의 한 장: 물고기마다 내가 만난 것과 친구가 만난 것 가운데 가장 큰 것이 마주 본다. 몇 마리인지는 세지 않는다
  function sheet() {
    const best = (list, id) => list.filter((q) => q?.[0] === id).sort((a, b) => b[1] - a[1])[0], all = [...D.mine, ...D.his].filter((q) => q && wild(q[0])),
      ids = [...new Set(all.map((q) => q[0]))].sort((a, b) => wild(a).cm[1] - wild(b).cm[1]), key = JSON.stringify([ids.map((i) => [best(D.mine, i),
        best(D.his,
        i), shown(i)]), lang()]);
    if (key === drawn) return; drawn = key;
    page.replaceChildren(...ids.map((id) => {
      const e = document.createElement('figure'), c = document.createElement('canvas'), w = document.createElement('figcaption'), f = wild(id),
        g = c.getContext('2d'),
        a = best(D.mine, id), b = best(D.his, id), pic = id, size = (q) => 78 * Math.sqrt(q[1] / f.cm[1]) * Math.min(1, wide(pic) / 2.2);
      c.width = 360; c.height = 128; g.scale(2, 2); g.imageSmoothingQuality = 'high';
      for (const [q, dir] of [[a, -1], [b, 1]]) { if (!q) continue; g.save(); g.translate(a && b ? 90 + dir * 44 : 90, 32); if (dir < 0) g.scale(-1, 1);
        if (q[2]) { const l = g.createRadialGradient(0, 0, 2, 0, 0, 32); l.addColorStop(0, 'rgba(255,196,84,.75)'); l.addColorStop(1, 'rgba(255,196,84,0)');
          g.fillStyle = l; g.fillRect(-46, -32, 92, 64); }   // 건너온 물고기 뒤에는 등불빛이 남아 있다
        swim(g, pic, 0, 0, size(q), 0); g.restore(); }
      const name = document.createElement('b'); name.textContent = t(f.name); w.append(name);
      for (const [q, who] of [[a, '나'], [b, '친구']]) if (q) make('span', '', w, `${t(who)} ${q[1]}cm`); e.append(c, w); return e;
    }));
  }

  // 등불: 짧게 누르면 흔들기, 꾹 누르면 여섯 말이 펴진다
  // 엄지와 얼굴은 글 대신 그림이다
  const drawn1 = (i) => i === 8 || i === 0 || i === 1 || i === 4 || i === 5, thumb = (e, i) => { const on = drawn1(i); e.classList.toggle('thumb', on);
    e.style.backgroundImage = on ? FACES[i === 8 ? 4 : i < 2 ? i : i - 2] : ''; e.ariaLabel = on ? t(CHAT[i]) : null; };
  cells.forEach((b, i) => thumb(b.lastChild, i));
  const best1 = (l) => { const q = l.filter(Boolean).sort((a, b) => b[1] - a[1])[0]; return q ? `${t(wild(q[0]).name)} ${q[1]}cm` : ''; };
  const shine = () => !!D?.here && (live() ? S.phase === 'play' : panel());
  function spread() { if (shine()) open = performance.now(); } function shut() { open = held = 0; }
  function pick(i) {
    shut(); if (!shine()) return;
    if (fast()) { if (D.town && (i === 2 || i === 3)) i += 4; net.send(i < 0 ? { k: 'w' } : { k: 'c', i }); D.wave(i); }
  }
  const fast = () => { const at = performance.now(); sent = sent.filter((q) => at - q < 3000); return sent.length < 4 && (sent.push(at), true); };
    // 마구 누르는 것은 삼킨다
  const over = (e) => cells.findIndex((b) => b.contains(document.elementFromPoint(e.clientX, e.clientY)));
  let finger = null, wait = 0, down = 0;
  lamp.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.button) return; finger = e.pointerId; down = e.timeStamp;
    held = performance.now(); clearTimeout(wait); wait = setTimeout(spread, HOLD); });
  addEventListener('pointermove', (e) => { if (e.pointerId === finger && open) { const k = over(e); cells.forEach((b,
    i) => b.classList.toggle('pick', i === k)); } });
  const up = (e, off) => { if (e.pointerId !== finger) return; finger = null; clearTimeout(wait); cells.forEach((b) => b.classList.remove('pick'));
    if (off) { shut(); return; }
    if (!open || e.timeStamp - down < HOLD) { held = 0; tap(); } else { const k = over(e); if (k >= 0) pick(k); else open = performance.now(); } };
  addEventListener('pointerup', (e) => up(e, false)); addEventListener('pointercancel', (e) => up(e, true));
  cells.forEach((b, i) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture?.(e.pointerId);
    b.onpointerup = () => { b.onpointerup = null; pick(i); }; }));
  // 친구 줄에 무언가 물렸으면 짧게 눌러도 말이 펴진다. 아니면 등불을 흔든다
  const proud = () => live() && !D.town && !!D.boast, busy = () => live() && !D.town && D.crew.some((q) => q.here && (q.far.o === 3 || q.far.o === 4)),
    tap = () => { if (proud()) pick(8); else if (busy()) spread(); else pick(-1); };
  document.getElementById('view').addEventListener('pointerdown', () => { if (open) shut(); });
  go.addEventListener('click', (e) => { if (e.detail && S.phase === 'title' && S.lock <= 0) rooms(); });

  // 짧은 말을 소리로: 기기 안에 든 목소리로만
  function aloud(i) {
    const box = globalThis.speechSynthesis, v = mode === 1 && isOn() && box?.getVoices().find((q) => q.localService && q.lang.slice(0,
      2) === lang()); if (!v) return;
    const u = new SpeechSynthesisUtterance(t(CHAT[i])); u.voice = v; u.lang = v.lang; u.volume = 0.8; box.speak(u); }
  function bubble(e, q, at, dots, used = [], list = null) {   // list: 그 사람이 오늘 밤 낚은 것. 자랑할 때 가장 큰 놈이 함께 뜬다. used: 먼저 놓은 말풍선들. 겹치면 그 위로, 위가 막히면 아래로 비킨다
    const s = q && q.t < 3 && mode < 2 ? q.i >= 0 ? t(CHAT[q.i]) : '' : '', say = s || (dots ? '…' : ''); see(e, !!say); if (!say) return;
      const pic = s ? q.i : -1, boast = pic === 8 && list ? best1(list) : ''; put(e, drawn1(pic) ? boast : say); thumb(e, pic);
      e.classList.toggle('boast', !!boast); const w = innerWidth, wide1 = e.offsetWidth,
        tall = e.offsetHeight, half = wide1 / 2 + 8, top = tall + 50;
    let x = Math.round(Math.max(half, Math.min(w - half - (w > innerHeight && !panel() ? 104 : 0), at[0]))); let y = Math.round(Math.max(top, at[1]));
    const hit = () => used.find((u) => Math.abs(u.x - x) < (u.w + wide1) / 2 + 4 && y > u.y - u.h - 4 && y - tall < u.y + 4);
    for (let i = 0, way = -1; i < 6; i++) { const u = hit(); if (!u) break; const up1 = u.y - u.h - 5, flat = innerHeight < 480 && !panel();
      if (way < 0 && flat && up1 < top + 40) { x = Math.round(u.x - (u.w + wide1) / 2 - 6); y = u.y; continue; }   // 낮은 화면에서는 위의 글을 가리지 않게 옆으로
      if (way < 0 && up1 < tall + 20) way = 1;
      y = way < 0 ? up1 : u.y + tall + 5; }
    used.push({ x, y, w: wide1, h: tall }); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
  setInterval(() => { if (live() && room.others().length) net.send(D.state(document.hidden || rests || S.phase === 'book')); }, 125);
  // 주소를 열면 바로 방 고르기다. 하다가 새로 고쳤으면 그 방으로 돌아간다
  const wideList = () => getComputedStyle(list).gridTemplateColumns.split(' ').length;
  if (S.phase === 'title' && !S.at) { const o = net.was(); if (o) { list1(); back = true; sel = o.room; net.start(); } else rooms(); }
  return {
    // 멈춤 메뉴가 쓴다: 함께 하는 중인가, 방 다시 고르기, 첫 화면으로
    on: () => S.phase === 'pair' || !!now || net.on, rooms: () => { shut(); rooms(); },
    out() { net.stop(); leave(); shut(); if (location.hash === '#in') { history.back(); setTimeout(pair.home, 600); } else pair.home(); },
    hush: () => 0,
    // 메뉴 맨 위에 적는 것: 저마다 몇 마리, 가장 큰 놈
    tally() { if (!D) return ''; const row = (w, l) => { const q = l.filter(Boolean), top = [...q].sort((a, b) => b[1] - a[1])[0];
      return `${w === net.seat ? nick() || t('나') : called(w)}  ${q.length}${t('마리')}${top ? `  ·  ${t(wild(top[0]).name)} ${top[1]}cm` : ''}`; };
      return [row(net.seat, D.mine), ...D.crew.filter((q) => q.here).map((q) => row(q.w, D.hauls[q.w]))].join('\n'); },
    // 참이면 여기서 받은 글쇠다
    key(k, on) {
      if (S.phase === 'pair' && (DIGIT.includes(k) || k === 'a' || k === 'ok' || STEP[k])) {
        const by = document.body.dataset.by; if (!on || S.lock > 0) return true;
        if (DIGIT.includes(k)) enter(DIGIT.indexOf(k)); else if (STEP[k]) { moved = true; sel = (sel + STEP[k](wideList()) + 6) % 6; }
        else if (by === 'key' || by === 'pad') enter(sel); return true;   // 빈 곳을 눌러서는 들어가지 않는다
      }
      if (k === 'lamp') {
        if (S.phase === 'title') { if (on && S.lock <= 0) rooms(); return true; } if (!shine()) return true;
        if (on) { held = performance.now(); clearTimeout(wait); wait = setTimeout(spread, HOLD); } else { clearTimeout(wait); if (held && !open) {
          held = 0; tap(); } held = 0; } return true;
      }
      if (!on || (!open && !held)) return false; const i = document.body.dataset.by === 'pad' ? CROSS.indexOf(k) : DIGIT.indexOf(k);
        if (i < 0) return false; clearTimeout(wait); pick(i); return true;
    },
    step(dt, r) { rests = r; if (!D) return; D.clock(dt); if (live() && (saved -= dt) < 0) { saved = 1;
      try { sessionStorage.setItem(KEPT, JSON.stringify({ ...now, ...D.save() })); } catch { /* 새로 고치면 새 장이다 */ } } for (const q of D.crew)
      if (q.sign && !read.has(q.sign) && q.sign.t >= 0) { read.add(q.sign); if (q.sign.i >= 0) aloud(q.sign.i); } },
    show() {
      document.body.classList.toggle('duo', live()); document.body.classList.toggle('duoend', panel());
      const pick1 = S.phase === 'pair'; see(list, pick1, 'grid'); document.body.classList.toggle('duorooms', pick1);
      if (pick1) doors.forEach((b, i) => { const n = count?.[i] || 0; put(b.firstChild, t(placeName(i)));
        put(b.lastChild, t(count ? MANY[Math.min(4, n)] : '…')); b.dataset.n = n;
        b.classList.toggle('pick', i === sel && (document.body.dataset.by !== 'touch' || (n > 0 && n < 4))); });
      see(addr, pick1); if (pick1) put(addr, `${t('다른 기기에서도')} ${base || location.host}`);
      see(page, panel(), 'flex'); if (panel()) sheet();
      const title = S.phase === 'title'; see(go, title, ''); if (title) put(go, t('함께 하기')); const on = shine();
        if (!on) open = 0;
      see(lamp, on); put(lamp, t('등불')); lamp.dataset.key = 'V'; lamp.dataset.pad = 'RB'; lamp.classList.toggle('on', !!open || !!D?.call);
        lamp.classList.toggle('now', !open && !!D && (proud() || busy()));
      if (on && (proud() || busy())) put(lamp, t(proud() ? '자랑' : '말하기'));
      // 함께 판: 저마다 몇 마리. 차례는 앉은 자리 그대로다
      see(board, live() && S.phase === 'play' && !D.town && !S.M.watching(), 'flex');
      if (live()) { const l = [net.seat, ...D.crew.filter((q) => q.here).map((q) => q.w).sort()].map((w) => [w,
        w === net.seat ? nick() || t('나') : called(w), count1(w)]), key = JSON.stringify(l);
        if (key !== said) { said = key; board.replaceChildren(...l.map(([w, name, n]) => { const e = document.createElement('div');
          make('i', '', e).style.background = `rgb(${LIGHT[w]})`; make('span', '', e, name); make('b', '', e, String(n)); return e; })); } }
      if (open && finger == null && performance.now() - open > SHUT) shut(); see(fan, on && !!open, 'grid');
      if (open) { const by = document.body.dataset.by; cells.forEach((b, i) => { put(b.firstChild,
        by === 'touch' ? '' : by === 'pad' ? ARROW[i] : String(i + 1)); if (i === 2 || i === 3) put(b.lastChild, t(CHAT[D?.town ? i + 4 : i])); }); }
      const me = D?.me || [innerWidth * 0.5, 150], used = [];
      his.forEach((e, i) => { const q = D?.crew.find((c) => c.slot === i), s = q?.sign; if (q) e.style.borderColor = `rgb(${LIGHT[q.w]})`;
        bubble(e, s && !(s.t < 0 && mode === 2) ? s : null, panel() ? [innerWidth / 2, 96] : q?.at || [innerWidth * 0.8, 120], !!q && live() &&
          q.far.z, used, q && D.hauls[q.w]); });
      bubble(own, D?.call, panel() ? [innerWidth / 2, innerHeight - 20] : me, false, [], D?.mine);
    },
  };
}
