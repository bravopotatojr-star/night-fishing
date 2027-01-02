// 규칙의 숫자와 글은 모두 여기에만 둔다. 거리와 힘은 0~1, 시간은 초, 낮의 자리는 걸음 단위
import { HOME } from './fish_more.js';
export const DAYS = ['첫째 날', '둘째 날', '셋째 날', '넷째 날'];
export const STARTS = [{ id: 'd1', title: '첫째 날', day: 0 }, { id: 'd3', title: '셋째 날', day: 2 }, { id: 'w1', title: '세계 여행', day: 4 }];   // 시험이 바로 들어가는 자리
export const SEATS_MAX = 3;      // 손님이 이만큼 앉으면 등불이 꺼진다
export const SHAKE_SEC = 0.5;
export const PANEL_LOCK = 0.45;  // 화면이 바뀐 바로 뒤의 헛누름을 막는다
export const MS_PER_CHAR = 90;
export const MIN_TEXT_MS = 1800;

export const BAITS = [
  { id: 'worm', name: '지렁이', line: '무엇이든 잘 문다', guest: 0.5 },
  { id: 'berry', name: '산딸기', line: '작은 물고기. 손님은 싫어한다', guest: 0.35 },
  { id: 'fly', name: '반딧불이', line: '큰 놈이 온다. 손님도 좋아한다', guest: 0.6, size: 1 },
  { id: 'bean', name: '팥알', line: '손님이 아주 싫어한다. 작은 물고기가 문다', guest: 0.12, eats: ['berry', 'worm'], size: -1 },   // 상점에서만 판다
];
// kg은 바구니 바구니에서 차지하는 칸, worth는 상점 값(냥), amp는 당기는 힘, dur은 당기는 시간, rest는 쉬는 시간, day는 나오기 시작하는 날(0부터)
export const FISH = [
  { id: 'pirami', name: '피라미', bait: 'berry', kg: 1, worth: 1, cm: [8, 14], amp: 0.8, dur: 0.6, rest: 0.9, size: 8, day: 0 },
  { id: 'gaksi', name: '각시붕어', bait: 'berry', kg: 1, worth: 1, cm: [5, 9], amp: 0.84, dur: 0.5, rest: 0.75, size: 7, day: 0 },
  { id: 'songsari', name: '송사리', bait: 'berry', kg: 1, worth: 1, cm: [2, 4], amp: 0.72, dur: 0.45, rest: 0.7, size: 5, day: 0, often: 0.5 },
  { id: 'beodeul', name: '버들치', bait: 'berry', kg: 1, worth: 1, cm: [7, 13], amp: 0.82, dur: 0.55, rest: 0.8, size: 8, day: 0, often: 0.5 },
  { id: 'mikku', name: '미꾸라지', bait: 'worm', kg: 1, worth: 2, cm: [9, 18], amp: 0.8, dur: 0.5, rest: 0.7, size: 7, day: 0, often: 0.4 },
  { id: 'moraemuji', name: '모래무지', bait: 'worm', kg: 2, worth: 2, cm: [12, 24], amp: 0.86, dur: 0.65, rest: 0.95, size: 10, day: 0, often: 0.5 },
  { id: 'bingeo', name: '빙어', bait: 'fly', kg: 1, worth: 3, cm: [8, 14], amp: 0.78, dur: 0.45, rest: 0.7, size: 7, day: 1, often: 0.4 },
  { id: 'dongjagae', name: '동자개', bait: 'worm', kg: 2, worth: 3, cm: [12, 22], amp: 0.88, dur: 0.6, rest: 0.9, size: 10, day: 1, often: 0.6 },
  { id: 'bungeo', name: '붕어', bait: 'worm', kg: 2, worth: 2, cm: [18, 34], amp: 0.9, dur: 0.75, rest: 1.0, size: 12, day: 0 },
  { id: 'ingeo', name: '잉어', bait: 'worm', kg: 3, worth: 3, cm: [40, 78], amp: 0.95, dur: 0.85, rest: 1.05, size: 16, day: 0 },
  { id: 'megi', name: '메기', bait: 'fly', kg: 3, worth: 3, cm: [35, 70], amp: 0.98, dur: 0.95, rest: 1.25, size: 17, day: 0 },
  { id: 'ssogari', way: 'shake', name: '쏘가리', bait: 'fly', kg: 4, worth: 5, cm: [28, 52], amp: 1.02, dur: 0.7, rest: 0.95, size: 15, day: 0 },
  { id: 'jangeo', way: 'shake', name: '뱀장어', bait: 'worm', kg: 3, worth: 4, cm: [45, 90], amp: 0.92, dur: 1.1, rest: 1.2, size: 13, day: 1 },
  { id: 'dalbit', name: '달빛잉어', bait: 'fly', kg: 5, worth: 8, cm: [60, 95], amp: 1.04, dur: 0.9, rest: 1.0, size: 20, day: 0, rare: true },
  // 큰 물고기(big)와 귀한 물고기(rare): 낚싯대로는 떡밥을 던졌을 때만 문다. 통발에는 들지 않는다. rod는 낚싯대로 잡히기 시작하는 날. often은 무는 잦기(없으면 1), tire는 한 번 당길 때마다 남는 힘
  { id: 'cheongsae', name: '청새치', bait: 'fly', kg: 6, worth: 12, cm: [180, 320], amp: 1.08, dur: 0.6, rest: 0.95, size: 20, day: 0, often: 0.6, big: true },
  { id: 'sangeo', name: '상어', bait: 'worm', kg: 6, worth: 13, cm: [150, 380], amp: 1.08, dur: 0.95, rest: 1.25, size: 25, day: 2, often: 0.7, big: true },
  { id: 'gorae', name: '고래', bait: 'fly', kg: 9, worth: 24, cm: [700, 1500], amp: 1.1, dur: 1.15, rest: 1.5, size: 38, day: 3, often: 0.5, big: true },
  { id: 'juin', name: '이 물의 주인', bait: 'lord', kg: 10, worth: 50, cm: [900, 999], amp: 1.12, dur: 1.05, rest: 1.35, size: 36, day: 3, big: true,
    tire: 0.92, hint: '넷째 날 밤, 바구니가 무거워지면 온다. 단서를 모두 찾거나 반딧불이 떡밥을 던져야 한다.' },
  // 깊은 물고기: 잠수해서만 잡는다. deep은 사는 깊이, flee는 달아나는 빠르기, school은 물속에 있는 수
  { id: 'yeolmok', name: '열목어', bait: 'deep', kg: 4, worth: 6, cm: [40, 70], size: 15, day: 2, rare: true, rod: 1, amp: 1.0, dur: 0.7, rest: 0.95,
    deep: [220, 480], flee: 112, school: 4 },
  { id: 'hwang', name: '황쏘가리', bait: 'deep', kg: 4, worth: 9, cm: [35, 60], size: 17, day: 2, rare: true, rod: 2, amp: 1.05, dur: 0.65, rest: 0.85,
    deep: [430, 760], flee: 126, school: 3 },
  { id: 'agwi', name: '아귀', bait: 'deep', kg: 5, worth: 12, cm: [50, 110], size: 18, day: 2, deep: [820, 1000], flee: 104, school: 2 },
  { id: 'cheolgap', name: '철갑상어', bait: 'deep', kg: 9, worth: 15, cm: [90, 160], size: 21, day: 2, deep: [760, 980], flee: 134, school: 2 },
];
FISH.push(...HOME); const late = (f) => (f.bait === 'deep' ? 2 : f.big || f.rare ? 1 : 0);   // 사전의 차례: 작은 것, 떡밥에만 무는 것, 깊은 것
FISH.sort((a, b) => late(a) - late(b));
export const freed = (id) => !!FISH.find((f) => f.id === id)?.free;   // 집 호수에서 놓아주는 물고기
export const LORD = { at: 15, again: 3 };   // 이 물의 주인이 오는 바구니 무게(근), 놓치면 몇 번 뒤에 다시 오는지
export const TELLS = {
  same: '매번 똑같은 힘으로 당겼다. 지치지 않았다.',
  clock: '시계처럼 똑같은 박자로 당겼다.',
  comes: '손을 떼도 스스로 다가왔다.',
  echo: '내가 감을 때만 당겼다. 나를 따라 하고 있었다.',
};

