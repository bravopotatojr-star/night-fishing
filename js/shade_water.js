// 물 쉐이더: 방금 그린 하늘과 먼 산과 달을 물에 비추고, 물살과 물결과 불빛을 한 점씩 셈한다. 못 쓰는 기기에서는 null
import { build, quality, warm } from './shade.js';

const FRAG = `
uniform sampler2D sky; uniform vec2 res; uniform float mass, time, k, flow, wave, shade, warm, dawn; uniform vec3 top, low, rim, lampc;
uniform vec2 moon, lamp; uniform vec4 rip[6]; uniform vec3 tug; uniform float body; uniform vec2 snap; uniform vec4 dock[2];
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float sea(vec2 q) {   // 결이 다른 물결 셋. 크기와 빠르기와 방향이 서로 달라 되풀이가 안 보인다
  float a = noise(q * vec2(.9, 1.) + vec2(time * .22, time * .55)), b = noise(q * vec2(1.9, 2.3) + vec2(-time * .34, time * .8) + a * 1.4);
  return a * .62 + b * .38 + wave * .16 * sin(q.y * .55 + time * 1.3 + a * 3.); }
void main() {
  vec2 p = vec2(uv.x * res.x, (1. - uv.y) * res.y); float d = p.y / res.y, z = 1. / (d * .76 + .24), near = smoothstep(0., .1, d);
  vec2 q = vec2(((p.x - res.x * .5) * z - flow * time) / (74. * k), z * 24. * res.y / (360. * k));
  float ring = 0.;   // 줄 끝과 떨어진 것에서 퍼지는 둥근 물결
  for (int i = 0; i < 6; i++) { vec4 r = rip[i]; if (r.w <= 0.) continue;
    float l = length((p - r.xy) * vec2(1., 3.4)) / k, e = l - r.z * 74.; ring += sin(e * .34) * exp(-abs(e) / 15.) * exp(-r.z * 1.7) * r.w; }
  if (tug.z > 0.) { float l = length((p - tug.xy) * vec2(1., 3.2)) / k; ring += sin(l * .3 - time * 9.) * exp(-l / (16. + 46. * tug.z)) * (.35 + tug.z); }
  float dark = 0.;   // 올라오는 검은 것. 물고기든 손님이든 똑같은 모습이라 단서가 되지 않는다
  float edge = 0.; if (body > 0.) { float r = 20. + 62. * body; vec2 b = (p - tug.xy) / k - vec2(r * .9 * body, 9.);
    b.y = b.y * 2.3 + sin(b.x * .045 - time * (2. + tug.z * 3.)) * (4. + 9. * body);
    float l = length(b / vec2(r * 1.55, r * (.62 - .2 * smoothstep(0., 2.4, abs(b.x) / r)))), soft = mix(.5, .16, body);
    dark = smoothstep(1.04, 1.04 - soft, l) * (.25 + .7 * body); edge = smoothstep(1.2, 1.05, l) * smoothstep(.9, 1.03, l) * body;
    ring += smoothstep(1.6, .9, length(b / vec2(r * 1.7, r * .9))) * body * body * .5; }
  float c = sea(q) + ring * .3, e = .05, nx = (sea(q + vec2(e, 0)) + ring * .3 - c) / e, ny = (sea(q + vec2(0, e)) + ring * .3 - c) / e;
  vec2 n = vec2(nx, ny) * near + vec2(ring * 1.4, ring);
  vec2 s = vec2(p.x + n.x * (3. + 26. * d) * k, p.y * .92 + abs(n.y) * (1.5 + 20. * d) * k);   // 비치는 자리. 가까울수록 크게 일그러진다
  vec3 mir = texture2D(sky, vec2(s.x / res.x, clamp(s.y / snap.y, 0., .985))).rgb; float far = 1. - smoothstep(.6, 1., s.y / snap.y);
  vec3 base = mix(top, low, pow(d, .62)); base *= .86 + .3 * c;
  vec3 col = mix(base, mir * (.72 + .3 * top), (.62 - .42 * sqrt(d)) * (.35 + .65 * far));
  float crest = smoothstep(.6, .63, c) * (1. - smoothstep(.655, .7, c)), dip = smoothstep(.37, .33, c);   // 먹으로 그린 듯한 물마루와 골
  col = mix(col, col * .58, dip * .55 * near); col += crest * near * (.05 + .12 * d) * (rim + .3);
  col += max(0., ring) * (.1 + .3 * tug.z) * (rim + .25);
  for (int i = 0; i < 2; i++) { vec4 o = dock[i]; if (o.w <= 0.) continue;   // 발판의 그늘. 빛보다 먼저 드리워 이음매가 없다
    float t = (p.y - o.y) / o.z, x = p.x + (n.x * 8. + noise(vec2(p.y / 17. / k, time * .8)) * 34. - 17.) * k;
    col *= 1. - o.w * smoothstep(0., .16, t) * (1. - smoothstep(.3, 1., t)) * (1. - smoothstep(o.x - 52. * k, o.x + 14. * k, x + t * 30. * k)); }
  float chip = noise(q * vec2(2.5, 1.7) + vec2(time * .5, time * 1.1)) * .55 + c * .45;   // 빛 조각
  float mw = (15. + 82. * d) * k, mm = exp(-pow((p.x - moon.x + n.x * 9. * k) / mw, 2.)) * moon.y;
  float mg = smoothstep(.66 - .24 * mm, .7 - .24 * mm, chip) * mm; col += mg * mix(vec3(.66, .78, .98), rim * 1.9,
    .4) * (.66 - .26 * d) + mm * vec3(.05, .075, .12);
  float lw = (20. + 66. * d) * k, lm = exp(-pow((p.x - lamp.x + n.x * 9. * k) / lw, 2.)) * lamp.y * (1. - smoothstep(.5, 1.05, d));
  float lg = smoothstep(.66 - .24 * lm, .71 - .24 * lm, 1. - chip + .12) * lm; col += (lg * .8 + lm * .2) * lampc;
  float pool = body * exp(-length((p - tug.xy) * vec2(1., 2.2)) / (k * 120.)); col += lampc * pool * (.42 + .8 * smoothstep(.45, .7, chip));   // 등불이 물에 고인다
  dark *= mass; edge *= mass;
  col = mix(col, vec3(.004, .01, .02), dark) + edge * .42 * (rim + .2) + dark * crest * .1 * (rim + .3);
  col += vec3(.5, .3, .22) * dawn * (1. - d) * .4;
  col = mix(rim * .62 + mir * .3, col, smoothstep(0., .07, d) * .75 + .25); col *= shade;
  gl_FragColor = vec4(col, 1.); }`;

