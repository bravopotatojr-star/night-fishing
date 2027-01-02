// 이름 없는 계정: 묻지 않고 UUID 하나를 만들어 이 기기에 두고, 집 안 서버(3070)에 닿을 때 기록을 저장하고 맞춘다 (D-267). 닉네임은 설정에서 적고 싶을 때만
import { onLang, t } from './lang.js';
const ID = 'night-fishing-id', SYNC = 'night-fishing-sync', GAME = 'night-fishing', $ = (id) => document.getElementById(id);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, EVERY = 15000, LONG = 10;
const get = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set = (k, v) => { try { localStorage.setItem(k, v);
  } catch { /* 이번에만 */ } };
// 집 안 주소(http)에서는 randomUUID가 없어서 직접 만든다
const make = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
  return [...b].map((v, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + v.toString(16).padStart(2, '0')).join(''); };
const sum = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + ':' + s.length; };
// 둘 가운데 더 간 쪽: 수는 큰 것, 묶음은 칸마다, 목록은 둘 다
export function best(a, b) {
  if (a == null || b == null) return a ?? b; if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) { if ([...a, ...b].every((v) => typeof v === 'number')) return Array.from({ length: Math.max(a.length,
    b.length) }, (_, i) => best(a[i], b[i]));
    return [...new Map([...b, ...a].map((v) => [JSON.stringify(v), v])).values()]; }
  if (typeof a === 'object' && typeof b === 'object') { const o = { ...b, ...a }; for (const k in a) if (k in b) o[k] = best(a[k], b[k]); return o; }
  return a || b;
}
// 새것을 따르되 사전, 이상한 것, 사연, 도장은 합친다. 새것이 아직 여행 전이면 여행을 떠난 쪽을 따른다
export function merge(newer, older) {
  if (!older?.fish) return newer; if (!newer?.fish) return older; const [a, b] = !newer.world && older.world ? [older,
    newer] : [newer, older], o = { ...b, ...a };
  for (const k of ['fish', 'odd', 'stories', 'tips', 'nights']) if (a[k] != null && b[k] != null) o[k] = best(a[k], b[k]);
  if (a.world && b.world) o.world = { ...b.world, ...a.world, done: best(a.world.done || {}, b.world.done || {}), tidy: best(a.world.tidy, b.world.tidy) };
  return o;
}
// host: 집 안 서버의 주소와 물어도 되는지를 알려 주는 쪽. 허락을 새로 묻지는 않는다
export function makeAccount({ game, host, live }) {
  const { S } = game, me = /[#&]me=([0-9a-f-]{36})/.exec(location.hash)?.[1]; let id = get(ID), busy = false, due = 1, code = '', st = {};
  try { st = JSON.parse(get(SYNC)) || {}; } catch { /* 처음 */ }
  if (me) history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/&?me=[0-9a-f-]{36}/, '').replace(/^#$/, ''));
  if (me && UUID.test(me) && me !== id) { id = me; st = { nick: st.nick }; set(ID, id); set(SYNC, JSON.stringify(st)); }   // 인터넷판에서 건너왔으면 같은 사람이다
  if (!UUID.test(id)) { id = make(); set(ID, id); }
  const jot = (o) => { Object.assign(st, o); set(SYNC, JSON.stringify(st)); }, mine = () => get(GAME) || '{}', fresh = (s) => s === '{}',
    mark = (s) => sum(s + '|' + (st.nick || ''));
  const call = async (o) => { const at = await host(); if (!at) return [0, {}];
    const r = await fetch(at.url + '/save', { method: 'POST', body: JSON.stringify(o), cache: 'no-store', signal: AbortSignal.timeout(6000), ...at.how });
      return [r.status, await r.json().catch(() => ({}))]; };
  const take = (o) => { const s = JSON.stringify(o); set(GAME, s); game.take(JSON.parse(s)); };
  async function sync() {
    if (busy || !live) return false; busy = true;
    try {
      let s = mine(); const [ok, far] = await call({ k: 'get', id }); if (ok !== 200) return false; const title = game.title();
      if (far.rev !== (st.rev || 0) && far.rev) {   // 다른 기기에서 더 했다
        if (!title) return false; const same = fresh(s) || (st.sum && mark(s) === st.sum); if (s !== mine()) return false;
        if (!st.nickAt || same) jot({ nick: far.nick || st.nick || '' }); const o = same ? far.save : merge(...((st.at || 0) > far.t ? [JSON.parse(s),
          far.save] : [far.save, JSON.parse(s)]));
        take(o); s = mine(); jot({ rev: far.rev, sum: same ? mark(s) : '' }); draw();
      } else if (!far.rev && st.rev) jot({ rev: 0, sum: '' });
      if ((fresh(s) && !st.nick) || mark(s) === st.sum) return true;
      const sent = mark(s), [done, r] = await call({ k: 'put', id, base: st.rev || 0, nick: st.nick || '', save: JSON.parse(s) });
        if (done !== 200) { due = 2; return false; }
      jot({ rev: r.rev, sum: sent, nickAt: 0 }); return true;
    } catch { return false; } finally { busy = false; }
  }
  // 설정의 칸: 닉네임, 다른 기기에서 이어 하기
  const tag = document.createElement('label'), nick = document.createElement('input'), link = document.createElement('button'),
    into = document.createElement('input');
  tag.htmlFor = nick.id = 'nickIn'; nick.maxLength = LONG; nick.autocomplete = 'off'; link.id = 'linkBtn'; into.id = 'linkIn'; into.inputMode = 'numeric';
    into.maxLength = 6; into.autocomplete = 'off';
  $('fitShut').before(tag, nick, link, into); const say = (s) => { $('fitNote').textContent = s ? t(s) : ''; };
  const draw = () => { tag.textContent = t('닉네임'); nick.placeholder = t('적지 않아도 된다'); nick.value = st.nick || ''; into.placeholder = t('여섯 자리 적기');
    into.setAttribute('aria-label', t('여섯 자리 적기'));
    link.textContent = code ? `${code.slice(0, 3)} ${code.slice(3)}` : t('다른 기기와 잇기'); }; onLang(draw); draw();
  for (const e of [nick, into]) for (const k of ['keydown', 'keyup', 'keypress']) e.addEventListener(k, (v) => { v.stopPropagation();
    if (v.key === 'Enter') e.blur(); });
  nick.addEventListener('change', () => {
    const s = [...nick.value.normalize('NFC').replace(/[\p{Cc}\p{Cf}<>&"']/gu, '').trim()].slice(0, LONG).join(''); nick.value = s;
    jot({ nick: s, nickAt: 1, at: Date.now() }); due = 1; });
  link.addEventListener('click', async () => { say(''); await sync(); const [ok, r] = await call({ k: 'code', id }).catch(() => [0, {}]);
    if (ok === 200) { code = r.code; setTimeout(() => { code = ''; draw(); }, 600000); 
      say('다른 기기의 이 칸에 이 여섯 자리를 적으면 기록이 이어진다. 10분 동안 쓸 수 있다.');
      } else say('집 안 서버에 닿지 않는다.'); draw(); });
  into.addEventListener('change', async () => { const n = into.value.replace(/\D/g, ''); into.value = ''; if (n.length !== 6) return;
    const [ok, r] = await call({ k: 'join', code: n }).catch(() => [0, {}]);
    if (ok !== 200 || !UUID.test(r.id)) { say(ok ? '맞지 않는 번호다.' : '집 안 서버에 닿지 않는다.'); return; }
    id = r.id; set(ID, id); jot({ rev: 0, sum: '' }); say('이어졌다. 첫 화면에서 기록이 합쳐진다.'); due = 0.1; });
  let was = ''; addEventListener('pagehide', () => { if (live && mark(mine()) !== st.sum) sync(); });
  return { id: () => id, nick: () => st.nick || '', sync,
    step(dt) { if (!live || (due -= dt) > 0) return; due = EVERY / 1000; const s = mine(); if (was && s !== was) jot({ at: Date.now() }); was = s; sync();
      } };
}