export const FIGHT = {
  wait: [7, 13], soon: [3, 5], air: 0.55, nibble: { leap: [0, 1], dive: [2, 1.3], small: [2, 0.6], plain: [1, 1] }, nibbleGap: [0.9, 1.8], early: 0.8,
    earlyAll: 2, window: 1.1, quick: 0.08, late: 0.06, startDist: 0.78,
    reel: 0.115, run: 0.17, drift: 0.012, creep: 0.05,
  // 낚싯대 당기기: 세우는 데 raise초, 눕히는 데 lower초. 한 번 세우면 pump만큼 끌려오고, 눕힐 때 감지 않으면 도로 간다
  raise: 0.45, lower: 0.5, pump: 0.11, liftHold: 0.1, liftPull: 0.3, jerk: 0.16, bow: 0.14,
  // 몸이 길수록 오래 버틴다. 진짜 낚시의 비율을 줄인 것: [기준 cm, 그때의 초, 길이에 따라 느는 굽이, 지금 재어지는 초, 작은 놈과 큰 놈의 끝]
  heavy: [20, 7, 0.65, 8.5, 0.9, 5.2], lord: 2.4, first: 0.6, weary: 0.5,   // first 첫 달리기가 더 긴 만큼, weary 지칠수록 쉬는 시간이 느는 만큼
  grand: 0.8,   // 크기가 이보다 크면 "큰 놈"이라 한 칸 더
  // 줄이 팽팽해지는 빠르기 [첫 밤, 맨 끝], 풀리는 빠르기, 끝까지 팽팽한 채 버티는 초, 다시 할 때마다 너그러워지는 만큼과 그 끝
  mercy: [0.13, 0.5, 4],   // 첫 밤에 줄이 터질 때마다: 느려지는 팽팽함, 늘어나는 버팀, 많아야 몇 번까지
  rise: [3.3, 4.6], fall: 7, grace: [0.27, 0.15], kind: [0.15, 0.6], hold: 0.28, holdPull: 0.95, pile: [0.18, 0.5], free: 0.08, freePull: 0.3,
  tire: [0.86, 0.91], noise: 0.05, gap: [0.5, 1.75], thing: 0.42, echoWait: 0.3, echoRest: 0.7,
};
// 시작을 누르면 바로 겪는 첫 줄: 물고기 하나, 그다음 이상한 줄 하나. 벌도 끝도 없다
export const FIRST = { least: 7, need: 99, tells: ['clock'], first: [], visits: [], both: true, rest: [0.5, 1.7, 2.9], baits: [99, 0, 0, 0] };
export const NIGHTS = [
  { need: 14, tells: ['same', 'clock', 'comes'], first: ['fish', 'fish', 'guest'], visits: [2, 5, 9], both: true },
  { need: 18, tells: ['same', 'clock', 'comes', 'echo'], first: ['fish', 'guest'], visits: [3, 6, 9], both: false },
  { need: 19, tells: ['same', 'clock', 'comes', 'echo'], first: ['fish', 'fish', 'guest', 'fish', 'guest'], visits: [2, 6, 10], both: false },
  { need: 21, tells: ['same', 'clock', 'comes', 'echo'], first: ['fish'], visits: [2, 5, 9, 13], both: false },
];
// 진짜 달의 어두움(보름 0, 반달 0.5, 그믐 1)에 따라 달라진다. ghost 온 이가 귀신일 확률, more 그믐에 더 찾아올 확률, hook 줄 끝이 손님일 확률에 곱하기
export const MOON = { ghost: [0.3, 0.8], more: 0.08, hook: [0.8, 1], none: 0.85, full: 0.06 };
export const NIGHT = { guestRun: 2, see: [9, 6.5, 4.5, 4.5], retryBaits: 12, climb: 2.6, stare: 1.5 };
export const VISIT = { give: [3.2, 6], delay: [1.5, 4], walk: 7, back: 5, stay: 2, peek: 3, hide: 0.35, takes: 2, knock: 0.6, knockAt: 1.8, knockMore: 1.8 };
  // takes: 사람이 왔는데 숨어 있으면 바구니에서 가져가는 칸, knock: 귀신이 노크할 확률

