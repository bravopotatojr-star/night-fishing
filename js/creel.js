// 요술 바구니: 증조할아버지가 도깨비에게서 얻었다. 아무리 큰 놈도 입구에서 작아져 들어간다. 지금 가진 물고기를 셈하고 보여 준다
import { worth } from './shop.js';
import { FISH, freed } from './rules.js';
import { wild } from './world.js';
export const LORE = '증조할아버지가 도깨비와 씨름해 이기고 받은 바구니. 아무리 큰 놈도 입구에서 쏙 작아지고, 꺼내면 도로 커진다. 넣어 두면 상하지 않는다.',
  STOW = { show: 1.5, soon: 0.45, go: 0.55 };   // 들어 보이는 시간, 눌러서 넘길 수 있는 때, 날아가거나 돌아가는 시간. 그다음 바로 미끼를 고른다
const SAY = '쏙! 증조할아버지가 도깨비에게서 얻은 요술 바구니다. 고래도 들어간다.';
export const fits = (id) => !!id && id !== 'juin' && !id.startsWith('odd_') && !wild(id)?.free && !freed(id);   // 놓아준 것과 주인은 담지 않는다

// 지금 가진 물고기: 오늘 밤 잡은 것이 먼저, 그다음은 비싼 차례
export function held(S) {
  const M = S.M, now = M?.haul || [], old = M?.place || M?.duo ? [] : S.bag.haul || [];
  const row = ([id, cm], tonight) => ({ id, cm, tonight, f: FISH.find((f) => f.id === id) || wild(id), price: worth([id, cm]) });
  const sort = (a) => a.sort((p, q) => q.price - p.price || q.cm - p.cm);
  return [...sort(now.filter(([id]) => fits(id)).map((q) => row(q, true))), ...(now === old ? [] : sort(old.filter(([id]) => fits(id)).map((q) => row(q,
    false))))];
}
// 들어 보인 물고기를 바구니에 넣거나 물로 돌려보낸다. 처음 한 번은 바구니 이야기를 한다
export function makeStow(M, io, bag, quiet) {
  let t = 0, free = false;
  return { land(id) { t = id === 'juin' ? 0 : STOW.show; free = !fits(id); return t ? t + STOW.go : 0; }, get on() { return t > 0 ? free ? 2 : 1 : 0; },
    skip() { if (t > 0 && t < STOW.show - STOW.soon) { t = 0.001; M.t = STOW.go; return true; } return false; },
    tick(dt) {
      if (t <= 0) return; if (M.sub === 'revive') { t = 0.001; return; }   // 숨을 다 돌리면 바로 간다
      if ((t -= dt) > 0) return; io.fx('stow'); if (free) { io.sfx('splash'); io.feel('nibble'); return; } io.sfx('berry', 5); io.sfx('grab', 1);
      if (!quiet && !M.duo && !M.over && !(bag.signs ||= {}).creel) { bag.signs.creel = 1; io.say(SAY); }
    } };
}
