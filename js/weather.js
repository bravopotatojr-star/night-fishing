// 밤의 날씨: 곳과 날마다 다른 비, 눈, 바람, 모래. 세졌다 잦아들며 물과 풀과 불빛과 소리가 함께 바뀐다. 보여 줄 뿐 놀이에는 영향이 없다(메콩강의 소나기만 water.js가 정한다)
import { nightNo } from './moon.js';
import { seedy } from './shapes.js';

// 곳마다 올 수 있는 날씨. [비, 눈, 바람, 모래, 번개, 맑음]. 여러 벌이면 날마다 하나를 고른다. 밤의 절반쯤은 맑고 기분 좋은 밤이다
const FAIR = [0, 0, 0.12, 0, 0, 1];
const CLIMATE = {
  home0: [[0, 0, 0.12, 0, 0, 0.45]], home1: [FAIR], home2: [[0.85, 0, 0.45, 0, 1]], home3: [[0, 0, 0.3]],
  tumen: [FAIR, [0, 0.5, 0.35], FAIR, [0, 0, 0.6]], medi: [FAIR, [0, 0, 0.7], FAIR, [0.5, 0, 0.5, 0, 1]],
  ness: [[0.5, 0, 0.5], FAIR, [0, 0, 0.7], FAIR], mekong: [FAIR, [0, 0, 0.3]], nile: [FAIR, [0, 0, 0.8, 0.8], FAIR, [0, 0, 0.3, 0.25]],
  titicaca: [FAIR, [0, 0, 0.55], FAIR, [0, 0.4, 0.4]], coral: [FAIR, [0, 0, 0.3, 0, 0, 0.5], FAIR, [0.6, 0, 0.5, 0, 1]],
  amazon: [[0.95, 0, 0.2, 0, 1], FAIR, [0.4, 0, 0.1], FAIR], baikal: [FAIR, [0, 0.55, 0.3], FAIR, [0, 1, 0.9]],
  bering: [[0, 0.95, 1], FAIR, [0.6, 0, 1], FAIR], missi: [FAIR, [0.9, 0, 0.5, 0, 1], FAIR, [0.35, 0, 0.2]] };
export const air = { rain: 0, snow: 0, wind: 0, dust: 0, flash: 0, gust: 0, run: 0, fall: 0, fair: 0 };
let seen = null, plan = [0, 0, 0], off = 0, bolt = 9, pinned = null;
export const pinAir = (v) => { pinned = v; };   // 사진 찍을 때만
const swell = (t) => { const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return seedy(i + 300) * (1 - s) + seedy(i + 301) * s; };
    // 천천히 세졌다 잦아드는 값

export function forecast(id, day, no) { const L = CLIMATE[id || 'home' + Math.min(3, day)] || [[0, 0, 0.1]];
  return L[(no + (id ? id.charCodeAt(1) : 0)) % L.length]; }
export function blow(M, dt) {   // 그리기 전에 한 번. dt는 물의 시계가 간 만큼
  if (M?.kind !== 'night') { seen = null; Object.assign(air, { rain: 0, snow: 0, wind: 0, dust: 0, flash: 0, gust: 0, fair: 0 }); return; }
  const fresh = seen !== M; if (fresh) { seen = M; plan = pinned || forecast(M.place?.id, M.day ?? 0, nightNo() + (M.duo?.round || 0));
    off = seedy(nightNo() % 97) * 40;
    bolt = 6; }
  const t = off + (air.fall + dt) / 16, s = pinned ? 1 : 0.3 + 0.7 * swell(t), g = pinned ? 0.7 : swell(t * 3.1 + 9), inn = 1 - 0.85 * (M.hide || 0),
    rate = fresh ? 1 : Math.min(1, dt * 0.7), to = (k, v) => { air[k] += (v * inn - air[k]) * rate; };
  to('rain', Math.max((plan[0] || 0) * s, M.rain?.() ? 1 : 0)); to('snow', (plan[1] || 0) * s); to('wind', (plan[2] || 0) * (0.45 + 0.55 * s));
  to('dust', (plan[3] || 0) * s); to('gust', (plan[2] || 0) * g); to('fair', plan[5] || 0);
  air.fall += dt; air.run += dt * (0.15 + air.wind + air.gust * 1.3);
  air.flash = Math.max(0, air.flash - dt * 1.6); air.clap = false;
  if (plan[4] && air.rain > 0.35 && (bolt -= dt) < 0) { bolt = 15 + seedy(Math.floor(air.fall * 7)) * 22; air.flash = 0.75; air.clap = true;
    }   // 드물게 먼 번개 한 번
}
// 풀과 나무가 흔들리는 정도. 돌풍이 오면 왼쪽으로 눕는다
export const sway = (time, pace = 0.8, i = 0) => Math.sin(time * pace + i * 1.7) * (1 + air.wind) + Math.sin(time * 3.1 + i) * air.gust * 0.7 - air.gust * 1.6;

