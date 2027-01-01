// 휴대폰의 왼손 조이스틱: 왼쪽 아무 데나 대면 그 자리에 나타나고, 떼면 제자리로 돌아간다. 낮에는 걷기(left, right), 밤에는 낚싯대를 세운 정도(lift)다
const REACH = 46, DEAD = 12;   // 손잡이가 바탕에서 벗어나는 한계, 이만큼은 가만히 있는 것으로 친다 (픽셀)
// 물 반대쪽(왼쪽, 위, 아래)으로 젖힌 만큼 0~1: 낚싯대를 세운다. 물 쪽으로 밀면 눕는다
export function haul(x = 0, y = 0) {
  const far = Math.hypot(x, y);
  return far < 0.25 || (x > 0.35 && x > Math.abs(y)) ? 0 : Math.min(1, (far - 0.25) / 0.6);
}
// sub()는 밤이면 지금 무엇을 하는 중인지(wait, bite, fight …). 입질에 홱 젖히면 챔질이다
export function makeStick(press, sub) {
  const pad = document.getElementById('walk'), knob = document.getElementById('knob');
  let id = null, x = 0, y = 0, now = '', lift = 0;
  const go = (k) => { if (k === now) return; if (now) press(now, false); now = k; if (k) press(k, true); };
  const aim = (e) => {
    let dx = e.clientX - x, dy = e.clientY - y; const far = Math.hypot(dx, dy);
    if (far > REACH) {   // 한계를 넘기면 바탕이 손을 따라온다. 그래야 반대로 밀 때 바로 돌아선다
      const over = 1 - REACH / far; x += dx * over; y += dy * over; dx -= dx * over; dy -= dy * over; place();
    }
    knob.style.transform = `translate(${dx}px,${dy}px)`; if (!sub()) { lift = 0; go(dx < -DEAD ? 'left' : dx > DEAD ? 'right' : ''); return; }
    const was = lift; lift = haul(dx / REACH, dy / REACH); go(''); if (was < 0.6 && lift >= 0.6 && sub() === 'bite') { press('a', true); press('a', false); }
  };
  const place = () => {   // 세로 화면의 밤에는 줄의 떨림을 가리지 않게 바탕을 아래에 둔다
    const r = pad.offsetWidth / 2, low = sub() && innerHeight > innerWidth ? Math.max(y, innerHeight - 96) : y;
    Object.assign(pad.style, { left: Math.min(Math.max(x, r - 20), innerWidth - r + 20) - r + 'px', top: low - r + 'px', bottom: 'auto' });
  };
  return {
    lift: () => (sub() ? lift : 0),
    grab(e, here) {   // here면 손을 댄 자리가 가운데다. 아니면 보이는 바탕을 그대로 쓴다
      if (id !== null) return; id = e.pointerId;
      if (here || sub()) { x = e.clientX; y = e.clientY; } else { const r = pad.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      place(); pad.classList.add('held'); aim(e);
    },
    move(e) { if (e.pointerId === id) aim(e); },
    drop(e) {
      if (id === null || (e && e.pointerId !== id)) return; id = null; lift = 0; go(''); knob.style.transform = '';
      pad.classList.remove('held'); Object.assign(pad.style, { left: '', top: '', bottom: '' });
    },
  };
}