let laid = null, docks = [], G = null, tried = false, mirror = null, body = 0, wakes = [], tugs = [0, 0, 0], clock = 0, lag = 0, beat = 0, held = false;
const tone = (s) => s.split(',').map((v) => v / 255);
// 물에 무언가 떨어졌다: 둥근 물결이 한 번 퍼진다
// 쉐이더가 그리지 못하면 true: 그때는 타원을 대신 그린다
export function stir(x, y, power = 1) { wakes.push({ x, y, at: clock + lag, power }); if (wakes.length > 6) wakes.shift(); return !wet(); }
export const late = (v) => { lag = v; };   // 물의 시계가 진짜 시계보다 늦은 만큼. 물이 숨을 죽여도 막 퍼진 물결은 제 빠르기로 퍼진다
export function tug(x, y, power) { tugs = [x, y, power]; }   // 줄 끝에서 이어지는 물결. 그릴 때마다 알린다
// 방금 그린 물 그림과 놓인 자리. 파도가 다시 쓴다
export const sheet = () => (wet() && laid ? laid : null);
// 발판의 그늘이 질 자리를 알린다. 쉐이더가 그리면 true
export function shadeDock(x, y, tall, a = 0.5) { if (!wet()) return false; if (docks.length < 2) docks.push([x, y, tall, a]); return true; }
export const heat = () => { if (quality()) warm(FRAG); };   // 그림을 받는 동안 미리 만든다
export const wet = () => quality() > 0 && (G || !tried);
export const loom = (v) => { body = v; };   // 마지막 순간에 얼마나 다가왔나 (0~1)
// 그렸으면 true. o: moon [x, 세기], lamp [x, 세기], top, low, rim 물빛, flow 물살(px/초), wave 물결의 높이
export function water(g, w, h, wy, k, time, o) {
  if (!quality()) return false;
  if (!tried) { tried = true; G = build(FRAG); mirror = document.createElement('canvas'); }
  if (!G || G.lost) return false;
  const W = w + 40, H = h - wy + 20, fine = quality() > 1 ? 1 : 0.6, m = Math.min(1, 720 / W), tall = Math.min(wy,
    H * 1.05), T = g.getTransform(), cv = g.canvas;
  const now = time + lag; if (time < clock) wakes = []; clock = time; wakes = wakes.filter((r) => now - r.at < 3);
  const mw = Math.round(W * m), mh = Math.round(tall * m), same = o.back && held && mirror.width === mw && mirror.height === mh && ++beat % 3;
    G.size(Math.round(W * fine), Math.round(H * fine));
  if (!same) {   // 물 위의 것을 뒤집어 담는다. back이 있으면 화면을 떠 오지 않고 작게 다시 그려, 석 장에 한 번만 담는다
    if (mirror.width !== mw || mirror.height !== mh) { mirror.width = mw; mirror.height = mh; }
    const q = mirror.getContext('2d');
    if (o.back) { q.setTransform(m, 0, 0, -m, 20 * m, mh + (wy - tall) * m); o.back(q); }
    else { q.setTransform(1, 0, 0, -1, 0, mh); q.drawImage(cv, T.e - 20 * T.a, T.f + (wy - tall) * T.d, W * T.a, tall * T.d, 0, 0, mw, mh); }
    G.picture('sky', mirror);
  } else G.again('sky');
  held = !!o.back;
  G.set({ res: [W, H], time: time % 1000, k, flow: o.flow || 0, wave: o.wave || 0, shade: o.shade ?? 1, dawn: o.dawn || 0, top: tone(o.top), low: tone(o.low),
    rim: tone(o.rim), lampc: tone(o.lampc || '255,170,80'), moon: [o.moon[0] + 20, o.moon[1]], lamp: [o.lamp[0] + 20, o.lamp[1]], snap: [W, tall],
    body: body, mass: o.rough ? 0 : 1, tug: [tugs[0] + 20, tugs[1] - wy, tugs[2]] });
  G.list('rip', Array.from({ length: 6 }, (_, i) => { const r = wakes[i]; return r ? [r.x + 20, r.y - wy, now - r.at, r.power] : [0, 0, 0, 0]; }).flat(), 4);
  G.list('dock', [0, 1].flatMap((i) => (docks[i] ? [docks[i][0] + 20, docks[i][1] - wy, docks[i][2], docks[i][3]] : [0, 0, 1, 0])), 4); docks = [];
  G.draw(); g.drawImage(G.canvas, -20, wy, W, H); tugs[2] *= 0.9; laid = { cv: G.canvas, x: -20, y: wy, w: W, h: H, moon: o.moon[0], k, rim: tone(o.rim) };
    return true;
}
// 물을 여러 겹으로 다시 쓰는 곳(베링해)에서는 올라오는 검은 것을 물 쉐이더에 넣지 않고, 파도를 다 그린 뒤 같은 모양으로 한 번만 얹는다
export function hulk(g, time) {
  if (!sheet() || body <= 0.02) return;
  const { k, rim } = laid, r = 20 + 62 * body, [tx, ty, pull] = tugs, soft = 0.5 - 0.34 * body, out = (l) => { g.beginPath();
    for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, bx = Math.cos(a) * r * 1.55 * l, u = Math.min(1, Math.abs(bx) / r / 2.4),
      by = Math.sin(a) * r * l * (0.62 - 0.2 * u * u * (3 - 2 * u)) - Math.sin(bx * 0.045 - time * (2 + pull * 3)) * (4 + 9 * body);
      g.lineTo(tx + (bx + r * 0.9 * body) * k, ty + (by / 2.3 + 9) * k); } };
  const a = 0.25 + 0.7 * body, n = 5; for (let i = 0; i < n; i++) { out(1.04 - soft * i / n); g.fillStyle = `rgba(1,3,6,${1 - (1 - a) ** (1 / n)})`;
    g.fill(); }
  out(1.06); g.lineWidth = 2.2 * k; g.strokeStyle = `rgba(${rim.map((v) => Math.round(Math.min(1, v + 0.2) * 255))},${0.34 * body})`; g.stroke();
}
