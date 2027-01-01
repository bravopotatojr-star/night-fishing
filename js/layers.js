// 겹으로 나눈 먼 풍경: 하늘 뒤에 깔고, 달을 그린 다음 산과 땅과 나무를 그 앞에 놓는다. 물고기가 끌면 가까운 겹일수록 많이 밀린다
import { page } from './art.js';
import { LAYERS, SPOTS } from './atlas.js';

const pan = { at: 0, by: 0 }, CV = document.createElement('canvas'); let was = '';
export const layered = (n) => !!LAYERS[n] && !!page(SPOTS[LAYERS[n][0][0]][7]);
// 밤 낚시에서 한 번씩: 물고기가 멀리 끌수록, 옆으로 갈수록 눈길이 따라간다. 아무 일 없으면 아주 천천히 흔들린다
export function gaze(M, side, time) {
  const t = M.sub === 'fight' ? (M.dist - 0.45) * 0.05 + side * 0.008 : Math.sin(time * 0.11) * 0.008, dt = Math.min(0.1, Math.max(0, time - pan.at));
  pan.at = time; pan.by += (Math.max(-0.035, Math.min(0.035, t)) - pan.by) * Math.min(1, dt * 1.6);
}
const boxOf = (n, x, y, w, h, fx) => { const s = SPOTS[n], k = Math.max(w / s[2], h / s[3]), W = s[2] * k, H = s[3] * k;
  return [W, H, x - (W - w) * fx, y + h - H]; };
function one(g, [m, cx, by, l, deep], [W, H, x0, y0]) {
  const q = SPOTS[m], ww = W * l * (deep && l >= 1 ? 1.08 : 1), hh = deep ? ww * q[3] / q[2] : H;
  g.drawImage(page(q[7]), q[0] + 0.5, q[1] + 0.5, q[2] - 1, q[3] - 1, x0 + W * cx - ww / 2 - pan.by * deep * W, y0 + H * by - hh, ww, hh);
}
export function skyOf(g, n, x, y, w, h, fx) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); one(g, LAYERS[n][0], boxOf(n, x, y, w, h, fx)); g.restore();
}
// 달보다 앞에 오는 겹. 따로 그려 두고 밤만큼 어둡게 한 다음 얹는다. 눈에 띄게 움직였을 때만 다시 그린다
export function landOf(g, n, x, y, w, h, fx, dark) {
  const s = Math.min(2, g.getTransform().a || 1), key = [n, w, h, s, Math.round(pan.by * w * s * 2), Math.round(dark * 50)].join();
  if (key !== was) {
    was = key; const cw = Math.ceil(w * s), ch = Math.ceil(h * s); if (CV.width !== cw || CV.height !== ch) { CV.width = cw; CV.height = ch; }
    const c = CV.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
    for (const q of LAYERS[n].slice(1)) one(c, q, boxOf(n, 0, 0, w, h, fx));
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(3,6,16,${dark})`; c.fillRect(0, 0, w, h);
  }
  g.drawImage(CV, x, y, w, h);
}
