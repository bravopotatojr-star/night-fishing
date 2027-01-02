// 함께 하기의 집 안 주소: 기본 주소는 서버가 끼워 주고(tools/home/home.json), 기기마다 "손에 맞추기"에서 바꾼다. 집 안 주소가 아니면 받지 않는다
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
export function makeHome({ title }) {
  if (document.querySelector('meta[name="duo"]')) return { show() {} };   // 벌써 집 안 서버에 와 있다
  let at = HOME; try { at = localStorage.getItem(NAME) ?? HOME; } catch { /* 기본 주소로 */ }
  const go = document.createElement('button'), box = document.createElement('input'), tag = document.createElement('label');
  tag.htmlFor = 'homeAt'; go.id = 'duoBtn'; box.id = 'homeAt'; box.autocomplete = 'off';
    box.inputMode = 'url';
  $('sheet').insertBefore(go, $('pair')); $('fitBox').insertBefore(tag, $('fitShut')); $('fitBox').insertBefore(box, $('fitShut')); box.value = at;
  const words = () => { go.textContent = t('함께 하기'); tag.textContent = t('함께 하기 주소'); }; onLang(words);
    words();
  for (const k of ['keydown', 'keyup', 'keypress']) box.addEventListener(k, (e) => { e.stopPropagation(); if (e.key === 'Enter') box.blur(); });
  box.addEventListener('change', () => {   // 비우면 기본 주소로 돌아간다
    const s = tidy(box.value), bad = !s && !!box.value.trim(); $('fitNote').textContent = bad ? t('집 안 주소만 쓸 수 있다.') : ''; if (bad) return;
    at = box.value = s || HOME; try { if (at === HOME) localStorage.removeItem(NAME); else localStorage.setItem(NAME, at); } catch { /* 이번에만 */ } });
  go.addEventListener('click', (e) => { if (e.detail && title()) location.href = `http://${at}/`; });
  return { show() { const on = at && title() ? '' : 'none'; if (go.style.display !== on) go.style.display = on; } };
}
