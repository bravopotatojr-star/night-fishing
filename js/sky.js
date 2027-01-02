// 밤의 시각: 바구니가 차고 미끼가 줄수록 달이 떠서 기울고, 거의 다 채우면 동이 튼다. 보여 줄 뿐 놀이에는 영향이 없다
const STILL = { p: 0.62, dawn: 0, dusk: 0 }, DUSK = 21, DAWN = 5.5 + 24;   // 저녁 아홉 시에 앉아 새벽 다섯 시 반에 일어난다
const HOME = [37.5, 127.5];   // 첫 호수
export const sky = { ...STILL, gone: 0, sun: 0, at: HOME };   // p 밤이 지난 정도(0~1), dawn 동이 튼 정도, dusk 남은 저녁빛
const now = { M: null, p: 0, dawn: 0, at: 0, all: 1 };
const soft = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const left = (M) => M.baits.reduce((a, b) => a + b, 0);

export function clock(M, time) {   // 밤을 그리기 바로 전에 부른다
  const both = M.duo && 0.04 + M.kg / M.need * 0.9;   // 함께 하는 밤은 늦게 온 사람도 같은 달과 시각을 본다
  if (now.M !== M) Object.assign(now, { M, p: both || 0.02, dawn: 0, at: time, all: Math.max(1, left(M)) });
  sky.at = M.place?.at ? [M.place.at[1], M.place.at[0]] : HOME;
  const dt = Math.max(0, Math.min(0.1, time - now.at)), won = M.over?.[0] === 'clear', lost = M.over?.[0] === 'over'; now.at = time;
  const done = Math.max(M.kg / M.need, 1 - left(M) / now.all), goal = won ? 1 : both || Math.min(0.94, 0.04 + done * 0.9 + Math.min(0.05, M.t * 0.002));
  const flow = both || won ? goal : Math.min(0.94, Math.max(goal, Math.min(now.p + dt / 260, goal + 0.12)));   // 낚지 못해도 하늘은 조금씩 돈다
  if (!lost && flow > now.p) now.p = Math.min(flow, now.p + Math.max(0.004, (goal - now.p) * 0.12) * dt);   // 시간은 거꾸로 가지 않는다
  now.dawn += ((won ? 1 : soft((now.p - 0.72) / 0.28) * 0.7) - now.dawn) * Math.min(1, dt * 0.8);
  now.sun = won ? Math.min(1, (now.sun || 0) + dt / 14) : 0;   // 밤을 넘기면 해가 산 너머에서 솟아 계속 오른다
  sky.p = now.p; sky.sun = soft((now.dawn - 0.5) / 0.5) * 0.3 + now.sun * 0.7; sky.dawn = lost ? 0 : now.dawn; sky.dusk = 1 - soft(now.p / 0.2);
}
export const still = () => Object.assign(sky, STILL, { sun: 0 });   // 첫 화면과 다른 장면은 늘 같은 하늘
// 달이 지나는 길. 왼쪽에서 떠서 오른쪽으로 진다. high는 가장 높을 때의 높이, low는 산마루 높이. up은 떠오른 정도(0이면 보이지 않는다)
export function moonPath(w, high, low) {
  const u = 0.05 + sky.p * 0.93, arc = 4 * u * (1 - u);   // 포물선. 한밤에 가장 높다
  return { x: w * (0.14 + sky.p * 0.78), y: low + (high - low) * arc, up: soft(arc / 0.34) * (1 - sky.gone) };
}
export function hourWord(M) {
  if (now.M !== M && !M.duo) return '';
  const p = now.M === M ? now.p : Math.min(0.94, 0.04 + M.kg / M.need * 0.9);   // 함께 걷는 마을에서도 같은 시계를 본다
  const q = Math.round((DUSK + (DAWN - DUSK) * p) * 4) / 4, h = Math.floor(q) % 24, m = (q % 1) * 60;
  return `${h >= 12 ? '밤' : h < 1 ? '한밤' : '새벽'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`;
}
