// 배경 그림: 낮의 하늘과 물가, 밤의 하늘과 호수. 놀이에는 아무 영향이 없다
import { cover, loaded, shown, wide } from './art.js';
import { moonlight, moonShade, theMoon } from './moon.js';
import { moonPath, sky } from './sky.js';
import { painted, paintLake, paintMoon, paintSky } from './paint.js';
import { water } from './shade_water.js';
import { landOf, layered, skyOf } from './layers.js';
import { box, circ, collar, fade, glow, mix, oval, put, rgb, seedy, slab } from './shapes.js';

const SUN = [[255, 238, 176], [255, 128, 62]];
const TINT = [[255, 252, 240], [246, 176, 138], [88, 90, 142]];   // 낮, 해 질 녘, 밤에 온 화면에 곱하는 색
export const at = (list, t) => (t < 0.62 ? mix(list[0], list[1], (t - 0.3) / 0.32) : mix(list[1], list[2], (t - 0.62) / 0.38));

export function daySky(g, w, h, gy, k, t, cam, time) {
  const far = gy - 70 * k, sx = w * 0.72, sy = Math.min(far - 30 * k, h * (0.1 + t * 0.4)), sun = mix(SUN[0], SUN[1], (t - 0.3) / 0.4);
  cover(g, 'day', -20, 0, w + 40, gy + 26 * k, 0.1 + cam / 2300 * 0.8, 1, w > h ? 1 : 1.05);
  glow(g, sx, sy, 210 * k, sun.join(','), 0.6);
  circ(g, sx, sy, 25 * k, rgb(sun, 0.85)); glow(g, sx - 30 * k, sy + 12 * k, 40 * k, '214,222,204', 0.35);   // 엷은 구름에 걸린 해
  for (let i = 0; i < 9; i++) {   // 해가 물에 비친 길
    const y = far + (8 + i * 9) * k, l = (10 + i * 4) * k * (0.7 + Math.sin(time * 2 + i * 1.7) * 0.3);
    slab(g, sx - l + Math.sin(time * 1.3 + i) * 5 * k, y, l * 2, 2.2 * k, 2, rgb(sun, 0.42 - t * 0.15));
  }
  for (let i = 0; i < 22; i++) {   // 잔물결
    const x = ((seedy(i) * 1400 - cam * 0.5 + time * 7) % 1400 + 1400) % 1400 * k * Math.max(1, w / k / 1400), y = far + seedy(i + 50) * 78 * k,
      l = (10 + seedy(i + 80) * 26) * k, a = 0.12 + 0.2 * Math.max(0, Math.sin(time * 1.6 + i * 2.1));
    slab(g, x, y, l, 1.5 * k, 1, `rgba(20,34,36,${a})`); slab(g, x + 3 * k, y + 2.4 * k, l * 0.7, 1.3 * k, 1, `rgba(244,246,220,${a})`);
  }
}
// 물에 반쯤 잠긴 집. y는 물 높이, show는 물 위로 나온 만큼. lit이면 창에 불이 켜져 있다
export function sunk(g, n, x, y, h, show, { time = 0, lit = 0, flip = false, a = 1, rot = 0 } = {}) {
  put(g, n, x, y, h, { ay: show, part: [0, 0, 1, show], flip, a, rot });
  put(g, n, x, y, h, { ay: show, part: [0, show * 0.35, 1, show * 0.65], flip, a: a * 0.22, sy: -0.55 });   // 물에 비친 모습
  const l = h * 0.75;
  for (let i = 0; i < 3; i++) slab(g, x - l * (1 - i * 0.16) + Math.sin(time * 1.2 + i * 2) * 3, y - 1 + i * h * 0.05, l * (2 - i * 0.32), Math.max(1.5,
    h * 0.014), 2, `rgba(190,215,230,${0.26 - i * 0.07})`);
  if (lit > 0) glow(g, x + (flip ? -1 : 1) * h * 0.22, y - h * (show - 0.62), h * 0.4, '255,190,96', lit);
}
// 땅: 그림 석 장을 너비와 차례와 좌우를 달리해 겹쳐 놓는다. 옆이 흐려서 이은 자국이 없고, 같은 그림이 한 화면에 거듭 보이지 않는다
// line: 풀과 흙이 만나는 높이, from: 첫 장의 자리, s: 원래 그림 한 점의 크기
const SOILS = [['ground', 0.235, 1, false], ['ground3', 0.295, 0.94, true], ['ground2', 0.315, 1.04, false], ['ground', 0.235, 1.08, true],
  ['ground3', 0.295, 1, false], ['ground2', 0.315, 0.96, true]];
