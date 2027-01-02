// 묶음 그림(assets/art.webp)에서 조각을 꺼내 그린다. 파일 하나에 여러 장(AVIF)이 이어져 있다: 첫 장은 늘 쓰는 것, 뒤는 세계의 물고기와 곳마다의 장
// 첫 장과 물고기 장이 오면 시작하고(그때까지는 #load가 덮는다), 뒤의 장은 처음 그리려 할 때 푼다. 아직 없는 조각은 그리지 않는다
import { SHEETS, SPOTS } from './atlas.js';
import { PACKS } from './atlas_fish.js';

const pages = new Map(), used = new Map(), asked = new Set(), tones = new Map(), FILE = 'assets/art.webp', KEEP = 4;
const ears = []; let bytes = null, got = 0;
export const share = () => Math.min(1, got / (SHEETS.far[0] + SHEETS.far[1]));   // 시작하는 데 필요한 그림이 얼마나 왔나
export const hear = (fn) => ears.push(fn);   // 장이 하나 풀릴 때마다 그 이름을 알린다
async function unfold(n) {   // n번째 장을 푼다. 곳마다의 물고기(PACKS)는 그곳에 갈 때 따로 받는 작은 파일이다
  const [from, size] = SHEETS[n] || [], r = PACKS[n] && await fetch(`assets/${n}.webp`); if (r && !r.ok) throw new Error(n);
  const b = new Blob([r ? await r.arrayBuffer() : bytes.subarray(from, from + size)], { type: 'image/avif' });
  pages.set(n, await createImageBitmap(b)); used.set(n, performance.now()); for (const fn of ears) fn(n);
  const old = [...pages.keys()].filter((v) => v && v !== 'far' && !PACKS[v]).sort((a, c) => used.get(a) - used.get(c));
  for (const v of old.slice(0, Math.max(0, old.length - KEEP))) {   // 떠나온 곳의 장은 치운다
    pages.get(v).close(); pages.delete(v); asked.delete(v); for (const t of tones.keys()) if (SPOTS[t.split('|')[0]][7] === v) tones.delete(t);
  }
}
// 첫 화면에 쓸 만큼만 먼저 받고, 나머지는 첫 화면이 뜬 뒤에 이어서 받는다. 나눠 줄 줄 모르는 서버면 한 번에 받는다
export const ready = new Promise((done) => {
  (async () => {
    const all = Object.values(SHEETS).reduce((a, [f, l]) => Math.max(a, f + l), 0), need = SHEETS.far[0] + SHEETS.far[1]; bytes = new Uint8Array(all);
      let first = null;
    const more = (v) => { const u = v.subarray(0, all - got); bytes.set(u, got); got += u.length;
      if (!first && got >= need) { asked.add('far'); first = Promise.all([unfold(''), unfold('far')]).then(() => done(true)); } };
    const take = async (to) => {   // got부터 to까지
      const from = got, r = await fetch(FILE, { headers: { Range: `bytes=${from}-${to - 1}` } }); if (!r.ok) throw new Error(FILE);
      const end = r.status === 206 ? to : all; let skip = r.status === 206 ? 0 : from;
      const add = (v) => { const k = Math.min(skip, v.length); skip -= k; if (k < v.length) more(v.subarray(k)); };
      if (!r.body) { add(new Uint8Array(await r.arrayBuffer())); return; }
      for (const q = r.body.getReader(); ;) { const { done: over, value } = await q.read(); if (over) break; add(value);
        if (got >= end) { q.cancel().catch(() => {}); break; } }
    };
    await take(need); await first;
    for (let i = 0; got < all && i < 30; i++) {   // 중간에 끊기면 받은 데서부터 다시
      try { await take(all); } catch { /* 잠깐 뒤에 다시 */ } if (got < all) await new Promise((r) => setTimeout(r, 1000 + i * 500)); }
  })().catch(() => done(false));
});
export const loaded = () => pages.has('');
// 그 장이 있으면 돌려주고, 없으면 풀어 달라고 해 둔다
let miss = 0; export const missed = () => miss;   // 장이 없어 못 그린 횟수. 그리기 앞뒤로 견주면 다시 그릴 것인지 안다
export function page(n = '') {
  const p = pages.get(n); if (p) { used.set(n, performance.now()); return p; } miss++;
  if (bytes && !asked.has(n) && (PACKS[n] || (SHEETS[n] && got >= SHEETS[n][0] + SHEETS[n][1]))) { asked.add(n);
    unfold(n).catch(() => setTimeout(() => asked.delete(n), PACKS[n] ? 3000 : 800)); }   // 풀지 못했으면 잠시 뒤 다시 푼다. 그러지 않으면 말만 나오고 귀신은 안 보인다
  return null;
}
export const waiting = () => [...asked].some((n) => !pages.has(n) && !PACKS[n]);
export const near = (place) => page(`fish_${place}`);   // 그곳의 물고기를 미리 받는다
export const has = (n) => !!SPOTS[n];
export const shown = (n) => !!page(SPOTS[n][7]);   // 그 조각이 든 장이 와 있는가
export const wide = (n) => SPOTS[n][2] / SPOTS[n][3];   // 높이 1일 때의 너비

