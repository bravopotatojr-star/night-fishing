// 함께 하기의 화면: 방 고르기, 밤 열고 닫기, 오고 가는 친구, 동틀 녘의 한 장, 등불 단추와 짧은 말, 직접 쓰기. 집 안 서버가 내준 판이나, 인터넷판에서 그 서버를 찾았을 때만 불러온다
import { CHAT, DUO, WATERS, pairUp, softIo, waterOf } from './duo.js';
import { makeNet } from './duo_net.js';
import { makeRoom } from './duo_room.js';
import { makeTalk } from './duo_voice.js';
import { LIGHT, drawDuo } from './draw_duo.js';
import { KEYS, PAD } from './input.js';
import { lang, onLang, t } from './lang.js';
import { isOn } from './sound.js';
import { shown, swim, wide } from './art.js';
import { PLACES, wild } from './world.js';

const HOLD = 280, DEAFEN = 500, SHUT = 4500, LONG = 40, NAME = 'night-fishing-talk', KEPT = 'night-fishing-duo-night', WRITE = 5;
  // 꾹 누르기(ms), 펴 둔 말이 닫히는 시간, 글 길이, "직접 쓰기"의 칸
const VOICE = ['친구 목소리: 듣기', '친구 목소리: 끄기'], HEARS = 'night-fishing-hears';
const MANY = ['비어 있다', '한 사람이 낚시 중', '둘이 낚시 중', '셋이 낚시 중', '넷이 낚시 중'], ASK = 12;
const TALK = ['친구 말: 보기', '친구 말: 소리로도', '친구 말: 끄기'], ARROW = ['↑', '→', '↓', '←', 'Y', ''], DIGIT = ['bait0', 'bait1', 'bait2', 'bait3', 'buy4', 'buy5'],
  CROSS = ['up', 'right', 'down', 'left', 'book'];
const $ = (id) => document.getElementById(id), make = (tag, id, on, text = '') => { const e = document.createElement(tag); e.id = id;
  e.textContent = text; on.append(e); return e; };
const put = (e, s) => { if (e.textContent !== s) e.textContent = s; }, see = (e, on, how = 'block') => { const v = on ? how : 'none';
  if (e.style.display !== v) e.style.display = v; };

const placeName = (i) => PLACES.find((p) => p.id === WATERS[i]).name;
// 방 고르기의 글쇠: 숫자 1~6, 또는 화살표(십자키)로 옮기고 큰 단추
const STEP = { left: () => -1, right: () => 1, up: (w) => -w, down: (w) => w };

