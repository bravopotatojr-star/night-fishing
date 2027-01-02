// 쉐이더의 바탕: 그림 장치를 열고, 느린 기기에서는 저절로 가볍게 낮춘다. 물은 shade_water.js, 온 화면의 빛은 shade_glow.js
const q = new URLSearchParams(location.search).get('shade');
let level = q == null ? 3 : +q, sum = 0, n = 0, was = 0, fixed = q != null;   // 3 모두, 2 빛 번짐 작게, 1 물만 거칠게, 0 끔
export const quality = () => level;
// 한 장을 그리는 데 걸린 시간을 보고 단계를 옮긴다. 낮춰도 나아지지 않으면 쉐이더 탓이 아니니 도로 올리고 그만둔다
export function pace(dt) {
  if (window.__game) window.__shade = level;
  if (fixed || dt <= 0 || dt > 0.2) return;
  sum += dt; if (++n < 70) return; const avg = sum / n; sum = n = 0;
  if (was && avg > was * 0.9) { level = Math.min(3, level + 1); fixed = true; return; }
  was = 0; if (avg > 0.0235 && level > 0) { was = avg; level--; }
}
const VERT = 'attribute vec2 a; varying vec2 uv; void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }';
const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;`;
// 쉐이더 하나 이상을 한 장치에 올린다. 만들 수 없으면 null이고, 그때는 2D 그림이 대신한다
// 만드는 데 오래 걸려서, 그림을 받는 동안 warm으로 미리 시작해 둔다. 다 되었는지는 쓸 때 묻는다
const begun = new Map();
function begin(frags) {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: false,
    antialias: false, depth: false, powerPreference: 'high-performance' });
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const vert = gl && make(gl.VERTEX_SHADER, VERT), list = gl ? frags.map((f) => { const p = gl.createProgram(), s = make(gl.FRAGMENT_SHADER, HEAD + f);
    gl.attachShader(p, vert); gl.attachShader(p, s); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, s, at: {} }; }) : [];
  return { canvas, gl, list };
}
export const warm = (...frags) => { try { begun.set(frags[0], begin(frags)); } catch { /* 쓸 때 다시 만든다 */ } };
export function build(...frags) {
  const { canvas, gl, list } = begun.get(frags[0]) || begin(frags); begun.delete(frags[0]); if (!gl) return null;
  const G = { canvas, gl, lost: gl.isContextLost() }; let now = null;
  try {
    for (const { p, s } of list) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getShaderInfoLog(s));
    G.use = (i) => { now = list[i]; gl.useProgram(now.p); }; G.use(0);
  } catch (e) { console.warn('no shader', e.message); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G.lost = true; });
  const spot = (name) => (now.at[name] ??= gl.getUniformLocation(now.p, name)), pics = {};
  const blank = (t) => { gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER',
    'LINEAR'],
    ['MAG_FILTER', 'LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]); return t; };
  G.size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  G.picture = (name, src, flip = false, unit = 0) => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, pics[name] ||= blank(gl.createTexture()));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.uniform1i(spot(name), unit); };
  G.again = (name, unit = 0) => G.bind(name, pics[name], unit);   // 이미 올린 그림을 다시 쓴다
  G.bind = (name, t, unit = 0) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(spot(name), unit); };
  G.set = (o) => { for (const [name, v] of Object.entries(o)) { const at = spot(name); if (at == null) continue;
    if (Array.isArray(v)) gl[`uniform${v.length}f`](at, ...v); else gl.uniform1f(at, v); } };
  G.list = (name, v, n) => gl[`uniform${n}fv`](spot(name + '[0]'), v);
  G.sheet = (w, h) => { const t = blank(gl.createTexture()), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w,
    h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h }; };
  G.draw = (to = null) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return G;
}
