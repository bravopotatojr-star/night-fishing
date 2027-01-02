// 곳마다 들리는 자연의 소리: 풀벌레, 개구리, 파도, 바람, 여울, 비. 겁나는 것이 오면 벌레부터 입을 다문다
// [벌레, 개구리, 파도, 바람, 여울] 크기 0~1
const PLACE = { day: [0.25, 0, 0, 0.3, 0.1], night: [0.8, 0.5, 0, 0.1, 0], tumen: [0.4, 0, 0, 0.3, 0.9], medi: [0.7, 0, 0.5, 0.1,
  0], ness: [0, 0, 0.15, 0.7, 0],
  mekong: [1, 0.9, 0, 0, 0.2], nile: [0.7, 0.6, 0, 0.25, 0.1], titicaca: [0, 0, 0.1, 0.6, 0], coral: [0.3, 0, 0.9, 0.15, 0], amazon: [1, 1, 0, 0, 0.2],
  baikal: [0, 0, 0, 0.8, 0], bering: [0, 0, 1, 0.9, 0], missi: [0.9, 0.8, 0, 0.1, 0.1] };
let ctx = null, bus = null, now = null, parts = null, chirp = 0, croak = 0;
export function start(c, out) { ctx = c; bus = c.createGain(); bus.connect(out); now = parts = null; chirp = croak = 0; }
function noise(type, freq, q, sway, depth) {   // 걸러 낸 잡음이 천천히 커졌다 작아진다
  const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0),
    s = ctx.createBufferSource(), f = ctx.createBiquadFilter(),
    g = ctx.createGain(), l = ctx.createOscillator(), a = ctx.createGain(), v = ctx.createGain(); let low = 0;
  for (let i = 0; i < n; i++) { low = low * 0.97 + (Math.random() * 2 - 1) * 0.16; d[i] = low * Math.min(1, i / 4000, (n - i) / 4000); } // rng-ok
  s.buffer = b; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 1 - depth; l.frequency.value = sway;
    a.gain.value = depth;
  v.gain.value = 0; l.connect(a).connect(g.gain); s.connect(f).connect(g).connect(v).connect(bus); s.start(); l.start(); return v.gain;
}
function pip(f, t, sec, v, pan) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.frequency.value = f; p.pan.value = pan;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sec * 0.3); g.gain.linearRampToValueAtTime(0, t + sec);
  o.connect(g).connect(p).connect(bus); o.start(t); o.stop(t + sec + 0.01);
}
// 먼 천둥. 번개보다 한참 늦게 낮게 구른다
function thunder(t) { const g = parts.roll, s = t + 1.6; g.setValueAtTime(0, s); g.linearRampToValueAtTime(0.5, s + 0.35);
  g.linearRampToValueAtTime(0.16, s + 1.3);
  g.linearRampToValueAtTime(0.3, s + 1.8); g.linearRampToValueAtTime(0, s + 4.6); }
// 프레임마다 부른다. id 곳, hush 0~1 조용해지는 정도, air 날씨(weather.js)
export function wild(id, hush = 0, air = null) {
  if (!ctx || ctx.state !== 'running') return;
  const P = PLACE[id], t = ctx.currentTime, R = Math.random; // rng-ok
  if (id !== now) { now = id; if (P) parts ??= { wave: noise('lowpass', 700, 0.3, 0.11, 0.75), wind: noise('bandpass',
    420, 1.6, 0.07, 0.6), stream: noise('bandpass', 1500, 0.6, 0.9, 0.12),
    rain: noise('highpass', 2400, 0.3, 0.2, 0.1), roll: noise('lowpass', 110, 0.5, 3.1, 0.3) }; }
  if (!parts) return;
  const still = 1 - hush * 0.9, to = (g, v) => g.setTargetAtTime(v, t, 0.9), [bug, frog, wave, wind, stream] = P || [0, 0, 0, 0, 0];
  to(parts.wave, wave * 0.12 * still); to(parts.wind, Math.min(1.5, wind + (air ? air.gust * 0.9 + air.wind * 0.3 : 0)) * 0.17);
    to(parts.stream, stream * 0.11 * still); to(parts.rain, (air?.rain || 0) * 0.13);
  if (air?.clap) thunder(t); const rain = (air?.rain || 0) > 0.5;
  if (bug && !rain && hush < 0.25 && t > chirp) {   // 귀뚜라미는 세 번에서 다섯 번을 잇달아 비빈다
    const f = 3900 + R() * 700, n = 3 + Math.floor(R() * 3), pan = R() * 1.6 - 0.8, v = (0.021 + R() * 0.03) * bug; for (let i = 0; i < n;
      i++) pip(f, t + i * 0.062, 0.045, v, pan);
    chirp = t + 0.35 + R() * 1.5 / bug;
  }
  if (frog && hush < 0.25 && t > croak) {
    const f = 170 + R() * 260, pan = R() * 1.6 - 0.8, n = 1 + Math.floor(R() * 3), v = (0.03 + R() * 0.04) * frog;
    for (let j = 0; j < n; j++) for (let i = 0; i < 9; i++) pip(f * (1 + i * 0.012), t + j * 0.42 + i * 0.024, 0.026, v, pan);
      croak = t + 1.2 + R() * 5 / frog;
  }
}
