// 함께 하기의 목소리: 소리는 기기와 기기 사이로만 바로 간다(넷이면 여섯 줄). 소개만 집 안 서버가 해 준다. 바깥 서버(STUN, TURN)도 녹음도 저장도 없다
const PATIENT = 20000, TRIES = 3, EVERY = 160;   // 잇기를 기다리는 시간(ms), 다시 해 보는 횟수, 소리 크기를 보는 틈
const WANT = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false };
// 집 안 주소이거나, 브라우저가 주소를 가린 이름(같은 집 안에서만 풀린다)인가. 아니면 보내지도 받지도 않는다
export const near = (a) => /^(10|127|192\.168|172\.(1[6-9]|2\d|3[01]))(\.\d{1,3}){1,3}$/.test(a) && a.split('.').length === 4 ||
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.local$/.test(a);
const pick = (s, re) => re.exec(s)?.[1] || '';
// 주고받는 것은 열쇠 셋뿐이고, 나머지 글은 여기서 늘 똑같이 짓는다. 그래서 상대가 이상한 것을 끼워 넣을 수 없다
const brief = (s) => ({ u: pick(s, /a=ice-ufrag:(\S+)/), p: pick(s, /a=ice-pwd:(\S+)/), f: pick(s, /a=fingerprint:sha-256 (\S+)/i).replace(/:/g,
  '').toLowerCase() });
const whole = (m) => ['v=0', 'o=- 1 1 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=audio 9 UDP/TLS/RTP/SAVPF 111', 'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:' + m.u, 'a=ice-pwd:' + m.p, 'a=fingerprint:sha-256 ' + m.f.toUpperCase().match(/../g).join(':'), 'a=setup:' + (m.o ? 'actpass' : 'active'),
  'a=mid:0', 'a=sendrecv', 'a=rtcp-mux', 'a=rtpmap:111 opus/48000/2', 'a=fmtp:111 minptime=10;useinbandfec=1;maxaveragebitrate=32000', ''].join('\r\n');

