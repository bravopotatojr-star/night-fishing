// 휴대폰만의 것: 가로로 돌리라는 안내와, 기울여서 낚싯대를 세우기
const NAME = 'night-fishing-tilt', SPAN = 20, DEAD = 7, FLICK = 110;   // 이만큼(도) 세우면 끝까지, 이만큼은 가만히 든 것, 1초에 이만큼 젖히면 챔질
const touch = matchMedia('(pointer: coarse)').matches, $ = (id) => document.getElementById(id);
export const canTilt = touch && 'DeviceMotionEvent' in window;
let on = false, asked = false, pitch = null, base = 0, rate = 0, at = 0, lift = 0, flung = false; try { on = canTilt && localStorage.getItem(NAME) === '1';
  } catch { /* 꺼진 채로 */ }
export const isTilt = () => on;
// 화면의 위쪽이 얼마나 들렸나. 아이폰은 부호가 반대지만 처음 자세에서 얼마나 달라졌는지만 쓰므로 같다
function feel(e) {
  const g = e.accelerationIncludingGravity; if (!g || g.x == null) return;
  const a = ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360, up = a === 90 ? g.x : a === 270 ? -g.x : a === 180 ? -g.y : g.y,
    now = Math.atan2(up, g.z) * 57.3, t = performance.now(), dt = Math.max(0.008, (t - at) / 1000); at = t;
  if (pitch === null || dt > 0.5) { pitch = base = now; rate = 0; return; }
  const d = ((now - pitch + 540) % 360) - 180; pitch += d * 0.5; rate += (d * 0.5 / dt - rate) * 0.4;
}
// 아이폰은 손짓 안에서 한 번 허락을 받아야 한다
async function ask() {
  if (asked) return true;
  try { if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return false; } catch { return false; }
  asked = true; addEventListener('devicemotion', feel); return true;
}
export async function flipTilt() {
  on = !on && await ask(); try { localStorage.setItem(NAME, on ? '1' : '0'); } catch { /* 이번에만 */ } return on;
}
if (on) addEventListener('click', ask, { once: true });   // 지난번에 켜 두었으면 첫 손짓에 다시 잇는다
// 낚싯대를 세운 만큼 0~1. 줄이 물에 없을 때의 자세가 바탕이고, 숙이면 바탕도 따라 내려간다
export function tilt(sub, press) {
  if (!on || pitch === null) return 0;
  if (sub !== 'fight' && sub !== 'bite') { base += (pitch - base) * 0.08; lift = 0; flung = false; return 0; }
  if (sub === 'bite') { if (!flung && Math.abs(rate) > FLICK) { flung = true; press('a', true); press('a', false); } return 0; }
  base = Math.min(base, pitch); lift = Math.max(0, Math.min(1, (pitch - base - DEAD) / SPAN)); return lift;
}
// 세로로 들고 있으면 돌려 달라고 한다. 안드로이드는 단추로 돌려 주고, 아이폰은 손으로 돌려야 한다
export function makeTurn(test) {
  const tall = matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 600px)'); let no = !!test;
  const see = () => { $('turn').style.display = tall.matches && !no ? 'flex' : 'none'; };
  const lock = !!screen.orientation?.lock && document.fullscreenEnabled; $('turnDo').style.display = lock ? '' : 'none';
  $('turnDo').addEventListener('click', async () => { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape');
    } catch {
    $('turnDo').style.display = 'none'; } });
  $('turnNo').addEventListener('click', () => { no = true; see(); }); tall.addEventListener('change', see); see();
  return () => tall.matches && !no;   // 안내가 떠 있는 동안 게임은 쉰다
}
