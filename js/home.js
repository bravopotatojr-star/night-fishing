// 함께 하기의 집 안 주소: 기본은 아래의 한 줄이고(tools/home/home.json과 같게), 기기마다 "손에 맞추기"에서 바꾼다. 집 안 주소가 아니면 받지 않는다
import { KEYS, PAD } from './input.js';
import { onLang, t } from './lang.js';

const HOME = document.querySelector('meta[name="home"]')?.content || '192.168.55.20:8470';   // 집 안에서만 통하는 주소 (D-250)
const NAME = 'night-fishing-home', PORT = 8470, $ = (id) => document.getElementById(id);
// 적은 것을 '주소:문'으로 다듬는다. 집 안 주소가 아니면 빈 글
export function tidy(s) {
  const m = /^(?:http:\/\/)?(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{2,5}))?\/?$/.exec(s.trim()); if (!m) return '';
  const q = m[1].split('.').map(Number), port = +(m[2] || PORT);
  const ours = q[0] === 127 || q[0] === 10 || (q[0] === 192 && q[1] === 168) || (q[0] === 172 && q[1] > 15 && q[1] < 32);
  return ours && q.every((n) => n < 256) && port < 65536 ? `${q.join('.')}:${port}` : '';
}
// 집 안 서버가 대답하는가: true 켜짐, false 꺼짐, null 모름(브라우저가 확인을 막는다). 인터넷 판에서는 크롬이 처음 한 번 허락을 묻는다
async function allowed(at) {
  // 새 크롬은 허락을 "집 안"과 "이 컴퓨터 안"으로 나눴다. 옛 이름으로만 물으면 허락받고도 모른다
  const ask = (name) => navigator.permissions.query({ name }).then((p) => p.state, () => '');
  return location.protocol !== 'https:' ? 'granted' : await ask(at.startsWith('127.') ? 'loopback-network' : 'local-network') || ask('local-network-access');
}
const space = (at) => (at.startsWith('127.') ? 'loopback' : 'local');
async function awake(at) {
  const was = await allowed(at); if (!was || was === 'denied') return null;
  const ok = await fetch(`http://${at}/rooms`, { mode: 'no-cors', cache: 'no-store', targetAddressSpace: space(at),
    signal: AbortSignal.timeout(was === 'prompt' ? 30000 : 4000) }).then(() => true, () => false);
  return ok || (await allowed(at) === 'granted' ? false : null);
}
// here(주소): 이 쪽을 떠나지 않고 함께 하기를 연다. 마이크는 https에서만 켜지므로, 되는 브라우저에서는 그 서버의 쪽으로 가지 않는다
export function makeHome({ title, here, who }) {
  if (document.querySelector('meta[name="duo"]')) return { show() {}, key: () => false, host: () => ({ url: location.origin, how: {} }) };
      // 벌써 집 안 서버에 와 있다
  let at = HOME, busy = false, off = 0, done = false; try { at = localStorage.getItem(NAME) || HOME; } catch { /* 기본 주소로 */ }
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
    set(s); });
  // 홈피의 창 안에서 열었으면 바깥 창째로 간다. 안쪽 창만으로는 브라우저가 집 안 서버로 넘어가는 것을 막는다
  const leave = (url) => { let to = window; try { if (top.location.href) to = top; } catch { /* 남의 창 안이면 이 창만 */ } to.location.href = url; };
  async function enter() {   // 누를 때 확인한다. 꺼져 있으면 여기서 알려 주고, 확인할 수 없으면 그냥 가 본다
    if (busy || !title()) return; busy = true; off = 0; words(); const on = await awake(at); busy = false;
    if (on && title() && stays()) join(); else if (on !== false && title()) leave(`http://${at}/#in&me=${who()}`); else if (on === false) {
      clearTimeout(off); off = setTimeout(() => { off = 0; words();
      }, 4000); } words();
  }
  const stays = () => location.protocol === 'https:' && !!navigator.mediaDevices && !!window.RTCPeerConnection;
  function join() { done = true; go.remove(); return here(at); }
  // 하다가 새로 고쳤으면 그 방으로 돌아간다
  if (at && stays() && sessionStorage.getItem('night-fishing-duo')) awake(at).then((on) => { if (on && title() && !done) join(); });
  go.addEventListener('click', (e) => { if (e.detail) enter(); }); addEventListener('pageshow', words);
  return { show() { if (done) return; const on = title() ? '' : 'none'; if (go.style.display !== on) go.style.display = on; },
    // 계정이 쓴다: 이미 허락받은 인터넷판에서만 집 안 서버의 주소를 알려 준다. 새로 묻지 않는다
    async host() { if (location.protocol !== 'https:' || await allowed(at) !== 'granted') return null;
      return { url: `http://${at}`, how: { mode: 'cors', targetAddressSpace: space(at) } }; },
    key(k, on) { if (done || k !== 'lamp') return false; if (on) enter(); return true; } };
}
