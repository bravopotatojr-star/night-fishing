// 내 손에 맞추기: 왼손잡이, 큰 단추, 진동 끄기, 한 번 눌러 감기. 딴 데 다녀오면 "이어서"를 누를 때까지 쉰다
import { onLang, t } from './lang.js';
import { canTilt, flipTilt, isTilt } from './phone.js';
const NAME = 'night-fishing-ease', $ = (id) => document.getElementById(id), touch = matchMedia('(pointer: coarse)').matches;
const WAIT = 0.5;   // "이어서"를 누르고 이만큼 뒤에 다시 움직인다. 손을 제자리에 둘 틈
export const ease = { left: false, big: false, buzz: true, tap: false };
try { Object.assign(ease, JSON.parse(localStorage.getItem(NAME))); } catch { /* 처음 그대로 */ }
// 단추 [id, 켰을 때, 껐을 때]
const SAY = { left: ['왼손잡이 자리: 켬', '왼손잡이 자리: 끔'], big: ['큰 단추: 켬', '큰 단추: 끔'], buzz: ['진동: 켬', '진동: 끔'],
  tap: ['한 번 눌러 감기: 켬', '한 번 눌러 감기: 끔'] };
export const flat = (x) => (ease.left ? innerWidth - x : x);   // 왼손잡이면 화면의 좌우를 바꿔 센다

export function makeEase({ press, sub, playing, tryBuzz, test }) {
  let reel = false, open = false, away = false, soon = 0;
  const note = (s) => { $('fitNote').textContent = s ? t(s) : ''; };
  const show = () => {
    for (const k in SAY) { $('fit_' + k).textContent = t(SAY[k][ease[k] ? 0 : 1]); $('fit_' + k).classList.toggle('pick', ease[k]); }
    $('tilt').textContent = t(isTilt() ? '기울여 당기기: 켬' : '기울여 당기기: 끔'); $('tilt').classList.toggle('pick', isTilt());
    document.body.classList.toggle('lefty', ease.left); document.body.classList.toggle('big', ease.big);
  };
  for (const k in SAY) $('fit_' + k).addEventListener('click', () => {
    ease[k] = !ease[k]; show(); try { localStorage.setItem(NAME, JSON.stringify(ease)); } catch { /* 이번에만 */ }
    if (k === 'buzz') note(ease.buzz && touch ? tryBuzz() : ''); });
  $('fitTry').addEventListener('click', () => note(tryBuzz()));
  $('tilt').addEventListener('click', async () => { const was = isTilt(), now = await flipTilt(); show();
    if (!was && !now) $('tilt').textContent = t('센서를 못 쓴다'); });
  for (const id of ['fit_left', 'fit_big', 'fitTry']) $(id).style.display = touch ? '' : 'none'; $('tilt').style.display = canTilt ? '' : 'none';
  const turn = (on) => { open = on; note(''); $('fit').style.display = on ? 'flex' : 'none'; };
  for (const id of ['fitBtn', 'fitBtn2']) $(id).addEventListener('click', () => turn(true)); $('fitShut').addEventListener('click', () => turn(false));
  const back = () => { if (!away) return; away = false; soon = WAIT; $('back').style.display = 'none'; };
  document.addEventListener('visibilitychange', () => { if (!document.hidden || !playing() || test) return; away = true; $('back').style.display = 'flex'; });
  $('back').addEventListener('pointerdown', (e) => { e.stopPropagation(); back(); });
  onLang(show); show();
  return {
    // 모든 누름이 여기를 지난다
    press(k, on) {
      if (on && open) { if (k === 'c' || k === 'book' || k === 'ok') turn(false); return; }
      if (on && away) { back(); return; }
      if (k !== 'a' || !ease.tap || sub() !== 'fight') { press(k, on); return; }
      if (on) press('a', reel = !reel); else if (!reel) press('a', false);
    },
    letGo() { reel = false; },
    rests(dt) {   // 게임이 쉬어야 하나
      if (reel && sub() !== 'fight') { reel = false; press('a', false); }
      if (soon > 0) soon -= dt; return open || away || soon > 0;
    },
  };
}
