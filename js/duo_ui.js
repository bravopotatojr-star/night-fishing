// 함께 하기의 화면: 방 고르기, 밤 열고 닫기, 오고 가는 친구, 동틀 녘의 한 장, 등불 단추와 짧은 말, 직접 쓰기. 집 안 서버가 내준 판에서만 불러온다
import { CHAT, DUO, WATERS, pairUp, softIo, waterOf } from './duo.js';
import { makeNet } from './duo_net.js';
import { drawDuo } from './draw_duo.js';
import { KEYS, PAD } from './input.js';
import { lang, onLang, t } from './lang.js';
import { isOn } from './sound.js';
import { shown, swim, wide } from './art.js';
import { PLACES, wild } from './world.js';

const HOLD = 280, SHUT = 4500, LONG = 40, NAME = 'night-fishing-talk', KEPT = 'night-fishing-duo-night', WRITE = 5;
  // 꾹 누르기(ms), 펴 둔 말이 닫히는 시간, 글 길이, "직접 쓰기"의 칸
const TALK = ['친구 말: 보기', '친구 말: 소리로도', '친구 말: 끄기'], ARROW = ['↑', '→', '↓', '←', 'Y', ''], DIGIT = ['bait0', 'bait1', 'bait2', 'bait3', 'buy4', 'buy5'],
  CROSS = ['up', 'right', 'down', 'left', 'book'];
const $ = (id) => document.getElementById(id), make = (tag, id, on, text = '') => { const e = document.createElement(tag); e.id = id;
  e.textContent = text; on.append(e); return e; };
const put = (e, s) => { if (e.textContent !== s) e.textContent = s; }, see = (e, on, how = 'block') => { const v = on ? how : 'none';
  if (e.style.display !== v) e.style.display = v; };

const placeName = (i) => PLACES.find((p) => p.id === WATERS[i]).name;
// 방 고르기의 글쇠: 숫자 1~6, 또는 화살표(십자키)로 옮기고 큰 단추
const STEP = { left: () => -1, right: () => 1, up: (w) => -w, down: (w) => w };

