// 한 방의 넷: 누가 있고, 저마다 몇째 밤에 있는가. 밤을 여닫는 것은 집 안 서버다(duo_night.mjs). 화면과 통신을 모른다
export function makeRoom() {
  let list = [], me = 0; const at = {};   // list: [자리, 몇 번째로 들어왔나], 오래 있던 차례
  return {
    others: () => list.map((q) => q[0]).filter((w) => w !== me), round: (w) => at[w] || 0,
    // 새 명단. 들고 난 사람을 돌려준다. 같은 자리라도 새로 들어왔으면 나갔다 온 것이다
    set(seat, next) {
      const old = new Map(list), now = new Map(next); me = seat; list = next;
        const far = (a) => [...a.keys()].filter((w) => w !== me && old.get(w) !== now.get(w));
      const gone = far(old), came = far(now); for (const w of gone) delete at[w]; return { gone, came };
    },
    heard(w, i) { at[w] = i; },
  };
}
