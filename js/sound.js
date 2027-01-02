// 소리: 첫 손짓에서 켜고, 만든 소리 파일과 짧은 합성음을 섞어 낸다
import * as music from './music.js';
import * as nature from './nature.js';

export { score } from './music.js';
export { wild } from './nature.js';
const NAME = 'night-fishing-sound';
let on = true, gate = null, ctx = null, out = null, heavy = null, lake = null, quiet = 0;
const buf = {}, FILES = { lake: 'assets/lake.mp3', steps: 'assets/wet_steps.mp3', step: 'assets/step.mp3', splash: 'assets/splash.mp3',
  rise: 'assets/rise.mp3', click: 'assets/click.mp3', whisper: 'assets/whisper.mp3', breath: 'assets/breath.mp3', crawl: 'assets/crawl.mp3' };

try { on = localStorage.getItem(NAME) !== '0'; } catch { /* 저장을 못 하면 늘 켜진 채로 시작한다 */ }
export const isOn = () => on, mouth = () => (on && ctx?.state === 'running' ? ctx : null);   // mouth: 사람의 목소리는 다른 소리를 낮추는 문을 거치지 않는다
export function flip() {
  on = !on; try { localStorage.setItem(NAME, on ? '1' : '0'); } catch { /* 이번에만 바뀐다 */ }
  if (gate) gate.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03);
}
// 사람이 말하는 동안 다른 소리를 낮춘다
export function duck(low) { if (gate && on) gate.gain.setTargetAtTime(low ? 0.45 : 1, ctx.currentTime, 0.12); }
// 아이폰은 웹 소리를 주변 소리로 쳐서 무음 스위치에 함께 꺼 버린다. 게임 소리라고 알린다. 그것을 모르는 옛 아이폰에서는 빈 소리를 하나 틀어 둔다
function loud() {
  if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; }
  if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;
  const n = 4000, v = new DataView(new ArrayBuffer(44 + n)), put = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  const a = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' }))); a.loop = true; a.playsInline = true; a.play().catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else a.play().catch(() => {}); });
}
function roof() {   // 지붕: 작은 소리는 그대로 두고, 한꺼번에 겹쳐 커지면 둥글게 눌러 -1dB를 넘지 않는다
  const g = ctx.createGain(), w = ctx.createWaveShaper(), n = 4097, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 4, a = Math.abs(x);
    c[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.28 * Math.tanh((a - 0.6) / 0.28)); }
  g.gain.value = 0.25; w.curve = c; g.connect(w).connect(ctx.destination); return g;
}
export function setup(muted) {
  if (muted) return;
  window.AudioUnlock.install({
    watchdog: true, onRebuild: () => {},   // 시계가 멎은 아이폰에서는 다음 손짓에 처음부터 다시 만든다
    create: () => {
      try { loud(); } catch { /* 못 알려도 소리는 낸다 */ }
      ctx = new (window.AudioContext || window.webkitAudioContext)(); wire = heavy = lake = null; quiet = 0;
      gate = ctx.createGain(); gate.gain.value = on ? 1 : 0; gate.connect(roof());
      out = ctx.createDynamicsCompressor(); out.connect(gate); music.start(ctx, gate); nature.start(ctx, out, gate);
      for (const [k, f] of Object.entries(FILES)) {
        fetch(f).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { buf[k] = b; if (k === 'lake') bed();
          if (k === 'click') split(b); });
      }
      return ctx;
    },
  });
}
function split(b) {   // 딸깍 소리 파일의 뒤쪽에는 종이에 핀이 박히는 소리가 이어져 있다
  const at = Math.round(0.0450 * b.sampleRate), part = (from, to) => { const q = ctx.createBuffer(1, to - from, b.sampleRate);
    q.copyToChannel(b.getChannelData(0).subarray(from, to), 0); return q; };
  buf.click = part(0, at); buf.pin = part(at, b.length);
}
function bed() {   // 바탕에 깔리는 호수 소리와 낮은 울림
  lake = file('lake', 0.4, 1, true);
  heavy = ctx.createGain(); heavy.gain.value = 0;
  for (const f of [46, 48.7]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(heavy); o.start(); }
  heavy.connect(out);
}
function file(name, v, rate = 1, loop = false, pan = 0, from = 0, len = 0) {   // from과 len은 파일의 한 토막만 낼 때
  if (!buf[name]) return null;
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = buf[name]; s.playbackRate.value = rate; s.loop = loop; g.gain.value = v; p.pan.value = pan;
  s.connect(g).connect(p).connect(out); if (len) s.start(0, from, len); else s.start(0, from);
  return g;
}
function tone(f, to, sec, v, type = 'sine', late = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + late;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + sec);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
  o.connect(g).connect(out); o.start(t); o.stop(t + sec + 0.02);
}
function hiss(sec, v, freq) {   // 숨소리: 걸러 낸 잡음
  const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(), g = ctx.createGain();
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 2; // rng-ok
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = v; s.buffer = b;
  s.connect(f).connect(g).connect(out); s.start();
}
const later = (ms, f) => setTimeout(() => { if (ctx.state === 'running') f(); }, ms);
// 그곳 말로 텐트 앞에서 부르는 소리: whisper.mp3 안의 [처음, 길이]. 0은 부르는 말, 1은 꾀는 말. 그리스말과 타이말은 제대로 된 녹음이 없어 숨소리만 낸다
const SAY = { ness0: [4.5, 1.7], amazon0: [6.4, 0.9], amazon1: [7.5, 2.85], nile1: [10.5, 3.45], missi0: [14.1, 1.2], missi1: [15.45,
  3.6], baikal0: [19.2, 2.3],
  bering0: [21.7, 1.8], coral0: [23.65, 1.5], titicaca0: [25.3, 1.45], tumen0: [26.9, 1.3] };
