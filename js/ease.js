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
// 단추 글은 첫 화면의 물을 가리지 않게 여기서만 보여 준다. 처음 하는 사람은 첫 밤이 하나씩 가르쳐 준다
const keys = () => [...navigator.getGamepads()].some(Boolean)
  ? '십자키 걷기와 고르기 · A 줍기, 던지기, 챔질 · 왼쪽 스틱 당기기 · 오른쪽 스틱 돌려 감기 · X 끊기 · B 텐트 · Y 사전 · 보기 단추 바구니 · 시작 단추 메뉴'
  : '← → 걷기와 미끼 고르기 · 스페이스 줍기, 던지기, 감기 · 싸울 때 ← 낚싯대 당기기 · X 끊기 · C 텐트 · B 사전 · I 바구니 · M 소리 · Esc 메뉴';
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
  const turn = (on) => { open = on; note(on && !touch ? keys() : ''); $('fit').style.display = on ? 'flex' : 'none'; };
  for (const id of ['fitBtn', 'fitBtn2']) $(id).addEventListener('click', () => turn(true)); $('fitShut').addEventListener('click', () => turn(false));
  $('fit').addEventListener('click', (e) => { if (e.target.id === 'fit') turn(false); });   // 창 바깥을 누르면 닫힌다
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
