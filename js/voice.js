// 마을 사람의 목소리: 사람마다 녹음해 둔 그 나라 말을 낸다. 녹음이 없는 말은 기기의 읽어 주는 목소리를 사람마다 다른 높이와 빠르기로 쓰고, 그것도 없으면 조용하다
import { FAVOR } from './favor.js';
import { LOCALS } from './local.js';
import { duck, isOn, mouth } from './sound.js';
import { KIN, TONGUE } from './tongue.js';
import { VOICES } from './voices.js';

const box = globalThis.speechSynthesis;
// 곳마다 받아들이는 말(앞의 것부터)과, 세 사람(이야기하는 이, 또 한 사람, 가게 주인)의 [여자 1 남자 0, 높이, 빠르기]
const CAST = { tumen: [['ko'], [0, 0.8, 0.86], [0, 1.5, 1.05], [1, 0.78, 0.85]], medi: [['el'], [1, 0.82, 0.84], [0, 1.35, 1.02], [0, 0.85, 0.98]],
  ness: [['en-GB', 'en-IE', 'en'], [0, 0.78, 0.84], [1, 1, 0.95], [0, 0.95, 0.95]], mekong: [['th'], [1, 1.08, 1], [1, 1.5, 1.05], [1, 0.9, 1.05]],
  nile: [['ar-EG', 'ar'], [0, 0.84, 0.9], [1, 1.45, 1], [0, 0.98, 0.98]],
  titicaca: [['es-PE', 'es-MX', 'es-US', 'es'], [1, 1.45, 0.96], [0, 0.85, 0.92], [1, 0.85, 0.95]],
  coral: [['en-AU', 'en'], [1, 1.04, 1], [0, 0.72, 0.82], [0, 1, 1.08]], amazon: [['pt-BR', 'pt'], [0, 0.94, 0.94], [1, 0.82, 0.85], [0, 1.15, 1.1]],
  baikal: [['ru'], [0, 0.7, 0.82], [1, 1.5, 1.05], [0, 0.82, 0.92]], bering: [['en-US', 'en'], [0, 0.68, 0.98], [1, 0.95, 1.02], [0, 0.9, 0.9]],
  missi: [['en-US', 'en'], [0, 0.74, 0.8], [1, 0.95, 0.9], [0, 0.95, 0.95]] };
// 한 곳의 말 모두: 세 사람이 차례로. voices.js의 자리와 같은 차례다
export const linesOf = (id) => { const T = TONGUE[id], F = FAVOR[id]; return [[...T.say, T.good, T.home], [KIN[id].say,
  F.ask[0]], [LOCALS[id].hi[0], F.ty[0]]]; };
// 목소리의 남녀는 이름으로만 알 수 있다
const WOMAN = new RegExp('female|woman|zira|aria|jenny|samantha|karen|melina|premwadee|kanya|achara|salma'
  + '|paulina|dalia|natasha|heami|yuna|sunhi|francisca|luciana|milena|svetlana|irina', 'i');
const MAN = new RegExp('(^|[^e])male|\\bman\\b|david|mark|guy|daniel|george|ryan|james|maged|shakir|antonio'
  + '|felipe|dmitry|pavel|yuri|injoon|aaron|arthur|gordon|lee|niwat|nestoras|stefanos', 'i');
const FINE = /natural|premium|enhanced|neural|siri|google|online/i;
let last = '', live = true;

const same = (v) => v.lang.replace('_', '-').toLowerCase();
export function choose(list, tags, woman, nth = 0) {   // nth: 같은 말의 목소리가 여럿이면 사람마다 다른 것을 쓴다
  for (const tag of tags) {
    const mine = list.filter((v) => same(v).startsWith(tag.toLowerCase())); if (!mine.length) continue;
    const mark = (v) => (FINE.test(v.name) ? 2 : 0) + ((woman ? WOMAN : MAN).test(v.name) ? 3 : 0) - ((woman ? MAN : WOMAN).test(v.name) ? 3 : 0);
    mine.sort((a, b) => mark(b) - mark(a)); const top = mine.filter((v) => mark(v) === mark(mine[0])); return top[nth % top.length];
  }
  return null;
}
let clip = null; const bufs = {};   // 지금 나오는 녹음, 받아 둔 녹음
function load(id) { const c = mouth(); if (!c || !VOICES[id] || bufs[id]) return; bufs[id] = 1;
  fetch(`assets/voice_${id}.mp3`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).then((b) => { bufs[id] = b;
    }).catch(() => { bufs[id] = null; }); }
// 그곳에 들어설 때 미리 받아 둔다
export const fetchVoice = (id) => { if (live) load(id); };
function record(id, n) {   // 녹음이 있으면 내고 true
  const at = VOICES[id]?.[n], b = bufs[id], c = mouth(); if (!at || !c) return false; if (!b?.duration) { load(id); return b !== null; }
  const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; q.connect(g).connect(c.destination); g.gain.value = 1; duck(true); clip = q;
  q.onended = () => { if (clip === q) { clip = null; duck(false); } }; q.start(0, ...at); return true;
}
export function hushVoice() { last = ''; if (clip) { const q = clip; clip = null; try { q.stop(); } catch { /* 벌써 끝났다 */ } duck(false);
  } if (box?.speaking || box?.pending) box.cancel(); }
// 아이폰은 손가락이 닿은 그 순간에 한 번 말을 시켜 봐야 그 뒤로 소리를 내 준다
export function wakeVoice(muted) {
  if (muted) { live = false; return; } if (!box) return;
  box.getVoices(); document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });
  const go = () => { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; box.speak(u); removeEventListener('pointerup', go);
    removeEventListener('keydown', go); };
  addEventListener('pointerup', go); addEventListener('keydown', go);
}
export function utter(line, place) {
  if (!line) { hushVoice(); return; }
  if (!live || line === last || !CAST[place]) return;
  hushVoice(); last = line; if (!isOn()) return;
  const all = linesOf(place), who = Math.max(0, all.findIndex((l) => l.includes(line))); if (record(place, all.flat().indexOf(line)) || !box) return;
  const [tags, ...cast] = CAST[place], [woman, high, fast] = cast[who], v = choose(box.getVoices(), tags, woman, who); if (!v) return;
  const u = new SpeechSynthesisUtterance(line.replace(/[«»"“”]/g, '')); u.voice = v; u.lang = v.lang; u.pitch = high; u.rate = fast; u.volume = 0.9;
  u.onstart = () => duck(true); u.onend = u.onerror = () => duck(false); box.speak(u);
}