// send(말, 받을 자리), seat 내 자리, others 방에 있는 친구들의 자리, tell 알려 줄 글
export function makeTalk({ send, seat, others, tell }) {
  const peers = new Map(); let mic = null, asking = 0, deaf = false, mine = 0;
  const track = () => mic?.getAudioTracks()[0] || null, mute = () => { const q = track(); if (q) q.enabled = !document.hidden; };   // 안 보일 때는 말이 나가지 않는다
  const all = () => [...peers.values()], peer = (w) => { if (!peers.has(w)) peers.set(w, makePeer(w)); return peers.get(w); };
  function hush() { asking++; mic?.getTracks().forEach((q) => q.stop()); mic = null; for (const p of all()) p.swap(); }
  function off() { const was = mic; hush(); if (was) send({ k: 'v', m: 0 }); for (const p of all()) if (!p.his) p.cut(); }
  function gone(w) { peers.get(w)?.cut(); peers.delete(w); if (!others().length) hush(); }   // 혼자 남으면 마이크를 놓는다

  // 친구 한 사람과의 줄. 거는 쪽은 늘 자리 번호가 작은 쪽이다. 둘이 한꺼번에 걸어 엉키지 않는다
  function makePeer(w) {
    const ear = new Audio(), first = () => seat() < w; ear.autoplay = true; ear.muted = deaf;
    let pc = null, line = null, no = 0, tries = 0, job = Promise.resolve(), late = 0;
    const P = { his: false, ok: false, loud: 0, get pc() { return pc; }, mute(v) { ear.muted = v; }, again() { tries = 0; },
      swap() { line?.sender.replaceTrack(track()).catch(() => {}); },
      cut() { clearTimeout(late); if (pc) { pc.onicecandidate = pc.ontrack = pc.onconnectionstatechange = null; pc.close(); } pc = line = null;
        P.ok = false; ear.srcObject = null; P.loud = 0; },
      call() {
        if (!first() || pc || (!mic && !P.his)) return; no = Math.floor(Math.random() * 9999); const q = fresh();   // rng-ok 몇째 이음인지
        line = q.addTransceiver('audio', { direction: 'sendrecv' });
        next(q, async () => { await line.sender.replaceTrack(track()); await q.setLocalDescription();
          send({ k: 'vo', o: 1, g: no, ...brief(q.localDescription.sdp) }, w); });
      },
      async look(now) {
        const q = pc; if (!P.ok || !q) return; let a = 0; const list = await q.getStats().catch(() => []);
        list.forEach((s) => { if (s.type === 'inbound-rtp') a = s.audioLevel || 0; else if (s.type === 'media-source' && s.audioLevel > 0.02 &&
          mic) mine = now;
          else if (s.type === 'remote-candidate' && s.address && !near(s.address) && q === pc) fail(); });   // 집 밖의 주소와 이어졌다면 끊는다
        if (a > 0.02 && !deaf) P.loud = now;
      },
      hear(m) {
        if (m.k === 'v') { const was = P.his; P.his = !!m.m; if (P.his && !was) { tries = 0; P.call(); } if (!P.his && !mic) P.cut(); return; }
        if (m.k === 'vo' && m.o && !first()) { no = m.g; const q = fresh(); next(q, async () => {
          await q.setRemoteDescription({ type: 'offer', sdp: whole(m) });
          line = q.getTransceivers()[0]; line.direction = 'sendrecv'; await line.sender.replaceTrack(track()); await q.setLocalDescription();
          send({ k: 'vo', o: 0, g: no, ...brief(q.localDescription.sdp) }, w); }); return; }
        const q = pc; if (!q || m.g !== no) return;
        if (m.k === 'vo' && !m.o && first()) next(q, () => q.setRemoteDescription({ type: 'answer', sdp: whole(m) }));
        else if (m.k === 'vi' && near(m.a)) next(q, () => q.addIceCandidate({ candidate: `candidate:1 1 udp 2122260223 ${m.a} ${m.p} typ host`,
          sdpMid: '0', sdpMLineIndex: 0 }).catch(() => {}));
      } };
    function fail() { P.cut(); if (!mic && !P.his) return; if (++tries < TRIES) { setTimeout(P.call, 600); return; }
      if (mic && !all().some((p) => p.ok)) off(); tell('목소리를 잇지 못했다. 글로 이야기하자.'); }
    function fresh() {
      P.cut(); const q = pc = new RTCPeerConnection({ iceServers: [] });
      q.onicecandidate = ({ candidate: c }) => { if (c?.candidate && c.type === 'host' && c.protocol === 'udp' && near(c.address))
        send({ k: 'vi', g: no, a: c.address, p: c.port }, w); };
      q.ontrack = (e) => { ear.srcObject = new MediaStream([e.track]); ear.muted = deaf;
        ear.play().catch(() => addEventListener('pointerdown', () => ear.play().catch(() => {}), { once: true })); };
      q.onconnectionstatechange = () => { if (q !== pc) return; if (q.connectionState === 'failed') fail();
        else if (q.connectionState === 'connected') { clearTimeout(late); tries = 0; P.ok = true; } };
      late = setTimeout(() => { if (q === pc) fail(); }, PATIENT); return q;
    }
    const next = (q, f) => { job = job.then(() => (q === pc ? f() : 0)).catch(() => { if (q === pc) fail(); }); };
    return P;
  }
  // 소리 크기를 본다. 들릴 때는 물소리와 음악이 조금 물러선다
  setInterval(() => { const now = performance.now(); for (const p of all()) p.look(now); }, EVERY);
  const reset = () => { hush(); for (const p of all()) p.cut(); peers.clear(); };   // 방을 나가면 늘 꺼진 채로 시작한다
  document.addEventListener('visibilitychange', mute); addEventListener('pagehide', reset);
  return {
    reset, gone, get mic() { return !!mic; }, get his() { return all().some((p) => p.his); }, get deaf() { return deaf; }, get ok() {
      return all().some((p) => p.ok); }, peers,
    get pc() { return all().find((p) => p.pc)?.pc || null; },
    // 새 친구가 왔다. 내 마이크가 켜져 있으면 그 친구에게도 알리고, 나에게도 보인다
    came(w) { peers.get(w)?.cut(); peers.delete(w); if (!mic) return; send({ k: 'v', m: 1 }, w); peer(w).call(); tell('새로 온 친구도 내 목소리를 듣는다.'); },
    can: () => !!navigator.mediaDevices?.getUserMedia && !!window.RTCPeerConnection,
    heard: () => all().some((p) => performance.now() - p.loud < 700), said: () => performance.now() - mine < 400,
    deafen(v) { deaf = v; for (const p of all()) p.mute(v); },
    async flip() {   // 켜기와 끄기. 끄면 마이크를 바로 놓는다
      if (mic) { off(); return; } if (!this.can()) { tell('이 주소에서는 듣기만 된다. 인터넷에 올린 판에서 들어오면 말할 수 있다.'); return; }
      const n = ++asking; let got = null; try { got = await navigator.mediaDevices.getUserMedia(WANT); } catch { /* 거절했거나 마이크가 없다 */ }
      if (n !== asking) { got?.getTracks().forEach((q) => q.stop()); return; }
      if (!got) { tell('마이크를 쓸 수 없다. 놀이와 글은 그대로 된다.'); return; }
      mic = got; mute(); track().onended = () => { if (mic === got) off(); }; send({ k: 'v', m: 1 });
      for (const w of others()) { const p = peer(w); p.again(); if (p.pc) p.swap(); else p.call(); }
    },
    hear(m) { if (others().includes(m.w)) peer(m.w).hear(m); },
  };
}
