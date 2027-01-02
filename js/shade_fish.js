// 낚아 올린 물고기 한 마리를 가까이서 볼 때의 결: 비늘의 반짝임과 젖은 윤기, 따로 흔들리는 지느러미와 꼬리. 안 되는 기기에서는 전의 그림 그대로다
import { page } from './art.js';
import { SPOTS } from './atlas.js';
import { FINS } from './fins.js';
import { PACKS } from './atlas_fish.js';
import { quality } from './shade.js';
import { fish, glow, long } from './shapes.js';

const VERT = `attribute vec2 at; attribute vec3 part; attribute vec4 root; attribute vec4 skin;
uniform vec4 view; uniform float asp, wag, amp, time, live, hinge;
varying vec2 uv, pos, tc; varying vec3 how; varying float bend;
float sway(float u) { return sin(wag - u * 2.6) * amp * u * u; }
void main() {
  uv = at; tc = skin.zw; vec2 p = vec2(at.x, at.y * asp); float kind = part.x, s = part.y, t = part.z;
  if (kind > .5) {                                      // 지느러미: 밑동은 몸에 붙어 있고 끝으로 갈수록 크게
    vec2 a = vec2(root.x, root.y * asp), b = vec2(root.z, root.w * asp), m = mix(a, b, clamp(t, 0., 1.)), d = p - m;
    float ph = root.x * 17. + root.y * 9.;
    if (kind < 1.5) {                                   // 등과 배: 살이 접혔다 펴지고, 결이 앞에서 뒤로 지나간다
      vec2 along = normalize(b - a + 1e-5);
      d *= 1. - live * (.07 + .07 * sin(time * 2.1 + ph)) * s;
      d += along * length(d) * s * (live * .34 * sin(wag * .8 + time * 3.1 - t * 2.6 + ph) + .05 * sin(time * 1.3 + ph));
    } else {                                            // 가슴과 배의 짝지느러미: 노처럼 젓는다
      m = (a + b) * .5; d = p - m; float w = smoothstep(0., .45, s), r = w * (live * .42 * sin(time * 5.2 + ph) + .13 * sin(time * 1.9 + ph));
      d = mat2(cos(r), sin(r), -sin(r), cos(r)) * d; d *= 1. - w * .12 * (1. + cos(time * 5.2 + ph)) * live;
    }
    p = m + d;
  }
  float u = clamp(p.x, 0., 1.), len = 1. - hinge, e = max(0., p.x - hinge) / len;    // 꼬리: 몸보다 한 박자 늦게, 끝이 더 늦게
  float beat = wag - 3.3 - e * 1.1, kick = sin(beat) * amp * 7. * len * pow(e, 1.35);
  bend = -cos(wag - u * 2.6) * amp * 2.6 * u * u + sin(wag - u * 2.6) * amp * 2. * u + cos(beat) * .5 * amp * step(.001, e) * e;
  p.y += sway(u) + kick + sign(at.y * asp - sway(hinge) - skin.y * asp) * e * e * .012 * sin(time * 2.7 + .8) * live;
  p.x -= e * len * .1 * (1. - cos(beat * 2.)) * .5 * live;
  pos = p; how = vec3(kind, s, skin.x);
  gl_Position = vec4((p.x - view.x) / view.z * 2. - 1., 1. - (p.y - view.y) / view.w * 2., 0., 1.);
}`;
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv, pos, tc; varying vec3 how; varying float bend;
uniform sampler2D body, fins; uniform vec2 px, pf, lamp, down; uniform vec3 lampc, moon; uniform float asp, time, scale, glint, wet, glow, hinge, edge;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec4 look(vec2 d) { return how.x > .5 ? texture2D(fins, tc + d * pf) : texture2D(body, tc + d * px); }
float lum(vec2 p) { vec4 c = look(p); return dot(c.rgb, vec3(.3, .59, .11)) + (1. - c.a) * .12; }
void main() {
  vec4 c = look(vec2(0.)); vec2 rim = step(vec2(0.), uv) * step(uv, vec2(1.)); c *= rim.x * rim.y; if (c.a < .004) { gl_FragColor = vec4(0.); return; }
  float fin = step(.5, how.x), tail = smoothstep(hinge - .02, hinge + .03, uv.x) * (1. - fin), b = clamp(how.z, -1., 1.);
  float l0 = lum(vec2(0.)), ink = smoothstep(.07, .24, l0 / max(c.a, .2));           // 먹선은 빛나지 않는다
  vec2 g = vec2(lum(vec2(-1.1, 0.)) - lum(vec2(1.1, 0.)), lum(vec2(0., -1.1)) - lum(vec2(0., 1.1)));
  vec2 G = vec2(lum(vec2(-3., 0.)) - lum(vec2(3., 0.)), lum(vec2(0., -3.)) - lum(vec2(0., 3.)));
  vec2 grain = clamp(g * 1.5 + G * .7, -.55, .55);                             // 밝기에서 얻은 결
  vec2 round = mix(vec2((uv.x - .42) * .35, b * .93), vec2(0., b * .25), max(fin, tail)); round.y += bend * .5; round.x -= bend * .9;
  vec2 run = uv * vec2(11., 11. * asp * 2.6) - down * time * .9;         // 물막이 천천히 흘러내린다
  float n0 = noise(run), n1 = noise(run + vec2(.6, 0.)), n2 = noise(run + vec2(0., .6)); vec2 film = vec2(n0 - n1, n0 - n2) * vec2(.35, .6);
  vec3 to = vec3(lamp - pos, .42), L = normalize(to), H = normalize(L + vec3(0., 0., 1.)), M = normalize(vec3(-down, .7)), K = normalize(M + vec3(0., 0., 1.));
  vec2 soft = round + grain * .55; vec3 N = normalize(vec3(soft, sqrt(max(.06, 1. - dot(soft, soft)))));
  vec2 coat = round * .96 + film + grain * .3; vec3 W = normalize(vec3(coat, sqrt(max(.05, 1. - dot(coat, coat)))));
  float dif = max(0., dot(N, L)), far = glow / (1. + dot(to.xy, to.xy) * .9);
  vec3 col = c.rgb * (.85 + lampc * dif * .34 * far + moon * max(0., dot(N, M)) * .13);
  float keep = ink * c.a * mix(1., .55, max(fin, tail));
  keep *= 1. - .55 * smoothstep(.45, .95, l0);                                  // 이미 밝은 배는 하얗게 날아가지 않게
  float s1 = pow(max(0., dot(W, H)), 70.), s2 = pow(max(0., dot(W, H)), 14.), m1 = pow(max(0., dot(W, K)), 60.);
  vec3 add = (lampc * (s1 * .55 + s2 * .1) * far + moon * m1 * .26) * keep * wet;                                       // 젖은 윤기
  add += lampc * pow(1. - N.z, 2.) * max(0., dot(normalize(round + 1e-4), L.xy)) * .32 * far * c.a * (1. - fin);    // 등불 쪽 가장자리
  if (glint > 0. && how.x < .5) {                                              // 비늘 하나하나가 제 기울기로 빛을 받는다
    vec2 z = vec2(uv.x, uv.y * asp) / scale, w = z + (vec2(noise(z * .35), noise(z * .35 + 7.)) - .5) * 1.6; w.x += .5 * mod(floor(w.y), 2.);
      vec2 id = floor(w), k = fract(w) - .5;
    float n = noise(z * .9), nx = noise(z * .9 + vec2(.5, 0.)), ny = noise(z * .9 + vec2(0., .5)), one = hash(id);
    vec2 sn = round + vec2(n - nx, n - ny) * .9 + (vec2(one, hash(id + 41.7)) - .5) * .22 + grain * .9;
    vec3 S = normalize(vec3(sn, sqrt(max(.08, 1. - dot(sn, sn)))));
    float gap = smoothstep(.34, .5, length(k * vec2(.95, .9) + vec2(.06, 0.))) * edge;                             // 비늘과 비늘 사이
    float on = smoothstep(.2, .28, uv.x) * (1. - tail) * smoothstep(1., .75, abs(how.z)), lit = smoothstep(.12, .62, l0);
    float fire = (pow(max(0., dot(S, H)), 26.) * .5 + pow(max(0., dot(S, H)), 160.) * 1.1) * far + pow(max(0., dot(S, K)), 60.) * .3;
    vec3 tint = mix(lampc, vec3(.8, .95, 1.), .4) + (vec3(one, hash(id + 5.), hash(id + 9.)) - .5) * .22;
    add += tint * fire * (1. - gap * .75) * on * keep * glint * lit; col *= 1. - gap * .1 * on * keep;
  }
  col += add * max(vec3(.15), 1.45 - 1.3 * col / c.a);                         // 밝은 데일수록 덜 얹어 하얗게 타지 않는다
  gl_FragColor = vec4(min(col, vec3(c.a)), c.a);
}`;
// 살갗: [비늘 한 장의 크기(몸길이 1에 견준), 반짝임의 세기, 젖은 윤기의 세기, 비늘의 금을 그을까(그림에 이미 있으면 0)]. 비늘이 없는 것은 반짝임 0에 윤기를 세게
const BARE = [0.02, 0, 1.25], FINE = [0.0105, 0.95, 1, 0.55], STEEL = [0.03, 0.8, 1.2, 0], MID = [0.018, 0.9, 0.95, 0.6], WIDE = [0.027, 1, 0.9, 0], skins = {};
for (const [list, v] of [['mekongmegi megi dongjagae bluecat chamegi mauri jangeo mikku agwi golomyanka gorae', BARE], ['sangeo cheolgap baikalcheol', [0.02,
  0, 0.9]],
  ['chamchi mahwang heuksae cheongsae galjeon', STEEL], ['yeoneo sancheon dumanyeol gondeul ferox mujigae yeolmok bingeo daegu myeongtae neopchi', FINE],
  ['ingeo bungeo karachi gar omul siamingeo dalbit pirarucu napoleon tigerfish', WIDE]]) for (const id of list.split(' ')) skins[id] = v;
const calmly = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.35 : 1;
let G = null, tried = false, now = null, last = '', eye = [0, 0], lampc = [1, 0.75, 0.45], dim = 1.25, making = null, job = null, shown = -1e9;
// 밤을 열 때 만들기를 시켜 두고 기다리지 않는다. 다 되면 쓰고, 그때까지는 전의 그림으로 그린다
export function warm() {
  if (tried || quality() < 2) return; tried = true;
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false,
    preserveDrawingBuffer: true });
  if (!gl) return;
  const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  ['at', 'part', 'root', 'skin'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
  making = { canvas, gl, p, ext: gl.getExtension('KHR_parallel_shader_compile') };
}
// 셰이더가 다 만들어졌으면 장치를 돌려준다.
function rig() {
  if (!making) return G && !G.lost && quality() > 1 ? G : null;
  const { canvas, gl, p, ext } = making; if (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) return null;
  making = null; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('no fish shader', gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  [[2, 0], [3, 2], [4, 5], [4, 9]].forEach(([n, from], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, from * 4); });
  const at = {}; G = { canvas, gl, lost: false, set: (n, ...v) => gl[`uniform${v.length}f`](at[n] ??= gl.getUniformLocation(p, n), ...v) };
  G.pics = ['body', 'fins'].map((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [a, b] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]); gl.uniform1i(gl.getUniformLocation(p, n), i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G.lost = true; });
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(39), gl.STATIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, 3);   // 빈 세모 하나로 길을 들여 둔다
  return G;
}
// 입질이 오면 한 장면에 한 걸음씩 미리 잘라 둔다. 지금 들고 있는 물고기가 있으면 건드리지 않는다
let more = null;   // 나중에 늘어난 물고기의 지느러미 자리는 처음 쓸 때 받는다
const fetchFins = () => { more ||= import('./fins_more.js').then((m) => Object.assign(FINS, m.FINS)).catch(() => { more = null; }); };
export function ready(id) {
  if (!FINS[id] && PACKS[SPOTS[id]?.[7]]) fetchFins();
  if (!rig() || !FINS[id] || now?.id === id || performance.now() - shown < 400) return;
  if (job?.id !== id) job = { id, run: carve(id) }; step();
}
function step() { const v = job.run.next(); if (v.done) { now = v.value; job = null; last = ''; } return v.done; }
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// 조각을 자른다: 지느러미를 걷어 낸 몸 한 장과 지느러미만 한 장. 가슴지느러미가 있던 자리는 바로 뒤의 살로 메운다
function* carve(id) {
  const s = SPOTS[id], sheet = page(s[7]); if (!sheet || !FINS[id]) return null;
  const [[hx], top, bot, ...list] = FINS[id].split('|').map((v) => v.trim().split(/\s+/).map(Number)), W = Math.min(1024, s[2] * 2),
    H = Math.round(W * s[3] / s[2]), asp = s[3] / s[2];
  const parts = list.map((v) => { const pts = []; for (let i = 5; i < v.length; i += 2) pts.push([v[i] / 1000, v[i + 1] / 1000]);
    return { front: v[0], root: v.slice(1, 5).map((q) => q / 1000), pts }; });
  let tall = 0; for (const f of parts) { const ys = [...f.pts.map((p) => p[1]), f.root[1], f.root[3]], e = 0.045 / asp; f.down = Math.min(...ys) - e;
    f.high = Math.max(...ys) + e - f.down; f.cell = Math.round(tall); tall += f.high * H + 2; }
  const [body, g] = canvasOf(W, H), [fins, q] = canvasOf(W, Math.max(2, Math.ceil(tall))), pen = W * 0.034, draw = (c, dx = 0, dy = 0) => c.drawImage(sheet,
    s[0], s[1], s[2], s[3], dx, dy, W, H);
  const line = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * W, y * H)); }, ease = (c) => { c.lineWidth = pen;
    c.lineJoin = c.lineCap = 'round'; };
  const row = (l, x) => { const i = Math.max(0, Math.min(l.length - 1.001, x * (l.length - 1))), k = Math.floor(i);
    return (l[k] + (l[k + 1] - l[k]) * (i - k)) / 1000; };
  for (const f of parts) {   // 그물은 먹선까지 덮도록 자리보다 조금 넓게
    const n = f.pts.length, mx = f.pts.reduce((a, v) => a + v[0], 0) / n, my = f.pts.reduce((a, v) => a + v[1], 0) / n, [a, b, c, d] = f.root,
      l = Math.hypot(c - a, (d - b) * asp) || 1, e = 0.02;
    f.wide = f.pts.map(([x, y]) => { const m = Math.hypot(x - mx, (y - my) * asp) || 1; return [x + (x - mx) / m * 0.03, y + (y - my) / m * 0.03]; });
    f.long = [a - (c - a) / l * e, b - (d - b) / l * e, c + (c - a) / l * e, d + (d - b) / l * e];
  }
  const rootAt = ([a, b, c, d], t) => [a + (c - a) * t, b + (d - b) * t];
  ease(g); draw(g);   // 지느러미는 서로 섞이지 않게 한 칸씩 아래로 나누어 담는다
  for (const f of parts) {
    const y0 = f.down * H, y1 = y0 + f.high * H, left = f.front ? (Math.min(f.root[0], f.root[2]) - 0.006) * W : 0; q.save(); q.beginPath();
      q.rect(left, f.cell, W, y1 - y0); q.clip();
    q.translate(0, f.cell - y0); q.fillStyle = q.strokeStyle = '#000'; q.globalCompositeOperation = 'source-over';
      line(q, [...f.pts, ...f.front ? [] : [rootAt(f.root, 1), rootAt(f.root, 0)]]);
    q.closePath(); q.fill(); q.lineWidth = f.front ? pen * 0.5 : pen * 1.3; q.stroke(); q.globalCompositeOperation = 'source-in'; draw(q); q.restore();
  }
  yield; const shell = (x0, x1, fat) => { for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; g.lineTo(x * W, row(top, x) * H - fat); }
    for (let i = 40; i >= 0; i--) { const x = x0 + (x1 - x0) * i / 40; g.lineTo(x * W, row(bot, x) * H + fat); } g.closePath(); };
  for (const f of parts) {
    const xs = f.pts.map((v) => v[0]), x0 = Math.min(...xs) - 0.03, x1 = Math.max(...xs) + 0.03, room = Math.min(x1 - x0, hx / 1000 - x1),
      dx = room > 0.03 ? room : x0 - x1;
    // 등과 배의 먹선은 몸에 남긴다
    g.save(); g.beginPath(); if (!f.front) { g.rect(0, 0, W, H); shell(0, 1, W * 0.007); g.clip('evenodd');
      } else { g.rect((Math.max(f.root[0], f.root[2]) + (Math.abs(f.root[0] - f.root[2]) > 0.03 ? -1 : 0.016)) * W, 0, W * 2, H); g.clip(); }
    g.globalCompositeOperation = 'destination-out'; line(g, f.pts); g.closePath(); g.fill(); g.lineWidth = f.front ? pen * 0.75 : pen * 1.8; g.stroke();
      g.restore();
    if (!f.front) continue; yield;
    g.save(); g.beginPath(); shell(Math.max(0, x0), x1, W * 0.006); g.clip(); g.globalCompositeOperation = 'destination-over';
    for (let X = Math.floor(Math.max(0, x0) * W); X < x1 * W; X += 3) {   // 뒤쪽 살을 한 줄씩, 등과 배의 자리를 맞추어 늘이거나 줄여 옮긴다
      const x = X / W, u = x + dx, a = row(top, x), h = row(bot, x) - a, A = row(top, u), h2 = row(bot, u) - A, m = 0.06;
      g.drawImage(sheet, s[0] + u * s[2], s[1] + (A - h2 * m) * s[3], Math.max(1, 3 * s[2] / W), h2 * (1 + m * 2) * s[3], X, (a - h * m) * H, 3.5,
        h * (1 + m * 2) * H); }
    g.restore();
  }
  yield;
  // 그물: 몸은 바둑판, 지느러미는 밑동에서 바깥선까지의 띠
  const v = [], idx = [], put = (...a) => { v.push(...a); return v.length / 13 - 1; }, skin = (x, y) => { const a = row(top, x), b = row(bot, x);
    return [(y - (a + b) / 2) / Math.max(0.02, (b - a) / 2), (a + b) / 2]; };
  const net = (n, m, at) => { const o = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) o.push(at(i / n, j / m));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o[i * (m + 1) + j], b = o[i * (m + 1) + j + 1], c = o[(i + 1) * (m + 1) + j],
      d = o[(i + 1) * (m + 1) + j + 1]; idx.push(a, b, c, b, d, c); } };
  const mid = skin(hx / 1000, 0)[1], rear = parts.filter((f) => !f.front), front = parts.filter((f) => f.front);
  const strip = (f) => { const n = f.wide.length - 1; net(n * 2, 6, (t, u) => { const i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, e = [0,
    1].map((j) => f.wide[i][j] + (f.wide[i + 1][j] - f.wide[i][j]) * k),
    r = rootAt(f.long, t), c = f.front ? rootAt(f.root, 0.5) : r, z = u * 1.06 - (f.front ? 0 : 0.06), x = c[0] + (e[0] - c[0]) * z,
      y = c[1] + (e[1] - c[1]) * z;
    return put(x, y, f.front ? 2 : 1, Math.max(0, z), t, ...f.long, Math.max(-1, Math.min(1, skin(x, y)[0])), mid, x,
      (f.cell + (y - f.down) * H) / fins.height); }); };
  rear.forEach(strip); net(56, 18, (x, y) => put(x, y, 0, 0, 0, 0, 0, 0, 0, skin(x, y)[0], mid, x, y)); front.forEach(strip);
  now = null; const { gl, pics } = G; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ids ||= gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [i, c] of [body, fins].entries()) {
    yield; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, pics[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); }
  return { id, n: idx.length, asp, hinge: hx / 1000, px: [1 / s[2], 1 / s[3]], pf: [1 / s[2], H / s[3] / fins.height] };
}
// 등불이 선 자리와 빛깔. 돌려 그리기 전에 한 번 알린다. 꺼졌으면 달빛만 남는다
export function lit(g, [x, y, , tone], out = false) {
  dim = out ? 0.15 : 1.25; const T = g.getTransform(); eye = [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f];
    lampc = (tone || '255,196,110').split(',').map((v) => v / 255);
}
// fish()와 같은 자리에 같은 크기로. live는 몸부림의 세기(0~1)
export function caught(g, id, x, y, r, { wag = 0, time = 0, live = 0.4 } = {}) {
  if (!FINS[id] || !rig()) return fish(g, id, x, y, r, false, wag);
  shown = performance.now(); if (now?.id !== id) { if (job?.id !== id) job = { id, run: carve(id) }; while (!step()); }
  if (!now) return fish(g, id, x, y, r, false, wag);
  if (id === 'dalbit') glow(g, x + r * 0.4, y, r * 3, '220,232,255', 0.4);   // fish()와 같은 달빛
  const w = r * long(id), T = g.getTransform(), k = Math.hypot(T.a, T.b), left = x - r * 0.9, top = y - w * now.asp / 2, pad = 0.1, tall = now.asp + 0.34;
  const W = Math.min(quality() > 2 ? 1100 : 720, Math.ceil(w * k * (1 + pad * 2))), H = Math.ceil(W * tall / (1 + pad * 2)), key = [id, W, wag, time, T.a,
    T.b].join();
  if (key !== last) {   // 물 위와 물 아래를 나누어 두 번 얹어도 한 번만 그린다
    last = key; const { gl, set, canvas } = G, inv = T.inverse(), at = [inv.a * eye[0] + inv.c * eye[1] + inv.e, inv.b * eye[0] + inv.d * eye[1] + inv.f];
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    const [size, glint, wet, edge] = skins[id] || MID, s = calmly; set('view', -pad, -0.17, 1 + pad * 2, tall); set('asp', now.asp);
      set('wag', wag % 628.3186);
    set('amp', (id === 'jangeo' ? 0.07 : id === 'mikku' ? 0.1 : 0.05) * s); set('time', time % 1000); set('live', live * s); set('hinge', now.hinge);
      set('px', ...now.px); set('pf', ...now.pf);
    set('lamp', (at[0] - left) / w, (at[1] - top) / w); set('down', T.b / k, T.d / k); set('lampc', ...lampc); set('moon', 0.66, 0.8, 1); set('scale', size);
      set('glint', glint); set('edge', edge);
    set('wet', wet); set('glow', dim); gl.drawElements(gl.TRIANGLES, now.n, gl.UNSIGNED_SHORT, 0);
  }
  g.drawImage(G.canvas, left - pad * w, top - 0.17 * w, w * (1 + pad * 2), w * tall);
}
