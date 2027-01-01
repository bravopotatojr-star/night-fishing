// 진동: 손가락으로 할 때는 휴대폰을, 패드로 할 때는 패드를 떤다. 휴대폰은 켜고 끄기뿐이라 세기를 길이로 바꾼다
import { ease } from './ease.js';
const LEAST = 45, BEAT = 160;   // 이보다 짧으면 휴대폰의 모터가 돌기 전에 끝난다, 이어지는 떨림의 한 박 (ms)
const padOf = () => (document.body.dataset.by === 'touch' ? null : [...navigator.getGamepads()].find((p) => p?.vibrationActuator)?.vibrationActuator);
// 안드로이드 13부터 1초 이하의 웹 진동은 터치 진동으로 쳐서, 휴대폰에서 터치 진동을 꺼 두면 버려진다.
// 그래서 1초 넘게 떨라고 하고 제때 끊는다. 그러면 미디어 진동으로 다룬다. 끊지 못해도 LONG에서 멈춘다
const LONG = 1100; let off = 0;
// 한 번이라도 누른 뒤라야 떨 수 있다. 눌렀는지 알려 주지 않는 브라우저에서는 그냥 해 본다
function phone(ms) {
  if (!navigator.vibrate || navigator.userActivation?.hasBeenActive === false || !navigator.vibrate(LONG)) return false;
  clearTimeout(off); off = setTimeout(() => navigator.vibrate(0), ms); return true;
}
let until = 0, beat = 0;   // until: 한 번 치는 진동이 끝나는 때. 그동안은 이어지는 떨림이 덮지 않는다
export function rumble(ms, strong, weak, long) {
  if (!ease.buzz) return;
  const v = padOf(), now = performance.now();
  if (v) { until = now + ms; v.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); return; }
  const n = Math.round(Math.max(LEAST, long || ms)); if (phone(n)) until = now + n;
}
// 줄을 잡고 있는 동안 이어지는 떨림 [센 것, 잔 것]
export function hum(v) {
  const now = performance.now(); if (!v || !ease.buzz || now < until) return;
  const a = padOf();
  if (a) { if (now - beat < 70 || v[0] + v[1] < 0.04) return; beat = now;
    a.playEffect('dual-rumble', { duration: 110, strongMagnitude: v[0], weakMagnitude: v[1] }).catch(() => {}); return; }
  const push = Math.max(v[0], v[1] * 0.6 - 0.15);   // 릴의 잔 톱니는 빼고, 물고기의 힘과 줄이 터지기 직전만
  if (push > 0.1 && now - beat > BEAT) { beat = now; phone(Math.round(LEAST + Math.min(1, push) * (BEAT - LEAST - 10))); }
}
// 진동 해 보기: 길게 두 번. 돌려주는 것은 화면에 적을 말
export function tryBuzz() {
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return '아이폰은 웹에서 진동을 쓸 수 없다.';
  if (/Firefox/.test(navigator.userAgent) || !phone(350)) return '이 브라우저는 진동을 쓸 수 없다. 크롬에서 열어 보자.';
  setTimeout(() => phone(350), 500); until = performance.now() + 900;
  return '안 떨리면 무음과 절전을 끄고, 휴대폰 설정의 진동 세기에서 미디어와 시스템을 올리자.';
}
