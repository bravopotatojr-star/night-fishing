// 시작: 주소의 옵션을 읽고, 부품을 잇고, 화면을 돌린다
import { makeAccount } from './account.js';
import { browserStore, makeGame } from './game.js';
import { makeView } from './draw.js';
import { makePanels } from './panels.js';
import { hook } from './hook.js';
import { listen } from './input.js';
import { hum, rumble, tryBuzz } from './buzz.js';
import * as sound from './sound.js';
import { makeHome } from './home.js';
import { wakeVoice } from './voice.js';
import { firstLang, missing, setLang, t } from './lang.js';
import { makeCoach } from './coach.js';
import { makeTurn, tilt } from './phone.js';
import { makeEase } from './ease.js';
import { makeMenu } from './menu.js';
import { makeWake } from './wake.js';
import { pinMoon, theMoon } from './moon.js';
import { dressed, share, shown } from './art.js';
import { heat as heatWater } from './shade_water.js';
import { heat as heatGlow } from './shade_glow.js';
import { air } from './weather.js';

const q = new URLSearchParams(location.search), test = q.get('test') === '1', muted = q.get('mute') === '1';
const seed = test && q.has('seed') ? +q.get('seed') : Date.now() % 100000;
if (test) pinMoon(q.get('date') || '2027-01-15', q.get('place'));   // 시험은 늘 반달에서. 날마다 결과가 달라지지 않게 한다
const game = makeGame({ seed, at: test ? q.get('at') : null, sound: sound.play, rumble,
  store: browserStore, dark: () => 1 - theMoon().lit, drawn: () => shown('vis_well') }), S = game.S;
sound.setup(muted); wakeVoice(muted);

const speed = test ? Math.max(1, Math.min(6, +q.get('speed') || 1)) : 1;   // 시험할 때만 빨리 돌린다
let isReady = false, last = 0;
if (test) hook({ game, muted, isReady: () => isReady });
const view = makeView(), awake = makeWake(), panels = makePanels();
const coach = makeCoach(), resting = makeTurn(test && q.get('turn') !== '1');
document.getElementById('learn').addEventListener('click', () => { coach.again(); document.getElementById('learn').textContent = t('첫날 밤에 다시 알려 준다'); });
const water = () => (S.phase === 'play' && S.M.kind === 'night' && !S.M.over ? S.M.sub : null),
  hand = makeEase({ press: game.press, sub: water, playing: () => S.phase === 'play',
    tryBuzz, test: test && q.get('rest') !== '1' });
// 집 안 서버가 표시를 끼운 판에서만 함께 하기를 불러온다 (docs/multi/RESEARCH.md)
let duo = null; const together = (at) => import('./duo_ui.js').then((m) => { duo = m.makeTogether({ game, at, nick: () => account.nick() }); });
const home = makeHome({ title: () => S.phase === 'title' && S.lock <= 0, here: together, who: () => account.id() });
  if (document.querySelector('meta[name="duo"]')) together();