export function earth(g, left, right, line, bottom, from, s, soil = '#33241f') {
  box(g, left, line + 4 * s, right - left, bottom - line, soil);
  for (let x = from, i = 0; x < right && i < 40; i++) { const [n, top, z, flip] = SOILS[i % SOILS.length], tall = 1 / wide(n),
    l = (n === 'ground3' ? 640 : 820) * s * z;
    if (x + l > left) put(g, n, x + l / 2, line - top * l * tall, l * tall, { ay: 0, flip }); x += l - 58 * s * z; }
}
export function dayGround(g, w, h, gy, k, cam, X) {
  earth(g, -20, w + 20, gy + 24 * k, h + 20, X(-420), 0.86 * k);
  fade(g, -20, gy + 40 * k, w + 40, h - gy - 40 * k + 20, 'rgba(10,8,10,0)', 'rgba(10,8,10,.72)');
}
// 낮이 저물수록 온 화면에 어둑한 색을 곱한다
export function dusk(g, w, h, t) {
  const c = at(TINT, t); g.globalCompositeOperation = 'multiply'; box(g, -30, -10, w + 60, h + 20, rgb(c)); g.globalCompositeOperation = 'source-over';
}
// 오늘 밤 그곳의 달 모양: 둥근 달에서 그늘진 쪽을 비워 뒤의 하늘이 그대로 비치게 한다. 모양이 바뀔 때만 다시 만든다
let moonPic = null, moonKey = '';
function moonNow(r) {
  const s = Math.ceil(r) * 2, key = `${s}|${loaded()}|${theMoon().lit}|${theMoon().turn}`;
  if (key === moonKey) return moonPic;
  moonKey = key; moonPic ??= document.createElement('canvas'); moonPic.width = moonPic.height = s * 2;
  const q = moonPic.getContext('2d'); put(q, 'moon', s, s, s, { ay: 0.5 });
  q.globalCompositeOperation = 'destination-out'; moonShade(q, s, s, s / 2 + 1); return moonPic;
}
// view: 여행지의 하늘. n 먼 풍경 한 장, fx 좁은 화면에서 남길 곳, moon [x, y, 크기] 달이 가장 잘 보이는 자리, way [왼쪽, 오른쪽, 낮을 때의 y] 달이 지나는 길. true면 우리 마을
const moonSize = (w, h, wy) => (h > w ? w * 0.23 : Math.min(w * 0.2, wy * 0.42));
// 달은 산이나 집 앞을 지나지 않게 곳마다 정한 하늘만 지난다
function moonAt(w, h, wy, k, view, high = 0) {
  const tall = h > w, [mx, my] = view.moon || [tall ? 0.7 : 0.78, 0.3], [l, e, lo] = view.way || [mx - 0.2, mx + 0.12, my + 0.08],
    top = high || (tall ? Math.max(h * 0.27, wy * my) : Math.max(wy * my, 40 * k)), low = high || Math.max(top, wy * lo), m = moonPath(1, top, low);
  return { x: w * (l + (e - l) * (m.x - 0.14) / 0.78), y: m.y, up: m.up };
}
export function nightSky(g, w, h, wy, k, time, dim, high = 0, home = true) {
  const art = painted(), r = moonSize(w, h, wy) * (art ? 0.72 : home.moon?.[2] ?? 1),
    { x: mx, y: my, up } = art && !high ? paintMoon(w, h, wy, r) : moonAt(w, h, wy, k, home, high),   // 세로 화면에서는 달을 글 아래에 둔다
    ml = moonlight() * (0.35 + 0.65 * up), day = sky.dawn, n = home.n || 'night', fx = home.fx ?? 0.5, deep = !art && layered(n);
  if (art) paintSky(g, w, h, wy); else if (home.n && !shown(home.n)) box(g, -20, 0, w + 40, wy + 3, '#0b121e');
    else if (deep) skyOf(g, n, -20, 0, w + 40, wy + 3, fx); else cover(g, n, -20, 0, w + 40, wy + 3, fx, 1);
  box(g, -20, 0, w + 40, wy + 3, `rgba(3,6,16,${(1 - ml) * (art ? 0.34 : 0.55)})`);   // 달이 없을수록 하늘이 어둡다
  for (let i = 0; i < (art ? 0 : 26); i++) { const big = seedy(i + 140) ** 3,
    blink = i % 5 ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time * (0.3 + seedy(i + 9)) + i));   // 몇 개만 깜박이고, 밤이 깊을수록 조금씩 옮겨 간다
    circ(g, ((seedy(i) + sky.p * 0.3) % 1) * w, seedy(i + 70) ** 1.5 * wy * 0.6, 0.4 + big * 1.5,
      `rgba(220,232,255,${(0.16 + 0.6 * big) * blink * dim * (1 - day)})`); }
  glow(g, mx, my, r * 2.1, '170,200,240', 0.46 * dim * ml);
  g.globalAlpha = (0.35 + 0.6 * dim) * (art ? up : 0.5 + up * 0.5) * (1 - day * 0.55); g.drawImage(moonNow(r), mx - r, my - r, r * 2, r * 2);
    g.globalAlpha = 1;
  for (let i = 0; i < (art ? 0 : 3); i++) {   // 달을 스치는 구름
    const x = ((i * w * 0.5 + time * (5 + i * 3)) % (w * 1.5)) - w * 0.25; g.save(); g.translate(x, my + (i - 1) * r * 0.34); g.scale(1, 0.12);
    glow(g, 0, 0, w * 0.2, '26,38,60', 0.85); g.restore();
  }
  if (deep) landOf(g, n, -20, 0, w + 40, wy + 3, fx, (1 - ml) * 0.55);   // 산과 나무는 달 앞에 선다
  warm(g, w, 0, wy + 3, dim, false);
  if (dim < 1) box(g, -20, 0, w + 40, wy + 3, `rgba(2,4,12,${(1 - dim) * 0.6})`);
}
// 저녁에는 해가 진 오른쪽에, 새벽에는 해가 뜰 왼쪽에 빛이 번진다. 물에는 거꾸로 비친다
function warm(g, w, y, h, dim, wet) {
  const { dawn, dusk } = sky, t = wet ? 0.45 : 1; if (dawn < 0.01 && dusk < 0.01) return;
  g.globalCompositeOperation = 'screen';
  const wash = (a, c, e) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(wet ? 0 : 1, `rgba(${c},${a})`);
    q.addColorStop(wet ? 0.7 : 0.25, `rgba(${e},${a * 0.3})`); q.addColorStop(wet ? 1 : 0, `rgba(${e},${a * 0.12})`); box(g, -20, y, w + 40, h, q); };
  if (dawn > 0.01) { wash(dawn * 0.85 * t * dim, '214,134,104', '96,120,170');
    g.save(); g.translate(w * 0.2, wet ? y : y + h); g.scale(1, 0.42); glow(g, 0, 0, w * 0.5, '255,190,120', dawn * 0.6 * t * dim); g.restore(); }
  if (dusk > 0.01) wash(dusk * 0.3 * t * dim, '150,84,110', '60,60,110');
  g.globalCompositeOperation = 'source-over';
}
export function nightLake(g, w, h, wy, k, time, dim, lx, home = true) {   // home: 잠긴 마을이 있는 우리 호수
  const art = painted(), r = moonSize(w, h, wy) * 0.4, { x: mx, up } = art ? paintMoon(w, h, wy, r) : moonAt(w, h, wy, k, home),
    ml = moonlight() * up * (1 - sky.dawn * 0.5), zoom = home.zoom || 1.06, ours = home === true && !art,
    lull = dim * (0.72 + 0.28 * Math.max(ml, sky.dawn)),
    shaded = !art && water(g, w, h, wy, k, time, { moon: [mx, dim * ml], lamp: [lx, dim > 0.3 ? dim : 0],
      top: home.top || '34,66,98', low: home.low || '5,12,30',
      rim: home.sky || '96,130,160', lampc: home.lamp, flow: home.flow, wave: home.wave, dawn: sky.dawn, shade: 0.5 + 0.5 * lull, rough: home.rough });
  if (shaded) { /* 쉐이더가 다 그렸다 */ } else if (art) paintLake(g, w, h, wy, time); else { cover(g, 'water', -20, wy, w + 40,
    h - wy + 20, home.fx ?? 0.5, 0, zoom);
    g.globalAlpha = 0.34; cover(g, 'water', -20, wy, w + 40, h - wy + 20, 0.5 + Math.sin(time * 0.35) * 0.45, 0, zoom * 1.06); g.globalAlpha = 1; }
  if (!shaded) fade(g, -20, wy, w + 40, 34 * k, art ? 'rgba(96,130,160,.12)' : 'rgba(96,130,160,.42)', 'rgba(60,90,120,0)');
  if (ours) sunk(g, 'roof2', w * 0.58, wy + 9 * k, 52 * k, 0.55, { time, a: 0.82, rot: 0.06 });
  if (ours) sunk(g, 'roof1', w * 0.72, wy + 13 * k, 74 * k, 0.56, { time, a: 0.95, lit: 0.55 * dim * (0.5 + 0.5 * Math.sin(time * 0.6)) });
  if (shaded) return true;
  for (let i = 0; i < 15; i++) {   // 달빛과 등불이 물에 비친 길. 길이와 사이가 저마다 다르다
    const o = seedy(i + 31), y = wy + (12 + i * 10 + o * 15) * k, a = (1 - i / 15) * (0.5 + o * 0.6), wob = Math.sin(time * (1 + o) + i * 1.3),
      l = (r * 0.5 + i * 2.4 * k) * (0.25 + seedy(i + 60) * 0.75 + wob * 0.2);
    slab(g, mx - l + (wob * 7 + (seedy(i + 90) - 0.5) * 22) * k, y, l * 2, (1.4 + o * 2) * k, 2, `rgba(205,222,250,${0.44 * a * dim * ml})`);
    if (dim > 0.3) slab(g, lx - (9 + i * 1.4) * k + (Math.sin(time * 2.1 + i) * 5 + (o - 0.5) * 16) * k, y + 12 * k,
      (18 + i * 2.8) * (0.4 + o * 0.9) * k, (1.6 + o * 2) * k, 2,
      `rgba(255,178,84,${0.42 * a})`);
  }
  warm(g, w, wy, h - wy + 20, dim, true);
  if (lull < 0.99) box(g, -20, wy, w + 40, h - wy + 20, `rgba(2,4,12,${(1 - lull) * 0.62})`);
}
// 물 밑에서 천천히 올라왔다 가라앉는 창백한 손. 앉은 손님이 많을수록 늘어난다
export function hands(g, w, h, wy, k, time, n, under = false) {   // under: 얼음 밑에서 얼음을 짚는 손
  for (let i = 0; i < n; i++) {
    const p = Math.sin(time * 0.32 + i * 2.4), x = w * (0.08 + 0.84 * seedy(i * 3 + 11)), y = wy + (h - wy) * (0.3 + 0.5 * seedy(i + 17)),
      s = (34 + seedy(i + 4) * 22) * k;
    if (p < 0.1) continue;
    const up = Math.min(1, (p - 0.1) * 1.6);
    if (under) { put(g, 'hand', x, wy + s * (1.25 - up * 0.35), s * 1.25, { a: 0.55 * up, flip: i % 2 > 0, part: [0, 0, 1, 0.8], ay: 0.8 }); continue; }
    put(g, 'hand', x, y, s, { part: [0, 0, 1, up * 0.72 + 0.02], ay: up * 0.72 + 0.02, a: 0.5 * up, flip: i % 2 > 0,
      rot: Math.sin(time * 0.9 + i) * 0.08 });
    collar(g, x, y, s * 0.4, k, time, '170,200,225', 0.4 * up);
  }
}
export function mist(g, w, wy, k, time, thick) {
  for (let i = 0; i < 6; i++) {
    const x = ((i * w * 0.31 + time * (6 + i * 2)) % (w * 1.6)) - w * 0.3, r = (150 + seedy(i) * 110) * k;
    g.save(); g.translate(x, wy + (2 + seedy(i + 7) * 24) * k); g.scale(1, 0.17); glow(g, 0, 0, r, '170,196,216', thick * 1.5); g.restore();
  }
}
// 화면 앞쪽의 갈대
export function reeds(g, w, h, k, time) {
  const s = Math.min(h * 0.36, 240 * k);
  for (const [n, x, z, f, i] of [['reeds', 0.01, 1, false, 0], ['reeds2', 0.1, 0.5, false, 1], ['reeds2', 0.97, 0.78, true, 2]]) put(g, n, w * x,
    h + s * 0.08, s * z, { flip: f, rot: Math.sin(time * 0.8 + i * 1.7) * 0.03, a: 0.96 });   // 왼쪽은 높고 오른쪽은 낮게
}
export function shadowy(g, x, y, r, a = 0.4) { oval(g, x, y, r, r * 0.2, `rgba(0,0,0,${a})`); }
let shade = null, shadeKey = '';
export function vignette(g, w, h, a) {
  if (shadeKey !== `${w}|${h}`) {
    shadeKey = `${w}|${h}`; shade = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.68);
    shade.addColorStop(0, 'rgba(2,4,12,0)'); shade.addColorStop(1, 'rgba(2,4,12,1)');
  }
  g.globalAlpha = a; g.fillStyle = shade; g.fillRect(-20, 0, w + 40, h); g.globalAlpha = 1;
}