export function makeTogether({ game }) {
  const { S, pair } = game, told = {}; KEYS.KeyV = 'lamp'; PAD[5] = 'lamp';
  const long = window.__game && +new URLSearchParams(location.search).get('dawn');
  if (long) DUO.night = long;   // 시험할 때만 밤의 길이를 정한다
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'duo.css'; document.head.append(css);
  // 첫 화면의 단추, 등불 단추, 여섯 말, 말풍선 둘, 쓰는 칸
  const go = make('button', 'duoBtn', $('sheet')), lamp = make('button', 'lamp', document.body), fan = make('div', 'signs', document.body),
    his = make('div', 'farSay', document.body), own = make('div', 'mySay', document.body), desk = make('div', 'write', document.body),
      ink = make('input', 'ink', desk),
    push = make('button', 'inkGo', desk), stop = make('button', 'inkNo', desk), fit = make('button', 'fit_talk', $('fitBox')), page = make('div',
      'caught', $('sheet'));
      const list = make('div', 'rooms', $('sheet')); $('sheet').insertBefore(list, $('ok'));
      const addr = make('b', 'addr', $('sheet')); $('sheet').insertBefore(addr, $('ok'));
      $('ok').after(go); $('sheet').insertBefore(page, $('ok'));
  $('fitBox').insertBefore(fit, $('fit_buzz').nextSibling); ink.maxLength = LONG * 2; ink.autocomplete = 'off'; ink.enterKeyHint = 'send';
    his.setAttribute('role', 'status');
  const cells = [...CHAT, '직접 쓰기'].map((_, i) => { const b = make('button', 'sign' + i, fan); b.append(document.createElement('i'),
    document.createElement('span')); return b; });
  let mode = 0; try { mode = (+localStorage.getItem(NAME) || 0) % 3; } catch { /* 처음 그대로 */ }
  let D = null, now = null, ready = false, his1 = 0, take = false, back = false, rests = false, open = 0, held = 0, pen = false, sent = [],
    read = null, note = 0,
    drawn = '', saved = 0, count = null, sel = 0, moved = false, asks = 0;
  // his1: 1 친구도 다음 물가로 가려 한다, 2 벌써 가 있다. take: 먼저 있던 친구의 밤을 받을 차례다. back: 새로 고쳐 돌아왔다
  const doors = WATERS.map((id, i) => { const b = make('button', 'room' + i, list); b.append(document.createElement('b'), document.createElement('span'));
    b.addEventListener('click', (e) => { if (e.detail && S.phase === 'pair' && S.lock <= 0) enter(i); }); return b; });
  const words = () => { put(fit, t(TALK[mode])); put(push, t('보내기')); put(stop, t('닫기')); ink.placeholder = t('친구에게 쓸 말'); cells.forEach((b,
    i) => put(b.lastChild, t(CHAT[i] || '직접 쓰기'))); };
  onLang(words); words();
  fit.addEventListener('click', () => { mode = (mode + 1) % 3; words(); try { localStorage.setItem(NAME, mode); } catch { /* 이번에만 */ } });

  const live = () => !!D && !D.over, panel = () => !!now && S.phase === 'clear';
  const who = {
    ok() { if (S.phase === 'pair') return; ready = true; net.send({ k: his1 > 1 ? 'j' : 'r' }); again(); },
    no() { const out = S.phase === 'pair'; net.stop(); leave(); shut(); pen = false; if (!out) rooms(); else if (location.hash === '#in') history.back();
      else pair.home(); },
    end(how, line) { ready = false; drawn = ''; pair.show(who, 'clear', '아침이 왔다', line, '다음 물가로', '그만하기'); again(); },
    io: (io) => softIo(io, who.end),
  };
  const net = makeNet({
    full() { if (!now) rooms('그 방에는 벌써 둘이 있다. 다른 방을 고르자.'); },
    seat(n) { take = !!n; if (now) return; if (n) setTimeout(alone, 1500); else alone(); },
    hi() { if (!take) { net.send(sync()); D.link(true); again(); } },
    gone: away, lost: away,
    say(m) {
      if (m.k === 'sync') meet(m); else if (!D?.here) return;
      else if (m.k === 'r') { his1 = 1; again(); } else if (m.k === 'j') { if (live()) { net.send(sync()); D.link(true); } else { his1 = 1; again(); } }
      else if (!(D.over && m.k === 's') && !(his1 > 1 && 'fx'.includes(m.k))) { D.hear(m); if ((m.k === 'c' || m.k === 't' || m.k === 'w') &&
        panel()) note = 0; }
    },
  });
  const sync = () => { const { t, v } = D.save(); return { k: 'sync', ...now, t, v, b: live() ? 1 : 0 }; };
  function leave() { D = now = null; ready = take = back = false; his1 = 0; }
  function away() { take = false; his1 = 0; D?.link(false); if (!now) alone(); again(); }
  // 방 고르기: 물가 여섯 곳이 그대로 방이다. 누르면 바로 낚시하고, 같은 방을 누른 사람은 건너편에 나타난다
  function rooms(line) { net.stop(); leave(); list1(line); }
  function list1(line = '아무 방이나 누르면 바로 낚시한다. 같은 방이면 함께다.') { count = null; moved = false;
    pair.show(who, 'pair', '어느 방으로 갈까?', line, '', '첫 화면으로'); look(); }
  function look() { if (S.phase !== 'pair') return; const n = ++asks; net.look().then((q) => { if (n !== asks || S.phase !== 'pair') return; count = q;
    if (!moved && q?.includes(1)) sel = q.indexOf(1); }); }   // 누가 있는 방을 먼저 골라 둔다
  setInterval(look, 1200);
  function enter(no) { leave(); sel = no; net.start(no); }
  const kept = () => { try { return JSON.parse(sessionStorage.getItem(KEPT)); } catch { return null; } },
    fresh = (d, i) => ({ d: d % WATERS.length, i, e: 1 + Math.floor(Math.random() * 99998) });   // rng-ok 물의 씨앗
  // 혼자서 밤을 연다. 새로 고쳐 돌아왔으면 하던 밤이다
  function alone() { if (!now && net.on) begin((back && kept()) || fresh(net.room, 1)); }
  // 친구의 밤 소식. 먼저 있던 사람의 밤은 그대로 두고, 나중에 온 쪽이 맞춘다
  function meet(m) {
    const mine = take; take = false;
    if (m.b && (!now || ready || (mine && live()))) {
      if (m.e !== now?.e) { if (live() && now.d === m.d) { now = { d: m.d, e: m.e, i: m.i }; D.tune(m); } else begin(m); }
    } else if (!now) begin(fresh(m.d + 1, m.i + 1));   // 친구는 아침 화면을 보고 있다. 먼저 다음 물가로 간다
    else if (m.b && panel()) { his1 = 2; now = { ...now, d: m.d, i: m.i }; }
    if (mine && !m.b && live()) net.send(sync()); D.link(true); again();
  }
  function begin({ d, e, i, t = 0, v = 0 }) {
    const o = kept(), salt = e * 2 + net.seat; now = { d, e, i }; ready = false; his1 = 0; shut(); const io = pair.open(who, waterOf(d), salt, DUO.kind);
    D = pairUp({ M: S.M, io, seed: salt * 7, sea: e, send: net.send, round: i, was: { t, v, mine: o?.e === e ? o.mine : [] }, told });
    const at = D; at.draw = (g, P, M, time, fx) => drawDuo(g, P, M, at, time, fx);   // 밤이 끝나고 D를 비운 뒤에도 뒤에 남아 그려진다
    if (window.__game) window.__duo = D;   // 시험할 때만
  }
  // 끝 화면: 혼자면 바로, 둘이면 둘 다 "다음 물가로"를 누르면 다음 물가다
  function again() {
    const two = D?.here; if (ready && (!two || (his1 === 1 && net.seat === 0))) { begin(fresh(now.d + 1, now.i + 1)); if (two) { net.send(sync());
      D.link(true); } return; }
    if (!panel()) return; const p = S.panel; p.base ??= p.line; p.ok = ready ? '' : '다음 물가로';
    p.line = p.base + (ready ? ' 친구가 누르기를 기다린다.' : his1 ? ' 친구는 벌써 기다린다.' : '');
  }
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
    if (fast()) { net.send(i < 0 ? { k: 'w' } : { k: 'c', i }); D.wave(i); note = 0; }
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
  function bubble(e, q, at, dots) {
    const s = q && q.t < 3 && mode < 2 ? q.s ?? (q.i >= 0 ? t(CHAT[q.i]) : '') : '', say = s || (dots ? '…' : ''); see(e, !!say); if (!say) return;
      put(e, say); const w = innerWidth, half = e.offsetWidth / 2 + 8;
    const x = Math.round(Math.max(half, Math.min(w - half, at[0]))), y = Math.round(Math.max(e.offsetHeight + 50, at[1]));
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
  setInterval(() => { if (live() && D.here) net.send(D.state(document.hidden || rests || pen || S.phase === 'book')); }, 125);
  // 주소를 열면 바로 방 고르기다. 하다가 새로 고쳤으면 그 방으로 돌아간다
  const wideList = () => getComputedStyle(list).gridTemplateColumns.split(' ').length;
  if (S.phase === 'title' && !S.at) { const o = net.was(); if (o) { list1(); back = true; sel = o.room; net.start(); } else rooms(); }
  return {
    writing: () => pen,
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
          held = 0; pick(-1); } held = 0; } return true;
      }
      if (!on || (!open && !held)) return false; const i = document.body.dataset.by === 'pad' ? CROSS.indexOf(k) : DIGIT.indexOf(k);
        if (i < 0) return false; clearTimeout(wait); pick(i); return true;
    },
    step(dt, r) { rests = r; if (!D) return; D.clock(dt); if (live() && (saved -= dt) < 0) { saved = 1;
      try { sessionStorage.setItem(KEPT, JSON.stringify({ ...now, ...D.save() })); } catch { /* 새로 고치면 새 장이다 */ } } if (D.sign &&
        D.sign !== read && D.sign.t >= 0) { read = D.sign;
      if (read.i >= 0) aloud(read.i); } },
    show() {
      document.body.classList.toggle('duo', live()); document.body.classList.toggle('duoend', panel());
      const pick1 = S.phase === 'pair'; see(list, pick1, 'grid'); document.body.classList.toggle('duorooms', pick1);
      if (pick1) doors.forEach((b, i) => { const n = count?.[i] || 0; put(b.firstChild, t(placeName(i)));
        put(b.lastChild, t(!count ? '…' : n > 1 ? '둘이 낚시 중' : n ? '누가 낚시 중' : '비어 있다')); b.dataset.n = n;
        b.classList.toggle('pick', i === sel && (document.body.dataset.by !== 'touch' || n === 1)); });
      see(addr, pick1); if (pick1) put(addr, `${t('다른 기기에서도')} ${location.host}`);
      see(page, panel(), 'flex'); if (panel()) sheet();
      const title = S.phase === 'title'; see(go, title, ''); if (title) put(go, t('함께 하기')); const on = shine();
        if (!on) { open = 0; if (!D?.here) pen = false; }
      see(lamp, on && !pen); put(lamp, t('등불')); lamp.dataset.key = 'V'; lamp.dataset.pad = 'RB'; lamp.classList.toggle('on', !!open || !!D?.call);
      if (open && finger == null && performance.now() - open > SHUT) shut(); see(fan, on && !!open, 'grid');
      if (open) { const by = document.body.dataset.by; cells.forEach((b, i) => { put(b.firstChild,
        by === 'touch' ? '' : by === 'pad' ? ARROW[i] : String(i + 1)); see(b, by !== 'pad' || i !== WRITE, ''); }); }
      const at = panel() ? [innerWidth / 2, 96] : D?.at || [innerWidth * 0.8, 120], me = D?.me || [innerWidth * 0.5, 150]; bubble(his, D?.sign &&
        !(D.sign.t < 0 && mode === 2) ? D.sign : null, at, live() && D.far.z);
      bubble(own, D?.call, panel() ? [innerWidth / 2, innerHeight - 20] : me, false); see(desk, pen, 'flex');
    },
  };
}
