// 여행지마다 다른 미끼의 그림: 새우, 생선 토막, 반죽, 알. 둘째 칸 단추에 얹는다
const INK = '#14100f';
const KIND = { tumen: 'roe', medi: 'prawn', ness: 'cut', mekong: 'dough', nile: 'dough', titicaca: 'prawn', coral: 'whole', amazon: 'cut', baikal: 'prawn',
  bering: 'cut', missi: 'cut' };
// 100칸 안의 [길, 색, 선 굵기(없으면 칠한다)]
const ART = {
  prawn: [['M30 78L14 92M40 82L32 98M52 82L50 98M64 76L68 92',
    '#b8533a', 5], ['M16 62Q10 26 44 16Q84 8 90 44Q92 66 74 78L66 68Q76 58 72 46Q66 32 46 36Q34 40 36 62Q28 74 16 62z', '#f08a64'],
    ['M74 78L92 84L86 96L70 88L58 98L56 84L66 68z', '#d9623f'], ['M34 24L42 38M52 15L54 34M72 18L66 36M88 38L72 46M90 58L74 58', '#a8442c', 4],
    ['M20 44Q4 30 8 8M28 32Q20 18 26 4', '#d9623f', 4], ['M20 52a4 5 0 1 0 8 0a4 5 0 1 0-8 0z', INK]],
  cut: [['M14 34Q30 10 62 16Q92 24 90 54Q84 86 50 86Q16 84 12 58z', '#8fa6b4'], ['M20 46Q34 26 60 30Q80 36 78 56Q72 76 48 76Q24 74 20 60z', '#f0a48c'],
    ['M30 52Q48 38 70 48M30 64Q48 52 70 62', '#fbd6c4', 4], ['M42 54a7 7 0 1 0 14 0a7 7 0 1 0-14 0z', '#fff1e2'], ['M24 26Q46 14 72 24', '#dfe9ee', 4]],
  whole: [['M70 50L96 28L90 50L96 74z', '#7fb4c8'], ['M4 52Q28 22 74 48L74 54Q30 84 4 52z', '#8cc3d6'], ['M10 56Q36 76 72 54Q40 62 10 56z', '#e6eef0'],
    ['M30 38L34 48M42 36L46 48M54 40L56 48', '#23414e', 5], ['M14 50a4 4 0 1 0 8 0a4 4 0 1 0-8 0z', INK]],
  dough: [['M12 62Q8 30 40 22Q50 12 66 24Q94 32 90 62Q86 88 50 88Q14 88 12 62z', '#ecd9ae'], ['M28 44Q38 32 54 36M62 40Q74 46 76 58M34 66Q48 74 62 68',
    '#b99a62', 4], ['M30 34Q40 26 48 30', '#fff6dc', 4]],
  roe: [[24, 62], [46, 74], [70, 66], [34, 38], [58, 44], [80, 42], [56, 20]].map(([x, y]) => [`M${x - 16} ${y}a16 16 0 1 0 32 0a16 16 0 1 0-32 0z`,
    '#f0743a']),
};
ART.roe.push(['M18 56L22 54M40 68L44 66M64 60L68 58M28 32L32 30M52 38L56 36M74 36L78 34M50 14L54 12', '#ffe0b8', 6]);
let shown = '';
export function lureOn(el, place) {
  const n = KIND[place?.id] || ''; if (n === shown) return;
  shown = n; if (!n) { el.style.removeProperty('--lure'); return; }
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 96; g.scale(0.9, 0.9); g.translate(3, 3);
    g.lineJoin = g.lineCap = 'round';
  for (const [d, color, line] of ART[n]) {
    const p = new Path2D(d);
    if (line) { g.lineWidth = line; g.strokeStyle = color; g.stroke(p); continue; }
    g.lineWidth = 9; g.strokeStyle = INK; g.stroke(p); g.fillStyle = color; g.fill(p);
  }
  el.style.setProperty('--lure', 'url(' + c.toDataURL() + ')');
}