function local(n) { const own = SAY[n], c = own || SAY[n.slice(0, -1) + '0'];   // 꾀는 말이 따로 없으면 부르는 말을 더 가까이서 느리게 한 번 더
  if (!c) { file('breath', 0.6, 0.8, false, 0.2); return; }
  if (!n.endsWith('0')) file('whisper', 0.95, own ? 0.97 : 0.88, false, 0.35, c[0], c[1]); else later(700, () => file('whisper', 0.75,
    0.97, false, 0.1, c[0], c[1])); }
const PLAY = {
  tick: () => tone(620, 520, 0.05, 0.06, 'triangle'),
  page: () => hiss(0.25, 0.2, 2600),
  // 낮: 흙, 덤불, 열매, 그물, 동전
  dig: (n) => { file('step', 0.5, 0.75); hiss(0.16, 0.4, 700); if (n > 1) { tone(660, 660, 0.09, 0.09, 'triangle', 0.05); tone(990, 990, 0.18, 0.09,
    'triangle', 0.13); } },
  scrape: () => hiss(0.14, 0.28, 2400),
  bush: () => { for (const l of [0, 110, 230]) later(l, () => hiss(0.16, 0.34, 3200)); },
  berry: (n) => { const f = 440 * 1.19 ** n; tone(f, f * 1.02, 0.12, 0.12, 'triangle'); tone(f * 2, f * 2, 0.07, 0.04); },
  pour: (v) => { hiss(0.12, 0.16, 900 + v * 1400); tone(300 + v * 260, 380 + v * 320, 0.07, 0.05); },
  knead: (v) => { hiss(0.13, 0.5 * v, 480); tone(150, 70, 0.14, 0.34 * v, 'triangle'); },
  berryAll: () => { for (const [f, l] of [[660, 0], [880, 0.08], [1320, 0.16]]) tone(f, f, 0.2, 0.09, 'triangle', l); },
  splat: () => hiss(0.1, 0.22, 900),
  net: (n) => { hiss(0.14, 0.3, 2600); for (let i = 0; i <= n; i++) tone(1200 + i * 300, 1500 + i * 300, 0.2, 0.05, 'sine', 0.06 + i * 0.07); },
  bottle: () => { tone(1760, 1740, 0.35, 0.07); tone(2640, 2600, 0.22, 0.04, 'sine', 0.02); },
  coin: () => { for (const [f, l] of [[1568, 0], [2093, 0.07]]) tone(f, f, 0.22, 0.06, 'square', l); },
  sold: () => { for (let i = 0; i < 5; i++) tone(1175 * 1.12 ** i, 1175 * 1.12 ** i, 0.16, 0.05, 'square', i * 0.065); },
  rod: () => { file('click', 0.5, 0.7); for (const [f, l] of [[523, 0.1], [659, 0.2], [784, 0.3], [1047, 0.4]]) tone(f, f, 0.3, 0.08, 'triangle', l); },
  no: () => { tone(180, 150, 0.12, 0.1, 'square'); tone(150, 120, 0.14, 0.1, 'square', 0.13); },
  tent: () => { hiss(0.3, 0.4, 1200); },
  knock: () => { tone(170, 80, 0.09, 0.5, 'triangle'); hiss(0.05, 0.4, 420); },
  // 물속
  kick: () => hiss(0.22, 0.2, 380),
  bubble: () => { for (let i = 0; i < 4; i++) tone(240 + i * 90, 420 + i * 120, 0.08, 0.05, 'sine', i * 0.09); },
  grab: (n) => { tone(200, 90, 0.16, 0.3, 'triangle'); for (let i = 0; i < 2; i++) tone(523 * 1.12 ** n * (1 + i * 0.5),
    523 * 1.12 ** n * (1 + i * 0.5), 0.2, 0.08, 'triangle', 0.05 + i * 0.08); },
  splash: () => file('splash', 0.6),
  // 밤의 손맛
  plop: () => { tone(420, 130, 0.13, 0.2); file('splash', 0.12, 1.8); },
  // 못 낚을 것들의 소리
  tock: (n) => { tone(n ? 980 : 1240, 700, 0.05, 0.16, 'square'); hiss(0.04, 0.25, 2600); },
  read: (n) => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, n - 1)] / 12); tone(f, f, 0.22, 0.05); tone(f * 2, f * 2, 0.12, 0.02); },
  glass: (n) => { const f = [1047, 1319, 1568, 2093][n % 4]; tone(f, f, 1.6, 0.07); tone(f * 2.76, f * 2.7, 0.7, 0.02); },
  squish: () => { hiss(0.2, 0.4, 500); tone(120, 70, 0.2, 0.2, 'triangle'); },
  pipes: () => { for (const [f, v] of [[116.5, 0.05], [233, 0.05], [466 * 1.122, 0.03]]) tone(f, f * 1.01, 1.5, v, 'sawtooth'); },
  purr: () => { for (let i = 0; i < 12; i++) tone(74, 58, 0.05, 0.16, 'triangle', i * 0.055); },
  clap: () => { tone(620, 180, 0.06, 0.2, 'square'); hiss(0.07, 0.5, 1700); },
  ice: () => { file('click', 0.8, 0.5); hiss(0.3, 0.7, 3400); tone(1900, 260, 0.35, 0.1, 'triangle'); },
  horn: (n) => { const f = [392, 440, 523, 587, 659, 587, 523][n]; tone(f, f * 1.01, 0.26, 0.07, 'sawtooth'); tone(f * 2, f * 2, 0.2, 0.025, 'square'); },
  hum: () => { [392, 440, 392, 330, 392, 523].forEach((f, i) => tone(f, f * 0.99, 0.26, 0.06, 'triangle', i * 0.24)); },
  nibble: () => tone(330, 210, 0.07, 0.12),
  strike: () => { hiss(0.13, 0.7, 2800); tone(130, 48, 0.28, 0.5, 'triangle', 0.03); file('splash', 0.3, 1.4); },
  pin: () => { file('pin', 0.9); tone(120, 62, 0.11, 0.4, 'triangle', 0.1); },
  drag: (v) => file('click', 0.14 + v * 0.12, 1.5 + v * 0.5),
  soft: () => file('step', 0.1, 1.5),
  pick: () => { tone(420, 760, 0.12, 0.09, 'triangle'); hiss(0.12, 0.12, 1800); },
  miss: () => tone(700, 240, 0.18, 0.06),
  talk: () => { tone(300, 260, 0.09, 0.07, 'triangle'); tone(340, 280, 0.09, 0.07, 'triangle', 0.13); },
  bell: () => { for (const [f, l] of [[1320, 0], [1980, 0.02], [1320, 0.35], [1980, 0.37]]) tone(f, f * 0.995, 1.1, 0.06, 'sine', l); },
  cast: () => { hiss(0.22, 0.16, 1500); tone(260, 90, 0.16, 0.12, 'sine', 0.35); },
  bite: () => { tone(300, 70, 0.3, 0.34); file('splash', 0.2, 1.6); tone(880, 880, 0.1, 0.08, 'triangle', 0.04); },
  tug: (v) => tone(98, 52, 0.55, 0.34 * v, 'triangle'),
  reel: (v) => file('click', 0.2 + v * 0.1, 0.9 + v * 0.7),
  creak: (v) => tone(170 + v * 160, 150 + v * 120, 0.16, 0.035, 'sawtooth'),
  heart: () => { tone(62, 40, 0.14, 0.3); tone(56, 38, 0.16, 0.24, 'sine', 0.17); },
  fish: (big) => { const size = Math.min(26, big); file('splash', 0.45 + size * 0.02, 1.35 - size * 0.028); tone(110, 45, 0.35, 0.4, 'triangle');
    tone(523, 523, 0.14, 0.07,
    'triangle', 0.15); tone(784, 784, 0.25, 0.07, 'triangle', 0.28); },
  cut: () => { tone(1500, 300, 0.07, 0.07, 'square'); file('splash', 0.35, 1.2); },
  snap: () => { tone(1700, 90, 0.16, 0.1, 'square'); file('splash', 0.3, 1.3); },
  climb: () => { file('rise', 0.5); file('crawl', 0.9, 0.92, false, 0.2); later(1500, () => file('steps', 0.5, 1.25, false, -0.4)); },
  stare: () => { file('rise', 0.22, 0.7); tone(70, 60, 1.4, 0.16); },
  low: () => { tone(58, 34, 1.6, 0.36, 'sawtooth'); hiss(1.3, 0.3, 500); },
  step: (v) => file('step', 0.5 * v, 1, false, -0.7),
  twang: (v) => { const f = 150 + v * 190; tone(f, f * 0.94, 0.5, 0.2, 'triangle'); tone(f * 2.01, f * 1.95, 0.32, 0.09); tone(f * 3.02, f * 2.9,
    0.16, 0.05); hiss(0.07, 0.3, 3200); },
  rise: () => file('rise', 0.6, 0.8),
  // 무서운 소리: 큰 소리로 놀래기보다 조용해진 다음 가까이에서 난다
  breath: () => file('breath', 0.75, 0.86, false, 0.15),
  behind: (n) => file('breath', 0.14 + n * 0.06, 0.74, false, -0.75, 1.7, 1.6),
  whisper: (n) => (typeof n === 'string' ? local(n) : n ? file('whisper', 0.95, 0.94, false, 0.35, 1.2, 3.1) : later(700,
    () => file('whisper', 0.7, 0.94, false, 0.1, 0, 1.15))),
  scare: () => { for (const [f, l] of [[311, 0], [329, 0.01], [466, 0.02], [494, 0.03]]) tone(f, f * 0.72, 0.9, 0.06, 'sawtooth', l); hiss(0.7, 0.45, 1800);
    },
  out: () => { hiss(0.5, 0.4, 1500); tone(82, 27, 2.6, 0.34, 'triangle', 0.15); later(1500, () => file('breath', 0.5, 0.7, false, -0.5)); },
};
// 팽팽한 줄이 우는 소리: 힘이 셀수록 높고 크게 이어진다
let wire = null;
export function strain(v) {
  if (!ctx || ctx.state !== 'running') return;
  if (!wire) {
    if (v < 0.35) return;
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), d = ctx.createGain();
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 9; g.gain.value = 0; l.frequency.value = 23; d.gain.value = 9;
    l.connect(d).connect(o.detune); o.connect(f).connect(g).connect(out); o.start(); l.start(); wire = { o, f, g };
  }
  const t = ctx.currentTime, p = Math.max(0, v - 0.35);
  wire.o.frequency.setTargetAtTime(150 + v * 260, t, 0.05); wire.f.frequency.setTargetAtTime(420 + v * 1500, t, 0.05);
    wire.g.gain.setTargetAtTime(p * 0.16, t, 0.05);
}
export function play(name, v = 1) {
  if (!ctx || ctx.state !== 'running' || !PLAY[name]) return;
  PLAY[name](v);
}
// v: 0 평온 ~ 1 불길. hush: 1이면 호수 소리가 뚝 그친다
export function mood(v, hush = 0) {
  if (heavy) heavy.gain.setTargetAtTime(v * 0.1, ctx.currentTime, 0.6);
  if (lake && Math.abs(hush - quiet) > 0.02) { quiet = hush; lake.gain.setTargetAtTime(0.4 * (1 - 0.92 * hush), ctx.currentTime, 0.35); }
}
