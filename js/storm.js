// 비와 바람과 물결: 진짜 녹음을 이음새 없이 깔고 그 위에 물방울을 하나씩 심는다. 녹음을 못 받으면 분홍 잡음으로 만든 바탕이 대신한다
import { rng as makeRng } from './rng.js';

// 층마다의 녹음 (만든 사람과 조건은 game/CREDITS.txt). 그 날씨가 처음 올 때 받는다
const TAPE = { rain: 'assets/rain.mp3', near: 'assets/puddle.mp3', mid: 'assets/breeze.mp3', leaf: 'assets/grass.mp3', gale: 'assets/gale.mp3' };
const BOOM = 'assets/thunder.mp3';
/* 층: 녹음이 없을 때의 바탕. 잡음에서 [거르개, 자리, 날카로움, 높은 데를 깎는 자리, 좌우로 흔들리는 폭]. plate는 물방울 판을 쓴다 */
const LAYER = {
  rain: ['highpass', 380, 0.3, 2300, 0.1], storm: ['highpass', 700, 0.3, 4600, 0.1], near: ['plate'],
  mid: ['bandpass', 420, 0.45, 1000, 0.4], leaf: ['highpass', 1500, 0.3, 4600, 0.6], gale: ['bandpass', 520, 0.4, 1600, 0.2],
  wave: ['lowpass', 700, 0.3, 1500, 0.3], foam: ['highpass', 900, 0.3, 3200, 0.3], stream: ['bandpass', 900, 0.35, 2600, 0.1],
  far: ['plate'], pat: ['plate'], tent: ['plate'],
};
/* 물방울 판: 길이(초), 1초에 몇 방울, 높이(Hz) 처음과 끝, 남는 시간(초) 처음과 끝, 잎이나 천에 듣는 둔한 방울인가 */
const PLATE = { near: [9, 9, 700, 2600, 0.01, 0.03], far: [7, 46, 1100, 3600, 0.006, 0.016], pat: [9, 17, 210, 620, 0.008, 0.02, 1],
  tent: [7, 24, 130, 340, 0.012, 0.03, 1] };
let ctx = null, bus = null, tick = 0, job = null, r = null, due = 0;
const on = new Map(), made = new Map(), tapes = new Map();
export function start(c, out) {
  ctx = c; bus = c.createGain(); bus.gain.value = 0.6; bus.connect(out); job = null; tick = due = 0; r = makeRng(Date.now() % 9967);
  for (const m of [on, made, tapes]) m.clear();
}

