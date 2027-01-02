// 한 번 그려 두고 다시 쓰는 그림: 안 움직이는 겹과 둥근 빛. 그릴 때마다 새로 셈하지 않는다
const kept = new Map(), orbs = new Map();
// name 자리 이름, key가 달라질 때만 다시 그린다. draw는 (붓, 너비, 높이)를 받아 왼쪽 위를 0으로 그린다
export function keep(name, key, w, h, scale, draw) {
  const old = kept.get(name); if (old?.key === key) return old.cv;
  const cv = old?.cv || document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * scale)); cv.height = Math.max(1, Math.round(h * scale));
  const q = cv.getContext('2d'); q.scale(cv.width / w, cv.height / h); draw(q, w, h); kept.set(name, { key, cv }); return cv;
}
// 둥글게 번지는 빛 하나. rx와 ry로 눕히거나 세운다
export function orb(g, x, y, rx, ry, rgb, a) {
  if (a <= 0.004) return; let cv = orbs.get(rgb);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), l = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    l.addColorStop(0, `rgba(${rgb},1)`); l.addColorStop(0.45, `rgba(${rgb},.36)`); l.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = l;
      q.fillRect(0, 0, 64, 64); orbs.set(rgb, cv); }
  const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, a); g.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = was;
}
