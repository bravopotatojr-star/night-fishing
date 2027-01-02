// 처음 배우기: 그 순간이 왔을 때 하나씩 알려 주고 직접 해 보게 한다. 한 번 해낸 것은 다시 말하지 않는다
import { lang, t } from './lang.js';
const NAME = 'night-fishing-taught';
// 누를 것의 이름 [키보드, 패드, 손가락]
const HOW = {
  walk: ['← →', '왼쪽 스틱', '왼손 조이스틱'], a: ['스페이스', 'A', '큰 단추'], reel: ['스페이스 꾹', '오른쪽 스틱 돌리기', '감기 단추 꾹'],
  pull: ['←', '왼쪽 스틱 ←', '조이스틱 ←'], cut: ['X', 'X', '끊기'], tent: ['C', 'B', '텐트'], book: ['B', 'Y', '사전'],
};
const day = (S) => S.M.kind === 'day' && !S.M.talk && !S.M.shop && !S.M.dough, night = (S) => S.M.kind === 'night' && !S.M.over,
  d0 = (S) => day(S) && S.day === 0,
  n0 = (S) => night(S) && S.day === 0 && (!S.M.place || S.M.duo), idle = (S) => night(S) && ['ready', 'after'].includes(S.M.sub) && !S.M.visitor;
/* id, key 누를 것, at 빛낼 단추, say 할 말, when 말할 때, done 해냈을 때, sec 이만큼 보이면 배운 것으로 친다, hold 해낼 때까지 시간을 세워 둘 장면 */
const LESSONS = [
  { id: 'walk', key: 'walk', at: 'walk', say: '걸어 보자.', when: d0, done: (S, o) => Math.abs(S.M.x - o.x) > 130, hold: 'day' },
  { id: 'dig', key: 'a', at: (S) => (S.M.near ? 'a' : 'walk'), say: '흙더미나 덤불 곁에 서서 미끼를 모으자.', when: d0, done: (S) => S.M.picked > 0, hold: 'day' },
  { id: 'more', say: '지렁이는 가운데를 찌르고, 산딸기는 떨어질 때 받는다. 해 질 녘에는 반딧불이가 나온다.', when: d0, sec: 7 },
  { id: 'dock', key: 'a', say: '다 모았으면 선착장에서 바로 밤낚시를 시작할 수 있다.', when: (S) => d0(S) && S.M.picked > 4, sec: 7 },
  { id: 'cast', key: 'a', at: 'a', say: '아래에서 미끼를 고르고 물로 던지자.', when: (S) => n0(S) && !S.M.taste && idle(S), done: (S) => S.M.sub === 'wait' },
  { id: 'wait', say: (S) => (S.M.hasty > 2 ? '손을 떼고 찌만 보자. 쑥 들어가면 그때 한 번!' : '찌를 보자. 톡톡 건드릴 때는 참고, 쑥 들어갈 때를 기다린다.'),
    hush: true, when: (S) => n0(S) && !S.M.taste && S.M.sub === 'wait', done: (S) => S.M.sub === 'bite' },
  { id: 'strike', key: 'a', at: 'a', say: '찌가 들어갔다. 지금 챔질!', hush: true, when: (S) => n0(S) && S.M.sub === 'bite',
    done: (S) => S.M.sub === 'fight', hold: 'nightbite' },
  { id: 'reel', key: 'reel', at: 'a', say: '물고기가 쉴 때 감는다. 세게 당기면 손을 뗀다.', when: (S) => n0(S) && S.M.sub === 'fight', hush: true,
    still: true,
    done: (S, o, dt) => (o.n = (o.n || 0) + (S.M.reeling ? dt : 0)) > 1.6 },
  { id: 'pull', key: 'pull', at: 'walk', say: '세게 당기면 낚싯대를 세워 버틴다.', hush: true, sec: 8, wait: true,
    when: (S) => night(S) && (S.day > 0 || S.M.place) && S.M.sub === 'fight',
    done: (S, o, dt) => (o.n = (o.n || 0) + (S.M.lift > 0.5 ? dt : 0)) > 0.7 },
  { id: 'slide', say: '한 손으로는 감기를 누른 채 엄지를 위로 밀면 대가 선다. 되돌리면 감긴다.', hush: true, sec: 8, wait: true,
    when: (S) => document.body.dataset.by === 'touch' && night(S) && (S.day > 0 || S.M.place) && S.M.sub === 'fight' && S.M.n > 0 },
  { id: 'cut', key: 'cut', at: 'b', say: (S) => (S.M.bite?.tells[0] === 'comes'
    ? '이상하다. 손을 떼도 스스로 다가온다. 물고기가 아닌 것 같으면 줄을 끊자.'
    : S.M.bite?.tells[0] === 'clock'
    ? '이상하다. 쉬는 때가 시계처럼 똑같다. 물고기가 아닌 것 같으면 줄을 끊자.' : '이상하다. 지치지도 않고 똑같이 당긴다. 물고기가 아닌 것 같으면 줄을 끊자.'),
    when: (S) => n0(S) && S.M.sub === 'fight' && S.M.bite.kind === 'guest' && S.M.time > (S.M.taste ? 6 : 5) && S.M.cutOpen(),
      done: (S) => S.M.sub !== 'fight' && S.M.last?.how === 'cut' },
  // 답을 빛내지 않는다. 첫 밤의 첫 손님은 사람이라, 보는 법만 알려 준다
  { id: 'look', say: '초롱 밑을 보자. 발과 그림자가 있으면 사람이다. 그대로 기다리자.', when: (S) => n0(S) && S.M.visitor?.mode === 'come' && S.M.visitor.nth === 1, sec: 9 },
  { id: 'tent', key: 'tent', say: '발이나 그림자가 없으면 텐트에 숨자.',
    when: (S) => night(S) && !(S.day === 0 && S.M.visitor?.nth === 1) && S.M.visitor?.mode === 'come' && !S.M.inside && (!S.M.place ||
      (!!S.M.place.ghosts && !S.bag.quiet)),
    done: (S) => S.M.inside },
  { id: 'hide', say: '그림자가 작아지면 나간다.', when: (S) => night(S) && S.M.inside && !!S.M.visitor, done: (S) => !S.M.visitor,
    still: (S, o) => S.M.seats > o.seats },
  { id: 'book', key: 'book', say: '잡은 물고기는 사전에 적힌다. 낮에는 언제든 펼쳐 볼 수 있다.', when: (S) => day(S) && S.day === 1, sec: 6 },
  { id: 'shop', line: true, say: '칸을 골라 산다. 낚시 팁은 날마다 하나 공짜로 들려준다네.', when: (S) => S.M.kind === 'day' && !!S.M.shop && !S.M.shop.bench, sec: 6 },
  { id: 'dough', line: true, say: '적게 섞으면 여러 덩이, 많이 넣으면 효과가 세다. 크고 귀한 물고기는 떡밥에만 온다.', when: (S) => S.M.kind === 'day' && !!S.M.shop?.bench, sec: 7 },
  { id: 'dive', key: 'walk', say: '숨이 다 닳기 전에 떠오르자. 하얀 것이 다가오면 멀리 비킨다.', when: (S) => S.M.kind === 'dive', sec: 6 },
];
let taught = []; try { taught = JSON.parse(localStorage.getItem(NAME)) || []; } catch { /* 저장을 못 하면 다시 알려 준다 */ }
const keep = () => { try { localStorage.setItem(NAME, JSON.stringify(taught)); } catch { /* 이번에만 안다 */ } };

