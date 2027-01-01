// 한 손으로 세우고 감기: 감기 단추를 누른 엄지를 위나 왼쪽으로 밀면 대가 서고, 되돌아오는 동안 감긴다
import { ease } from './ease.js';
const SLACK = 24, SPAN = 56, FAR = 84, BACK = 10;   // 이만큼은 떨리는 엄지로 친다, 이만큼 더 밀면 다 선다, 이보다 멀면 기준점이 따라온다, 이만큼은 돌아와야 감는다 (픽셀)
export function makeSlide(press, sub) {
  let id = null, x = 0, y = 0, edge = 0, lift = 0, reel = true;
  const turn = (on) => { if (on !== reel) { reel = on; press('a', on); } };
  return {
    lift: () => (sub() === 'fight' ? lift : 0),
    grab(e) { if (e.pointerType === 'mouse') return; id = e.pointerId; x = e.clientX; y = e.clientY; edge = lift = 0; reel = true; },
    move(e) {
      if (e.pointerId !== id) return; if (sub() !== 'fight') { x = e.clientX; y = e.clientY; edge = lift = 0; return; }
      const side = e.clientX - x, dx = ease.left ? Math.max(0, side) : Math.min(0, side),
        dy = Math.min(0, e.clientY - y), d = Math.hypot(dx, dy);   // 화면 안쪽과 위만 친다
      if (d > FAR) { x += dx * (1 - FAR / d); y += dy * (1 - FAR / d); }
      const now = Math.min(FAR, d); lift = Math.max(0, Math.min(1, (now - SLACK) / SPAN));
      edge = reel ? Math.min(edge, now) : Math.max(edge, now);   // 밀 때는 감기를 멈추고, 돌아올 때 감는다
      if (!lift) turn(true); else if (reel ? now > edge + BACK : now < edge - BACK) { edge = now; turn(!reel); }
    },
    drop(e) { if (e && e.pointerId !== id) return; id = null; edge = lift = 0; reel = true; },
  };
}
