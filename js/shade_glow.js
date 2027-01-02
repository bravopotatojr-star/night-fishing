// 온 화면의 빛 쉐이더: 밝은 곳이 번지고, 안개가 흐르고, 물속에는 빛 기둥이 내려온다. 못 쓰는 기기에서는 아무 일도 하지 않는다
import { build, quality, warm } from './shade.js';
import { SKY_GLSL, air } from './weather.js';

const BRIGHT = `uniform sampler2D pic; uniform vec2 one; uniform float cut; void main() { vec3 c = vec3(0.);
  for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); c += texture2D(pic, uv + o * one).rgb; } c *= .25;
  float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(cut, cut + .3, l), 1.); }`;
const BLUR = `uniform sampler2D pic; uniform vec2 way; void main() { vec3 c = texture2D(pic, uv).rgb * .227;
  c += (texture2D(pic, uv + way * 1.385).rgb + texture2D(pic, uv - way * 1.385).rgb) * .316;
  c += (texture2D(pic, uv + way * 3.231).rgb + texture2D(pic, uv - way * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`;
const LAST = `uniform sampler2D pic, light, wide; uniform vec2 res, look; uniform float time, bloom, fog, fogy, near, split, under, surf;
uniform vec3 fogc, hole; uniform vec4 hud;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .2; }
${SKY_GLSL}
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y) * res, v = uv; float y = p.y - surf, wet = under * smoothstep(0., 10., y + .1);
  if (hole.z > 0.) wet *= exp(-pow((p.x - hole.x) / (hole.y + max(0., y) * .36), 2.));   // 얼음 구멍으로만 빛이 든다
  if (wet > 0.) v += vec2(sin(p.y * .021 + time * 1.3) + sin(p.x * .013 - time), cos(p.x * .019 + time * 1.1)) * wet * 1.7 / res;
  vec3 c = texture2D(pic, v).rgb;
  if (split > 0.) { vec2 o = (v - .5) * split * .014; c.r = texture2D(pic, v + o).r; c.b = texture2D(pic, v - o).b; }
  vec3 b = texture2D(light, v).rgb * .62 + texture2D(wide, v).rgb * .8;
  if (fog > 0.) {   // 물낯을 따라 두 겹으로 흐르는 안개. 등불 곁에서는 그 빛을 머금는다
    vec2 q = p / 210.; float low = exp(-pow((p.y - fogy) / (res.y * .17), 2.)); if (low > .006) {
    float a = cloud(q * vec2(.8, 2.1) + vec2(time * .035, time * .012)),
      e = cloud(q * vec2(1.5, 3.3) - vec2(time * .05, 0.)); float f = low * smoothstep(.34, .82, a * .6 + e * .4) * fog;
    c = mix(c, fogc + b * .55, f); } }   // 안개가 닿지 않는 높이는 건너뛴다
  c += b * bloom; if (air.x + air.y + air.z + air.w + drift.w > .02) c = weather(c, b, p, surf); if (fair > .02) c = bright(c, b, p, surf);
  if (wet > 0.) {   // 위에서 비쳐 드는 빛 기둥과 어른거리는 물무늬
    float x = p.x + p.y * .34, r = noise(vec2(x / 62., time * .17)) * noise(vec2(x / 23. + 9., time * .23)); float up = exp(-y / (res.y * .62));
    c += vec3(.34, .66, .72) * smoothstep(.2, .62, r) * up * .42 * wet;
    vec2 w = vec2(p.x / 46., p.y / 30.) + .6 * vec2(noise(p / 70. + time * .2), noise(p / 64. - time * .17));   // 물낯 바로 밑에서만 어른거리는 그물 무늬
    float k = abs(noise(w + time * .3) + noise(w * 1.7 - time * .36) * .6 - .8); c += vec3(.3, .6, .62) * pow(1. - min(1.,
      k * 3.2), 5.) * exp(-y / (res.y * .2)) * .3 * wet; }
  if (near > 0.) { float l = length((p - look) * vec2(1., 1.35)) / (res.y * .5); vec2 a = smoothstep(vec2(-26.), vec2(0.),
    p - hud.xy) * smoothstep(vec2(-26.), vec2(0.), hud.zw - p);
    c *= 1. - near * .62 * smoothstep(.34, 1.25, l) * (1. - a.x * a.y);
    }   // 마지막 순간: 둘레가 어두워지고 등불만 남는다
  c += (hash(p + fract(time) * 91.) - .5) * .012; gl_FragColor = vec4(c, 1.); }`;

let live = false, G = null, tried = false, A = [], key = '';
export const heat = () => { if (quality() > 1) warm(BRIGHT, BLUR, LAST); };   // 그림을 받는 동안 미리 만든다
export const lit = () => live;   // 지금 이 빛이 켜져 있나
export function finish(cv, w, h, time, o) {
  if (!tried && quality() > 1) { tried = true; G = build(BRIGHT, BLUR, LAST);
    if (G) { const c = G.canvas; c.id = 'glow'; c.style.cssText = `pointer-events:none;width:100%;height:100%`; cv.after(c); } }
  const on = !!G && !G.lost && quality() > 1; if (G) { const s = on ? '' : 'none'; if (G.canvas.style.display !== s) G.canvas.style.display = s; }
  live = on; if (!on) return;
  const small = quality() > 2 ? 4 : 6, x = Math.max(2, Math.round(cv.width / small)), y = Math.max(2, Math.round(cv.height / small));
  G.size(cv.width, cv.height);
  if (key !== `${x}|${y}`) { key = `${x}|${y}`; for (const s of A) { G.gl.deleteTexture(s.t); G.gl.deleteFramebuffer(s.f); }
    A = [G.sheet(x, y), G.sheet(x, y), G.sheet(x >> 2 || 1, y >> 2 || 1), G.sheet(x >> 2 || 1, y >> 2 || 1)]; }
  const blur = (from, to, way) => { G.bind('pic', from.t); G.set({ way }); G.draw(to); };
  G.use(0); G.picture('pic', cv, true); G.set({ one: [1 / cv.width, 1 / cv.height], cut: o.cut ?? 0.52 }); G.draw(A[0]);
  G.use(1); blur(A[0], A[1], [1 / x, 0]); blur(A[1], A[0], [0, 1 / y]); blur(A[0], A[2], [2 / x, 0]); blur(A[2], A[3], [0, 8 / y]);
    blur(A[3], A[2], [8 / x, 0]);
  blur(A[2], A[3], [0, 5 / y]);
  G.use(2); G.bind('light', A[0].t, 1); G.bind('wide', A[3].t, 2); G.again('pic');
  G.set({ res: [w, h], time: time % 1000, bloom: o.bloom ?? 0.4, fog: o.fog || 0, fogy: o.fogy || h / 2,
    fogc: o.fogc || [0.3, 0.37, 0.44], look: o.look || [w / 2, h / 2],
    near: o.near || 0, split: o.split || 0, under: o.under || 0, surf: o.surf || 0, hole: o.hole || [0, 1, 0], hud: o.hud || [0, 0, 0, 0],
    air: [air.rain, air.snow, air.wind + air.gust * 0.6, air.dust], drift: [air.fall % 600, air.run % 900,
      0.1 + air.gust * 0.55, air.flash], tip: o.tip || 0, fair: air.fair }); G.draw();
}