// 이음새 없는 고리: 끝의 lap초를 처음에 겹쳐 녹인다
function weave(b, lap) {
  const sr = b.sampleRate, x = Math.min(Math.floor(lap * sr), b.length >> 1), n = b.length - x, out = ctx.createBuffer(b.numberOfChannels, n, sr);
  for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = out.getChannelData(c); d.set(s.subarray(0, n));
    for (let i = 0; i < x; i++) { const a = i / x * Math.PI / 2; d[i] = s[i] * Math.sin(a) + s[n + i] * Math.cos(a); } }
  return out;
}
// 소리판은 프레임마다 조금씩 만든다. 한 번에 만들면 밤이 시작될 때 화면이 걸린다
function* bed() {   // 분홍 잡음: 좌우가 다르고, 높을수록 약하다
  const sr = ctx.sampleRate, n = sr * 10, b = ctx.createBuffer(2, n, sr), r = makeRng(61);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let p = 0, q = 0, s = 0;
    for (let i = 0; i < n; i++) { const w = r() * 2 - 1; p = 0.99765 * p + w * 0.099046; q = 0.963 * q + w * 0.2965164; s = 0.57 * s + w * 1.0526913;
      d[i] = (p + q + s + w * 0.1848) * 0.11; if (i % 8192 === 0) yield; } }
  return weave(b, 1.5);
}
// 물에 떨어진 방울은 물속에 갇힌 공기가 울리는 소리다: 짧게 울고 끝이 살짝 올라간다. 잎과 천에 듣는 방울은 낮고 둔하다
function* plate([sec, many, lo, hi, short, long, dull], seed) {
  const sr = ctx.sampleRate, n = sr * sec, b = ctx.createBuffer(2, n, sr), r = makeRng(seed), L = b.getChannelData(0), R = b.getChannelData(1); let top = 0;
  for (let k = 0; k < sec * many; k++) {
    const at = Math.floor(r() * n), f = lo * (hi / lo) ** r(), tau = (long - (long - short) * ((f - lo) / (hi - lo))) * (0.7 + r() * 0.6);
    const v = 0.12 + 0.88 * r() ** 3, a = 0.25 + r() * (Math.PI / 2 - 0.5), l = Math.cos(a) * v, q = Math.sin(a) * v;
    const up = dull ? -0.25 : 0.05 + r() * 0.3, len = Math.floor(tau * 6 * sr), late = Math.floor(r() * 18); let soft = 0, ph = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr, e = Math.exp(-t / tau) * Math.min(1, i / (dull ? 90 : 40)), j = (at + i) % n; ph += f * (1 + up * Math.min(1, t / tau / 3)) / sr;
      let s = Math.sin(ph * Math.PI * 2) * e; if (dull) { soft += ((r() * 2 - 1) - soft) * 0.12; s = s * 0.5 + soft * e * 1.5; }
      L[j] += s * l; R[(j + late) % n] += s * q; top = Math.max(top, Math.abs(L[j]), Math.abs(R[(j + late) % n]));
    }
    yield;
  }
  for (const d of [L, R]) { for (let i = 0; i < n; i++) d[i] *= 0.9 / top; yield; } return b;
}
// 이 이름의 소리판. 아직이면 만들기 시작하고 null을 준다
function sheet(name) {
  if (made.has(name)) return made.get(name);
  job ||= { name, run: PLATE[name] ? plate(PLATE[name], name.length * 31 + name.charCodeAt(0)) : bed() }; return null;
}
function work() {
  const end = performance.now() + 3;
  while (job && performance.now() < end) { const q = job.run.next(); if (q.done) { made.set(job.name, q.value); job = null; } }
}
// 녹음: 받는 동안은 'wait', 못 받으면 'none'(합성 바탕이 난다)
function tape(name, file, loop) {
  if (!file) return 'none'; if (tapes.has(name)) return tapes.get(name); tapes.set(name, 'wait'); const c = ctx;
  fetch(file).then((q) => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); }).then((b) => c.decodeAudioData(b))
    .then((b) => tapes.set(name, loop ? weave(b, 2) : b)).catch(() => tapes.set(name, 'none'));
  return 'wait';
}
function drop(name) {   // 천천히 끈다
  const o = on.get(name); if (!o) return; on.delete(name); o.v.gain.setTargetAtTime(0, ctx.currentTime, 0.8); o.s.stop(ctx.currentTime + 5);
}
function raise(name) {   // 층 하나를 켠다
  const [type, freq, q, top, wide = 0] = LAYER[name], got = tape(name, TAPE[name], true); if (got === 'wait') return null;
  const real = got !== 'none', plain = type !== 'plate', b = real ? got : sheet(plain ? 'bed' : name); if (!b) return null;
  const s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(); let end = s; s.buffer = b; s.loop = true; v.gain.value = 0;
  if (!real && plain) for (const [k, f, z] of [[type, freq, q], ['lowpass', top, 0.3]]) {
    const o = ctx.createBiquadFilter(); o.type = k; o.frequency.value = f; o.Q.value = z; end.connect(o); end = o; }
  end.connect(v).connect(p).connect(bus); s.start(ctx.currentTime, b.duration * (real ? r() : Object.keys(LAYER).indexOf(name) * 0.38 % 1));
  const o = { s, v, p, wide, idle: 0 }; on.set(name, o); return o;   // 같은 소리라도 층과 밤마다 다른 데서 시작한다
}
// 가까운 물방울은 그때그때 하나씩 떨어진다. 또렷한 소리라 판을 돌리면 같은 무늬가 되풀이되는 것이 들린다
function drip(t, v) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(), h = r(), f = 520 * 4 ** h, tau = (0.05 - h * 0.032) * (0.7 + r() * 0.6);
  o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (1.05 + r() * 0.3), t + tau * 3); p.pan.value = r() * 1.7 - 0.85;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (0.15 + 0.85 * r() ** 2), t + 0.002); g.gain.setTargetAtTime(0, t + 0.002, tau);
  o.connect(g).connect(p).connect(bus); o.start(t); o.stop(t + tau * 7);
}
// 먼 천둥. 번개보다 한참 늦게 낮게 구른다
function thunder(t) {
  const b = tape('boom', BOOM, false); if (b === 'wait' && t < due + 5) return; due = 0; if (typeof b === 'string') return;
  const s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; s.playbackRate.value = 0.85 + r() * 0.2;
  v.gain.value = 0.5 + r() * 0.3; p.pan.value = r() - 0.5; s.connect(v).connect(p).connect(bus); s.start(t);
}
const wave = (t, a, b) => 0.5 + 0.25 * Math.sin(t * a) + 0.25 * Math.sin(t * b + 1.3);   // 두 물결이 어긋나 되풀이가 느껴지지 않는 오르내림

