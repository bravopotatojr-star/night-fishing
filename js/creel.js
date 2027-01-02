// 요술 바구니: 증조할아버지가 도깨비에게서 얻었다. 아무리 큰 놈도 입구에서 작아져 들어간다. 지금 가진 물고기를 셈하고 보여 준다
import { worth } from './shop.js';
import { FISH } from './rules.js';
import { wild } from './world.js';
export const LORE = '증조할아버지가 도깨비와 씨름해 이기고 받은 바구니. 아무리 큰 놈도 입구에서 쏙 작아지고, 꺼내면 도로 커진다. 넣어 두면 상하지 않는다.',
  STOW = { show: 2.8, shrink: 0.55, rest: 0.9 };   // 들어 보이는 시간, 작아지는 시간, 바구니가 남아 있는 시간
const SAY = '쏙! 증조할아버지가 도깨비에게서 얻은 요술 바구니다. 고래도 들어간다.';
export const fits = (id) => !!id && id !== 'juin' && !id.startsWith('odd_') && !wild(id)?.free;   // 놓아준 것과 주인은 담지 않는다

// 지금 가진 물고기: 오늘 밤 잡은 것이 먼저, 그다음은 비싼 차례
export function held(S) {
  const M = S.M, now = M?.haul || [], old = M?.place || M?.duo ? [] : S.bag.haul || [];
  const row = ([id, cm], tonight) => ({ id, cm, tonight, f: FISH.find((f) => f.id === id) || wild(id), price: M?.duo ? 0 : worth([id, cm]) });
  const sort = (a) => a.sort((p, q) => q.price - p.price || q.cm - p.cm);
  return [...sort(now.filter(([id]) => fits(id)).map((q) => row(q, true))), ...(now === old ? [] : sort(old.filter(([id]) => fits(id)).map((q) => row(q,
    false))))];
}
// 들어 보인 물고기를 바구니에 넣는다. 처음 한 번은 바구니 이야기를 한다
export function makeStow(M, io, bag, quiet) {
  let t = 0;
  return { land(id) { t = fits(id) ? STOW.show : 0; },
    tick(dt) {
      if (t <= 0) return; if (M.sub !== 'after' || M.visitor) { if (M.sub !== 'revive') t = M.visitor ? t : 0; return; }
      if ((t -= dt) > 0) return; io.sfx('berry', 5); io.sfx('grab', 1); io.fx('stow');
      if (!quiet && !M.duo && !M.over && !(bag.signs ||= {}).creel) { bag.signs.creel = 1; io.say(SAY); }
    } };
}
