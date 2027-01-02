// 배경음악: 파일 없이 그 자리에서 연주한다. 밤에는 날씨로 고른 녹음(tape.js)이 먼저이고, 못 받으면 여기 곡이 난다. 곳마다 음계와 악기가 다르고, 겁나는 것이 다가오면 음이 틀어지고 사라진다
import { rng as makeRng } from './rng.js';
import * as tape from './tape.js';

// 음계는 바탕음에서의 반음 수
const S = { pyeong: [0, 2, 5, 7, 9], gye: [0, 3, 5, 7, 10], dorian: [0, 2, 3, 5, 7, 9, 10], hijaz: [0, 1, 4, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11],
  thai: [0, 2, 4, 7, 9], blues: [0, 3, 5, 6, 7, 10], minor: [0, 2, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
/* 곳마다의 곡: bpm 빠르기(여덟째 음 둘이 한 박), bar 한 마디의 여덟째 음 수, root 바탕음(미디), lead 가락 악기, low 받치는 악기,
   roots 마디마다의 밑음(음계의 몇째), pat 받치는 음 [때, 몇째 위], rest 쉬는 마디, pad 깔리는 소리의 크기, high 가락의 높이(옥타브) */
const TUNE = {
  title: { bpm: 58, bar: 6, root: 50, scale: S.gye, lead: 'string', low: 'string', roots: [0, 2, 3, 0], pat: [[0, 0], [3, 2]], rest: 2, pad: 0.5, high: 1 },
  day: { bpm: 92, bar: 6, root: 55, scale: S.pyeong, lead: 'flute', low: 'string', roots: [0, 2, 3, 0], pat: [[0, 0], [2, 2], [3, 3], [5, 2]],
    rest: 2, pad: 0.25,
    high: 1 },
  night: { bpm: 54, bar: 6, root: 50, scale: S.pyeong, lead: 'string', low: 'string', roots: [0, 3, 2, 0], pat: [[0, 0]], rest: 4, pad: 0.55, high: 1 },
  map: { bpm: 112, bar: 6, root: 48, scale: S.major, lead: 'flute', low: 'guitar', roots: [0, 3, 4, 0], pat: [[0, 0], [2, 2], [3, 4], [5, 2]],
    rest: 1, pad: 0.3,
    high: 2 },
  tumen: { bpm: 60, bar: 6, root: 45, scale: S.gye, lead: 'bow', low: 'string', roots: [0, 3, 2, 0], pat: [[0, 0], [4, 2]], rest: 3, pad: 0.5, high: 2 },
  medi: { bpm: 76, bar: 6, root: 52, scale: S.minor, lead: 'guitar', low: 'guitar', roots: [0, 3, 4, 0], pat: [[0, 0], [1, 2], [2, 4], [3,
    2]], rest: 2, pad: 0.35,
    high: 1 },
  ness: { bpm: 62, bar: 6, root: 50, scale: S.dorian, lead: 'bow', low: 'harp', roots: [0, 6, 3, 0], pat: [[0, 0], [1, 4], [2, 7]], rest: 3,
    pad: 0.7, high: 1 },
  mekong: { bpm: 72, bar: 8, root: 53, scale: S.thai, lead: 'wood', low: 'wood', roots: [0, 3, 1, 0], pat: [[0, 0], [3, 3], [6, 2]], rest: 2,
    pad: 0.3, high: 1 },
  nile: { bpm: 66, bar: 8, root: 50, scale: S.hijaz, lead: 'flute', low: 'guitar', roots: [0, 0, 3, 0], pat: [[0, 0], [3, 4], [4, 0]], rest: 3,
    pad: 0.45, high: 1 },
  titicaca: { bpm: 68, bar: 8, root: 52, scale: S.gye, lead: 'pipe', low: 'guitar', roots: [0, 2, 4, 0], pat: [[0, 0], [2, 2], [3, 3], [6, 2]],
    rest: 2, pad: 0.35,
    high: 1 },
  coral: { bpm: 70, bar: 8, root: 55, scale: S.lydian, lead: 'bell', low: 'wood', roots: [0, 4, 3, 0], pat: [[0, 0], [3, 2], [6, 4]], rest: 2,
    pad: 0.6, high: 1 },
  amazon: { bpm: 74, bar: 6, root: 48, scale: S.gye, lead: 'wood', low: 'string', roots: [0, 0, 3, 2], pat: [[0, 0], [3, 2], [4, 3]], rest: 3,
    pad: 0.4, high: 2 },
  baikal: { bpm: 50, bar: 8, root: 45, scale: S.minor, lead: 'bell', low: 'harp', roots: [0, 5, 3, 0], pat: [[0, 0], [4, 4]], rest: 3, pad: 0.7, high: 2 },
  bering: { bpm: 48, bar: 6, root: 43, scale: S.minor, lead: 'bow', low: 'bell', roots: [0, 5, 2, 0], pat: [[0, 4]], rest: 4, pad: 0.8, high: 2 },
  missi: { bpm: 70, bar: 6, root: 45, scale: S.blues, lead: 'guitar', low: 'guitar', roots: [0, 0, 2, 0], pat: [[0, 0], [2, 4], [3, 0], [5,
    2]], rest: 3, pad: 0.3,
    high: 2 },
  last: { bpm: 46, bar: 6, root: 50, scale: S.pyeong, lead: 'bow', low: 'string', roots: [0, 2, 3, 0], pat: [[0, 0]], rest: 2, pad: 0.7, high: 1 },
};
// 곡마다 잰 크기를 같게 맞추는 배수 (out/mus.mjs로 잰다)
const VOL = { amazon: 2.8, baikal: 2.5, bering: 2.8, coral: 2.9, day: 1.8, last: 2.6, map: 1.8, medi: 2.5, mekong: 3.9, missi: 2.6, ness: 2.2,
  night: 2.1, nile: 1.9, titicaca: 2.2, title: 2.0, tumen: 2.9 };
const CELL = { 6: [[0, 3, 5], [0, 2, 3], [0, 3], [0, 1, 3, 5], [0]], 8: [[0, 3, 6], [0, 2, 4, 6], [0, 4, 6], [0, 3, 4, 6], [0]] };   // 한 마디 안에서 음이 나는 때

let ctx = null, bus = null, wet = null, lead = null, pads = null, now = '', tune = null, song = null, next = 0, at = 0, drop = 0;
const kept = new Map();
export const names = Object.keys(TUNE);
export function start(c, out) {
  tape.start(c, out); ctx = c; kept.clear(); now = ''; pads = null; bus = c.createGain(); bus.gain.value = 0; bus.connect(out);
  lead = c.createGain(); lead.connect(bus);
  const n = Math.floor(c.sampleRate * 2.4), b = c.createBuffer(2, n, c.sampleRate), r = makeRng(7); wet = c.createConvolver();
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (r() * 2 - 1) * (1 - i / n) ** 3.2; }
  wet.buffer = b; const g = c.createGain(); g.gain.value = 0.3; lead.connect(wet); wet.connect(g).connect(bus);   // 물가의 메아리
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const note = (t, deg) => { const l = t.scale.length, o = Math.floor(deg / l); return t.root + o * 12 + t.scale[deg - o * l]; };

// 곡 하나: 네 마디 가락 둘(A, B)을 A A B A로 돌린다. 씨앗이 같으면 같은 곡이라 곳마다 제 노래가 있다
function compose(t, seed) {
  const r = makeRng(seed), l = t.scale.length, cells = CELL[t.bar], pick = (a) => a[Math.floor(r() * a.length)];
  const line = (from) => {
    const a = pick(cells.slice(0, 4)), b = pick(cells.slice(0, 4)), bars = [a, b, a, [0]], out = []; let d = from;
    bars.forEach((c, i) => c.forEach((u, j) => {
      if (i === 3) d = Math.round(d / l) * l; else if (i || j) { d += pick([-2, -1, -1, 1, 1, 2]); if (d > l + 3) d -= 3; if (d < -2) d += 3; }
      out.push([i * t.bar + u, d, (c[j + 1] ?? t.bar) - u]);
    }));
    return out;
  };
  const A = line(pick([0, 2, l - 1])), B = line(l);
  return { A, B, form: [A, A, B, A] };
}
// 튕긴 줄: 잡음을 짧은 고리에 가두어 돌린다(높이마다 한 번만 만든다)
function string(m, soft, len) {
  const key = `${m}|${soft}`; if (kept.has(key)) return kept.get(key);
  const sr = ctx.sampleRate, n = Math.floor(sr * len), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0),
    p = sr / hz(m), N = Math.floor(p), r = makeRng(m * 13 + 1);
  const ring = new Float32Array(N); let last = 0; for (let i = 0; i < N; i++) { last += ((r() * 2 - 1) - last) * (1 - soft); ring[i] = last; }
  const loss = 0.5 ** (1 / (hz(m) * len * 0.22)); let top = 0;
  for (let i = 0, k = 0; i < n; i++) { const j = (k + 1) % N, v = ring[k]; d[i] = v; ring[k] = (v * 0.5 + ring[j] * 0.5) * loss; k = j;
    top = Math.max(top, Math.abs(v)); }
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / 40) * Math.min(1, (n - i) / 2000) / top;
  const o = { b, rate: (N + 0.5) / p }; kept.set(key, o); return o;
}
function pluck(m, t, v, { soft, len, pan = 0 }) {
  const o = string(m, soft, len), s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = o.b;
  s.playbackRate.value = o.rate; s.detune.value = drop; g.gain.value = v; p.pan.value = pan; s.connect(g).connect(p).connect(lead); s.start(t);
}
// 이어지는 소리: 배음 몇 개와 떨림
function sing(m, t, sec, v, { kind, parts, rise, shake, cut, pan = 0 }) {
  const g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), w = ctx.createOscillator(), d = ctx.createGain(), end = t + sec;
  f.type = 'lowpass'; f.frequency.value = cut; p.pan.value = pan; w.frequency.value = 5.1; d.gain.setValueAtTime(0, t);
    d.gain.linearRampToValueAtTime(shake, t + Math.min(0.7, sec));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.setValueAtTime(v, Math.max(t + rise, end - 0.16));
    g.gain.linearRampToValueAtTime(0.0001, end + 0.14);
  for (const [k, a] of parts) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = kind; o.frequency.value = hz(m) * k; o.detune.value = drop;
    q.gain.value = a;
    w.connect(d).connect(o.detune); o.connect(q).connect(f); o.start(t); o.stop(end + 0.2); }
  f.connect(g).connect(p).connect(lead); w.start(t); w.stop(end + 0.2);
}
function strike(m, t, v, parts, pan) {   // 두드린 소리 [배음, 크기, 남는 시간]
  for (const [k, a, s] of parts) { const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.frequency.value = hz(m) * k;
    o.detune.value = drop;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + s); p.pan.value = pan;
    o.connect(g).connect(p).connect(lead); o.start(t); o.stop(t + s + 0.02); }
}
const PLAY = {
  string: (m, t, s, v, pan) => pluck(m, t, v * 0.5, { soft: 0.72, len: 2.6, pan }),                 // 명주실 줄
  guitar: (m, t, s, v, pan) => pluck(m, t, v * 0.42, { soft: 0.5, len: 2, pan }),
  harp: (m, t, s, v, pan) => pluck(m, t, v * 0.5, { soft: 0.82, len: 3.4, pan }),
  flute: (m, t, s, v, pan) => sing(m, t, s, v * 0.15, { kind: 'sine', parts: [[1, 1], [2, 0.22], [3, 0.06]], rise: 0.07, shake: 11, cut: 2600, pan }),
  pipe: (m, t, s, v, pan) => sing(m, t, s * 0.8, v * 0.16, { kind: 'triangle', parts: [[1, 1], [3, 0.1]], rise: 0.035, shake: 5, cut: 1900, pan }),
  bow: (m, t, s, v, pan) => sing(m, t, s, v * 0.07, { kind: 'sawtooth', parts: [[1, 1], [1.004, 0.5]], rise: 0.16, shake: 15, cut: 1300, pan }),
  wood: (m, t, s, v, pan) => strike(m, t, v * 0.24, [[1, 1, 0.9], [3.93, 0.22, 0.16], [9.2, 0.06, 0.05]], pan),
  bell: (m, t, s, v, pan) => strike(m, t, v * 0.13, [[1, 1, 3], [2.76, 0.35, 1.6], [5.4, 0.12, 0.7]], pan),
};
function bed(t) {   // 밑에 깔리는 두 음
  pads?.forEach((o) => { o.g.gain.setTargetAtTime(0, ctx.currentTime, 1.2); o.o.stop(ctx.currentTime + 7); });
  pads = !t ? null : [[0, -4], [0, 5], [t.scale.length > 5 ? 4 : 3, 2]].map(([deg, cents]) => {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(note(t, deg));
      o.detune.value = cents;
    f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0; g.gain.setTargetAtTime(t.pad * 0.036, ctx.currentTime, 2.5);
      o.connect(f).connect(g).connect(lead); o.start(); return { o, g, cents };
  });
}
// 지금 마디에 날 소리를 한 박씩 미리 적어 둔다
function beat(u, t, unit) {
  const T = tune, bars = 16 + T.rest * 2, bar = Math.floor(u / T.bar) % bars, i = u % T.bar, half = 8 + T.rest, k = bar % half, play = k < 8;
  const r = T.roots[bar % 4], feel = i ? 0.72 : 1;
  for (const [w, deg] of T.pat) if (w === i) PLAY[T.low](note(T, r + deg) - (T.root > 49 ? 12 : 0), t, unit * 4, 0.55 * feel, deg ? 0.22 : -0.1);
  if (!play) return;
  const part = song.form[(bar < half ? 0 : 2) + Math.floor(k / 4)], v = (k % 4) * T.bar + i;
  for (const [w, deg, len] of part) if (w === v) PLAY[T.lead](note(T, deg) + 12 * (T.high - 1) + (T.root < 50 && T.high === 1 ? 12 : 0),
    t, unit * len * 0.96, 0.85 * feel, 0.12);
}
/* 프레임마다 부른다. id 곡, level 크기 0~1, bend 틀어짐 0~1(겁나는 것이 가까울수록). 화면이 멎으면 음악도 멎는다.
   air는 밤의 날씨: 있으면 녹음된 곡이 맡는다 */
export function score(id, level, bend = 0, air = null) {
  if (!ctx || ctx.state !== 'running') return; if (tape.roll(id, air, level, bend)) id = '';
  const t = ctx.currentTime;
  if (id !== now) { now = id; tune = TUNE[id] || null; bed(tune); if (tune) song = compose(tune, names.indexOf(id) * 97 + 5); at = 0; next = t + 1; }
  bus.gain.setTargetAtTime(tune ? level * 0.55 * VOL[id] : 0, t, 0.5); drop = -bend * 46;
    pads?.forEach((o) => o.o.detune.setTargetAtTime(o.cents * (1 + bend * 7) + drop, t, 0.8));
  if (!tune) return;
  const unit = 30 / tune.bpm * (1 + bend * 0.25); if (next < t - 1) next = t + 0.1;   // 화면을 접었다가 돌아왔다
  while (next < t + 0.3) { if (level > 0.03) beat(at, next, unit); at++; next += unit; }
}
