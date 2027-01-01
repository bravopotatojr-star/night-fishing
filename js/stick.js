// 휴대폰의 왼손 조이스틱: 왼쪽 아무 데나 대면 그 자리에 나타나고, 떼면 제자리로 돌아간다. 걷기를 left와 right로 알린다
const REACH = 46, DEAD = 12;   // 손잡이가 바탕에서 벗어나는 한계, 이만큼은 가만히 있는 것으로 친다 (픽셀)
export function makeStick(press) {
  const pad = document.getElementById('walk'), knob = document.getElementById('knob');
  let id = null, x = 0, y = 0, now = '';
  const go = (k) => { if (k === now) return; if (now) press(now, false); now = k; if (k) press(k, true); };
  const aim = (e) => {
    let dx = e.clientX - x, dy = e.clientY - y; const far = Math.hypot(dx, dy);
    if (far > REACH) {   // 한계를 넘기면 바탕이 손을 따라온다. 그래야 반대로 밀 때 바로 돌아선다
      const over = 1 - REACH / far; x += dx * over; y += dy * over; dx -= dx * over; dy -= dy * over; place();
    }
    knob.style.transform = `translate(${dx}px,${dy}px)`; go(dx < -DEAD ? 'left' : dx > DEAD ? 'right' : '');
  };
  const place = () => { const r = pad.offsetWidth / 2; Object.assign(pad.style, { left: x - r + 'px', top: y - r + 'px', bottom: 'auto' }); };
  return {
    grab(e, here) {   // here면 손을 댄 자리가 가운데다. 아니면 보이는 바탕을 그대로 쓴다
      if (id !== null) return; id = e.pointerId;
      if (here) { x = e.clientX; y = e.clientY; } else { const r = pad.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      place(); pad.classList.add('held'); aim(e);
    },
    move(e) { if (e.pointerId === id) aim(e); },
    drop(e) {
      if (id === null || (e && e.pointerId !== id)) return; id = null; go(''); knob.style.transform = '';
      pad.classList.remove('held'); Object.assign(pad.style, { left: '', top: '', bottom: '' });
    },
  };
}
