// 키보드, 마우스, 터치, 패드를 같은 이름의 신호로 모은다
import { haul, makeStick } from './stick.js';
import { makeSlide } from './slide.js';
import { ease, flat } from './ease.js';
const KEYS = {
  Space: 'a', Enter: 'ok', KeyX: 'b', KeyC: 'c', ArrowDown: 'down', ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', KeyA: 'left', KeyD: 'right',
  KeyB: 'book', Digit1: 'bait0', Digit2: 'bait1', Digit3: 'bait2',
  Digit4: 'bait3', Digit5: 'buy4', Digit6: 'buy5', Digit7: 'buy6', Digit8: 'buy7', Digit9: 'buy8', Digit0: 'buy9', Minus: 'buy10', KeyQ: 'buy10',
    KeyW: 'buy11', KeyE: 'buy12', KeyT: 'trap',
};
const BUTTONS = { a: 'a', b: 'b', c: 'c', left: 'left', right: 'right', ok: 'ok', again: 'again', bookBtn: 'book', shut: 'book', bait0: 'bait0',
  bait1: 'bait1', bait2: 'bait2', bait3: 'bait3' };
BUTTONS.trap = 'trap';
for (let i = 0; i < 13; i++) BUTTONS['buy' + i] = 'buy' + i;
const PAD = { 0: 'a', 2: 'b', 1: 'c', 3: 'book', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 9: 'ok', 4: 'trap', 7: 'a' };
    // 7은 오른쪽 방아쇠: 엄지는 스틱에 둔 채 챔질한다
const SPIN = 9, EASE = 0.1;   // 오른쪽 스틱: 1초에 이만큼(라디안) 돌리면 온 힘으로 감는다. 멈추면 EASE초쯤에 힘이 빠진다
const by = (how) => { if (document.body.dataset.by !== how) document.body.dataset.by = how; };   // 단추에 어떤 글쇠를 적을지