export function makeCoach() {
  const $ = (id) => document.getElementById(id), box = $('coach'), word = $('coachWord'), cap = $('coachKey');
  let now = null, o = null, ok = 0, lit = null, shown = '', shut = 0, bye = 0; const seen = {};   // seen: 안내마다 보여 준 시간. 끊겼다가 이어서 센다
  const light = (id) => { if (lit === id) return; if (lit) $(lit).classList.remove('lit'); lit = id; if (id) $(id).classList.add('lit'); };
  const paint = (s, key, quiet = false) => { document.body.classList.toggle('quietly', quiet); const v = s + '|' + key + lang(); if (v === shown) return;
    shown = v;
    box.style.display = s ? 'flex' : 'none'; word.textContent = t(s); cap.textContent = t(key);
    cap.style.display = key ? '' : 'none'; document.body.classList.toggle('learning', !!s); };
  // 한 번 닫으면 그 안내만, 이어서 또 닫으면 모두 끈다
  $('coachOff').addEventListener('click', () => {
    if (bye > 0) { bye = 0; return; } if (now) taught.push(now.id); now = null; ok = 0;
    if (++shut > 1) { taught = LESSONS.map((l) => l.id); bye = 4; shut = 0; }
    keep();
  });
  return {
    again() { taught = []; keep(); },
    // 프레임마다 부른다. S.hold에 세워 둘 장면의 이름을 적는다
    step(S, dt) {
      S.hold = ''; if (S.phase !== 'play' || !S.M) { paint('', ''); light(null); now = null; return; }
      if (bye > 0) { bye -= dt; now = null; light(null); paint('배우기를 껐다. 사전에서 다시 켤 수 있다.', ''); return; }
      if (ok > 0) { ok -= dt; if (ok > 0 && S.M.sub !== 'bite') return; }
      if (now?.wait && (S.cap || S.M.hop > 0)) { paint('', ''); light(null); return; }   // 그곳 사람이 말하는 동안에는 물러나 있는다
      if (now && now.done?.(S, o, dt)) { taught.push(now.id); keep(); const calm = typeof now.still === 'function' ? now.still(S, o) : now.still;
        now = null; light(null); shut = 0; if (!calm) { ok = 0.5;
        paint('좋아!', ''); return; } }
      if (now && (!now.when(S) || (now.sec && (seen[now.id] = (seen[now.id] || 0) + dt) > now.sec))) { if (now.sec
      && seen[now.id] > now.sec) { taught.push(now.id); keep(); } now = null; }
      if (!now) { now = LESSONS.find((l) => !taught.includes(l.id) && l.when(S)) || null; if (now) o = { t: 0, x: S.M.x, seats: S.M.seats };
        if (now?.line) { S.M.shop.line = now.say; taught.push(now.id); keep(); now = null; } }   // 상점에서는 상점의 글판에 적는다
      if (!now || S.M.dig || S.M.drops?.length) { if (now?.sec && seen[now.id] > 2.5) { taught.push(now.id); keep(); now = null; }   // 읽을 만큼 보인 안내는 되풀이하지 않는다
        paint('', ''); light(null); return; }   // 찌르고 받는 동안에는 눈앞을 비운다
      const by = { pad: 1, touch: 2 }[document.body.dataset.by] || 0; S.hold = now.hold || '';
        light(by === 2 ? (typeof now.at === 'function' ? now.at(S) : now.at) || null : null);
      paint(typeof now.say === 'function' ? now.say(S) : now.say, now.key ? HOW[now.key][by] : '', !!now.hush);
    },
  };
}