// 발밑(ax 0.5, ay 1)을 x, y에 두고 높이 h로 그린다. part는 조각 안의 [x, y, 너비, 높이] 비율, tone은 한 가지 색 그림자로 바꿀 색
export function put(g, n, x, y, h, { ax = 0.5, ay = 1, flip = false, rot = 0, a = 1, sx = 1, sy = 1, part = null, tone = null } = {}) {
  const s = SPOTS[n], w = h * s[2] / s[3], sheet = page(s[7]);
  if (a <= 0) return;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(flip ? -sx : sx, sy); g.globalAlpha *= a;
  if (sheet) {
    const [px, py, pw, ph] = part || [0, 0, 1, 1], [im, ox, oy] = tone ? [shadowOf(n, tone), 0, 0] : [sheet, s[0], s[1]];
    g.drawImage(im, ox + px * s[2], oy + py * s[3], pw * s[2], ph * s[3], (px - ax) * w, (py - ay) * h, pw * w, ph * h);
  }
  g.restore();
}
// 한 가지 색으로 칠한 조각. 만들어 두고 다시 쓴다. tone이 함수면 점마다의 색을 바꿔 칠한다
function shadowOf(n, tone) {
  const key = `${n}|${tone.name || tone}`;
  if (!tones.has(key)) {
    const s = SPOTS[n], c = document.createElement('canvas'), q = c.getContext('2d');
    c.width = s[2]; c.height = s[3]; q.drawImage(page(s[7]), s[0], s[1], s[2], s[3], 0, 0, s[2], s[3]);
    if (tone.call) { const d = q.getImageData(0, 0, s[2], s[3]); tone(d.data); q.putImageData(d, 0, 0); }
    else { q.globalCompositeOperation = 'source-in'; q.fillStyle = tone; q.fillRect(0, 0, s[2], s[3]); } tones.set(key, c);
  }
  return tones.get(key);
}
// 헤엄: 머리(왼쪽)는 가만히, 꼬리로 갈수록 크게 물결친다. x, y는 몸의 가운데
let pool = null;
export function swim(g, n, x, y, w, wag, o = {}) {
  const s = SPOTS[n]; if (g.globalAlpha > 0.99 || !page(s[7])) { slices(g, n, x, y, w, wag, o); return; }
  // 비치는 몸은 따로 그려 한 번에 얹는다. 조각이 겹친 줄이 보이지 않는다
  const W = Math.min(900, Math.ceil(w)), H = Math.ceil(W * s[3] / s[2] * 1.5); pool ??= document.createElement('canvas');
  pool.width = W; pool.height = H; slices(pool.getContext('2d'), n, W / 2, H / 2, W, wag, o);
    g.drawImage(pool, x - w / 2, y - H * w / W / 2, w, H * w / W);
}
function slices(g, n, x, y, w, wag, { tone = null, amp = 0.05, cuts = Math.max(9, Math.min(70, Math.ceil(w / 4))) }) {
  const s = SPOTS[n], h = w * s[3] / s[2], sheet = page(s[7]);
  if (!sheet) return;
  const [im, ox, oy] = tone ? [shadowOf(n, tone), 0, 0] : [sheet, s[0], s[1]];
  if (!wag) { g.drawImage(im, ox, oy, s[2], s[3], x - w / 2, y - h / 2, w, h); return; }
  for (let i = 0; i < cuts; i++) {
    const t = (i + 0.5) / cuts, off = Math.sin(wag - t * 2.6) * amp * w * t * t, step = s[2] / cuts, more = i < cuts - 1 ? 1 : 0;
    g.drawImage(im, ox + i * step, oy, step + more, s[3], x - w / 2 + i * w / cuts, y - h / 2 + off, w / cuts + more * (w / s[2]), h);
  }
}
// 배경: 비율을 지키며 칸을 꽉 채운다. fx, fy는 남는 쪽을 어디서 자를지(0~1)
export function cover(g, n, x, y, w, h, fx = 0.5, fy = 1, zoom = 1) {
  const s = SPOTS[n], sheet = page(s[7]);
  if (!sheet) { g.fillStyle = `rgb(${s[4]},${s[5]},${s[6]})`; g.fillRect(x, y, w, h); return; }
  const k = Math.max(w / s[2], h / s[3]) * zoom, sw = w / k, sh = h / k;
  g.drawImage(sheet, s[0] + 0.5 + (s[2] - 1 - sw) * fx, s[1] + 0.5 + (s[3] - 1 - sh) * fy, Math.min(sw, s[2] - 1), Math.min(sh, s[3] - 1), x, y, w, h);
}
// 옆으로 이어 까는 띠. 하나 걸러 뒤집어 이음새를 감춘다. from은 첫 장의 왼쪽
export function strip(g, n, from, y, w, h, left, right) {
  const s = SPOTS[n], sheet = page(s[7]);
  if (!sheet) { g.fillStyle = `rgb(${s[4]},${s[5]},${s[6]})`; g.fillRect(left, y, right - left, h); return; }
  for (let i = Math.floor((left - from) / w); from + i * w < right; i++) {
    g.save(); g.translate(from + (i + 0.5) * w, y); g.scale(i % 2 ? -1 : 1, 1);
    g.drawImage(sheet, s[0] + 1, s[1] + 1, s[2] - 2, s[3] - 2, -w / 2 - 0.5, 0, w + 1, h); g.restore();
  }
}
// 단추와 창의 겉모습: 조각을 잘라 CSS가 쓸 그림으로 넘긴다. 다 입혀지면 dressed가 끝난다
const DRESS = ['panel', 'plank', 'disc', 'worm', 'berry', 'firefly', 'redbean', 'dough'];
const dress = (n) => new Promise((done) => {
  const s = SPOTS[n], c = document.createElement('canvas'); c.width = s[2]; c.height = s[3];
  c.getContext('2d').drawImage(page(s[7]), s[0], s[1], s[2], s[3], 0, 0, s[2], s[3]);
  c.toBlob((b) => {
    const u = URL.createObjectURL(b), im = new Image(); document.documentElement.style.setProperty('--' + n, 'url(' + u + ')');
    document.body.classList.add('drawn'); im.onload = im.onerror = () => done(true); im.src = u;
  });
});
export const dressed = ready.then((ok) => ok && Promise.all(DRESS.map(dress)));
