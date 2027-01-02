// 한 방의 넷: 누가 있고, 누구의 밤이 기준이고, 언제 다음 물가로 가는가. 화면과 통신을 모른다
export const ROOM = { max: 4, wait: 25, fresh: 1.5 };   // wait: 한 사람이 다음 물가로 가자고 한 뒤 나머지를 기다리는 시간(초), fresh: 이만큼 소식이 없으면 밤에 없는 것으로 본다

export function makeRoom() {
  let list = [], me = 0; const st = {};   // list: [자리, 몇 번째로 들어왔나], 오래 있던 차례. st: 자리마다 { i 몇째 밤, at 마지막 소식, ready 준비된 밤, when 준비된 때 }
  const rank = (w) => list.findIndex((q) => q[0] === w), others = () => list.map((q) => q[0]).filter((w) => w !== me);
  const live = (w, t) => st[w]?.i > 0 && t - st[w].at < ROOM.fresh;
  return {
    others, older: (w) => rank(w) >= 0 && rank(w) < rank(me), round: (w) => st[w]?.i || 0,
    // 새 명단. 들고 난 사람을 돌려준다. 같은 자리라도 새로 들어왔으면 나갔다 온 것이다
    set(seat, next) {
      const old = new Map(list), now = new Map(next); me = seat; list = next;
      const gone = [...old.keys()].filter((w) => w !== me && old.get(w) !== now.get(w)), came = [...now.keys()].filter((w) => w !== me &&
        old.get(w) !== now.get(w));
      for (const w of gone) delete st[w]; return { gone, came };
    },
    heard(w, i, t) { if (rank(w) >= 0) Object.assign(st[w] ||= {}, { i, at: t }); },
    ready(w, i, t) { if (rank(w) < 0) return; const q = st[w] ||= {}; if (w !== me) q.i ||= i; if (q.ready !== i) Object.assign(q, { ready: i, when: t }); },
    // 묻는 사람에게 밤을 알려 줄 이가 나인가. 밤에 있는 사람 가운데 가장 앞선 밤의, 가장 오래 있던 사람이 답한다
    giver(mine, t, asker) {
      const on = list.filter((p) => p[0] !== asker).map(([w]) => [w, w === me ? (mine.live ? mine.i : 0) : live(w, t) ? st[w].i : 0]),
        top = Math.max(0, ...on.map((q) => q[1]));
      return (top ? on.find((q) => q[1] === top) : on[0])?.[0] === me;
    },
    ahead: (i, t) => others().filter((w) => live(w, t) && st[w].i > i),   // 먼저 다음 물가에 가 있는 사람
    // 이 밤이 끝난 뒤 떠나도 되는가: 모두 준비됐거나, 기다릴 만큼 기다렸다. 떠나는 사람 가운데 가장 오래 있던 이가 밤을 연다
    leads(i, t) {
      const on = list.map((q) => q[0]).filter((w) => st[w]?.ready === i), left = others().some((w) => st[w]?.i === i && st[w].ready !== i);
      return on[0] === me && (!left || t - Math.min(...on.map((w) => st[w].when)) > ROOM.wait);
    },
  };
}