const stick = { at: null, v: 0, t: 0, run: 0 };
// 오른쪽 스틱을 돌리는 빠르기 0~1. 어느 쪽으로 돌려도 되지만, 한쪽으로 이어서 돌려야 감긴다. 흔들기는 치지 않는다
function spin(x = 0, y = 0) {
  const now = performance.now(), dt = Math.max(0.001, Math.min(0.1, (now - stick.t) / 1000)), was = stick.at;
  stick.t = now;
  if (Math.hypot(x, y) < 0.5) { stick.at = null; stick.v = stick.run = 0; return 0; }   // 손을 떼면 바로 멈춘다
  stick.at = Math.atan2(y, x);
  const raw = was === null ? 0 : stick.at - was, d = Math.atan2(Math.sin(raw), Math.cos(raw));
  stick.run = d * stick.run < 0 ? d : stick.run + d;
  stick.v += (d / dt - stick.v) * (1 - Math.exp(-dt / EASE));
  return Math.abs(stick.run) < 0.6 ? 0 : Math.min(1, Math.abs(stick.v) / SPIN);
}
export function listen({ press, letGo, side, menu, crank, water, paint, quiet, tilt }) {
  addEventListener('keydown', (e) => { if (e.repeat) return; if (e.code === 'KeyP') paint(); if (e.code === 'KeyM') quiet(); });
  const rod = makeStick(press, water), slide = makeSlide(press, () => (ease.tap ? null : water())), cut = { id: null, x: 0, y: 0 };   // cut: 끊기를 누르고 있는 손가락
  if (matchMedia('(pointer: coarse)').matches) by('touch');
  addEventListener('keydown', (e) => { const k = KEYS[e.code]; if (!k) return; e.preventDefault(); by('key'); if (!e.repeat) press(k, true); });
  addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) press(k, false); });
  const down = new Map();   // 손가락마다 무엇을 누르고 있는지
  const end = (e) => {
    const k = down.get(e.pointerId);
    if (!k) return;
    down.delete(e.pointerId);
    if (![...down.values()].includes(k)) press(k, false);
  };
  for (const [id, k] of Object.entries(BUTTONS)) {
    const el = document.getElementById(id), late = ['ok', 'again', 'bookBtn', 'shut'].includes(id) || id.startsWith('buy');   // 화면을 바꾸는 단추는 뗄 때
    el.addEventListener(late ? 'click' : 'pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (late) { if (e.detail === 0) return; press(k, true); press(k, false); return; }   // 키보드로 눌린 click은 이미 처리했다
      if (e.button) return;
      if (id === 'left' || id === 'right') { rod.grab(e, false); return; }
      // 되돌릴 수 없는 끊기는 손가락을 뗄 때 끊는다. 밖으로 미끄러뜨리면 그만둔다
      if (k === 'b' && e.pointerType !== 'mouse') { Object.assign(cut, { id: e.pointerId, x: e.clientX, y: e.clientY }); el.classList.add('on'); return; }
      if (k === 'a') slide.grab(e);
      down.set(e.pointerId, k); press(k, true);
    });
  }
  document.getElementById('view').addEventListener('pointerdown', (e) => {
    const sub = e.pointerType !== 'mouse' && flat(e.clientX) < innerWidth * 0.45 && water();   // 밤에 줄이 물에 있는 동안 왼쪽은 낚싯대다
    if (sub === 'bite') { press('a', true); press('a', false); } if (['wait', 'bite', 'fight'].includes(sub)) { rod.grab(e, true); return; }
    if (e.pointerType !== 'mouse' && side(e.clientX) !== 'a') { if (flat(e.clientX) < innerWidth * 0.55) rod.grab(e, true); return; }   // 걸을 때 왼쪽은 조이스틱이다
    const k = e.button === 2 ? 'b' : side(e.clientX);   // 빈 곳: 낮에는 그쪽으로 걷고 밤에는 큰 단추
    down.set(e.pointerId, k); press(k, true);
  });
  addEventListener('pointerdown', (e) => by(e.pointerType === 'mouse' ? 'mouse' : 'touch'), true);
  addEventListener('pointermove', (e) => { rod.move(e); slide.move(e); });
  const up = (e, off) => {
    rod.drop(e); slide.drop(e); end(e); if (e.pointerId !== cut.id) return;
    cut.id = null; document.getElementById('b').classList.remove('on');
    if (!off && Math.hypot(e.clientX - cut.x, e.clientY - cut.y) < 40) { press('b', true); press('b', false); }
  };
  addEventListener('pointerup', (e) => up(e, false)); addEventListener('pointercancel', (e) => up(e, true));
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { down.clear(); rod.drop(); slide.drop(); cut.id = null; letGo(); });
  const was = {};
  return function poll() {
    const p = [...navigator.getGamepads()].find(Boolean);
    if (!p) { crank(0, 0, false, Math.max(rod.lift(), slide.lift(), tilt(water(), press))); return; }
    const now = {}, wind = spin(p.axes[2], p.axes[3]), lift = haul(p.axes[0], p.axes[1]), view = !!p.buttons[8]?.pressed;
    if (view && !was.view) paint(); was.view = view;
    for (const [i, k] of Object.entries(PAD)) now[k] ||= p.buttons[i]?.pressed;
    if (!water() || menu()) {   // 밤에는 왼쪽 스틱이 낚싯대다. 미끼는 십자키로만 고른다
      if (p.axes[0] < -0.4) now.left = true;
      if (p.axes[0] > 0.4) now.right = true;
      if (p.axes[1] < -0.6) now.up = true;
    }
    if (p.axes[1] > 0.6 && menu()) now.down = true;   // 걷다가 막대를 내려도 텐트에 들어가지 않게
    if (wind > 0.2 || lift > 0.2 || Object.values(now).some(Boolean)) by('pad');
    crank(wind, stick.at || 0, document.body.dataset.by === 'pad', Math.max(lift, rod.lift(), slide.lift()));
    for (const k of Object.values(PAD)) { if (!!now[k] !== !!was[k]) press(k, !!now[k]); was[k] = now[k]; }
  };
}
let until = 0;   // 한 번 치는 진동이 끝나는 때. 그동안은 이어지는 떨림이 덮지 않는다
export function rumble(ms, strong, weak, long) {
  if (!ease.buzz) return;
  const p = [...navigator.getGamepads()].find(Boolean), v = p && p.vibrationActuator;
  if (v) { until = performance.now() + ms; v.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); }
  else if (navigator.vibrate && navigator.userActivation?.hasBeenActive) {
    until = performance.now() + (long || ms); navigator.vibrate(Math.round(long || ms)); }
}
let beat = 0, buzz = 0;
export function hum(v) {   // 줄을 잡고 있는 동안 이어지는 떨림. 70ms마다 새로 준다
  const now = performance.now();
  if (!v || !ease.buzz || now < until || now - beat < 70 || v[0] + v[1] < 0.04) return;
  const p = [...navigator.getGamepads()].find(Boolean), a = p && p.vibrationActuator;
  beat = now;
  if (a) { a.playEffect('dual-rumble', { duration: 110, strongMagnitude: v[0], weakMagnitude: v[1] }).catch(() => {}); return; }
  const push = Math.max(v[0], v[1] * 0.6);   // 휴대폰은 켜고 끄기뿐이라 세기를 길이로 바꾼다. 센 달리기가 굵게 느껴진다
  if (push > 0.1 && now - buzz > 90 && navigator.vibrate && navigator.userActivation?.hasBeenActive) { buzz = now; navigator.vibrate(Math.round(push * 70)); }
}