// 돌풍에 날리는 잎. 잎이 있을 만한 곳에서만
const LEAF = { home: '120,96,58', tumen: '196,120,48', ness: '112,104,62', mekong: '96,110,60', amazon: '92,124,62', missi: '104,98,66', medi: '110,116,70' };
export function leaves(g, M, w, h, wy, k) {
  const c = LEAF[M.place?.id || 'home'], n = Math.round((air.gust - 0.12) * 22); if (!c || n < 1 || M.hide > 0.5) return;
  for (let i = 0; i < n; i++) { const r = seedy(i + 60), W = w + 80 * k, a = air.run * (0.14 + r * 0.1) + seedy(i + 7),
    p = a % 1, lap = Math.floor(a), x = w + 40 * k - p * W,
    y = (0.1 + seedy(i + lap * 13 + 5) * 0.75) * (wy + 60 * k) + Math.sin(p * 9 + i * 2) * 26 * k + p * 40 * k,
      s = (3 + r * 4) * k, t = p * 22 * (0.5 + r) + i;
    g.save(); g.translate(x, y); g.rotate(t); g.scale(1, 0.25 + 0.75 * Math.abs(Math.sin(t * 0.7))); g.fillStyle = `rgba(${c},.85)`; g.beginPath();
      g.moveTo(-s, 0);
    g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); g.fill(); g.restore(); }
}
// 빛 쉐이더가 없는 기기에서는 선과 점으로 그린다
export function plain(g, w, h, wy, k, under) {
  const end = under ? wy : h + 20, n = (v, m) => Math.round(v * m), lean = 0.1 + air.gust * 0.5; g.lineCap = 'round';
  if (air.rain > 0.03) { for (const [many, len, thick, c, fast] of [[90, 18, 1.1, 'rgba(190,212,232,.3)', 800], [34, 38, 2, 'rgba(216,232,246,.42)', 1250]]) {
    g.lineWidth = thick * k; g.strokeStyle = c; g.beginPath();
    for (let i = 0; i < n(air.rain, many); i++) { const r = 0.6 + seedy(i + 31) * 0.8,
      v = (seedy(i + 99 + many) * (end + 60) + air.fall * fast * k * r) % (end + 60) - 40,
      x = seedy(i + many) * (w * 1.15 + end * lean) - v * lean; g.moveTo(x, v); g.lineTo(x - len * lean * k * r, v + len * k * r); } g.stroke(); }
  g.lineWidth = 1.4 * k; if (!under) for (let i = 0; i < n(air.rain, 30); i++) { const a = air.fall * 2.2 + seedy(i), q = a % 1, d = seedy(i + 50);
    g.strokeStyle = `rgba(210,230,244,${0.6 - q * 0.6})`; g.beginPath();
    g.ellipse(seedy(i + Math.floor(a)) * w, wy + 10 * k + d * (h - wy), q * (8 + d * 12) * k, q * (2 + d * 4) * k, 0, 0, 7); g.stroke(); } }
  if (air.snow > 0.03) { g.fillStyle = 'rgba(240,248,255,.75)'; g.beginPath();
    for (let i = 0; i < n(air.snow, 110); i++) { const z = 0.4 + seedy(i + 20), y = (seedy(i + 3) * end + air.fall * 46 * k * z) % end,
      x = (((seedy(i + 60) * w * 1.3 - air.run * 90 * k * z + Math.sin(air.fall * 0.7 + i) * 14 * k) % (w + 20)) + w + 20) % (w + 20); g.moveTo(x, y);
      g.arc(x, y, (0.6 + z * 1.5) * k, 0, 7); } g.fill(); }
  if (air.dust > 0.03) { g.fillStyle = `rgba(150,100,62,${air.dust * 0.2})`; g.fillRect(-20, 0, w + 40, end); }
}
// 빛 쉐이더에 덧붙는 날씨. 겹마다 크기와 빠르기가 다르고, 등불 가까이에서는 빗줄기와 눈송이가 그 빛을 받아 반짝인다
export const SKY_GLSL = `uniform vec4 air, drift; uniform float tip, fair;
float rod(vec2 p, float wide, float l, float v, float dens, float thin) { p.x += p.y * drift.z; float n = floor(p.x / wide), r = hash(vec2(n, 3.7));
  float y = p.y / l - drift.x * v * (.8 + .4 * r) + r * 17., f = fract(y); vec2 id = vec2(n, floor(y));
  float x = abs(fract(p.x / wide) - .2 - .6 * hash(id + 5.)) * wide;
  return step(hash(id), dens) * smoothstep(thin, thin * .25, x) * smoothstep(.1, .8, f) * smoothstep(1., .93, f); }
float flake(vec2 p, float s, float v, float rad, float dens) { p.x += drift.y * s * 1.5; p.x += sin(p.y / s * .8 + drift.x * .7) * s * .3;
  float n = floor(p.x / s), r = hash(vec2(n, 8.3));
  float y = p.y / s - drift.x * v * (.8 + .4 * r) + r * 23.; vec2 id = vec2(n, floor(y)), q = vec2(fract(p.x / s),
    fract(y)) - .28 - .44 * vec2(hash(id + 2.), hash(id + 9.));
  float z = rad * (.55 + .8 * hash(id + 4.)); return step(hash(id + 1.), dens) * smoothstep(z, z * .35, length(q) * s); }
float ring(vec2 p, vec2 cell, float v) { vec2 q = p / cell; q.x += .5 * floor(mod(q.y, 2.)); vec2 id = floor(q);
  float a = drift.x * v + hash(id) * 9., f = fract(a);
  vec2 o = .3 + .4 * vec2(hash(id + floor(a)), hash(id - floor(a))); float d = length(fract(q) - o);
    return smoothstep(.055, .0, abs(d - f * .29)) * (1. - f) * step(hash(id + floor(a) * .7), air.x); }
vec3 bright(vec3 c, vec3 b, vec2 p, float sea) {   // 맑은 밤: 어두운 데가 걷히고 빛깔이 살아난다. 물에는 달빛 조각이, 물가에는 반딧불이가 떠다닌다
  float l = dot(c, vec3(.3, .55, .15)); vec3 d = mix(vec3(l), c, 1.16); d += d * (1. - smoothstep(.0, .75, l)) * vec3(.34, .42, .5) + vec3(.008, .014, .026);
  float u = clamp(res.y / 560., .85, 1.5), y = (p.y - sea) / u; vec2 q = p / u;
  if (under <= 0. && y > 2. && y < 150.) { vec2 w = vec2(q.x / (9. + y * .12), y / (2.2 + y * .03)); vec2 id = floor(w);
    float k = hash(id), a = sin(time * (1.4 + k * 2.) + k * 40.);
    d += vec3(.7, .84, 1.) * step(.93, k) * smoothstep(.72, 1., a) * smoothstep(.5, .1, length(fract(w) - .5)) * (1. - y / 150.) * .55; }
  if (y < 30. && y > -190.) { vec2 w = q / 92. + vec2(sin(time * .11) * .6, time * .012), id = floor(w); float k = hash(id + 3.);
    vec2 o = .5 + .32 * vec2(sin(time * .6 + k * 30.), cos(time * .47 + k * 50.)); float z = length(fract(w) - o) * 92.;
    d += vec3(1., .86, .42) * step(.62, k) * (smoothstep(2.1, .5, z) + .16 * smoothstep(15., 0., z)) * (.35 + .65 * max(0., sin(time * 1.3 + k * 60.))); }
  return mix(c, d, fair); }
vec3 weather(vec3 c, vec3 b, vec2 p, float sea) {
  float u = clamp(res.y / 560., .85, 1.5), open = under > 0. ? smoothstep(2., -4., p.y - sea) : 1., l = dot(b, vec3(.4, .4, .2)); vec2 q = p / u;
  vec2 m = smoothstep(vec2(-10.), vec2(10.), p - hud.xy) * smoothstep(vec2(-10.), vec2(10.), hud.zw - p); open *= 1. - .75 * m.x * m.y;
  if (air.w > .01) { float a = cloud(vec2(q.x / 240. + drift.y * .8, q.y / 95.)) * .65 + noise(vec2(q.x / 60. + drift.y * 3.2, q.y / 15.)) * .35;
    c = mix(c, vec3(.44, .29, .18) * (.55 + l * 2.), smoothstep(.3, .85, a) * air.w * .6 * open);
    c += vec3(.8, .6, .4) * rod(vec2(q.y, -q.x), 13., 34., 7., .22 * air.w, .8) * .35 * open; }
  if (air.x > .01) { c *= 1. - .2 * air.x * open;
    float s = rod(q, 9., 52., 12., .3 * air.x, .55) * .45 + rod(q + 31., 21., 96., 11., .42 * air.x, .9) * .8 + rod(q + 77., 58., 190., 9., .4 * air.x,
      1.7) * .6;
    c += vec3(.62, .74, .88) * s * (.2 + l * 1.5) * open;
    float y = q.y - sea / u; if (under <= 0. && y > 3.) { float z = smoothstep(0., 170., y), e = smoothstep(-30., 20., p.x - tip + y * .6) ;
      c += vec3(.6, .74, .86) * (ring(q, vec2(38., 11.), 1.7) * (1. - z) + ring(q + 50., vec2(74., 27.), 1.4) * z) * (.34 + l) * e; } }
  if (air.y > .01) { float s = flake(q, 24., 1.5, 1.2, .6 * air.y) * .6 + flake(q + 40., 40., 1.3, 2., .6 * air.y) * .85 + flake(q + 90.,
    74., 1.1, 3.2, .6 * air.y)
      + flake(q + 170., 170., .8, 8., .55 * air.y) * .34; c += vec3(.8, .9, 1.) * s * (.62 + l * 1.3) * open; }
  if (air.z > .05) { float y = q.y + sin(q.x / 170. + drift.y) * 9., a = noise(vec2(q.x / 330. + drift.y * 2.2,
    y / 11.)) * noise(vec2(q.x / 120. + drift.y * 1.7, y / 52.));
    c += vec3(.6, .7, .8) * smoothstep(.42, .9, a) * air.z * .09 * open; }
  return c * (1. + drift.w * .9) + vec3(.2, .25, .36) * drift.w * smoothstep(sea + 30., 0., p.y); }`;
