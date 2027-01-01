// 그리기의 바탕: 화면 크기, 떨림, 첫 화면. 낮과 밤은 각자의 파일이 그린다
import { drawDay } from './draw_day.js';
import { drawNight } from './draw_night.js';
import { lantern, pier } from './stage.js';
import { fist, rod } from './line.js';
import { drawDive } from './draw_dive.js';
import { drawDeep } from './draw_deep.js';
import { drawTrip } from './draw_trip.js';
import { makeFx } from './fx.js';
import { hands, nightLake, nightSky, mist, reeds, vignette } from './scene.js';
import { doll } from './doll.js';
import { brush, painted } from './paint.js';
import { ease, glow, guest, put, tent } from './shapes.js';

export function makeView() {
  const cv = document.getElementById('view'), g = cv.getContext('2d');
  const fx = makeFx();
  let time = 0, meX = 0;
  // 첫 화면: 가로로 넓으면 글은 왼쪽, 주인공은 오른쪽에 크게. 세로로 길면 글 아래에 선다
  function title(w, h) {
    const tall = w < h * 1.1, wy = Math.round(h * (tall ? 0.8 : 0.74)), c = Math.max(1.5, Math.min(w / (tall ? 190 : 350), h / (tall ? 330 : 190))),
      x = w * (tall ? 0.5 : 0.71), k = Math.max(1, Math.min(1.6, h / 560)), tip = x + 58 * c;
    nightSky(g, w, h, wy, k, time, 1, tall ? h * 0.56 : 0); nightLake(g, w, h, wy, k, time, 1, tip); hands(g, w, h, wy, k * 1.2, time, 5);
    mist(g, w, wy, k, time, 0.13);
    glow(g, tip, wy - 20 * c, Math.min(w, h) * 0.62 * (1 + Math.sin(time * 7) * 0.015), '255,170,80', 0.5);
    pier(g, w, h, wy, c, tip, -20, time); lantern(g, tip, wy, c, false, time);
    tent(g, x - 84 * c, wy + 2 * c, 84 * c, 0.2);
    const see = ease(Math.sin(time * 0.5) * 2.4);   // 뒤의 것은 가끔 눈을 감고 어둠에 묻힌다
    guest(g, x - 42 * c, wy - 20 * c + Math.sin(time * 1.1) * c, 21 * c, see);
    doll(g, 'hero', x, wy + 3 * c, 64 * c, { breathe: time });
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x + (17 + 67 * t) * c, wy - (19 + 74 * t - 19 * t * t) * c,
      -0.85 + t * 0.45]); }
    rod(g, pts, c, false); fist(g, x + 16 * c, wy - 18 * c, c);
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,248,225,.8)'; g.beginPath(); g.moveTo(x + 84 * c, wy - 74 * c);
    g.quadraticCurveTo(x + 88 * c, wy - 20 * c, x + 92 * c, wy + 20 * c); g.stroke();
    reeds(g, w, h, tall ? k * 0.7 : k, time); vignette(g, w, h, 0.55);
  }
  function draw(S, dt) {
    time += dt;
    const w = innerWidth, h = innerHeight, q = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) {
      cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    }
    g.imageSmoothingQuality = 'medium';
    if (S.M !== fx.scene) { fx.scene = S.M; fx.clear(); }
    if (S.phase === 'play' && S.freeze <= 0) document.body.classList.toggle('aghast', fx.scare > 0), fx.step(dt,
      S.M.kind !== 'night' ? 0 : S.M.tension || (S.M.sub === 'after' && fx.fly && !fx.fly.lay ? 0.12 + fx.fly.size / 70 : 0));   // 매달린 무게만큼 대 끝이 휜다
    const z = 1 + Math.min(1, fx.punch) * 0.022;   // 맞는 순간 화면이 살짝 다가온다
    g.setTransform(q * z, 0, 0, q * z, (Math.sin(time * 90) * 14 * S.shake - (z - 1) * w / 2) * q, -(z - 1) * h / 2 * q);
    brush(!S.M ? 'home' : S.M.kind === 'night' ? S.M.place?.id || 'home' : null);
    if (!S.M) title(w, h);
    else meX = S.M.kind === 'trip' ? drawTrip(g, S, w, h, time) : S.M.kind === 'deep' ? drawDeep(g, S, w, h, time,
      fx) : S.M.kind === 'dive' ? drawDive(g, S, w, h, time,
      fx) : S.M.kind === 'day' ? drawDay(g, S, w, h, time, fx) : drawNight(g, S, w, h, time, fx);
  }
  return { draw, meX: () => meX };
}
