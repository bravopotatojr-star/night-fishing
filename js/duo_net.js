// 함께 하기의 줄: 이 게임을 내준 집 안 서버하고만 잇는다. 끊기면 같은 자리로 다시 잇는다. 놀이는 모른다
const NAME = 'night-fishing-duo', AGAIN = 1500, DEAD = 12000, FRESH = 120000;

// on: { seat(먼저 온 사람이 있나), hi(), gone(), lost(), full(), say(말) }
export function makeNet(on) {
  let ws = null, room = 0, key = null, seat = 0, want = false, heard = 0, timer = 0, linked = false;
  const keep = () => { try { if (key && want) sessionStorage.setItem(NAME, JSON.stringify({ room, key, seat, at: Date.now() }));
    else sessionStorage.removeItem(NAME); } catch { /* 새로 고치면 새로 만난다 */ } };
  // 새로 고침 뒤에 돌아갈 자리. 2분이 지나면 잊는다
  const was = () => { try { const o = JSON.parse(sessionStorage.getItem(NAME)); return o && Date.now() - o.at < FRESH &&
    /^[0-9a-f]{16}$/.test(o.key) ? o : null; } catch { return null; } };
  function drop() { if (ws) { ws.onopen = ws.onmessage = ws.onclose = null; try { ws.close(); } catch { /* 벌써 닫혔다 */ } } ws = null; }
  function lost() { const was1 = linked; drop(); linked = false; if (!want) return; if (was1) on.lost(); clearTimeout(timer);
    timer = setTimeout(join, AGAIN); }
  function join() {
    drop(); heard = Date.now(); const s = ws = new WebSocket(`ws://${location.host}/duo?r=${room}${key ? `&t=${key}&w=${seat}` : ''}`);
    s.onclose = lost; s.onmessage = (e) => {
      heard = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.k === 'on') return; if (m.k === 'wait') { key = m.t; seat = m.w; keep(); on.seat(m.n); return; }
      if (m.k === 'full') { want = false; drop(); keep(); on.full(); return; }
      if (m.k === 'hi') { linked = true; keep(); on.hi(); return; }
      if (m.k === 'gone') { linked = false; on.gone(); return; }
      if (linked) on.say(m);
    };
  }
  setInterval(() => { if (!want) return; if (ws && Date.now() - heard > DEAD) lost(); if (ws?.readyState === 1) keep(); }, 1000);
  // 쪽을 떠나면 바로 알린다. 브라우저가 기억해 둔 쪽으로 돌아오면 다시 잇는다
  addEventListener('pagehide', drop); addEventListener('pageshow', (e) => { if (e.persisted && want) lost(); });
  return {
    get on() { return want; }, get seat() { return seat; }, was,
    // no: 들어갈 방. 비우면 아까 그 방의 그 자리로 돌아간다
    start(no) {
      const o = no == null && was(); room = o ? o.room : no || 0; key = o ? o.key : null; seat = o ? o.seat : 0; want = true; linked = false;
      clearTimeout(timer); join();
    },
    get room() { return room; },
    // 방마다 몇 사람이 있나. 서버가 없으면 null
    look: () => fetch('rooms', { cache: 'no-store' }).then((q) => q.json()).then((q) => (Array.isArray(q) ? q : null), () => null),
    stop() { want = linked = false; clearTimeout(timer); drop(); key = null; keep(); },
    send(m) { if (linked && ws?.readyState === 1) ws.send(JSON.stringify(m)); },
  };
}
