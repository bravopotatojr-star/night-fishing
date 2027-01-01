// 첫 화면의 이름표: 썩은 나무 기둥을 못질해 만든 글자 '밤낚시'. 그림이 오면 만들어 CSS에 넘긴다(--logo)
import { put, ready, wide } from './art.js';

// 글자마다 막대의 시작과 끝 [x0, y0, x1, y1]. 한 글자는 100칸, 뒤의 것이 위에 온다
const LETTERS = [
  [0, [[14, 27, 45, 27], [14, 47, 47, 46], [12, 4, 13, 54], [47, 5, 46, 53], [72, 28, 95, 27], [72, 1, 72, 57], [20, 66, 76, 65], [20, 98, 78, 97],
    [21, 62, 21, 101], [76, 61, 75, 101]]],
  [104, [[12, 46, 54, 41], [13, 4, 13, 50], [72, 28, 95, 26], [72, 1, 72, 57], [12, 66, 42, 66], [40, 62, 32, 101], [53, 66, 84, 65], [82, 62, 74, 101]]],
  [210, [[34, 40, 58, 82], [33, 9, 8, 84], [80, 0, 79, 90]]],
];
export function paintLogo(g, k) {
  g.save(); g.scale(k, k); g.translate(10, 10);
  g.fillStyle = '#050507'; g.fillRect(21, 66, 55, 31);   // '밤'의 받침 안에는 누가 있다
  for (const x of [34, 50]) {
    g.shadowColor = '#bcd8ff'; g.shadowBlur = 9 * k; g.fillStyle = '#f1f7ff'; g.fillRect(x, 76, 10, 10); g.shadowBlur = 0;
  }
  for (const [left, bars] of LETTERS) bars.forEach(([x0, y0, x1, y1], i) => {
    const l = Math.hypot(x1 - x0, y1 - y0) + 5, rot = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, thick = 18;
    g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 5 * k; g.shadowOffsetY = 2.5 * k;
    put(g, 'post', left + (x0 + x1) / 2, (y0 + y1) / 2, l, { ay: 0.5, rot, sx: thick / (l * wide('post')), flip: i % 2 > 0 });
  });
  g.shadowColor = 'transparent'; g.lineCap = 'round';   // '시'의 끝에는 낚싯바늘이 걸려 있다
  for (const [w, c] of [[5, '#0b0a0d'], [2.4, '#c9d2dc']]) {
    g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(289, 92); g.lineTo(289, 100); g.arc(282, 101, 7, 0, Math.PI * 1.05); g.lineTo(277.5,
      97); g.stroke();
  }
  g.restore();
}
ready.then((ok) => {
  if (!ok) return;
  const c = document.createElement('canvas'); c.width = 960; c.height = 380; paintLogo(c.getContext('2d'), 3);
  c.toBlob((b) => { document.documentElement.style.setProperty('--logo', 'url(' + URL.createObjectURL(b) + ')'); document.body.classList.add('named'); });
});
