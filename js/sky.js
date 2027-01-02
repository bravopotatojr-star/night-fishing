// 밤의 시각: 바구니가 차고 미끼가 줄수록 달이 떠서 기울고, 거의 다 채우면 동이 튼다. 보여 줄 뿐 놀이에는 영향이 없다
const STILL = { p: 0.62, dawn: 0, dusk: 0 }, DUSK = 21, DAWN = 5.5 + 24;   // 저녁 아홉 시에 앉아 새벽 다섯 시 반에 일어난다
export const sky = { ...STILL, gone: 0 };   // p 밤이 지난 정도(0~1), dawn 동이 튼 정도, dusk 남은 저녁빛
const now = { M: null, p: 0, dawn: 0, at: 0, all: 1 };
const soft = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const left = (M) => M.baits.reduce((a, b) => a + b, 0);

export function clock(M, time) {   // 밤을 그리기 바로 전에 부른다
  const both = M.duo && 0.04 + M.kg / M.need * 0.9;   // 함께 하는 밤은 늦게 온 사람도 같은 달과 시각을 본다
  if (now.M !== M) Object.assign(now, { M, p: both || 0.02, dawn: 0, at: time, all: Math.max(1, left(M)) });
  const dt = Math.max(0, Math.min(0.1, time - now.at)), won = M.over?.[0] === 'clear', lost = M.over?.[0] === 'over'; now.at = time;
  const done = Math.max(M.kg / M.need, 1 - left(M) / now.all), goal = won ? 1 : both || Math.min(0.94, 0.04 + done * 0.9 + Math.min(0.05, M.t * 0.002));
  if (!lost && goal > now.p) now.p = Math.min(goal, now.p + Math.max(0.004, (goal - now.p) * 0.35) * dt);   // 시간은 거꾸로 가지 않는다
  now.dawn += ((won ? 1 : soft((now.p - 0.72) / 0.28) * 0.7) - now.dawn) * Math.min(1, dt * 0.8);
  sky.p = now.p; sky.dawn = lost ? 0 : now.dawn; sky.dusk = 1 - soft(now.p / 0.2);
}
export const still = () => Object.assign(sky, STILL);   // 첫 화면과 다른 장면은 늘 같은 하늘
// 달이 지나는 길. 왼쪽에서 떠서 오른쪽으로 진다. high는 가장 높을 때의 높이, low는 산마루 높이. up은 떠오른 정도(0이면 보이지 않는다)
export function moonPath(w, high, low) {
  const s = Math.sin(Math.PI * (0.07 + sky.p * 0.86));
  return { x: w * (0.14 + sky.p * 0.78), y: low + (high - low) * soft((s - 0.1) / 0.8), up: soft((s - 0.16) / 0.3) * (1 - sky.gone) };
}
export function hourWord(M) {
  if (now.M !== M) return '';
  const q = Math.round((DUSK + (DAWN - DUSK) * now.p) * 4) / 4, h = Math.floor(q) % 24, m = (q % 1) * 60;
  return `${h >= 12 ? '밤' : h < 1 ? '한밤' : '새벽'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`;
}
