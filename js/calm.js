// 여행에서 귀신을 꺼 둔 밤(bag.quiet). 꺼도 수달과 논병아리 같은 짐승은 그대로 온다. 화면을 모른다
export const QUIET = { rule: { nile: '큰 놈은 바위 밑으로 파고든다. 대를 세워 버티자.', missi: '큰 놈은 미끼를 물고 한참 끌고 간다. 삼킬 때까지 기다리자.' },
  after: '조용한 밤이었다. 물소리만 들었다.', lure: ['무엇이든 잘 문다.', '이곳 낚시꾼의 미끼다.', '큰 놈이 온다.', '작은 물고기가 문다.'] };
export const SAY = ['여행에 다시 귀신이 온다. 발과 그림자를 잘 보자.', '이제 귀신은 오지 않는다. 짐승은 그대로 온다.'];
// 그 물에서 지킬 것 한마디. 귀신 이야기를 하는 두 곳은 귀신을 끄면 물고기 이야기를 한다
export const ruleOf = (place, bag) => (bag.quiet && QUIET.rule[place.id]) || place.rule;
// 밤 가운데 끄면: 와 있던 귀신이 바로 사라지고, 줄 끝의 손님은 물고기가 된다
export function settleDown({ M, place, water, settle, next }) {
  const v = M.visitor; if (v && (v.ghost || v.dok || v.friend)) M.visitor = null;
  if (water) water.hush = 0;
  if (place.beast) return;
  M.seats = 0; const b = M.bite;
  if (!M.over && (M.sub === 'climb' || M.sub === 'stare')) { M.sub = 'after'; M.t = 0.4; M.msg = ''; settle(); next(); }
  else if (b?.kind === 'guest') { b.kind = b.twin ? 'nessie' : 'fish'; b.twin = b.fake = false; b.tells = []; M.watcher = 0; }
  if (place.ghosts && !place.boto && M.watching()) { M.scene = 99; M.t = 0.3; }
}
