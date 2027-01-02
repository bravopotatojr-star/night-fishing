// 곳마다 들리는 자연의 소리: 풀벌레와 개구리. 비와 바람과 물결은 storm.js, 저녁 새는 birds.js. 겁나는 것이 오면 새와 벌레부터 입을 다문다
import * as birds from './birds.js';
import * as storm from './storm.js';

// [벌레, 개구리, 파도, 바람, 여울, 잎] 크기 0~1
const PLACE = { day: [0.25, 0, 0, 0.3, 0.1, 0.5], night: [0.8, 0.5, 0, 0, 0, 0.7], tumen: [0.4, 0, 0, 0.3, 0.9, 0.8], medi: [0.7, 0, 0.5, 0.1, 0, 0.5],
  ness: [0, 0, 0.15, 0.7, 0, 0.5], mekong: [1, 0.9, 0, 0, 0.2, 0.9], nile: [0.7, 0.6, 0, 0.25, 0.1, 0.4], titicaca: [0, 0, 0.1, 0.6, 0, 0.3],
  coral: [0.3, 0, 0.9, 0.15, 0, 0.3], amazon: [1, 1, 0, 0, 0.2, 1], baikal: [0, 0, 0, 0.8, 0, 0.15], bering: [0, 0, 1, 0.9, 0, 0],
  missi: [0.9, 0.8, 0, 0.1, 0.1, 0.9] }, NONE = [0, 0, 0, 0, 0, 0];
let ctx = null, bus = null, chirp = 0, croak = 0;
export function start(c, out, open) { ctx = c; bus = c.createGain(); bus.connect(out); chirp = croak = 0; storm.start(c, open); birds.start(c, open); }
function pip(f, t, sec, v, pan) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.frequency.value = f; p.pan.value = pan;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sec * 0.3); g.gain.linearRampToValueAtTime(0, t + sec);
  o.connect(g).connect(p).connect(bus); o.start(t); o.stop(t + sec + 0.01);
}
// 프레임마다 부른다. id 곳, hush 0~1 조용해지는 정도, air 날씨(weather.js), hide 0~1 텐트에 숨은 정도
export function wild(id, hush = 0, air = null, hide = 0) {
  if (!ctx || ctx.state !== 'running') return;
  const [bug, frog, wave, wind, stream, leaf] = PLACE[id] || NONE, t = ctx.currentTime, R = Math.random, rain = (air?.rain || 0) > 0.5; // rng-ok
  storm.blow([wave, stream, wind, leaf], air, hush, hide); birds.dusk(id, air?.rain > 0.1 ? 0 : air?.fair || 0, Math.max(hush, hide));
  if (bug && !rain && hush < 0.25 && t > chirp) {   // 귀뚜라미는 세 번에서 다섯 번을 잇달아 비빈다
    const f = 3900 + R() * 700, n = 3 + Math.floor(R() * 3), pan = R() * 1.6 - 0.8, v = (0.021 + R() * 0.03) * bug;
    for (let i = 0; i < n; i++) pip(f, t + i * 0.062, 0.045, v, pan);
    chirp = t + 0.35 + R() * 1.5 / bug;
  }
  if (frog && hush < 0.25 && t > croak) {
    const f = 170 + R() * 260, pan = R() * 1.6 - 0.8, n = 1 + Math.floor(R() * 3), v = (0.03 + R() * 0.04) * frog;
    for (let j = 0; j < n; j++) for (let i = 0; i < 9; i++) pip(f * (1 + i * 0.012), t + j * 0.42 + i * 0.024, 0.026, v, pan);
    croak = t + 1.2 + R() * 5 / frog;
  }
}
