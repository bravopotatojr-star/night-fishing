// 그리기의 바탕: 화면 크기, 떨림, 첫 화면. 낮과 밤은 각자의 파일이 그린다
import { grown } from './finale.js';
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
import { near as stock, shown, waiting } from './art.js';
import { pace } from './shade.js';
import { late, loom } from './shade_water.js';
import { finish, lit } from './shade_glow.js';
import { air, blow, plain } from './weather.js';
import { view } from './draw_world.js';
import { orb } from './keep.js';
import { box, ease, glow, guest, put, tent } from './shapes.js';

export function makeView() {
  const cv = document.getElementById('view'), g = cv.getContext('2d');
  const fx = makeFx();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 0, flow = 0, meX = 0, near = 0, gloom = 0, close = 1, eye = [0, 0, 1], where = '', veil = 0, since = 0;
  // 첫 화면: 가로로 넓으면 글은 왼쪽, 주인공은 오른쪽에 크게. 세로로 길면 글 아래에 선다
  function title(w, h) {
    const tall = w < h * 1.1, wy = Math.round(h * (tall ? 0.8 : 0.645)), c = Math.max(1.5, Math.min(w / (tall ? 190 : 424), h / (tall ? 330 : 214))),
      x = tall ? w * 0.5 : Math.min(w * 0.658, w - 126 * c), k = Math.max(1, Math.min(1.6, h / 560)), tip = x + 58 * c;
    nightSky(g, w, h, wy, k, time, 1, tall ? h * 0.56 : 0); 
    if (!tall) orb(g, w * 0.21, h * 0.3, w * 0.27, h * 0.34, '34,58,92', 0.62);   // 제목 뒤의 나뭇가지는 안개에 옅어진다
    nightLake(g, w, h, wy, k, time, 1, tall ? tip : tip + 50 * c); hands(g, w, h, wy, k * 1.2, time, 5);
    mist(g, w, wy, k, time, 0.13);
    glow(g, tip, wy - 20 * c, Math.min(w, h) * 0.62 * (1 + Math.sin(time * 7) * 0.015), '255,170,80', 0.5);
    pier(g, w, h, wy, c, tip, -20, time, tall ? 1 : 0.62);   // 넓은 화면에서는 발판을 얇게 해서 물을 보인다
    lantern(g, tip, wy, c, false, time);
    tent(g, x - 84 * c, wy + 2 * c, 84 * c, 0.2);
    const see = ease(Math.sin(time * 0.5) * 2.4);   // 뒤의 것은 가끔 눈을 감고 어둠에 묻힌다
    guest(g, x - 42 * c, wy - 20 * c + Math.sin(time * 1.1) * c, 21 * c, see);
    doll(g, 'hero', x, wy + 3 * c, 64 * c, { breathe: time });
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x + (17 + 67 * t) * c, wy - (19 + 74 * t - 19 * t * t) * c,
      -0.85 + t * 0.45]); }
    rod(g, pts, c, false); fist(g, x + 16 * c, wy - 18 * c, c);
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,248,225,.8)'; g.beginPath(); g.moveTo(x + 84 * c, wy - 74 * c);
    g.quadraticCurveTo(x + 88 * c, wy - 20 * c, x + 92 * c, wy + 20 * c); g.stroke();
    reeds(g, w, h, tall ? k * 0.7 : k, time, tall ? 0.78 : 0.42); vignette(g, w, h, 0.55);
  }
  function draw(S, dt) {
    // 물과 안개의 시계. 놓친 놈을 기다리는 동안(lull)에는 거의 멎었다가, 물면 한꺼번에 도로 흐른다. 빠르기만 바꾸므로 튀지 않는다
    time += dt; flow += dt * (1 - 0.93 * (S.M?.lull || 0)); fx.flow = flow; late(time - flow); blow(S.M, dt * (1 - 0.93 * (S.M?.lull || 0))); pace(dt);
    const w = innerWidth, h = innerHeight, q = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) {
      cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    }
    g.imageSmoothingQuality = 'medium';
    if (S.M !== fx.scene) { fx.scene = S.M; fx.clear(); }
    if (S.phase === 'play' && S.freeze <= 0) document.body.classList.toggle('aghast', fx.scare > 0), fx.step(dt,
      S.M.kind !== 'night' ? 0 : S.M.tension || (S.M.sub === 'after' && fx.fly && !fx.fly.lay ? 0.12 + fx.fly.size / 70 : 0));   // 매달린 무게만큼 대 끝이 휜다
    closeUp(S, dt); const z = (1 + Math.min(1, fx.punch) * 0.022) * (1 + near * (w > h ? 0.3 : 0.14) * close),   // 맞는 순간 살짝, 다 끌려온 순간에는 크게 다가온다
      // 다가가도 화면 밖이 드러나지 않게 옮김을 묶는다
      aim = (at, size) => Math.max(size - z * size, Math.min(0, size / 2 - z * at)), [lx, ly] = fx.look || [w / 2, h / 2],
      cx = near > 0 ? aim(w / 2 + (lx * 0.6 + meX * 0.4 - w / 2) * near, w) : -(z - 1) * w / 2, cy = near > 0 ? aim(h / 2 + (ly - 20 - h / 2) * near,
        h) : -(z - 1) * h / 2;
    eye = [cx, cy, z]; fx.flat = () => g.setTransform(q, 0, 0, q, 0, 0);
    g.setTransform(q * z, 0, 0, q * z, (Math.sin(time * 90) * 14 * S.shake + cx) * q, cy * q);
    if (!S.M) title(w, h);
    else meX = S.M.kind === 'trip' ? drawTrip(g, S, w, h, time, fx) : S.M.kind === 'deep' ? drawDeep(g, S, w, h, time,
      fx) : S.M.kind === 'dive' ? drawDive(g, S, w, h, time,
      fx) : S.M.kind === 'day' ? drawDay(g, S, w, h, time, fx) : drawNight(g, S, w, h, time, fx);
    // 낮에서 밤으로, 다른 물로 넘어갈 때는 한 숨 어두웠다가 걷힌다. 그곳의 그림이 다 풀릴 때까지 기다린다
    const at = S.M ? S.M.kind + (S.M.place?.id || '') : ''; if (at !== where) { veil = where && /^(night|day)/.test(at) ? 1 : 0; where = at; since = 0; }
    if (/night|dive/.test(S.M?.kind)) stock(S.M.place?.id || 'home');   // 그곳의 물고기를 미리 받는다
    if (S.M?.kind === 'day' && S.M.dusk()) shown('hm2_hill');   // 해가 기울면 밤 그림을 미리 푼다
    if (veil > 0) { since += dt; if (since > 0.12 && (since > 1.6 || !waiting())) veil -= dt / 0.6;
      g.setTransform(q, 0, 0, q, 0, 0); box(g, 0, 0, w, h, `rgba(5,7,13,${ease(veil)})`); }
    const shine = light(S, w, h, dt); if (!lit() && S.M?.kind === 'night') { g.setTransform(q, 0, 0, q, 0, 0);
      plain(g, w, h, shine.surf, Math.max(0.9, Math.min(1.5, h / 560)), shine.under > 0); }
    finish(cv, w, h, flow, shine);
  }
  // 곳과 순간마다 다른 빛: 번짐, 안개, 물속, 마지막 순간의 어둠
  // 다 끌려온 마지막 순간. 그 밤의 넷째 줄부터는 반만 다가가 물리지 않게 한다. 물고기인지는 보지 않는다
  function closeUp(S, dt) {
    const M = S.M, on = S.phase === 'play' && M?.kind === 'night' && M.hide === 0, goal = !on ? 0 : M.sub === 'fight' ? ease(1 - M.dist / 0.35)
      : M.sub === 'climb' || M.sub === 'stare' ? 0.7 : 0;
    const held = on && fx.fly && fx.fly.t < 0.75 ? near : goal;   // 낚아 올린 뒤에도 잠깐은 다가간 채로 물고기를 본다. 어둠만 먼저 걷힌다
    near = Math.max(0, near + Math.max(-dt * 2.6, Math.min(dt * 2.5, held - near))); gloom = Math.max(goal ? 0 : gloom - dt * 7, Math.min(near, goal), 0);
    close = calm ? 0 : M?.n > 3 ? 0.5 : 1; loom(on ? gloom : 0);
      if (window.__game) window.__near = near;
  }
  function light(S, w, h, dt) {
    const M = S.M; if (!M) return { bloom: 0.5, fog: 0.5, fogy: h * 0.72 };
    if (M.kind === 'dive' || M.kind === 'deep') return { bloom: 0.55,
      under: M.kind === 'dive' ? Math.max(0.3, 1 - (M.y || 0) / 1100) : M.sub === 'drag' ? 1 : 0 };   // 깊이 내려갈수록 빛이 준다
    if (M.kind !== 'night') return { bloom: 0.16, cut: 0.72, ...(M.kind === 'day' ? fx.haze : null) };
    const V = M.place ? view(M.place) : null; return { bloom: V?.bloom ?? 0.5, cut: 0.68, hud: fx.hud,
      under: V?.under ? V.under * (1 - M.hide) : 0, surf: (fx.surf || 0) * eye[2] + eye[1],
      hole: V?.pit && fx.pit ? [fx.pit[0] * eye[2] + eye[0], fx.pit[1] * eye[2], 1] : null,
      tip: (fx.tip || 0) * eye[2] + eye[0],
      fog: ((V?.fog ?? 0.5) + air.rain * 0.05 + air.snow * 0.1 - air.fair * 0.3 * (V?.fog ?? 0.5)) * (1 - M.hide) * 
        (M.place?.id === 'ness' ? 1 - 0.8 * grown(7) : 1),
      fogy: (fx.fogy || fx.water || h * 0.5) * eye[2] + eye[1],
      near: gloom, look: fx.look && [fx.look[0] * eye[2] + eye[0], fx.look[1] * eye[2] + eye[1]],
      split: Math.max(0, M.tension - 0.75) * 3 + (fx.scare > 0 ? 2 : 0) };
  }
  return { draw, meX: () => meX };
}