const account = makeAccount({ game, host: home.host, live: !test || q.get('sync') === '1' });
const menu = makeMenu({ game, duo: () => duo });
const poll = listen({
  quiet: panels.hush,
  water, press: (k, on) => menu.key(k, on) || duo?.key(k, on) || home.key(k, on) || hand.press(k, on), letGo: () => { hand.letGo(); game.letGo();
    }, crank: game.crank, tilt,
    menu: () => S.phase !== 'play' || menu.on || !!S.M?.shop,
  side: (x) => (S.phase === 'play' && S.M.kind !== 'night' && !S.M.talk ? (x < view.meX() ? 'left' : 'right') : 'a'),
});
const sat = (M) => (M.place?.beast || M.calm ? 0 : M.seats);   // 겁나는 손님만 센다
// 호수가 조용해지는 정도. 사람이 와도 똑같이 조용해져서 소리만으로는 가리지 못한다
const hush = () => Math.max(still(), duo?.hush() || 0);
function still() {
  const M = S.M, v = M?.kind === 'night' && M.visitor;
  if (M?.kind === 'deep') return M.sub === 'drag' ? 1 : 0.6;
  if (M?.kind !== 'night') return 0;
  if (M.over?.[0] === 'over' || v?.mode === 'peek') return 1;
  return M.sub === 'climb' || M.sub === 'stare' ? 0.85 : v && v.mode === 'come' ? v.x * 0.7 : sat(M) * 0.12;
}
function mood() {
  const M = S.M;
  if (M?.kind === 'deep') return M.sub === 'drag' ? 0.9 : 0.35;
  if (M?.kind === 'dive') return Math.min(1, 0.4 + M.y / 1800 + M.close * 0.4);
  if (M?.kind === 'trip') return 0;
  if (!M || M.kind === 'day') return M?.dusk() ? 0.2 : 0;
  return Math.min(1, 0.25 + sat(M) * 0.2 + (M.visitor ? 0.25 : 0) + (M.sub === 'fight' && M.dist < 0.35 ? 0.3 : 0));
}
// 배경음악 [곡, 크기, 틀어짐, 밤의 날씨]: 겁나는 것이 다가오면 줄고 틀어진다. 줄에서 무엇이 오는지 들어야 할 때는 물러선다
function tune() {
  const M = S.M; if (!M) return ['title', 0.9, 0];
  if (M.kind === 'day') return ['day', M.talk || M.shop ? 0.5 : 0.8, 0];
  if (M.kind === 'trip') return [M.sub === 'town' ? M.to.id : 'map', 0.7, 0];
  if (M.kind !== 'night' || M.over?.[0] === 'over') return ['', 0, 0];
  const away = 1 - Math.min(1, hush() * 1.25), busy = { wait: 0.5, bite: 0.3, fight: 0.32, climb: 0, stare: 0 }[M.sub] ?? 0.8;
  return [M.calm ? 'last' : M.place?.id || 'night', busy * away, Math.min(1, sat(M) * 0.3 + (M.visitor ? 0.15 : 0)), M.calm ? null : air];
}
function frame(t) {
  const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
  last = t;
  poll(); awake(dt);
  const rests = hand.rests(dt) || resting() || menu.open; duo?.step(dt * speed, rests);
  if (!rests) { coach.step(S, dt); for (let i = 0; i < speed; i++) game.tick(dt); }
  view.draw(S, dt);
  panels.show(S); duo?.show(); home.show(); menu.show(); account.step(1 / 60);
  if (S.phase === 'play' && S.M.hum) hum(S.M.hum());
  sound.mood(mood(), hush());
  const M = S.M, where = S.phase !== 'play' ? '' : M.kind === 'night' ? M.place?.id || 'night' : M.kind === 'day' ? 'day' : M.sub === 'town' ? M.to.id : '';
  sound.score(...tune()); sound.wild(where || (M ? '' : 'night'), hush(), M?.kind === 'night' ? air : null, M?.hide || 0);
  sound.strain(S.phase === 'play' && S.M.kind === 'night' && S.M.sub === 'fight' && S.M.hide === 0 ? S.M.tension : 0);
  requestAnimationFrame(frame);
}
// 그림이 다 올 때까지 어두운 화면으로 덮고 게임도 시작하지 않는다. 그림 없는 모습은 보이지 않는다
const load = document.getElementById('load'), bar = setInterval(() => { load.querySelector('i').style.width = share() * 100 + '%'; }, 80);
heatWater(); heatGlow();
document.getElementById('reload').addEventListener('click', () => location.reload());
const tongue = setLang(firstLang(q.get('lang') || (test ? 'ko' : '')), false).catch(() => {}); if (test) window.__missing = missing;
Promise.all([dressed.catch(() => false), tongue]).then(([ok]) => {
  clearInterval(bar);
  if (!ok) { load.className = 'bad'; document.getElementById('loadWord').textContent = t('그림을 불러오지 못했다. 인터넷을 확인하자.'); return; }
  requestAnimationFrame((t) => { frame(t); requestAnimationFrame(() => { load.className = 'off'; isReady = true; }); });
});
