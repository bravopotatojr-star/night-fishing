// 다섯 언어: 게임은 한국어로 생각하고, 화면에 적기 바로 전에 t()가 옮긴다. 옮긴 글은 lang_*.js에 있고 sim/lang.mjs가 묶는다
export const LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文'], ['es', 'Español']];
const NAME = 'night-fishing-lang', BOOK = { en: () => import('./lang_en.js'), ja: () => import('./lang_ja.js'), zh: () => import('./lang_zh.js'),
  es: () => import('./lang_es.js') };
const open = (s) => s.replace(/\n/g, '').split('|').map((q) => q.replace(/⏎/g, '\n')), HAN = /[가-힣]/, ears = [];
let now = 'ko', exact = new Map(), forms = [], kept = new Map(), tight = false;
export const lang = () => now;
export const onLang = (f) => ears.push(f);
export const missing = new Set();   // 아직 못 옮긴 글. 시험이 읽는다

const safe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function build(ko, to) {
  exact = new Map(); forms = []; kept = new Map();
  ko.forEach((k, i) => {
    if (to[i] == null) return;
    if (!/\{\d\}/.test(k)) { exact.set(k, to[i]); return; }
    const at = [], re = k.split(/(\{\d\})/).map((p) => (/^\{\d\}$/.test(p) ? (at.push(+p[1]), '([\\s\\S]*?)') : safe(p))).join('');
    forms.push({ re: new RegExp(`^${re}$`), wide: new RegExp(`^${re.replace('*?', '*')}$`), at, to: to[i], solid: k.replace(/\{\d\}/g, '').length });
  });
  forms.sort((a, b) => b.solid - a.solid);
}
export async function setLang(code, save = true) {
  if (code !== 'ko') { const [a, b] = await Promise.all([import('./lang_ko.js'), BOOK[code]()]); build(open(a.default), open(b.default)); }
  now = code; tight = code === 'ja' || code === 'zh'; kept.clear(); won.clear(); lost.clear(); document.documentElement.lang = code === 'zh' ? 'zh-Hans' : code;
  if (save) try { localStorage.setItem(NAME, code); } catch { /* 이번에만 */ }
  ears.forEach((f) => f());
}
// 처음 온 사람은 기기의 말로, 고른 적이 있으면 고른 말로
export function firstLang(force) {
  let c = force; if (!c) try { c = localStorage.getItem(NAME); } catch { /* 기기의 말로 */ }
  if (!c) c = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2)).find((l) => LANGS.some((q) => q[0] === l)) || 'en';
  return LANGS.some((q) => q[0] === c) ? c : 'ko';
}
const TAIL = /^(.+?)(으로|에서|까지|부터|이|가|을|를|은|는|로|의|도|에|와|과)$/;
const glue = (a, b) => (!a || !b ? a + b : tight && !/[a-zA-Z0-9]$/.test(a) ? a.trimEnd() + b.trimStart() : a + b);
// 글틀에 맞춰 옮긴다. 먼저는 끼워 넣는 자리에 온전한 문장이 들어가지 않는 것만 본다. 안 그러면 뒷글의 자리가 앞글을 통째로 삼킨다
const WHOLE = /[.!?…]["”\u2069]?\s+\S/;
function fit(m, deep, loose) {

  for (const f of forms) for (const re of [f.re, f.wide]) {   // 이름에 띄어쓰기가 있으면 넓게 잡는 쪽이 맞는다
    const q = m.match(re) || `${m} `.match(re); if (!q || (!loose && q.slice(1).some((x) => WHOLE.test(x)))) continue;
    const got = []; let ok = true; f.at.forEach((n, i) => { const r = ok && turn(q[i + 1], deep + 1); if (r == null || r === false) ok = false;
      else got[n] = r; });
    if (ok) return f.to.replace(/\{(\d)\}/g, (_, n) => got[n] ?? '');
  }
  return null;
}
// 옮기지 못하면 null. 한 번 뒤진 조각은 적어 둔다: 안 그러면 못 옮기는 글 하나를 쪼개는 모든 경우로 다시 뒤져 화면이 수십 초 멎는다
const won = new Map(), lost = new Map();   // lost: 못 옮긴 조각과 그때의 깊이. 더 깊은 데서는 더 볼 것이 없다
function turn(s, deep = 0) {
  if (!HAN.test(s)) return s; if (won.has(s)) return won.get(s); if (lost.get(s) <= deep) return null;
  const r = seek(s, deep); if (won.size + lost.size > 9000) { won.clear(); lost.clear(); } if (r == null) lost.set(s, deep); else won.set(s, r); return r;
}
function seek(s, deep) {
  const head = s.match(/^\s*/)[0], foot = s.match(/\s*$/)[0], m = s.trim(); if (head || foot) { const r = turn(m, deep);
    return r == null ? null : head + r + foot; }
  if (exact.has(m)) return exact.get(m);
  if (deep > 6) return null;
  const quote = m.match(/^([\u2068]?")([^"]+)("[\u2069]?)$/); if (quote) { const r = turn(quote[2], deep + 1); if (r != null) return now === 'ja'
      ? `「${r}」` : quote[1] + r + quote[3]; }
  const neat = fit(m, deep, false); if (neat != null) return neat;
  for (let i = m.length - 1; i > 0; i--) {   // 여러 글이 이어진 것: 앞에서부터 가장 길게 맞는 만큼
    if (!/[.!?…"”\u2069\n,·:)]/.test(m[i - 1]) && !/^칸 /.test(m.slice(i - 1)) && m[i] !== '·' && m[i] !== '(' && m[i] !== '\n') continue;
    const a = m.slice(0, i), b = m.slice(i); if (!HAN.test(a) && !/\s/.test(b[0])) continue;
    const list = a.at(-1) === ',', c = list ? a.slice(0,
      -1) : a.trim(), x0 = !HAN.test(a) ? a : exact.get(c) ?? (/^[\u2068"]/.test(c) || forms.some((f) => f.re.test(c)) ? turn(c, deep + 1) : null);
    if (x0 == null) continue; const x = list && HAN.test(a) ? x0 + (tight ? '、' : ',') : x0;
    const y = turn(b, deep + 1); if (y != null) return glue(x + (HAN.test(a) ? a.match(/\s*$/)[0] : ''), y);
  }
  const any = fit(m, deep, true); if (any != null) return any;
  const k = m.match(TAIL); if (k && exact.has(k[1])) return exact.get(k[1]);
  return null;
}
export function t(s) {
  if (now === 'ko' || typeof s !== 'string' || !HAN.test(s)) return s;
  let r = kept.get(s); if (r !== undefined) return r;
  r = turn(s); if (r == null) { missing.add(s); r = s; }
  r = tight ? r.replace(/([\u3000-\u9fff\uff00-\uffef]) +(?=[\u3000-\u9fff\uff00-\uffef0-9+])/g,
    '$1').replace(/, (?=[\u3000-\u9fff])/g, '、').replace(/ *· */g, ' · ') : r.replace(/ (:\d)/g, '$1');
  if (kept.size > 3000) kept.clear(); kept.set(s, r); return r;
}
// 처음부터 적혀 있는 글(index.html)을 바꾼다
const own = new Map();
export function sweep() {
  for (const e of document.querySelectorAll('button,p,span,b,h1,h2')) if (!own.has(e) && !e.children.length && HAN.test(e.textContent)) own.set(e,
    e.textContent);
  for (const e of document.querySelectorAll('[data-key],[aria-label]')) for (const a of ['data-key',
    'aria-label']) { const k = `ko-${a}`, v = e.getAttribute(k) || e.getAttribute(a);
    if (v && HAN.test(v)) { e.setAttribute(k, v); e.setAttribute(a, t(v)); } }
  for (const [e, s] of own) e.textContent = t(s);
  const p = document.querySelector('#turn p'); if (p) p.textContent = t('휴대폰을 가로로 돌리면 물가가 넓게 보인다.');
}
