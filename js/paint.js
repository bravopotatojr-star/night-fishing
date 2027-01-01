// 화가 모드: 켜면 밤의 먼 풍경이 곳마다 짝지은 화가의 붓질로 바뀐다. 놀이와 저장은 그대로다. 그림은 그곳에 갈 때 한 장씩만 받는다
import { AT } from './paintings.js';
import { moonPath } from './sky.js';

// 화풍, 물이 시작되는 높이, 화면 오른쪽에 둘 곳 [넓은 화면, 세로 화면], 어둡게 누를 만큼 [하늘, 물: 줄과 찌가 보이게], 달이 지나는 길 [왼쪽, 오른쪽, 높을 때, 낮을 때] (모두 그림 안의 비율)
const ROOM = {
  home: ['마네풍', 0.6, [0.72, 0.72], [0, 0], [0.3, 0.68, 0.14, 0.5]], tumen: ['마네풍', 0.455, [0.7, 0.44], [0, 0.46], [0.36, 0.66, 0.1, 0.32]],
  medi: ['르누아르풍', 0.48, [0.74, 0.74], [0.12, 0.16], [0.08, 0.42, 0.1, 0.38]], ness: ['모네풍', 0.6, [0.78, 0.86], [0, 0], [0.1, 0.74, 0.14, 0.44]],
  mekong: ['르누아르풍', 0.45, [0.76, 0.76], [0, 0], [0.3, 0.72, 0.1, 0.32]], nile: ['고흐풍', 0.525, [0.74, 0.8], [0.1, 0.26], [0.2, 0.68, 0.1, 0.36]],
  titicaca: ['고흐풍', 0.715, [0.6, 0.38], [0.3, 0.3], [0.32, 0.9, 0.18, 0.6]], coral: ['쇠라풍', 0.42, [0.6, 0.45], [0.34, 0.36], [0.36, 0.92, 0.1, 0.3]],
  amazon: ['루소풍', 0.62, [0.62, 0.62], [0, 0], [0.47, 0.56, 0.38, 0.47]], baikal: ['프리드리히풍', 0.455, [0.66, 0.66], [0, 0], [0.12, 0.9, 0.1, 0.26]],
  bering: ['터너풍', 0.57, [0.74, 0.74], [0, 0.14], [0.1, 0.5, 0.16, 0.42]], missi: ['모네풍', 0.62, [0.8, 0.94], [0, 0], [0.48, 0.88, 0.12, 0.42]],
};
const NAME = 'night-fishing-paint', pics = new Map(), asked = new Set();
let on = false, now = null;
try { on = localStorage.getItem(NAME) === '1'; } catch { /* 저장을 못 하는 곳에서는 늘 꺼진 채로 시작한다 */ }
if (new URLSearchParams(location.search).get('paint') === '1') on = true;

export const isOn = () => on;
export function flip() { on = !on; asked.clear(); try { localStorage.setItem(NAME, on ? '1' : '0'); } catch { /* 이번에만 바뀐다 */ } }
async function bring(id) {   // 파일의 그 자리만 받는다. 통째로 오면 잘라 쓴다
  const [from, size] = AT[id], r = await fetch('assets/art.webp', { headers: { Range: `bytes=${from}-${from + size - 1}` } }); if (!r.ok) return;
  let b = await r.arrayBuffer(); if (b.byteLength > size) b = b.slice(from, from + size);
  pics.set(id, await createImageBitmap(new Blob([b], { type: 'image/webp' })));
}
// 그리기 전에 지금 어디인지 알린다. 밤이 아니면 null
export function brush(id) {
  now = on && ROOM[id] ? id : null;
  if (now && !pics.has(now) && !asked.has(now)) { asked.add(now); bring(now).catch(() => {}); }
}
export const painted = () => !!now && pics.has(now);
export const artist = () => (painted() ? ROOM[now][0] : '');
// 그림의 물높이를 화면의 물높이에 맞춘다. 화면이 길면 물만 조금 늘인다
function fit(w, h, wy) {
  const im = pics.get(now), [, hz, [wide, tall]] = ROOM[now], focus = h > w ? tall : wide, up = im.height * hz, low = im.height - up,
    s = Math.max((w + 40) / im.width, wy / up, (h + 20 - wy) / low / 1.5), x = Math.max(w + 20 - im.width * s,
      Math.min(-20, w * 0.74 - im.width * s * focus));
  return { im, s, x, up, low, deep: Math.max(s, (h + 20 - wy) / low) };
}
export function paintSky(g, w, h, wy) {
  const { im, s, x, up } = fit(w, h, wy), dark = ROOM[now][3][0];
  g.drawImage(im, 0, 0, im.width, up, x, wy - up * s, im.width * s, up * s + 1);
  if (dark) { g.fillStyle = `rgba(4,6,20,${dark})`; g.fillRect(-20, 0, w + 40, wy + 1); }
}
export function paintMoon(w, h, wy, r) {   // 달이 나무나 집 앞을 지나지 않게 그림마다 정한 하늘만 지난다
  const { im, s, x, up } = fit(w, h, wy), [l, e, hi, lo] = ROOM[now][4], m = moonPath(1, hi, lo), t = (m.x - 0.14) / 0.78;
  return { x: Math.max(r, Math.min(w - r, x + (l + (e - l) * t) * im.width * s)), y: Math.max(r + 6, wy - (up - m.y * im.height) * s), up: m.up };
}
export function paintLake(g, w, h, wy, time) {
  const { im, s, x, up, low, deep } = fit(w, h, wy), dark = ROOM[now][3][1], draw = (dx, a) => { g.globalAlpha = a;
    g.drawImage(im, 0, up, im.width, low, x + dx, wy, im.width * s, low * deep); };
  draw(0, 1); g.save(); g.beginPath(); g.rect(-20, wy + (h - wy) * 0.16, w + 40, h); g.clip();
  draw(Math.sin(time * 0.45) * 7 * s, 0.34); draw(Math.sin(time * 0.31 + 2) * 11 * s, 0.2); g.restore(); g.globalAlpha = 1;   // 물결만 느리게 어른거린다
  if (dark) { g.fillStyle = `rgba(4,6,20,${dark})`; g.fillRect(-20, wy, w + 40, h - wy + 20); }
}