/* 프레임마다. 곳의 크기 w(물결) s(여울) b(늘 부는 바람) l(잎의 양), air 날씨, hush 조용해지는 정도, hide 텐트에 숨은 정도 */
export function blow([w, s, b, l], air, hush, hide) {
  const t = ctx.currentTime; work(); if (air?.clap) { due = t + 1.6 + r(); tape('boom', BOOM, false); }
  if (due && t > due) thunder(t); if (t < tick) return; tick = t + 0.1;
  const still = 1 - hush * 0.9, low = 1 - hush * 0.55, real = 1 - 0.85 * hide, a = air || { rain: 0, wind: 0, gust: 0, dust: 0, snow: 0, fair: 0 };
  const rain = Math.min(1, a.rain / real), muffle = 1 - 0.6 * hide, hard = Math.max(0, (rain - 0.35) / 0.65), sway = wave(t, 0.23, 0.071);
  const wind = Math.min(1.5, b * (1 - a.fair * 0.75) + (a.wind * 0.35 + a.gust * 0.9) / real) * low * muffle, gust = Math.min(1.2, a.gust / real) * low;
  const swell = wave(t, 0.55, 0.19), flap = 0.65 + 0.35 * wave(t, 5.3, 8.9), blown = a.dust / real, out = 1 - hide, calm = 1 - a.fair * 0.35;
  const V = {
    rain: rain ** 0.8 * 1.05 * (0.85 + 0.3 * sway) * low * muffle, storm: hard ** 1.2 * 0.14 * (0.7 + 0.6 * sway) * low * muffle,
    near: rain ** 0.7 * 0.3 * low * out, far: rain * 0.12 * low * out, pat: rain * l * 0.16 * low * out, tent: rain * hide * 0.24 * low,
    mid: Math.min(0.9, wind * 1.1) * 0.75 * (0.45 + 0.9 * wave(t, 0.47, 0.17)), gale: Math.max(0, wind - 0.35) * 0.85 * (0.45 + 0.9 * wave(t, 0.31, 0.13)),
    leaf: (l * (wind * 0.3 + gust * 0.8) + blown * 0.5) * 0.8 * flap * muffle,
    wave: w * still * calm * 0.42 * (0.25 + 0.75 * swell), foam: w * still * calm * 0.13 * wave(t - 0.9, 0.55, 0.19) ** 3, stream: s * still * calm * 0.14,
  };
  for (let k = 0; k < 2; k++) if (V.near > 0.02 && r() < 0.06 + rain * 0.2) drip(t + r() * 0.1, rain ** 0.6 * 0.2 * low * out);
  for (const [name, v] of Object.entries(V)) {
    let o = on.get(name); if (!o && v < 0.004) continue; if (!o && !(o = raise(name))) continue;
    if (v >= 0.004) o.idle = t + 6; else if (t > o.idle) { drop(name); continue; }
    o.v.gain.setTargetAtTime(v, t, name === 'leaf' ? 0.12 : 0.6);
    if (o.wide) o.p.pan.setTargetAtTime(o.wide * Math.sin(t * 0.09 + name.length * 2 + name.charCodeAt(0)), t, 1);
  }
}
