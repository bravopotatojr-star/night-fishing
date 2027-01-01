// 밤의 규칙: 미끼를 골라 던지고, 줄의 당김을 읽어 끌어올리거나 끊는다. 화면을 모른다
import { ASKS, BAITS, FIGHT as F, FISH, LORD, NIGHT as N, NIGHTS, MOON, ROD, SEATS_MAX, DOUGH, TRAP, TELLS, VISIT } from './rules.js';
import { makeVisitors } from './visitor.js';
import { makeFeed } from './dough.js';
import { STORY } from './story.js';
import { makeWater } from './water.js';
import { NESSIE, TRIP, wild } from './world.js';

export function makeNight({ rand, io, day, bag, baits, dark = 0.5, place = null }) {   // place: 세계 여행에서 간 곳
  const R = place ? { ...place, first: ['fish'], both: false } : NIGHTS[day], between = ([a, b]) => a + (b - a) * rand();
  const M = {
    kind: 'night', day, place, sub: 'ready', t: 0, n: 0, kg: 0, need: R.need, baits: [...baits], pick: 0, seats: bag.follow ? 1 : 0, bite: null, dist: 0,
      tension: 0, pull: 0,
    trace: [], msg: '미끼를 골라 던지자.', last: null, over: null, visitor: null, hide: 0, reeling: false, time: 0, caught: [], haul: [], bell: 0, air: 0,
      nib: 0, mark: 0, inside: false,
  };
  const story = bag.story || {}; story.lord = null;   // 다시 하는 밤에는 주인도 다시 온다
  const rod = bag.rod || {}, tight = rod.line ? ROD.line : 1, wind = rod.reel ? ROD.reel : 1;
  if (bag.follow) M.msg = '통발에 있던 손님이 벌써 뒤에 앉아 있다.';
  let gasp = 5, drag = 0, click = 0, creak = 0, run = 0, bag3 = [], spoonAt = 3, lordAt = 0, nesAt = NESSIE.at, pending = '', heart = 0;
  const seatWord = () => (M.seats >= SEATS_MAX ? '' : ` (${M.seats}/${SEATS_MAX})`);
  const V = makeVisitors({ rand, io, M, sit: (why) => { M.msg = why + seat(); if (M.seats >= SEATS_MAX) end('over'); }, both: R.both,
    dark: place?.quirk === 'boat' ? 1 : dark, ghosts: !place || !!place.ghosts });   // 유령 증기선에서는 거의 귀신만 내린다
  const more = Math.max(0, dark * 2 - 1) * MOON.more, hook = MOON.hook[0] + (MOON.hook[1] - MOON.hook[0]) * dark;   // 달이 어두울수록 자주 온다
  const sky = dark > MOON.none ? '달이 없는 밤이다. 귀신이 자주 온다.' : dark < MOON.full ? '보름달이 밝다. 귀신이 덜 온다.' : '';
  if (sky && !bag.follow) M.msg = day ? sky : `${sky} ${M.msg}`;
  const water = place && makeWater({ place, M, io, rand });
  if (place) M.msg = place.rule;
  const feed = makeFeed({ M, bag, io });   // 낮에 만든 떡밥
  M.pick = Math.max(0, M.baits.findIndex((q) => q > 0));

  function seat() {
    io.fail(); io.shake(); io.feel('seat'); io.sfx('low');
    if (M.seats === SEATS_MAX - 1 && bag.bell) { bag.bell = false; M.bell = 2; io.sfx('bell'); return ' 그때 방울이 울렸고, 그것은 물러났다.'; }
    M.seats++; io.fx('seat'); io.sfx('scare');
    return seatWord();
  }
  function end(how) {
    if (how !== 'clear') io.sfx('out');
    M.over = how === 'clear' ? ['clear', `바구니 ${M.kg}근을 채웠다. 뒤에 앉은 손님 ${M.seats}명.`]
      : ['over', M.seats >= SEATS_MAX ? '손님 셋이 앉자 등불이 꺼졌다.' : `미끼가 떨어졌다. 바구니는 ${M.kg}근뿐이다.`];
    M.sub = 'after'; M.t = M.nes ? 3.5 : 1; M.visitor = null; M.inside = false; M.pull = M.tension = 0;
  }
  function tellOf() {
    if (!bag3.length) bag3 = R.tells.map((n) => [rand(), n]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    return bag3.pop();
  }
  function makeBite() {
    let kind = R.first[M.n] || (run >= N.guestRun ? 'fish' : rand() < BAITS[M.pick].guest * hook * (feed.now()?.guest ?? 1) ? 'guest' : 'fish');
    if (water?.safe()) kind = 'fish';
    if (place?.nessie && M.n === nesAt) kind = 'nessie';
    if (!place && day > 0 && bag.asked.spoon && !bag.helped.spoon && M.n >= spoonAt) kind = 'thing';
    run = kind === 'guest' ? run + 1 : 0;
    const eats = BAITS[M.pick].eats || [BAITS[M.pick].id], list = place ? place.fish.filter((f) => !f.big).map((f) => ({ ...f,
      often: eats.includes(f.bait) ? 1 : TRIP.likes })) : FISH.filter((f) => eats.includes(f.bait) && f.day <= day && !f.big && !f.rare),
      lord = !place && FISH.find((f) => f.bait === 'lord' && f.day <= day);
    const now = feed.now() || {}, calls = !!story.truth || !!now.big;   // 주인은 까닭을 알거나 큰 떡밥을 던져야 온다
    let f = special(now) || choose(list, rand());
    if (lord && calls && kind !== 'thing' && M.kg >= LORD.at && M.n >= lordAt) { kind = 'fish'; f = lord;
      lordAt = M.caught.includes(f.id) ? 1e9 : M.n + LORD.again;
      if (lordAt < 1e9) io.say(story.truth ? '물결이 멎었다. 이 물의 주인이다. 끌어올릴까, 끊어 보내 줄까.' : '물결이 멎었다. 아주 큰 것이 올라온다.'); else f = choose(list, rand()); }
    if (kind === 'nessie') f = NESSIE;
    const b = { kind, fish: f, amp: f.amp, dur: f.dur, rest: f.rest, tire: f.tire ?? between(F.tire), tells: [], i: -1, s: null, bait: M.pick };
    if (kind === 'guest') b.tells = M.n < 3 && day === 0 ? ['same', 'clock'] : [tellOf()];
    return b;
  }
  // often이 큰 물고기일수록 자주 문다
  function choose(list, p) {
    let left = p * list.reduce((a, f) => a + (f.often ?? 1), 0);
    return list.find((f) => (left -= f.often ?? 1) < 0) || list[0];
  }
  // 떡밥을 던진 동안에만 무는 크고 귀한 물고기
  function special(now) {
    if (place) return (now.big || now.rare) && rand() < TRIP.big ? place.fish.find((f) => f.big) : null;
    const open = (f) => (f.rod ?? f.day) <= day && f.id !== 'juin' && f.amp;
    if (now.big && rand() < now.big) return choose(FISH.filter((f) => f.big && open(f)), rand());
    if (now.rare && rand() < now.rare) return choose(FISH.filter((f) => f.rare && open(f)), rand());
    return null;
  }
  function surge(b) {
    b.i++;
    const even = b.tells.includes('clock'), tired = b.tells.includes('same') ? 1 : b.tire ** b.i, noise = 1 + (rand() * 2 - 1) * F.noise;
    const long = 0.8 + rand() * 0.4, gap = between(F.gap);
    b.s = { t: 0, hit: false, amp: b.amp * tired * noise, dur: b.dur * (even ? 1 : long), rest: b.rest * (even ? 1 : gap) };
  }
  function cast() {
    M.sub = 'wait'; M.t = between(F.wait) * (M.fed ? feed.now().fast ?? DOUGH.wait : 1); M.air = F.air;
      M.nib = M.fed && feed.now().fast ? 0 : F.nibble[Math.floor(rand() * 3)]; M.mark = 0;
      M.bite = makeBite(); M.bite.feed = feed.now(); if (M.fed) M.fed--; M.trace = [];
      M.last = null; M.msg = day === 0 && M.n < 2 ? '찌가 쑥 들어가면 누르자.' : '';
    water?.cast(M.n); M.dist = F.startDist + (water?.far || 0); M.tension = M.pull = M.time = 0;
    io.sfx('cast'); io.feel('cast'); io.fx('cast');
    if (R.visits.includes(M.n) || (more && M.n > 3 && V.idle() && rand() < more)) V.call();
  }
  // 줄 끝의 일이 끝났다. how: land(끌어올림) cut(끊음) snap(터짐) gone(달아남)
  function finish(how) {
    const b = M.bite, f = b.fish, why = b.kind === 'guest' ? ' ' + TELLS[b.tells[0]] : '';
    let s = '', next = 'after', t = 0.5;
    if (f.id === 'juin' && b.kind === 'fish' && (how === 'land' || how === 'cut')) { story.lord = how === 'cut' ? 'free' : 'took'; lordAt = 1e9; }
    if (story.lord === 'free' && f.id === 'juin') {   // 신을 보내 주면 물고기를 몰아다 주고, 앉아 있던 손님도 데려간다
      M.kg += STORY.free; M.seats = 0; M.freed = 0.01; io.sfx('bell'); io.sfx('rise'); io.feel('land');
      s = `이 물의 주인을 보내 주었다. 손님들이 따라 떠나고, 물고기가 바구니로 뛰어든다. +${STORY.free}근`;
    } else if (b.kind === 'fish') {
      M.baits[b.bait]--;
      if (how === 'land') {
        const cm = Math.round(between(f.cm)), old = bag.fish[f.id];
        M.kg += f.kg; M.caught.push(f.id); M.haul.push([f.id, cm]); io.caught(f.id, cm); io.sfx('fish', f.size); io.feel('land');
        io.fx('land', { id: f.id, size: f.size, kg: f.kg });
        s = `${f.name} ${cm}cm! ${f.kg}근.${old ? (cm > old[1] ? ' 가장 큰 기록이다!' : '') : ' 사전에 새로 적었다.'}${f.free ? ' 보호받는 물고기라 재어 보고 놓아주었다.' : ''}`;
        if (b.feed?.more && !place && rand() < b.feed.more) {   // 지렁이 떡밥: 작은 물고기가 함께 튀어든다
          const s2 = FISH.find((q) => q.id === 'pirami'), c2 = Math.round(between(s2.cm));
          M.kg += s2.kg; M.haul.push([s2.id, c2]); io.caught(s2.id, c2); io.sfx('berry', 2); s += ` ${s2.name}도 따라왔다! +${s2.kg}근`;
        }
      } else { io.fail(); s = how === 'cut' ? '첨벙! 꼬리가 달아난다. 물고기였다.' : ''; }
    } else if (b.kind === 'guest') {
      if (how === 'land') { next = 'climb'; t = N.climb; pending = `물고기가 아니었다.${why}`; io.sfx('climb'); io.shake(); io.feel('rise'); io.fx('rise'); } else {
        if (how === 'cut') { next = 'stare'; t = N.stare; pending = `잘 끊었다. 미끼가 그대로 떠올랐다.${why}`; io.sfx('stare'); } else { io.fail(); s = '미끼가 그대로 떠올랐다.'; }
      }
    } else if (b.kind === 'nessie') {
      if (how === 'land') { t = 3.5; s = meet(); } else { nesAt = M.n + NESSIE.again; s = '커다란 등이 천천히 돌아누웠다. 네시였을까? 미끼는 그대로다.'; }
    } else if (how === 'land') {
      bag.helped.spoon = true; io.sfx('bell'); io.feel('land'); io.fx('land', { size: 14 });
      if (M.seats) M.seats--;
      s = `놋숟가락이다! ${ASKS.spoon.name}가 물 위에서 고개를 숙이고, 손님 하나를 데려갔다.`;
    } else { spoonAt = M.n + 2; s = '묵직한 것이 가라앉았다. 다시 물지도 모른다.'; }
    if (how === 'cut') { io.sfx('cut'); io.feel('cut'); io.fx('cut'); }
    if (how === 'snap') { io.fail(); io.shake(); io.feel('snap'); io.fx('snap'); io.sfx('snap'); s = `줄이 터졌다! 세게 당길 때는 손을 떼자. ${s}`; }
    if (how === 'gone') { io.sfx('cut'); io.feel('gone'); io.fx('cut'); s = `멀리 달아났다. ${s}`; }
    M.n++;
    if (day === 0 && M.n === 2) s += ' 물고기는 지치고, 쉬는 때가 들쭉날쭉하다. 아니면 끊어라.';
    M.last = { how, kind: b.kind, size: f.size };
    M.msg = s; M.sub = next; M.t = t; M.pull = M.tension = 0; M.reeling = false;
    if (next === 'after') settle();
  }
  // 네시가 얼굴을 보여 준다: 물고기를 물어다 주고, 뒤에 앉은 손님 하나가 놀라 달아난다
  function meet() {
    const g = wild(NESSIE.gift), cm = Math.round(between(g.cm)), met = bag.fish.nessie;
    io.caught('nessie', 0); io.caught(g.id, cm); M.kg += g.kg; M.caught.push(g.id); M.haul.push([g.id, cm]); M.nes = 0.01;
    io.sfx('rise'); io.sfx('low'); io.feel('land'); io.shake(); io.fx('land', { id: g.id, size: g.size, kg: g.kg });
    const fled = M.seats > 0; if (fled) M.seats--;
    return `긴 목이 물 위로 솟았다. ${met ? '네시가 또 왔다!' : '네시다!'} ${g.name}를 물어다 준다. +${g.kg}근${fled ? ' 손님 하나가 놀라 달아났다.' : ''}`;
  }
  function settle() {
    if (!M.baits[M.pick]) M.pick = M.baits.findIndex((q) => q > 0);
    if (M.kg >= R.need) end('clear');
    else if (M.seats >= SEATS_MAX || M.pick < 0) { M.pick = Math.max(0, M.pick); end('over'); }
    else if (place?.scene && !M.scene && !M.visitor && M.kg >= R.need * TRIP.scene[0]) show();
  }
  // 바구니가 반쯤 찼을 때 한 번: 그곳에서만 보는 장면. 그동안은 아무도 오지 않는다
  function show() {
    M.scene = 0.01; M.t = TRIP.scene[1]; io.say(place.scene[0]); io.sfx(place.scene[1], 1); io.feel('rise');
    if (place.quirk === 'deep' || place.quirk === 'wave') io.shake();
  }
  function pulling(dt, b, hold) {
    if (b.kind === 'thing') return F.thing + Math.sin(M.time * 3) * 0.01;
    if (!b.s) surge(b);
    const s = b.s;
    if (b.tells.includes('echo') && !s.hit) {   // 감기 시작해야 따라 당긴다
      b.held = hold ? (b.held || 0) + dt : 0;
      if (b.held < F.echoWait) return 0;
    }
    if (!s.hit) { s.hit = true; io.sfx('tug', s.amp); io.feel('tug', s.amp, s.dur * 500); io.fx('tug', { amp: s.amp }); }
    s.t += dt;
    const x = s.t / s.dur;
    if (s.t >= s.dur + (b.tells.includes('echo') ? F.echoRest : s.rest)) { surge(b); b.held = 0; }
    return x < 1 ? s.amp * Math.min(1, Math.sin(Math.PI * x) * 1.6) : 0;
  }
  // 찌를 보는 때: 톡톡 건드리는 동안 당기면 헛챔질, 쑥 들어갈 때 당기면 챔질이다
  function float(dt, inp, free) {
    const hit = inp.aHit && free;
    if (M.air > 0) { M.air -= dt; if (M.air <= 0) { io.sfx('plop'); io.feel('plop'); io.fx('plop'); } return; }
    if (M.sub === 'wait' && V.near()) return;   // 누가 다가오는 동안에는 물고기도 숨을 죽인다
    M.t -= dt;
    if (M.sub === 'bite') {
      if (hit) { M.dist -= F.quick; io.sfx('strike'); io.feel('strike'); io.fx('strike'); M.sub = 'fight'; M.msg = ''; } else if (M.t <= 0) {
        M.dist += F.late; M.sub = 'fight'; M.msg = '늦었다. 멀리 끌고 간다.';
      }
      return;
    }
    if (hit) { M.t += F.early; M.msg = '아직이다. 찌가 쑥 들어갈 때!'; io.sfx('miss'); io.fx('nib'); return; }
    if (M.t > 0) return;
    if (M.nib > 0) { M.nib--; M.t = between(F.nibbleGap); io.sfx('nibble'); io.feel('nibble'); io.fx('nib'); return; }
    M.sub = 'bite'; M.t = F.window; M.msg = '지금! 챔질!';
    io.sfx('bite'); io.feel('bite'); io.fx('bite');
  }
  function fight(dt, inp, free) {
    const b = M.bite, want = !free ? 0 : inp.a ? 1 : inp.wind > 0.2 ? inp.wind : 0, hold = want > 0, W = water?.fight(dt, want),
      power = W ? W.power : want;   // 단추는 온 힘, 스틱은 돌리는 만큼
    M.time += dt; M.reeling = hold; M.angle = hold && !inp.a ? inp.turn : null;
    M.pull = pulling(dt, b, hold);
    const away = b.tells.includes('comes') ? -F.creep : F.run * M.pull + F.drift + (W?.loose || 0), mix = (tense, loose) => loose + (tense - loose) * power;
    M.dist -= mix(F.reel * wind * (1 - 0.9 * Math.min(1, M.pull)), -away) * dt;
    if (hold) {
      click += dt * (1.2 - M.pull) * (0.3 + 0.7 * power);
      if (click > 0.1) { click = 0; io.sfx('reel', M.tension); }
    } else if (M.pull > 0.35 && (drag -= dt) <= 0) { drag = 0.05; io.sfx('drag', M.pull); }   // 줄이 풀려 나가는 소리
    if (M.hide > 0) M.dist = Math.max(M.dist, 0.12);   // 숨어 있는 동안에는 줄을 타고 올라오지 못한다
    if (b.i === 0) M.mark = Math.max(M.mark, M.pull);
    M.tension += (mix(F.hold + F.holdPull * tight * M.pull, F.free + F.freePull * M.pull) + (W?.pull || 0) - M.tension) * Math.min(1, F.rate * dt);
    creak = Math.max(0, creak - dt);
    if (M.tension < 0.3) M.taut = false; else if (M.tension > 0.48 && !M.taut) { M.taut = true; io.sfx('twang', M.tension); io.feel('taut');
      }   // 줄이 팅 하고 팽팽해진다
    if (M.tension > 0.78 && !creak) { creak = 0.25; io.sfx('creak', M.tension); }
    if (M.dist < 0.35 && (heart -= dt) <= 0) { heart = 0.45 + M.dist; io.sfx('heart'); }
    if (Math.floor(M.time * 25) !== Math.floor((M.time - dt) * 25)) M.trace.push([M.time, M.pull]);
    if (day === 0 && M.n === 0 && b.i < 4) M.msg = M.pull > 0.1 ? '당긴다! 손을 떼자.' : inp.pad ? '쉰다. 오른쪽 스틱을 돌려 감자.' : '쉰다. 꾹 눌러 감자.';
    if (inp.bHit && free && M.cutOpen()) finish('cut');
    else if (M.tension >= (water?.limit ?? 1)) finish('snap');
    else if (M.dist <= 0) finish('land');
    else if (M.dist >= 1) finish('gone');
  }
  M.canTrap = () => !!bag.set && (M.sub === 'ready' || M.sub === 'after') && !M.over && !M.visitor && M.hide === 0;
  M.trap = () => {   // 못 기다리고 밤에 건지면 물고기는 없다
    if (!M.canTrap()) return;
    const old = bag.set;
    bag.set = null; bag.trap = true;
    io.sfx('strike'); io.feel('trap'); io.fx('trapped');
    if (old.guest || rand() < TRAP.night) { M.msg = '통발에서 하얀 손이 나왔다! 뒤에 앉았다.' + seat(); io.sfx('climb'); settle(); return; }
    M.msg = '비어 있다. 아침까지 기다려야 했다.'; io.sfx('no');
  };
  M.canFeed = feed.open; M.watching = () => M.scene > 0 && M.scene < TRIP.scene[1] && M.sub === 'after' && M.t > 0;
  M.cutOpen = () => day > 0 || M.n >= 2;
  M.choose = (i) => { if ((M.sub === 'ready' || M.sub === 'after') && !M.over && M.baits[i] > 0) { M.pick = i; io.sfx('tick'); } };
  M.turn = (d) => { for (let k = 1; k < 4; k++) { const i = (M.pick + d * k + 4) % 4; if (M.baits[i] > 0) { M.choose(i); return; } } };
  M.step = () => `n${M.n}${M.sub}${M.visitor ? M.visitor.mode : ''}`;
  M.progress = () => 100 + M.kg;
  // 패드로 이어지는 떨림 [묵직한 모터, 잔떨림 모터]: 줄이 당기는 만큼, 감는 만큼, 터질 것 같은 만큼
  M.hum = () => {
    if (M.sub === 'fight' && M.hide === 0) {
      const near = Math.max(0, M.tension - 0.4) * 0.9 * (0.7 + 0.3 * Math.sin(M.time * 50)),
        tick = M.reeling ? 0.12 + 0.2 * Math.abs(Math.sin(M.angle == null ? M.time * 26 : M.angle * 3)) : 0;   // 스틱으로는 톱니가 걸리는 자리마다
      return [Math.min(1, M.pull * 0.8), Math.min(1, tick + near + M.pull * 0.15)];
    }
    if (M.visitor?.mode === 'peek') return [M.visitor.t % 0.9 < 0.12 || (M.visitor.t % 0.9 > 0.22 && M.visitor.t % 0.9 < 0.34) ? 0.6 : 0, 0];   // 심장 소리
    return null;
  };
  M.tick = (dt, inp) => {
    M.bell = Math.max(0, M.bell - dt); if (M.freed) M.freed += dt; if (M.nes) M.nes += dt; if (M.scene) M.scene += dt;
    if (M.seats && !M.over && (gasp -= dt) <= 0) { gasp = 10 - M.seats * 2; io.sfx('behind', M.seats); }   // 뒤에 앉은 것의 숨
    if (M.sub === 'climb' || M.sub === 'stare') {
      M.t -= dt;
      if (M.t > 0) return;
      M.msg = pending;
      if (M.sub === 'climb') M.msg += ' 뒤에 앉았다.' + seat();
      M.sub = 'after'; M.t = 0.4; settle();
      return;
    }
    if (M.over) {
      M.hide = Math.max(0, M.hide - dt / VISIT.hide); M.t -= dt; if (M.t <= 0 && inp.aHit) io.end(...M.over);
      return;
    }
    if (inp.cHit) { M.inside = !M.inside; io.sfx('tent'); io.feel('hide'); M.reeling = false; }   // 한 번 누르면 들어가고, 다시 누르면 나온다
    M.hide = Math.max(0, Math.min(1, M.hide + (M.inside ? dt : -dt) / VISIT.hide));
    V.tick(dt, M.hide > 0.9, M.sub === 'bite' || M.sub === 'fight' || !!M.watching());
    if (M.over) return;
    const free = M.hide === 0;
    if (M.sub === 'wait' || M.sub === 'bite') float(dt, inp, free); else if (M.sub === 'fight') fight(dt, inp, free);
    else if (inp.bHit && feed.open()) feed.toss();
    else {
      M.t -= dt; if (M.watching() && M.scene > 2.5 && inp.aHit) M.t = 0;   // 다 보았으면 눌러서 넘긴다
      else if (inp.aHit && M.t <= 0 && free) cast();
    }
  };
  M.see = () => Math.min(N.see[M.seats], water?.see ?? 99); M.gauge = () => (M.sub === 'fight' && water?.gauge) || null; M.rain = () => water?.rain || 0;
  M.print = () => JSON.stringify([M.baits, day, place?.id]);
  return M;
}
