// 여행지마다 다른 미끼의 그림: 그곳 그림 장에 있는 미끼 셋을 밤의 단추와 가게 칸에 얹는다. 그림이 없는 첫 미끼는 지렁이다
import { has, put, shown, wide } from './art.js';
import { LOCAL } from './stage.js';
const NAMES = ['worm', 'berry', 'firefly'];
export const lureName = (place, i) => { const n = `${LOCAL(place)}_b${i}`; return place && has(n) ? n : NAMES[i]; };
let now = '';
export function lureOn(box, place) {
  const list = place ? NAMES.map((_, i) => lureName(place, i)) : [], key = list.join(); if (key === now || list.some((n) => !shown(n))) return;
  now = key; NAMES.forEach((was, i) => {   // 첫 호수에서는 걷어 내 처음 그림으로 돌아간다
    const n = list[i]; if (!n || n === was) { box.style.removeProperty('--lure' + i); return; }
    const c = document.createElement('canvas'); c.width = Math.ceil(64 * wide(n)); c.height = 64; put(c.getContext('2d'), n, c.width / 2, 32,
      64, { ay: 0.5 });
    box.style.setProperty('--lure' + i, 'url(' + c.toDataURL() + ')');
  });
}
