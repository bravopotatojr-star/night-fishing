// 밤에 다가오는 구경꾼: 사람이면 이야기를 나누고, 귀신이면 텐트에 숨어 지나가기를 기다린다
import { BAITS, MOON, VISIT as V } from './rules.js';
import { DOK, FRIEND, GIVE, WARM, ghostOf, keyOf } from './ghosts.js';

const eul = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '을' : '를');
export function makeVisitors({ rand, io, M, sit, both, dark, friend = '', ghosts = true, tongue = null, place = null, day = 0, mood = {},
  met = {}, bag = {}, still = () => false }) {
  const between = ([a, b]) => a + (b - a) * rand();
  let wait = 0, late = 0, count = 0, lied = false, forced = '', kind = '', dok = !!mood.dok, warm = !!mood.warm;
  const key = keyOf(day, place); let W = ghostOf(day, place, 0, 0, bag.back), nth = 0, greetAs = '';   // greetAs: 불려 온 까닭이 있는 귀신은 그 말을 한다
  function come() {
    const off = still(), haunted = ghosts && !off, fun = dok && !off; if (off) { forced = greetAs = ''; if (kind) { kind = ''; return; } }   // 귀신을 꺼 둔 밤
    if (kind !== 'friend' && (M.sub === 'ready' || M.sub === 'wait')) M.msg = '';   // 누가 올 때는 앞 낚시의 글을 치운다
    if (kind === 'friend') {   // 이름을 찾은 이가 제 모습으로 온다. 손님의 차례에는 넣지 않는다
      kind = ''; M.visitor = { ghost: false, friend, look: 'vis_' + friend, feet: true, shadow: true, x: 0.7, mode: 'come', t: 0, step: 0 };
      io.say(FRIEND[friend].hi); return;
    }
    if (kind || (!forced && count === (fun && !place ? 2 : 1) && (fun || warm))) {   // 우스운 밤의 도깨비, 편안한 밤의 따뜻한 손님
      const sort = kind || (fun ? 'dok' : 'warm'); dok = warm = false; kind = ''; count++;
      M.visitor = { ghost: false, [sort]: true, look: 'vis_' + sort, feet: true, shadow: sort !== 'dok', x: 0, mode: 'come', t: 0, step: 0 };
      io.say(sort === 'dok' ? DOK.come : '누가 온다. 김이 나는 것을 들었다.'); if (sort === 'dok') io.sfx('hum'); return;
    }
    const boto = !!place?.boto && count === 0, first = place && !boto ? 0 : 1;   // 괴담이 있는 여행지에서는 첫 손님부터 귀신이다. 아마존강만 흰옷 사내가 먼저 온다
    const sure = forced || (haunted && !boto && count === first), luck = haunted && !boto && count > first;
    const ghost = sure || (luck && rand() < MOON.ghost[0] + (MOON.ghost[1] - MOON.ghost[0]) * dark), only = rand() < 0.5;
      // 처음은 사람, 다음은 귀신
    const word = forced; count++; forced = ''; W = ghostOf(day, place, nth, met[key] || 0, bag.back); if (ghost) { nth++; met[key] = (met[key] || 0) + 1;
      }   // 사람도 같은 차림으로 온다. 가르는 것은 발과 그림자뿐이다
    if (M.sub === 'ready' || M.sub === 'after') M.msg = '';   // 앞줄의 결과 글을 지워, 볼 것은 발과 그림자만 남긴다
    M.visitor = { ghost, boto, look: 'vis_' + W.id, feet: !ghost || (!both && only), shadow: !ghost || (!both && !only),
      x: 0, mode: 'come', t: 0, step: 0, nth: word ? Math.max(2, count) : count };
    if (word) { io.say(word); return; }
    if (count === 1) io.say(haunted || boto ? place?.coming || W.come || '누가 온다. 발과 그림자를 잘 보자.' : '누가 낚시 구경을 온다.');
    if (count > 1 && haunted) io.say(!place && W.come ? W.come : count === 2 ? '또 누가 온다. 발이나 그림자가 없으면 텐트에 숨자.' : '누가 온다. 발과 그림자를 잘 보자.');
  }
  const leave = (v) => { v.mode = 'go'; };
  function arrive(v, hidden) {
    if (v.ghost && hidden) {
      const G = !greetAs && GIVE[W.id];
      if (G && bag.odd?.[G.item]) { v.mode = 'peek'; v.give = G; v.t = V.give[0]; v.knock = 0; v.beat = 0; io.sfx('breath'); io.say(W.peek); return; }
      const knock = W.id !== 'well' || !lied || rand() < V.knock; lied = true;   // 첫 밤에는 처음 온 이가 꼭 거짓말을 한다. 그다음은 그냥 지나가기도 한다
      v.mode = 'peek'; v.dark = W.dark; v.t = V.peek + W.stay + (knock ? V.knockMore : 0); v.knock = knock ? W.knock[0] : 0; v.fool = W.fool;
        v.next = v.t - V.knockAt;
        v.beat = 0;
        io.sfx('breath');
        io.sfx('whisper', place ? place.id + 0 : 0);
      io.say((tongue?.home ? `"${tongue.home}" ` : '') + (greetAs || W.peek)); greetAs = '';
    }
    else if (v.ghost) { M.visitor = null; sit(W.sat); }
    else if (v.friend) {
      const F = FRIEND[v.friend], n = (bag.chat ||= {})[v.friend] || 0, r = io.recall?.(),
        s = F.say[n] || (n % 2 && r ? F.mind(r) : F.rest);   // 세 줄을 다 들은 뒤에는 내가 한 일을 기억해 말하거나, 말없이 곁에 있다
       bag.chat[v.friend] = n + 1; io.chatted?.(); handful();
      v.mode = 'stay'; v.t = Math.max(V.stay + 2, s.length * 0.1); io.learned(); io.sfx('talk'); io.feel('pick'); io.say(s, v.t);   // 하루 한 줄이니 곁에 있는 동안 떠 있다
    } else if (v.dok || v.warm) greet(v, hidden);
    else if (v.boto && hidden) {
      leave(v); io.sfx('knock'); io.feel('knock'); io.fx('knock'); io.say('똑, 똑, 똑. 사내가 돌아간다. 모자만 놓고 갔다. 안쪽이 젖어 있다.');
    } else if (v.boto) {   // 숨지 않고 맞이하면 물고기를 몰아 주고, 분홍 돌고래가 되어 떠난다
      M.visitor = null; M.scene = 0.01; M.gift(place.boto); io.say(place.scene[0]); io.sfx('splash'); io.sfx('bell'); io.feel('land'); io.fx('tug', {
        amp: 1.3 });
    } else if (hidden) {
      const got = Math.min(M.kg, V.takes);
      leave(v); M.kg -= got; if (got) M.haul.pop(); io.sfx('miss'); const call = tongue?.home ? `"${tongue.home}" ` : '';
        if (call && !ghosts) io.sfx('whisper', place.id + 0);
      io.say(call + (got ? `"주인 없는 물고기네?" 사람이었다. ${got}칸을 가져갔다.` : '"아무도 없나?" 사람이었다. 그냥 돌아간다.'));
    }
    else {
      const i = rand() < 0.4 ? 2 : rand() < 0.5 ? 1 : 0;
      v.mode = 'stay'; v.t = V.stay; M.baits[i]++;
      io.sfx('talk'); io.say(`${tongue ? `"${tongue.good}" ` : ''}"많이 잡으시오." 사람이었다. ${M.bait(i).name}${eul(M.bait(i).name)} 나눠 주었다.`);
    }
  }
  const handful = () => { const i = Math.floor(rand() * 3); M.baits[i] += 2; };
  function greet(v, hidden) {
    v.mode = 'stay'; v.t = V.stay + 1.5;
    if (v.warm) { handful(); io.sfx('talk'); io.feel('pick'); io.say(WARM[place ? 'away' : 'home'][0]); return; }
    if (hidden) { leave(v); handful(); io.sfx('hum'); io.say(DOK.leave); return; }
    const i = Math.floor(rand() * 3); io.sfx('hum'); io.sfx('splash'); io.feel('land'); io.say(DOK.play[i]);
    if (i === 0) M.kg += DOK.kg; else if (i === 1) handful(); else M.baits.unshift(M.baits.splice(2, 1)[0]);
  }
  return {
    // word가 있으면 반드시 귀신이고, 그 말을 하며 온다
    show(sort, after = 1) { kind = sort; wait = after; },
    call(word = '', after = 1, peek = '') { if (forced && !word) return;   // 까닭이 있어 오는 이를 지나가는 이로 바꾸지 않는다
      forced = word; greetAs = peek; wait = word ? after : between(V.delay); },
    near: () => !!M.visitor && M.visitor.mode !== 'go',   // 누가 다가오거나 곁에 있다
    met: () => nth > 0,   // 이 밤에 귀신이 한 번이라도 왔나
    idle: () => !M.visitor && wait <= 0,
    tick(dt, hidden, busy) {   // busy: 물고기가 물었거나 끌어올리는 중. 그때는 아무도 새로 오지 않는다
      const v = M.visitor;
      if (!v) { if (!busy && wait > 0 && (wait -= dt) <= 0) {   // 그림이 아직 안 왔으면 조금 기다린다. 모습보다 말이 먼저 나오지 않게
        if (io.drawn && !io.drawn() && (late += dt) < 12) wait = 0.001; else { late = 0; come(); } } return; }
      const walking = v.mode === 'come' || v.mode === 'go';
      if (walking && v.feet && (v.step += dt) > 0.55) { v.step = 0; io.sfx('step', 0.3 + v.x * 0.7); }
      v.t -= dt;
      if (v.mode === 'peek' && (v.beat -= dt) <= 0) { v.beat = 0.9; io.sfx('heart'); }
      if (v.mode === 'come') { v.x += dt / V.walk; if (v.x >= 1) { v.x = 1; arrive(v, hidden); } }
      else if (v.mode === 'go') { v.x -= dt / V.back; if (v.x <= 0) M.visitor = null; }
      else if (v.mode === 'stay') { if (v.t <= 0) leave(v); }
      else if (v.give && v.given && v.t <= 0) leave(v);
      else if (v.give && v.given) { /* 이름을 듣는 동안에는 나가도 괜찮다 */ }
      else if (!hidden) { M.visitor = null; sit(v.fooled ? v.fool : '너무 일찍 나왔다. 그것이 웃으며 뒤에 앉았다.'); }
      else if (v.knock && v.t <= v.next) {   // 똑, 똑, 똑
        v.knock--; v.next = v.t - W.knock[1];
        io.sfx(W.sfx, 1); io.feel('knock'); io.fx('knock');
        if (!v.knock) io.sfx('whisper', place ? place.id + (W.lure === tongue?.lure?.[0] ? 1 : 2) : 1);
        if (!v.fooled) { v.fooled = true; io.say((W.lure === tongue?.lure?.[0] ? `"${tongue.lure[1]}" ` : '') + W.lure); }
      }
      else if (v.give && v.t <= 0) {
        v.given = true; v.t = V.give[1]; (bag.back ||= {})[W.id] = true; io.learned(); io.sfx('bell'); io.feel('land');
        const led = M.seats > 0; if (led) M.seats--; io.say(v.give.line + (led ? ' 뒤에 앉아 있던 이도 따라 일어났다.' : ''));
      }
      else if (v.t <= 0) { leave(v); io.say(W.gone); }
    },
  };
}