export function makeTogether({ game, at: base }) {   // at: 집 안 서버의 주소. 그 서버가 내준 판이면 비어 있다
  const { S, pair } = game, told = {}; KEYS.KeyV = 'lamp'; PAD[5] = 'lamp'; KEYS.KeyG = 'talk'; PAD[6] = 'talk';
  const long = window.__game && +new URLSearchParams(location.search).get('dawn');
  if (long) DUO.night = long;   // 시험할 때만 밤의 길이를 정한다
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'duo.css'; document.head.append(css);
  // 첫 화면의 단추, 등불 단추, 여섯 말, 말풍선 둘, 쓰는 칸
  const go = make('button', 'duoBtn', $('sheet')), lamp = make('button', 'lamp', document.body), fan = make('div', 'signs', document.body),
    mike = make('button', 'micBtn', document.body), hint = make('div', 'micSay', document.body), fitV = make('button', 'fit_voice', $('fitBox')),
    his = ['', 1, 2].map((i) => make('div', 'farSay' + i, document.body)), own = make('div', 'mySay', document.body), desk = make('div', 'write',
      document.body),
      ink = make('input', 'ink', desk),
    push = make('button', 'inkGo', desk), stop = make('button', 'inkNo', desk), fit = make('button', 'fit_talk', $('fitBox')), page = make('div',
      'caught', $('sheet'));
      const list = make('div', 'rooms', $('sheet')); $('sheet').insertBefore(list, $('ok'));
      const addr = make('b', 'addr', $('sheet')); $('sheet').insertBefore(addr, $('ok'));
      $('ok').after(go); $('sheet').insertBefore(page, $('ok'));
  $('fitBox').insertBefore(fit, $('fit_buzz').nextSibling); fit.after(fitV); make('b', '', mike); make('span', '', mike); hint.setAttribute('role', 'status');
  ink.maxLength = LONG * 2; ink.autocomplete = 'off'; ink.enterKeyHint = 'send';
    for (const e of his) { e.className = 'farSay'; e.setAttribute('role', 'status'); }
  const cells = [...CHAT, '직접 쓰기'].map((_, i) => { const b = make('button', 'sign' + i, fan); b.append(document.createElement('i'),
    document.createElement('span')); return b; });
  let mode = 0; try { mode = (+localStorage.getItem(NAME) || 0) % 3; } catch { /* 처음 그대로 */ }
  let D = null, now = null, ready = false, take = 0, asked = 0, back = false, rests = false, open = 0, held = 0, pen = false, sent = [],
    read = new WeakSet(),
    drawn = '', saved = 0, count = null, sel = 0, moved = false, asks = 0;
  // take: 먼저 있던 친구의 밤을 받을 때까지 물어볼 남은 번수, asked: 마지막으로 물은 때(초). back: 새로 고쳐 돌아왔다
  const room = makeRoom(), sec = () => performance.now() / 1000;
  const doors = WATERS.map((id, i) => { const b = make('button', 'room' + i, list); b.append(document.createElement('b'), document.createElement('span'));
    b.addEventListener('click', (e) => { if (e.detail && S.phase === 'pair' && S.lock <= 0) enter(i); }); return b; });
  const words = () => { put(fit, t(TALK[mode])); put(fitV, t(VOICE[+!!talk?.deaf])); put(push, t('보내기')); put(stop, t('닫기'));
    ink.placeholder = t('친구에게 쓸 말'); cells.forEach((b,
    i) => put(b.lastChild, t(CHAT[i] || '직접 쓰기'))); };
  let talk = null, told1 = 0, met1 = false;
  const tell = (s) => { put(hint, t(s)); told1 = performance.now() + 5000; };
  const deafen = (v) => { talk.deafen(v); words(); try { localStorage.setItem(HEARS, v ? '0' : '1'); } catch { /* 이번에만 */ } };
  onLang(words);
  fit.addEventListener('click', () => { mode = (mode + 1) % 3; words(); try { localStorage.setItem(NAME, mode); } catch { /* 이번에만 */ } });

  const live = () => !!D && !D.over, panel = () => !!now && S.phase === 'clear';
  const who = {
    ok() { if (S.phase === 'pair') return; ready = true; room.ready(net.seat, now.i, sec()); net.send({ k: 'r', i: now.i }); again(); },
    no() { const out = S.phase === 'pair'; net.stop(); leave(); shut(); pen = false; if (!out) rooms(); else if (location.hash === '#in') history.back();
      else pair.home(); },
    end(how, line) { ready = false; drawn = ''; pair.show(who, 'clear', '아침이 왔다', line, '다음 물가로', '그만하기'); again(); },
    io: (io) => softIo(io, who.end),
  };
  const net = makeNet({
    full() { if (!now) rooms('그 방은 벌써 넷이다. 다른 방을 고르자.'); },
    who(list) {
      const { gone, came } = room.set(net.seat, list); for (const w of gone) { D?.link(w, false); talk.gone(w); } for (const w of came) talk.came(w);
      if (linked) { again(); return; } linked = true;   // 방금 들어왔다. 먼저 있던 사람이 있으면 그의 밤을 묻는다
      if (!room.others().length) { if (!now) alone(); again(); return; } take = ASK; ask(); if (!now) setTimeout(alone, 1500);
    },
    lost() { linked = false; for (const w of room.set(net.seat, []).gone) D?.link(w, false); talk.reset(); take = 0; if (!now) alone(); again(); },
    say(m) {
      if (m.k[0] === 'v') { talk.hear(m); return; } if (m.k === 'sync') { meet(m); return; }
      if (m.k === 'j') { if (now && room.giver({ live: live(), i: now.i }, sec(), m.w)) net.send(sync(), m.w); return; }
      if (m.k === 'r') { room.ready(m.w, m.i, sec()); again(); return; }
      if (m.k === 's') { room.heard(m.w, m.i, sec()); if (!D) return; if (m.e !== now.e || D.over) { if (m.e !== now.e) D.link(m.w, false); return;
        } D.link(m.w, true); }
      if (D && !('fx'.includes(m.k) && room.round(m.w) !== now.i)) D.hear(m);
    },
  }, base);
  let linked = false;
  const ask = () => { asked = sec(); net.send({ k: 'j' }); };
  talk = makeTalk({ send: net.send, seat: () => net.seat, others: room.others, tell }); try { talk.deafen(localStorage.getItem(HEARS) === '0'); } catch {
    /* 듣는다 */ } words();
  if (window.__game) window.__talk = talk;   // 시험할 때만
  fitV.addEventListener('click', () => deafen(!talk.deaf));
  const sync = () => { const { t, v } = D.save(); return { k: 'sync', ...now, t, v, b: live() ? 1 : 0 }; };
  function leave() { talk.reset(); D = now = null; ready = back = linked = false; take = 0; room.set(0, []); }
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
  // 친구의 밤 소식. 먼저 있던 사람의 밤은 그대로 두고, 나중에 온 쪽이 맞춘다
  function meet(m) {
    const mine = take > 0; take = 0; room.heard(m.w, m.b ? m.i : 0, sec());
    if (m.b && (!now || ready || (mine && live()))) {
      if (m.e === now?.e) return; if (live() && now.d === m.d) { now = { d: m.d, e: m.e, i: m.i }; D.tune(m); } else begin(m);
    } else if (!now) begin(fresh(m.d + 1, m.i + 1));   // 친구들은 아침 화면을 보고 있다. 먼저 다음 물가로 간다
  }
  function begin({ d, e, i, t = 0, v = 0 }) {
    const o = kept(), salt = e * 4 + net.seat; now = { d, e, i }; ready = false; shut(); const io = pair.open(who, waterOf(d), salt, DUO.kind);
    D = pairUp({ M: S.M, io, seed: salt * 7, sea: e, send: net.send, round: i, was: { t, v, mine: o?.e === e ? o.mine : [] }, told });
    const at = D; at.draw = (g, P, M, time, fx) => drawDuo(g, P, M, at, time, fx);   // 밤이 끝나고 D를 비운 뒤에도 뒤에 남아 그려진다
    if (window.__game) window.__duo = D;   // 시험할 때만
  }
  // 끝 화면: 혼자면 바로, 여럿이면 모두 "다음 물가로"를 누르면 간다. 오래 쉬는 사람이 있으면 누른 사람끼리 먼저 가고, 그 사람은 누를 때 따라온다
  function again() {
    if (!panel()) return; const at = sec(), ahead = room.ahead(now.i, at).length > 0;
    if (ready && ahead) { if (at - asked > 1) ask(); } else if (ready && room.leads(now.i, at)) { begin(fresh(now.d + 1, now.i + 1));
      net.send(sync()); return; }
    const p = S.panel; p.base ??= p.line; p.ok = ready ? '' : '다음 물가로';
    p.line = p.base + (ready ? ' 친구와 함께 가려고 잠깐 기다린다.' : ahead ? ' 친구는 다음 물가에 먼저 가 있다.' : '');
  }
  setInterval(() => { if (take && sec() - asked > 1.5) { take--; ask(); } again(); }, 250);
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
  const shine = () => !!D?.here && (live() ? S.phase === 'play' : panel());
  const quiet = () => panel() || (live() && (S.M.sub === 'ready' || S.M.sub === 'after'));   // 직접 쓸 틈
  function spread() { if (shine()) { open = performance.now(); cells[WRITE].disabled = !quiet(); } } function shut() { open = held = 0; }
  function pick(i) {
    shut(); if (!shine()) return; if (i === WRITE) { if (quiet() && document.body.dataset.by !== 'pad') { pen = true; ink.value = ''; game.letGo();
      see(desk, true, 'flex'); ink.focus(); } return; }
    if (fast()) { net.send(i < 0 ? { k: 'w' } : { k: 'c', i }); D.wave(i); }
  }
  const fast = () => { const at = performance.now(); sent = sent.filter((q) => at - q < 3000); return sent.length < 4 && (sent.push(at), true); };
    // 마구 누르는 것은 삼킨다
  let wrote = [];
  function write() {
    const at = performance.now(), s = [...ink.value.trim()].slice(0, LONG).join(''); wrote = wrote.filter((q) => at - q < 10000); if (!s) {
      pen = false; return; }
    if (at - (wrote.at(-1) ?? -9999) < 1000 || wrote.length > 4) { ink.value = ''; ink.placeholder = t('조금 뒤에 다시 쓰자'); return; }
    wrote.push(at); net.send({ k: 't', s }); D.wave(-1, s); ink.value = ''; pen = false; ink.blur();
  }
  const over = (e) => cells.findIndex((b) => !b.disabled && b.contains(document.elementFromPoint(e.clientX, e.clientY)));
  let finger = null, wait = 0, down = 0;
  lamp.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.button) return; finger = e.pointerId; down = e.timeStamp;
    held = performance.now(); clearTimeout(wait); wait = setTimeout(spread, HOLD); });
  addEventListener('pointermove', (e) => { if (e.pointerId === finger && open) { const k = over(e); cells.forEach((b,
    i) => b.classList.toggle('pick', i === k)); } });
  const up = (e, off) => { if (e.pointerId !== finger) return; finger = null; clearTimeout(wait); cells.forEach((b) => b.classList.remove('pick'));
    if (off) { shut(); return; }
    if (!open || e.timeStamp - down < HOLD) { held = 0; pick(-1); } else { const k = over(e); if (k >= 0) pick(k); else open = performance.now(); } };
  addEventListener('pointerup', (e) => up(e, false)); addEventListener('pointercancel', (e) => up(e, true));
  cells.forEach((b, i) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture?.(e.pointerId);
    b.onpointerup = () => { b.onpointerup = null; if (!b.disabled) pick(i); }; }));
  // 목소리: 짧게 누르면 내 마이크를 켜고 끄기, 꾹 누르면 친구 소리를 끄고 켜기
  let press = 0, wait2 = 0;
  const hold = (on) => { clearTimeout(wait2); if (on) { press = 1; wait2 = setTimeout(() => { press = 0; deafen(!talk.deaf); }, DEAFEN); }
    else { if (press && (D?.here || talk.mic)) talk.flip(); press = 0; } };
  mike.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!e.button) { mike.setPointerCapture?.(e.pointerId);
    hold(true); } });
  mike.addEventListener('pointerup', () => hold(false)); mike.addEventListener('pointercancel', () => { clearTimeout(wait2); press = 0; });
  document.getElementById('view').addEventListener('pointerdown', () => { if (open) shut(); });
  // 쓰는 칸 안의 글쇠는 게임으로 새지 않는다. 한글을 짜 맞추는 중의 Enter는 보내기가 아니다
  for (const k of ['keydown', 'keyup', 'keypress']) desk.addEventListener(k, (e) => { e.stopPropagation(); if (k !== 'keydown' || e.isComposing ||
    e.keyCode === 229) return;
    if (e.key === 'Enter') { e.preventDefault(); write(); } else if (e.key === 'Escape') pen = false; });
  desk.addEventListener('pointerdown', (e) => e.stopPropagation()); push.addEventListener('click', write); stop.addEventListener('click', () => {
    pen = false; });
  go.addEventListener('click', (e) => { if (e.detail && S.phase === 'title' && S.lock <= 0) rooms(); });

  // 짧은 말을 소리로: 기기 안에 든 목소리로만. 직접 쓴 글은 읽지 않는다
  function aloud(i) {
    const box = globalThis.speechSynthesis, v = mode === 1 && isOn() && box?.getVoices().find((q) => q.localService && q.lang.slice(0,
      2) === lang()); if (!v) return;
    const u = new SpeechSynthesisUtterance(t(CHAT[i])); u.voice = v; u.lang = v.lang; u.volume = 0.8; box.speak(u); }
  function bubble(e, q, at, dots, used = []) {   // used: 먼저 놓은 말풍선들. 겹치면 그 위로, 위가 막히면 아래로 비킨다
    const s = q && q.t < 3 && mode < 2 ? q.s ?? (q.i >= 0 ? t(CHAT[q.i]) : '') : '', say = s || (dots ? '…' : ''); see(e, !!say); if (!say) return;
      put(e, say); const w = innerWidth, wide1 = e.offsetWidth, tall = e.offsetHeight, half = wide1 / 2 + 8, top = tall + 50;
    const x = Math.round(Math.max(half, Math.min(w - half - (w > innerHeight && !panel() ? 104 : 0), at[0]))); let y = Math.round(Math.max(top, at[1]));
    const hit = () => used.find((u) => Math.abs(u.x - x) < (u.w + wide1) / 2 + 4 && y > u.y - u.h - 4 && y - tall < u.y + 4);
    for (let i = 0, way = -1; i < 6; i++) { const u = hit(); if (!u) break; const up1 = u.y - u.h - 5; if (way < 0 && up1 < tall + 20) way = 1;
      y = way < 0 ? up1 : u.y + tall + 5; }
    used.push({ x, y, w: wide1, h: tall }); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
  setInterval(() => { if (live() && room.others().length) net.send(D.state(document.hidden || rests || pen || S.phase === 'book')); }, 125);
  // 주소를 열면 바로 방 고르기다. 하다가 새로 고쳤으면 그 방으로 돌아간다
  const wideList = () => getComputedStyle(list).gridTemplateColumns.split(' ').length;
  if (S.phase === 'title' && !S.at) { const o = net.was(); if (o) { list1(); back = true; sel = o.room; net.start(); } else rooms(); }
  return {
    writing: () => pen,
    // 멈춤 메뉴가 쓴다: 함께 하는 중인가, 방 다시 고르기, 첫 화면으로
    on: () => S.phase === 'pair' || !!now || net.on, rooms: () => { shut(); pen = false; rooms(); },
    out() { net.stop(); leave(); shut(); pen = false; if (location.hash === '#in') { history.back(); setTimeout(pair.home, 600); } else pair.home(); },
    hush: () => (talk.heard() || talk.said() ? 0.4 : 0),   // 말소리가 들리는 동안 물소리와 음악이 물러서는 만큼
    // 참이면 여기서 받은 글쇠다
    key(k, on) {
      if (S.phase === 'pair' && (DIGIT.includes(k) || k === 'a' || k === 'ok' || STEP[k])) {
        const by = document.body.dataset.by; if (!on || S.lock > 0) return true;
        if (DIGIT.includes(k)) enter(DIGIT.indexOf(k)); else if (STEP[k]) { moved = true; sel = (sel + STEP[k](wideList()) + 6) % 6; }
        else if (by === 'key' || by === 'pad') enter(sel); return true;   // 빈 곳을 눌러서는 들어가지 않는다
      }
      if (k === 'talk') { if (!on || D?.here || talk.mic) hold(on); return true; }
      if (k === 'lamp') {
        if (S.phase === 'title') { if (on && S.lock <= 0) rooms(); return true; } if (!shine()) return true;
        if (on) { held = performance.now(); clearTimeout(wait); wait = setTimeout(spread, HOLD); } else { clearTimeout(wait); if (held && !open) {
          held = 0; pick(-1); } held = 0; } return true;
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
        if (!on) { open = 0; if (!D?.here) pen = false; }
      see(lamp, on && !pen); put(lamp, t('등불')); lamp.dataset.key = 'V'; lamp.dataset.pad = 'RB'; lamp.classList.toggle('on', !!open || !!D?.call);
      // 내 마이크가 켜져 있으면 어느 화면에서나 보인다
      const mic = talk.mic, near = !!D?.here && (on || S.phase === 'book'); see(mike, (near && !pen) || mic, 'flex'); mike.dataset.key = 'G';
        mike.dataset.pad = 'LT';
      put(mike.firstChild, t(mic ? '목소리 켜짐' : '목소리')); put(mike.lastChild, t(talk.deaf ? '친구 소리 끔' : mic &&
        !talk.ok ? '잇는 중…' : talk.his ? mic ? '친구도 켰다' : '친구가 켰다' : ''));
      mike.classList.toggle('on', mic); mike.classList.toggle('say', mic && talk.said()); mike.classList.toggle('far', !talk.deaf && talk.heard());
      if (talk.his && !met1) { met1 = true; tell('친구가 목소리를 켰다. 단추를 꾹 누르면 친구 소리를 끈다.'); } see(hint, performance.now() < told1);
      if (open && finger == null && performance.now() - open > SHUT) shut(); see(fan, on && !!open, 'grid');
      if (open) { const by = document.body.dataset.by; cells.forEach((b, i) => { put(b.firstChild,
        by === 'touch' ? '' : by === 'pad' ? ARROW[i] : String(i + 1)); see(b, by !== 'pad' || i !== WRITE, ''); }); }
      const me = D?.me || [innerWidth * 0.5, 150], used = [];
      his.forEach((e, i) => { const q = D?.crew.find((c) => c.slot === i), s = q?.sign; if (q) e.style.borderColor = `rgb(${LIGHT[q.w]})`;
        bubble(e, s && !(s.t < 0 && mode === 2) ? s : null, panel() ? [innerWidth / 2, 96] : q?.at || [innerWidth * 0.8, 120], !!q && live() &&
          q.far.z, used); });
      bubble(own, D?.call, panel() ? [innerWidth / 2, innerHeight - 20] : me, false); see(desk, pen, 'flex');
    },
  };
}
