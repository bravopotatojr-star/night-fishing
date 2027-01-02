// 함께 하기의 집 안 주소: 기본 주소는 서버가 끼워 주고(tools/home/home.json), 기기마다 "손에 맞추기"에서 바꾼다. 집 안 주소가 아니면 받지 않는다
import { KEYS, PAD } from './input.js';
import { onLang, t } from './lang.js';

const HOME = document.querySelector('meta[name="home"]')?.content || '';   // 인터넷에 올린 판에는 없다 (D-239)
const NAME = 'night-fishing-home', PORT = 8470, $ = (id) => document.getElementById(id);
// 적은 것을 '주소:문'으로 다듬는다. 집 안 주소가 아니면 빈 글
export function tidy(s) {
  const m = /^(?:http:\/\/)?(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{2,5}))?\/?$/.exec(s.trim()); if (!m) return '';
  const q = m[1].split('.').map(Number), port = +(m[2] || PORT);
  const ours = q[0] === 127 || q[0] === 10 || (q[0] === 192 && q[1] === 168) || (q[0] === 172 && q[1] > 15 && q[1] < 32);
  return ours && q.every((n) => n < 256) && port < 65536 ? `${q.join('.')}:${port}` : '';
}
// 집 안 서버가 대답하는가: true 켜짐, false 꺼짐, null 모름(브라우저가 확인을 막는다). 인터넷 판에서는 크롬이 처음 한 번 허락을 묻는다
async function awake(at) {
  const can = () => (location.protocol !== 'https:' ? 'granted' : navigator.permissions.query({ name: 'local-network-access' }).then((p) => p.state,
    () => ''));
  const was = await can(); if (!was || was === 'denied') return null;
  const ok = await fetch(`http://${at}/rooms`, { mode: 'no-cors', cache: 'no-store', targetAddressSpace: at.startsWith('127.') ? 'loopback' : 'local',
    signal: AbortSignal.timeout(was === 'prompt' ? 30000 : 4000) }).then(() => true, () => false);
  return ok || (await can() === 'granted' ? false : null);
}
export function makeHome({ title }) {
  if (document.querySelector('meta[name="duo"]')) return { show() {}, key: () => false };   // 벌써 집 안 서버에 와 있다
  let at = HOME, busy = false, off = 0, asked = false; try { at = localStorage.getItem(NAME) ?? HOME; } catch { /* 기본 주소로 */ }
  const go = document.createElement('button'), box = document.createElement('input'), tag = document.createElement('label');
  tag.htmlFor = 'homeAt'; go.id = 'duoBtn'; box.id = 'homeAt'; box.autocomplete = 'off'; box.inputMode = 'url'; KEYS.KeyV = 'lamp'; PAD[5] = 'lamp';
  $('ok').after(go); $('fitShut').before(tag, box);
  const words = () => { tag.textContent = t('함께 하기 주소');
    go.textContent = t(busy ? '서버를 찾는 중…' : off ? '서버가 꺼져 있다' : '함께 하기'); }; onLang(words);
  const set = (s) => { at = box.value = s || HOME; try { if (at === HOME) localStorage.removeItem(NAME); else localStorage.setItem(NAME, at);
    } catch { /* 이번에만 */ } };
  const link = tidy(/[#&]home=([^&]+)/.exec(location.hash)?.[1] || ''); box.value = at; words();   // #home=주소 로 한 번 열면 이 기기가 기억한다
  if (link) { set(link); history.replaceState(null, '', location.pathname + location.search); }
  for (const k of ['keydown', 'keyup', 'keypress']) box.addEventListener(k, (e) => { e.stopPropagation(); if (e.key === 'Enter') box.blur(); });
  box.addEventListener('change', () => {   // 비우면 기본 주소로 돌아간다
    const s = tidy(box.value), bad = !s && !!box.value.trim(); $('fitNote').textContent = bad ? t('집 안 주소만 쓸 수 있다.') : ''; if (bad) return;
    set(s); if (asked && at) { $('fitShut').click(); enter(); } asked = false; });
  const ask = () => { $('fitBtn').click(); asked = true; $('fitNote').textContent = t('집 안 서버의 주소를 한 번만 적으면 이 기기가 기억한다.'); box.focus(); };
  async function enter() {   // 누를 때 확인한다. 꺼져 있으면 여기서 알려 주고, 확인할 수 없으면 그냥 가 본다
    if (busy || !title()) return; if (!at) { ask(); return; } busy = true; off = 0; words(); const on = await awake(at); busy = false;
    if (on !== false && title()) location.href = `http://${at}/#in`; else if (on === false) { clearTimeout(off); off = setTimeout(() => { off = 0; words();
      }, 4000); } words();
  }
  go.addEventListener('click', (e) => { if (e.detail) enter(); }); addEventListener('pageshow', words);
  return { show() { const on = title() ? '' : 'none'; if (go.style.display !== on) go.style.display = on; },
    key(k, on) { if (k !== 'lamp') return false; if (on) enter(); return true; } };
}
