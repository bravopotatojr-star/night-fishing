// 달력의 밤: 진짜 날짜로 한 해에 며칠만 온다. 몇 해를 해도 그날을 기다리게 한다. 화면을 모른다
import { realNight } from './moon.js';

// 아이디: [이름, 그 밤에 하는 말]
export const FEAST = {
  first: ['한 해의 첫 밤', '한 해의 첫 밤이다. 오늘 처음 낚는 것이 올해의 물고기다.'],
  star: ['별이 쏟아지는 밤', '별이 쏟아지는 밤이다. 별이 떨어질 때마다 물고기가 서둘러 문다.'],
  daebo: ['정월 대보름', '한 해의 첫 보름달이 떴다. 달에게 큰 놈 하나를 빌었다.'],
  haji: ['하지', '한 해에서 가장 짧은 밤이다. 물고기도 서두른다.'],
  chil: ['칠석', '칠석이다. 은하수가 물에 잠겼다. 누가 건너는지 물결이 길게 난다.'],
  baek: ['백중', '백중이다. 물에서 온 이들에게 밥 한 그릇을 차려 주는 밤이다.'],
  full: ['추석', '추석이다. 어느 물에서 보아도 횟집에서 보던 그 달이다.'],
  thin: ['시월의 마지막 밤', '저쪽과 이쪽이 가까워지는 밤이다. 인사하면 인사가 돌아온다.'],
  long: ['동지', '동지다. 한 해에서 가장 긴 밤이다. 누가 팥알을 한 줌 두고 갔다.'],
  last: ['한 해의 마지막 밤', '한 해의 마지막 밤이다. 올해 놓친 것들도 어디선가 헤엄치고 있다.'],
};
const FIXED = { '1-1': 'first', '1-3': 'star', '1-4': 'star', '4-22': 'star', '6-21': 'haji', '8-12': 'star', '8-13': 'star', '10-31': 'thin',
  '12-13': 'star', '12-14': 'star',
  '12-21': 'long', '12-22': 'long', '12-31': 'last' };
// 음력 달과 날. 브라우저에 든 우리 음력을 쓴다. 없으면 음력의 밤만 안 온다
const OLD = { '1-15': 'daebo', '7-7': 'chil', '7-15': 'baek', '8-15': 'full' };
let lunar = null; try { lunar = new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric' }); } catch { /* 양력의 밤만 */ }
const oldDay = (d) => { const p = Object.fromEntries((lunar?.formatToParts(d) || []).map((q) => [q.type, q.value]));
  return lunar?.resolvedOptions().calendar === 'dangi' ? `${p.month}-${p.day}` : ''; };
export const feastOn = (d) => OLD[oldDay(d)] || FIXED[`${d.getMonth() + 1}-${d.getDate()}`] || '';
export const feast = () => feastOn(realNight());
// 며칠 안에 올 밤
export function soon(days = 4) { const d = realNight(); for (let i = 1; i <= days; i++) { const q = new Date(d); q.setDate(q.getDate() + i);
  const id = feastOn(q);
  if (id) return i === 1 ? `내일: ${FEAST[id][0]}.` : `${i}일 뒤: ${FEAST[id][0]}.`; } return ''; }
