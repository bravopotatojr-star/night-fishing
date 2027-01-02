// 아마존강의 분홍 돌고래가 낚아 올린 물고기를 가로채는 한 장면. 물에서 솟아 줄 끝의 물고기를 물고 온 물로 도로 떨어진다
import { put } from './shapes.js';
import { spray } from './stage_shore.js';
export const LEAP = { from: 0.35, bite: 0.8, end: 1.5 };   // 솟는 초, 무는 초, 물에 떨어지는 초
// f 낚아 올린 물고기, [x, y] 물고기가 매달린 자리, wy 물 높이. 물고기를 문 뒤에는 입 끝의 자리를 돌려준다
export function snatch(g, f, x, y, wy, k) {
  const t = f.t, u = (t - LEAP.from) / (LEAP.end - LEAP.from), top = (LEAP.bite - LEAP.from) / (LEAP.end - LEAP.from), wide = 150 * k;
  spray(g, x + wide * top, wy, k * 1.3, (t - LEAP.from) / 0.8, 14); spray(g, x + wide * 0.9, wy, k * 1.6, (t - LEAP.end) / 0.8, 16);
  if (u < 0 || u > 1) return null;
  const rise = Math.max(70 * k, wy - y + 6 * k),
    at = (q) => [x + (q < top ? top - q : (q - top) * 1.1) * wide + 46 * k,
      wy + 34 * k - (rise + 34 * k) * (1 - ((q - top) / (q < top ? top : 1 - top)) ** 2)],
    [bx, by] = at(u), tilt = u < top ? (top - u) * 1.1 : (u - top) * 1.5;
  g.save(); g.beginPath(); g.rect(x - 900 * k, wy - 2000 * k, 1800 * k, 2000 * k + 6 * k); g.clip();   // 물 밑의 몸은 안 보인다
  put(g, 'boto', bx, by, 66 * k, { ay: 0.5, rot: tilt }); g.restore();
  return t > LEAP.bite ? [bx - 52 * k * Math.cos(tilt), by - 52 * k * Math.sin(tilt) + 4 * k] : null;
}
