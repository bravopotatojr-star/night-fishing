// 저녁 새: 맑은 밤에만 멀리서 가끔 운다. 곳마다 그곳에 사는 새다. 겁나는 것이 다가오면 맨 먼저 입을 다문다
import { rng as makeRng } from './rng.js';

/* 녹음이 있는 새: at [파일 속 처음, 길이](초), v 크기, turn 몇 번 잇나. 만든 사람은 game/CREDITS.txt
   녹음이 흐린 새: 그 녹음에서 잰 높이와 사이로 만든 소리다. 마디 [앞의 쉼, 길이, 처음·가운데·끝 높이(Hz), 크기], turn 소절을 몇 번(적게, 많게),
   every 소절이 시작하는 사이(초), soft 높은 데를 깎는 자리 (docs/sound.md) */
const FILE = 'assets/birds.mp3';
const BIRD = {
  night: { name: '소쩍새', turn: [3, 5], every: 1.95, soft: 1700, v: 1,
    song: [[0, 0.13, 970, 1000, 1110, 0.7], [0.57, 0.13, 970, 1000, 1110, 0.8], [0.19, 0.24, 1110, 1000, 980, 1]] },
  medi: { name: '유럽소쩍새', turn: [3, 5], every: 2.55, soft: 2200, v: 1, song: [[0, 0.1, 1260, 1270, 1310, 0.55], [0, 0.2, 1390, 1400, 1360, 1]] },
  mekong: { name: '큰꼬리쏙독새', turn: [5, 9], every: 1, soft: 1700, v: 1.2, song: [[0, 0.1, 1050, 800, 560, 1]] },
  tumen: { name: '검은등뻐꾸기', at: [0, 4.3], v: 3.2, turn: [1, 2] }, ness: { name: '올빼미', at: [4.55, 3.6], v: 1.7, turn: [1, 1] },
  nile: { name: '금눈쇠올빼미', at: [8.4, 5.4], v: 1.6, turn: [1, 1] }, titicaca: { name: '띠날개쏙독새', at: [14.05, 3.5], v: 0.5, turn: [1, 2] },
  coral: { name: '덤불돌물떼새', at: [17.8, 4.55], v: 0.9, turn: [1, 1] }, amazon: { name: '회색포투', at: [22.6, 3.9], v: 1.8, turn: [1, 1] },
  baikal: { name: '큰회색올빼미', at: [26.75, 6.2], v: 3.4, turn: [1, 1] }, bering: { name: '세가락갈매기', at: [33.2, 6.5], v: 0.9, turn: [1, 1] },
  missi: { name: '척윌스위도', at: [39.95, 4.6], v: 1.2, turn: [1, 2] },
};
const GAP = [12, 40], LOUD = 0.045;   // 한 번 울고 다음에 울 때까지(초), 크기
let ctx = null, bus = null, next = 0, here = '', r = null, tape = null, asked = false;
export function start(c, out) {
  ctx = c; next = 0; here = ''; r = makeRng(Date.now() % 9973); asked = false; tape = null; bus = c.createGain(); bus.gain.value = 0; bus.connect(out);
  // 물을 건너온 울림: 길이가 다른 메아리 셋이 좌우에서 흐려지며 돌아온다
  for (const [sec, back, pan] of [[0.137, 0.52, -0.7], [0.211, 0.46, 0.7], [0.329, 0.4, 0]]) {
    const d = c.createDelay(1), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(), v = c.createGain();
    d.delayTime.value = sec; f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.3; g.gain.value = back; p.pan.value = pan; v.gain.value = 0.4;
    bus.connect(d).connect(f).connect(g).connect(d); f.connect(p).connect(v).connect(out);
  }
}
function note(t, sec, [f0, f1, f2], v, out) {   // 한 마디: 바탕음과 옅은 두 배 높이, 부드럽게 열고 닫는다
  const g = ctx.createGain(), a = ctx.createGain(), rise = Math.min(0.06, sec * 0.3), end = t + sec; a.gain.value = 0.16; a.connect(g); g.connect(out);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.setValueAtTime(v, t + sec * 0.55); g.gain.linearRampToValueAtTime(0, end);
  for (const [k, to] of [[1, g], [2, a]]) {
    const o = ctx.createOscillator(), f = o.frequency; f.setValueAtTime(f0 * k, t); f.linearRampToValueAtTime(f1 * k, t + sec * 0.4);
    f.linearRampToValueAtTime(f2 * k, end); o.connect(to); o.start(t); o.stop(end + 0.05);
  }
}
function load() {   // 맑은 밤이 처음 올 때 받는다
  asked = true; const c = ctx; fetch(FILE).then((q) => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); })
    .then((x) => c.decodeAudioData(x)).then((x) => { tape = x; }).catch(() => {});
}
function sing(b, t) {   // 한 차례 운다. 끝나는 때를 돌려준다
  const f = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), g = ctx.createGain(), many = b.turn[0] + Math.floor(r() * (b.turn[1] - b.turn[0] + 1));
  f.type = 'lowpass'; f.Q.value = 0.3; p.pan.value = (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.6); g.gain.value = b.v * (0.6 + r() * 0.4);
  f.connect(g).connect(p).connect(bus); let at = t;   // 좌우와 거리가 그때마다 다르다
  if (b.at) {
    f.frequency.value = 5200; const rate = 0.97 + r() * 0.05;
    for (let k = 0; k < many; k++) { const s = ctx.createBufferSource(); s.buffer = tape; s.playbackRate.value = rate; s.connect(f); s.start(at, ...b.at);
      at += b.at[1] / rate + 0.4 + r(); }
    return at;
  }
  f.frequency.value = b.soft; const key = 0.98 + r() * 0.04;
  for (let k = 0; k < many; k++) {
    at = k ? Math.max(t + k * b.every, at + 0.25) + r() * 0.08 : t;
    for (const [rest, sec, f0, f1, f2, v] of b.song) { at += rest; note(at, sec, [f0 * key, f1 * key, f2 * key], v, f); at += sec; }
  }
  return at;
}
// 프레임마다. fair 맑은 정도, hush 조용해지는 정도
export function dusk(id, fair, hush) {
  const t = ctx.currentTime, b = BIRD[id], ok = b && fair > 0.35 && hush < 0.1;
  bus.gain.setTargetAtTime(ok ? LOUD * Math.min(1, 0.5 + fair * 0.5) : 0, t, ok ? 0.8 : 0.12);
  if (!ok) { next = Math.max(next, t + 6); here = b ? id : ''; return; }   // 겁나는 것이 간 뒤에도 한참 조심한다
  if (id !== here) { here = id; next = Math.min(Math.max(next, t + 4), t + 9); }
  if (b.at && !tape) { if (!asked) load(); return; }
  if (t >= next) next = sing(b, t + 0.1) + GAP[0] + r() * (GAP[1] - GAP[0]);
}
