// 여행지 사람의 목소리: 그 나라 말을 하는 목소리가 기기에 있을 때만 사람마다 다른 높이와 빠르기로 말한다. 없으면 억지로 내지 않고 조용하다
import { duck, isOn } from './sound.js';

const box = globalThis.speechSynthesis;
// [여자 1 남자 0, 높이, 빠르기, 받아들이는 말(앞의 것부터)]
const CAST = { tumen: [0, 0.8, 0.86, 'ko'], medi: [1, 0.82, 0.84, 'el'], ness: [0, 0.78, 0.84, 'en-GB', 'en-IE', 'en'], mekong: [1, 1.08, 1, 'th'],
  nile: [0, 0.84, 0.9, 'ar-EG', 'ar'], titicaca: [1, 1.45, 0.96, 'es-PE', 'es-MX', 'es-US', 'es'], coral: [1, 1.04, 1, 'en-AU', 'en'],
  amazon: [0, 0.94, 0.94, 'pt-BR', 'pt'], baikal: [0, 0.7, 0.82, 'ru'], bering: [0, 0.68, 0.98, 'en-US', 'en'], missi: [0, 0.74, 0.8, 'en-US', 'en'] };
// 목소리의 남녀는 이름으로만 알 수 있다
const WOMAN = new RegExp('female|woman|zira|aria|jenny|samantha|karen|melina|premwadee|kanya|achara|salma'
  + '|paulina|dalia|natasha|heami|yuna|sunhi|francisca|luciana|milena|svetlana|irina', 'i');
const MAN = new RegExp('(^|[^e])male|\\bman\\b|david|mark|guy|daniel|george|ryan|james|maged|shakir|antonio'
  + '|felipe|dmitry|pavel|yuri|injoon|aaron|arthur|gordon|lee|niwat|nestoras|stefanos', 'i');
const FINE = /natural|premium|enhanced|neural|siri|google|online/i;
let last = '', live = true;

const same = (v) => v.lang.replace('_', '-').toLowerCase();
export function choose(list, [woman, , , ...tags]) {
  for (const tag of tags) {
    const mine = list.filter((v) => same(v).startsWith(tag.toLowerCase())); if (!mine.length) continue;
    const mark = (v) => (FINE.test(v.name) ? 2 : 0) + ((woman ? WOMAN : MAN).test(v.name) ? 3 : 0) - ((woman ? MAN : WOMAN).test(v.name) ? 3 : 0);
    return mine.sort((a, b) => mark(b) - mark(a))[0];
  }
  return null;
}
export function hushVoice() { last = ''; if (box?.speaking || box?.pending) box.cancel(); }
// 아이폰은 손가락이 닿은 그 순간에 한 번 말을 시켜 봐야 그 뒤로 소리를 내 준다
export function wakeVoice(muted) {
  if (!box || muted) { live = false; return; }
  box.getVoices(); document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });
  const go = () => { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; box.speak(u); removeEventListener('pointerup', go);
    removeEventListener('keydown', go); };
  addEventListener('pointerup', go); addEventListener('keydown', go);
}
export function utter(line, place) {
  if (!line) { hushVoice(); return; }
  if (!box || !live || line === last || !CAST[place]) return;
  hushVoice(); last = line; if (!isOn()) return;
  const who = CAST[place], v = choose(box.getVoices(), who); if (!v) return;
  const u = new SpeechSynthesisUtterance(line.replace(/[«»"“”]/g, '')); u.voice = v; u.lang = v.lang; u.pitch = who[1]; u.rate = who[2]; u.volume = 0.9;
  u.onstart = () => duck(true); u.onend = u.onerror = () => duck(false); box.speak(u);
}
