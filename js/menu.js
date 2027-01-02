// 멈춤 메뉴(패드 Start, 글쇠 Esc, 화면의 ☰)와 창 안에서 고르기: 십자키나 왼쪽 스틱으로 옮기고 A로 정하고 B로 닫는다. 패드만으로 모든 창을 다닌다
import { onLang, t } from './lang.js';
const $ = (id) => document.getElementById(id), byHand = () => ['key', 'pad'].includes(document.body.dataset.by);
const WAY = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// duo: 함께 하기가 켜져 있으면 { on, rooms, out }을 준다
export function makeMenu({ game, duo }) {
  const { S } = game, box = document.createElement('div'), list = document.createElement('div'), tip = document.createElement('p'), btn = $('menuBtn');
  let open = false, ask = false, at = null, busy = false, seat = null, thanks = false;
  box.id = 'menu'; list.id = 'menuBox'; list.append(Object.assign(document.createElement('h2'), { id: 'menuHead' })); box.append(list);
  document.body.append(box);
  const inTrip = () => S.phase === 'play' && !duo()?.on() && S.travels() && (S.M?.place || S.M?.sub === 'town');
  const onTrip = () => !duo()?.on() && S.travels() && !!(S.M?.place || S.M?.sub === 'town' || S.M?.kind === 'trip');   // 지도에서도, 마을과 밤에서도
  const rows = [   // [이름, 글, 보일 때, 하는 일]
    ['go', () => '이어서 하기', () => true, () => turn(false)],
    ['rooms', () => '방 다시 고르기', () => duo()?.on() && S.phase !== 'pair', () => { turn(false); duo().rooms(); }],
    ['map', () => (ask === 'map' ? '그래, 지도로. 이 밤은 두고 간다' : '세계 지도로'), inTrip, () => sure('map', () => game.roam())],
    ['ghost', () => (S.bag.quiet ? '여행 중 귀신: 끔' : '여행 중 귀신: 켬'), onTrip, () => game.quiet()],
    ['mute', () => $('mute').textContent, () => true, () => click($('mute')), true],
    ['fit', () => '손에 맞추기', () => true, () => { turn(false); click($('fitBtn')); }],
    ['lang', () => 'Language', () => true, () => click($('tongue')), true],
    ['credit', () => (thanks ? '돌아가기' : '만든 사람들'), () => true, () => credit(!thanks)],
    ['title', () => (ask === 'title' ? '그래, 첫 화면으로. 이 밤은 처음부터 다시 한다' : '첫 화면으로'), () => true,
      () => sure('title', () => (duo()?.on() ? duo().out() : game.home()))],
  ].map(([id, say, when, act, raw]) => { const e = document.createElement('button'); e.id = 'menu_' + id; list.append(e);
    e.addEventListener('click', (v) => { if (!v.detail) return; if (id !== ask) ask = false; act(); words(); }); return { id, e, say, when, raw }; });
  const paper = document.createElement('pre'); paper.id = 'menuPaper'; paper.tabIndex = 0; list.append(paper);   // 소리를 나눠 준 사람들의 이름과 사용 조건
  function credit(on) { thanks = on; list.classList.toggle('thanks', on);
    if (on && !paper.textContent) fetch('CREDITS.txt').then((r) => r.text()).then((s) => { paper.textContent = s; }).catch(() => {}); }
  tip.id = 'menuTip'; list.append(tip); const sum = document.createElement('p'); sum.id = 'menuTally'; $('menuHead').after(sum);
  // 하던 것을 잃을 때만 한 번 더 묻는다
  function sure(id, act) { if (S.phase === 'play' && ask !== id && !duo()?.on()) { ask = id; return; } turn(false); act(); }
  function words() {
    sum.textContent = duo()?.on() ? duo().tally() : ''; $('menuHead').textContent = t(duo()?.on() ? '메뉴' : '잠깐 멈춤'); btn.setAttribute('aria-label', t('메뉴'));
    for (const r of rows) { const s = r.say(); r.e.textContent = r.raw ? s : t(s);
      r.e.style.display = r.when() && (!thanks || r.id === 'credit') ? '' : 'none'; }
    tip.textContent = t({ pad: '십자키 고르기 · A 정하기 · B 닫기', key: '화살표 고르기 · 스페이스 정하기 · Esc 닫기' }[document.body.dataset.by] || '');
  }
  onLang(() => setTimeout(words));
  function turn(on) { open = on; ask = false; at = null; credit(false); box.style.display = on ? 'flex' : 'none'; if (on) { game.letGo(); words(); } }
  function click(e) { busy = true; try { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); } finally {
    busy = false; } }
  // 지금 맨 위에 열린 창
  const layer = () => ($('fit').style.display === 'flex' ? $('fitBox') : open ? list : ['title', 'clear', 'over',
    'end'].includes(S.phase) ? $('sheet') : null);
  const seen = (on) => [...on.querySelectorAll('button')].filter((e) => !e.disabled && e.offsetWidth > 0);
  function move(k, all) {
    if (!at) { at = all[0]; return; }   // 그쪽에 있는 가장 가까운 단추로. 없으면 끝에서 반대쪽으로 돈다
    const [dx, dy] = WAY[k], mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(at);
    const far = (e) => { const [a, b] = mid(e), go = (a - x) * dx + (b - y) * dy, off = Math.abs((a - x) * dy) + Math.abs((b - y) * dx);
      return go > 6 ? go + off * 2.2 : Infinity; };
    const to = all.filter((e) => e !== at).sort((a, b) => far(a) - far(b))[0]; if (to && far(to) < Infinity) at = to;
    else if (dy) at = all[dy > 0 ? 0 : all.length - 1];
  }
  const pickable = () => { const on = layer(); if (on !== seat) { seat = on; at = null; } if (!on) return [];
    const all = seen(on);   // 첫 창들에서는 가운데 단추가 없으면 아무것도 고르지 않는다. 잘못 눌러 나가지 않게
    if (!all.includes(at)) at = all.find((e) => e.id === 'ok') || (on === $('sheet') ? null : all[0]) || null; return all; };
  btn.addEventListener('click', (e) => { if (e.detail) turn(!open); });
  box.addEventListener('click', (e) => { if (e.target === box) turn(false); });
  return {
    get open() { return open; }, get on() { return !!layer(); },
    // 참이면 여기서 받은 글쇠다
    key(k, on) {
      if (busy || !byHand()) { if (k === 'menu') { if (on) turn(!open); return true; } return false; }
      const top = layer();
      if (k === 'menu') {
        if (!on) return true; if (top === $('fitBox')) click($('fitShut')); else if (S.phase === 'title') return this.key('ok', on);
        else if (S.phase === 'book') game.press('book', true); else turn(!open); return true;
      }
      if (!top) return false; const all = pickable(); if (!all.length) return false;
      if (WAY[k]) { if (on && thanks) paper.scrollBy(0, (WAY[k][1] || 0) * 90); else if (on) move(k, all); if (on) game.press(k, false); return true; }
      if (k === 'a' || k === 'ok') { if (on && at && S.lock <= 0) click(at); return true; }
      if (top === list) { if (on && (k === 'c' || k === 'b')) turn(false); return true; }
      if (top === $('fitBox')) { if (on && (k === 'c' || k === 'b')) click($('fitShut')); return true; }
      return false;
    },
    show() {   // 고른 단추를 빛나게 한다
      const hand = byHand(), all = pickable(); for (const e of document.querySelectorAll('.focus')) if (e !== at || !hand) e.classList.remove('focus');
      if (hand && at && all.length) at.classList.add('focus');
      const see = ['play', 'clear', 'over', 'end', 'pair'].includes(S.phase) ? 'block' : 'none'; if (btn.style.display !== see) btn.style.display = see;
      if (open) words();
    },
  };
}
