// 피아노곡: 첫 화면의 곡과, 날씨로 고르는 밤의 두 곡(맑은 밤, 궂은 밤). 끝나면 한참 쉬어 자연의 소리를 들려준 뒤 다시 튼다
import { rng as makeRng } from './rng.js';

const SONG = { title: 'assets/title.mp3', fair: 'assets/fair.mp3', foul: 'assets/foul.mp3' };
const LOUD = 0.72, FIRST = 4, REST = [20, 40], TURN = 8, FADE = 7, WAIT = 8;   // 크기, 첫 곡 전의 뜸, 곡 사이 쉼, 날씨가 바뀌고 갈아탈 때까지, 갈아타는 시간, 내려받기를 기다리는 시간(초)
let ctx = null, bus = null, deck = null, lean = '', since = 0, r = makeRng(29);
export function start(c, out) { ctx = c; deck = null; lean = ''; bus = c.createGain(); bus.gain.value = 0; bus.connect(out); }

// 맑으면 fair, 비와 눈과 모래와 센 바람이 있으면 foul, 어중간하면 틀던 것을 그대로 둔다
function pick(air, t) {
  const sky = air.fair - Math.max(air.rain, air.snow, air.dust, air.wind * 0.8), now = sky > 0.06 ? 'fair' : sky < -0.06 ? 'foul' : lean || 'fair';
  if (now !== lean) { lean = now; since = t; }
  return !deck || t - since > TURN ? lean : deck.name;
}
function load(name, t) {   // 밤이 되어서야 받는다
  const d = { name, buf: null, bad: false, asked: t, next: t + (name === 'title' ? 0 : FIRST), src: null, g: ctx.createGain() }, c = ctx; d.g.connect(bus);
  fetch(SONG[name]).then((q) => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); }).then((b) => c.decodeAudioData(b))
    .then((b) => { d.buf = b; d.next = Math.max(d.next, c.currentTime + 0.5); }).catch(() => { d.bad = true; });
  return d;
}
function leave(t, sec) {
  if (!deck) return; deck.g.gain.setTargetAtTime(0, t, sec / 4); if (deck.src) { deck.src.onended = null; deck.src.stop(t + sec * 1.4); } deck = null;
}
/* 프레임마다. 첫 화면도 밤도 아니면 물러난다. 첫 화면은 못 받으면 조용히 둔다. 녹음된 곡이 맡고 있으면 true, 못 받았거나 너무 늦으면 false(합성 곡이 대신한다) */
export function roll(id, air, level, bend) {
  const t = ctx.currentTime, first = id === 'title'; if (!air && !first) { leave(t, 3); return false; }
  const name = first ? id : pick(air, t); if (deck && deck.name !== name) leave(t, FADE);
  deck ||= load(name, t); const d = deck;
  if (d.bad) return first; if (!d.buf) return first || t - d.asked < WAIT;
  bus.gain.setTargetAtTime(level * LOUD, t, 0.6);
  if (!d.src && t >= d.next) {
    const s = d.src = ctx.createBufferSource(); s.buffer = d.buf; s.connect(d.g); s.start(t);
    d.g.gain.setValueAtTime(0, t); d.g.gain.linearRampToValueAtTime(1, t + 1.5);
    s.onended = () => { d.src = null; d.next = ctx.currentTime + REST[0] + r() * (REST[1] - REST[0]); };
  }
  // 겁나는 것이 오면 늘어진 테이프처럼 낮아지며 흔들린다
  d.src?.playbackRate.setTargetAtTime(2 ** ((-bend * 70 + Math.sin(t * 2.3) * bend * 26) / 1200), t, 0.5);
  return true;
}