export const DAY = {
  len: 74, first: 40, firstFly: 18, few: 6, width: 2300, speed: 210, start: 335, reach: 48, flyReach: 95, flyCatch: 46, flyAt: 32, act: 0.25,
  dock: 200, dive: 120, trap: 290, shop: 410, npc: 600, shoe: 2130, spots: [860, 1020, 1200, 1640, 1880], beds: ['wbwwb', 'bwwbw', 'wwbwb',
    'bwbww'], flies: [740, 1110, 1440, 1760],
  bottles: [760, 330, 250, 4], base: [2, 0, 0, 0],   // 빈 병: 첫 자리, 간격, 흔들림, 개수
};
// 채집 놀이. 땅파기: 표시가 가운데일 때 찌른다. 산딸기: 흔들어 떨어지는 것을 받는다. 반딧불이: 빛날 때 휘두른다
// 떡밥: 재료를 다섯까지 섞는다. best 물의 알맞은 양, near와 far 봐주는 폭, fussy 재료마다 줄어드는 폭, pour 1초에 붓는 양,
// beat 한 박자(초), ok 박자를 봐주는 폭, casts 한 덩이로 몇 번. big과 rare는 떡밥 없이는 안 무는 물고기가 물 확률
export const DOUGH = {
  x: 500, best: 0.68, near: 0.088, fussy: 0.008, far: 0.17, pour: 0.5, beat: 0.8, ok: 0.17, casts: 2, wait: 0.7, balls: [0, 4, 4, 3, 3,
    2], most: 5, again: [0, 1, 1.35, 1.55, 1.68, 1.75],   // balls: 넣은 재료 수마다 잘 되면 나오는 덩이, again: 같은 재료를 거듭 넣을 때 세지는 배수
  items: [
    { name: '지렁이', line: '한 마리가 더 따라온다', does: { more: 0.6 } },
    { name: '산딸기', line: '아주 빨리 문다', does: { fast: 0.3 } },
    { name: '반딧불이', line: '큰 물고기가 온다', does: { big: 0.4 } },
    { name: '팥알', line: '귀신이 싫어한다', does: { guest: 0.4 } },
    { name: '깻묵', line: '귀한 물고기가 온다', does: { rare: 0.4 } },
  ],
};
export const GATHER = {
  dig: { speed: [3.4, 4.6], best: 0.24, good: 0.66, tries: 2 },
  berry: { count: 4, gap: 0.62, up: 300, fall: 420, step: [60, 140], far: 170, catch: 36, hand: 46 },
  fly: { blink: 2.8, lit: -0.1, away: 110 },
};
export const SHOP = {
  start: 4, bottle: 2, lock: 0.3, small: 0.7, big: 1.5,   // small~big: 크기에 따라 값에 곱하는 수
  sample: [['bungeo', 25], ['bungeo', 30], ['ingeo', 55], ['megi', 50], ['gaksi', 7]],   // 둘째 날부터 바로 시작할 때 들고 있는 물고기
  rods: [
    { id: 'tip', name: '예민한 초릿대', line: '첫 힘의 높이를 점선으로 보여 준다', price: 8 },
    { id: 'line', name: '질긴 줄', line: '세게 당겨도 잘 안 터진다', price: 8 },
    { id: 'reel', name: '매끄러운 릴', line: '줄이 더 빨리 감긴다', price: 10 },
  ],
  baits: [{ i: 0, n: 3, price: 2 }, { i: 1, n: 2, price: 2 }, { i: 2, n: 1, price: 2 }, { i: 3, n: 3, price: 3 }],
  cake: { price: 3, day: 1 },   // 떡밥 재료 깻묵 한 덩이. 둘째 날부터
  trap: { price: 6, day: 1 }, suit: { price: 18, day: 2 },   // 통발은 둘째 날부터, 잠수복은 셋째 날부터
  tip: 1,   // 하루의 첫 팁은 공짜, 그다음부터 드는 돈
};
// 통발: 낮에 던져 두면 다음 날 낮에 차 있다. 밤에 건지면 비어 있다. guest는 손님이 들어 있을 확률
export const TRAP = { count: [2, 4], guest: 0.3, night: 0.35 };
export const DIVE = {
  width: 1500, depth: 1060, air: 42, low: 12, swim: 165, rise: 175, sink: 78, lamp: 165, reach: 34, touch: 36,
  guests: 4, more: 9, sense: 250, chase: 62, rush: 34, bite: 6, lives: 3, tire: 0.32,
};
export const ROD = { line: 0.86, reel: 1.18 };   // 질긴 줄은 당겨지는 힘을 줄이고, 릴은 감는 속도를 늘린다
export const TIPS = [
  { name: '지치는 힘', text: '물고기는 당길수록 지친다네. 떨림의 높이가 점점 낮아지면 물고기일세.' },
  { name: '손을 떼 보기', text: '헷갈리면 잠깐 손을 떼 보게. 물고기는 달아나고, 손님은 스스로 다가온다네.' },
  { name: '시계 박자', text: '쉬는 때가 시계처럼 똑같으면 끊게. 살아 있는 것은 들쭉날쭉하네.' },
  { name: '발과 그림자', text: '밤에 누가 오면 얼굴 말고 발밑을 보게. 발과 그림자가 다 있어야 사람일세.' },
  { name: '미끼의 성격', text: '산딸기는 손님이 싫어하고, 반딧불이는 큰 고기도 손님도 좋아한다네.' },
  { name: '떡밥의 재료', text: '반딧불이를 넣으면 큰 놈이, 깻묵을 넣으면 귀한 놈이 온다네. 둘 다 떡밥이 없으면 안 무네.' },
  { name: '따라 하는 것', text: '내가 감을 때만 당기는 놈이 있네. 손을 떼면 조용해지지. 그건 끊게.' },
  { name: '찌의 버릇', text: '대번에 쑥 들어가면 뛰는 놈, 천천히 두 번 건드리면 처박는 놈, 빠르게 두 번이면 잔챙이일세.' },
];
// 손맛: 이름마다 [진동 시간 ms, 묵직한 모터, 잔떨림 모터, 잠깐 멈춤(초)]. 낮은 가볍고 밤은 묵직하다
export const FEEL = {
  dig: [90, 0.6, 0.2, 0.03], digBest: [170, 1, 0.5, 0.06], digMiss: [50, 0.1, 0.45, 0], bush: [260, 0.2, 0.7, 0], berry: [45, 0.1, 0.6, 0],
  berryAll: [240, 0.4, 1, 0.05], fly: [80, 0, 0.9, 0.04], flyMiss: [40, 0, 0.3, 0], bottle: [55, 0, 0.5, 0], pick: [70, 0.3, 0.5, 0],
  buy: [110, 0.45, 0.4, 0], rod: [360, 0.7, 1, 0.05], no: [60, 0.35, 0, 0], bell: [220, 0, 0.6, 0],
  grab: [160, 0.7, 0.9, 0.05], trap: [200, 0.8, 0.3, 0.04],
  cast: [110, 0.3, 0.6, 0], plop: [50, 0.25, 0.1, 0], nibble: [45, 0, 0.45, 0], bite: [280, 1, 0.6, 0], strike: [180, 1, 1, 0.07], tug: [90, 1, 0.4,
    0], taut: [80, 0.55, 1, 0], pour: [60, 0, 0.3, 0], knead: [130, 0.8, 0.35, 0.03],
  land: [420, 1, 0.7, 0.12], rise: [700, 0.9, 0, 0.1], cut: [80, 0.2, 1, 0.06], snap: [200, 0.8, 1, 0.09], gone: [120, 0.3, 0.2, 0], hide: [120, 0.25,
    0.5, 0], knock: [130, 1, 0.1, 0], seat: [520, 1, 0.3, 0.1],
};
export const ASKS = {
  shoe: {
    name: '고무신 아이', book: '잃어버린 고무신을 찾아 주었다.',
    ask: ['저기… 내 고무신 한 짝 못 봤어?', '저 먼 물가에서 잃어버렸어. 오른쪽 끝까지 가면 있을 거야.'], wait: ['고무신은 오른쪽 끝 물가에 있을 거야.'],
    thanks: ['찾았다! 내 고무신!', '비밀 하나 알려 줄게. 물고기는 지치는데, 우리는 안 지쳐.', '이 방울 가져. 셋째 손님이 앉으려 하면 울려 줄 거야.'],
  },
  spoon: {
    name: '숟가락 할아버지', book: '호수에 빠진 놋숟가락을 건져 주었다.',
    ask: ['젊은이, 내 놋숟가락이 호수에 빠졌네.', '묵직하게, 쉬지 않고 당기는 것이 물면 끊지 말고 끝까지 감아 주게.'], wait: ['쉬지 않고 묵직한 것. 그게 내 숟가락일세.'],
  },
};
