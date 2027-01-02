// 게임하는 동안 화면이 꺼지지 않게 한다. 패드만 쓰면 기기는 아무도 없는 줄 안다. 10분 동안 아무것도 안 누르면 놓아준다
const REST = 600;
export function makeWake() {
  let idle = 0, lock = null, asking = false, film = null, beat = 0, odd = false, none = !navigator.wakeLock;
  const touch = () => { idle = 0; };
  for (const k of ['pointerdown', 'pointermove', 'keydown']) addEventListener(k, touch, { passive: true, capture: true });
  const held = (p) => p && (p.buttons.some((b) => b.pressed) || p.axes.some((a) => Math.abs(a) > 0.35));
  async function hold() {
    if (lock || asking) return; asking = true;
    try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch { none = true; }
    asking = false;
  }
  // http인 집 안 서버에서는 위의 방법이 막혀 있다. 소리 없는 빈 영상을 틀어 두면 화면이 켜져 있다
  function roll(on) {
    if (on && !film) {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 16; if (!c.captureStream) return;
      film = document.createElement('video'); film.muted = true; film.playsInline = true; film.srcObject = c.captureStream(2); film.ink = g;
      film.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;opacity:.001;pointer-events:none;z-index:-1'; document.body.append(film);
    }
    if (!film) return; if (on && film.paused) film.play().catch(() => {}); if (!on && !film.paused) film.pause();
    if (on) { film.ink.fillStyle = (odd = !odd) ? '#000' : '#010101'; film.ink.fillRect(0, 0, 16, 16); }
  }
  return function step(dt) {
    if ([...(navigator.getGamepads?.() || [])].some(held)) idle = 0;
    idle += dt; if ((beat += dt) < 1) return; beat = 0;
    const on = idle < REST && !document.hidden;
    if (!none) { if (on) hold(); else if (lock) lock.release().catch(() => {}); } else roll(on);
  };
}
