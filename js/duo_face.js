// 친구에게 보내는 그림 다섯: 엄지척, 엄지 아래, 웃음, 깜짝 놀람, 자랑. 어느 기기에서나 같은 그림이 보인다
const INK = "stroke='#17100c' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round'", THIN = "stroke-width='1.600' stroke-linecap='round'";
const way = (d, more) => `<path d='${d}' ${more}/>`, dot = (x, y, r, more = '') => `<circle cx='${x}' cy='${y}' r='${r}' ${more}/>`;
const hand = (cuff) => `<g fill='#ffcf7a' ${INK}>${way('M3 15h6v13H3z', `fill='${cuff}'`)}${
  way('M9 16c4-2 5-6 5-11 0-3 5-3 5 1 0 3-1 5-1.500 7H27c3 0 3 4 1 4.500 2 1 1 4-1 4.200 1.500 1 .5 3.500-1.500 3.600 1 1.400 0 2.700-2 2.700H14l-5-2z',
    '')}</g>`;
const head = (on, skin) => dot(16, 16.5, 13, `fill='${skin}' ${INK}`) + on;
const STAR = "fill='#fffbe0' stroke='#17100c' stroke-width='1.200'", LINE = `fill='none' ${INK}`, EYE = `fill='#fff' ${INK}`;
const ART = [hand('#4f8f92'), `<g transform='matrix(1 0 0 -1 0 32)'>${hand('#c4604a')}</g>`,
  // 웃음: 눈을 꼭 감고 입을 크게 벌렸다. 눈물이 한 방울
  head(way('M7.500 14l4-2.500 2 3M24.500 14l-4-2.500-2 3', LINE) + way('M8.500 18h15c0 6-3 8.500-7.500 8.500S8.500 24 8.500 18z', `fill='#5a1f1c' ${INK}`)
    + way('M12 24.500c2-2 6-2 8 0-2 2-6 2-8 0z', "fill='#f08a7a'") + way('M26.500 14c3 3 2 5 .5 5s-2.500-2-.5-5z',
      "fill='#d8f2ff' stroke='#17100c'"), '#ffcf5a'),
  // 깜짝: 눈이 커지고 입이 동그랗다. 얼굴이 파랗게 질렸다
  head([11, 21].map((x) => dot(x, 13.5, 3.8, EYE) + dot(x, 13.8, 1.3)).join('')
    + `<ellipse cx='16' cy='23' rx='3' ry='4' fill='#2a1430' ${INK}/>`, '#8fc4ea'),
  // 자랑: 눈을 내리깔고 한쪽 입꼬리를 올렸다. 옆에서 별이 반짝인다
  head(way('M7 12.500l7 1.500M18 14l7-1.500', LINE) + dot(11.5, 15.6, 1.5) + dot(21, 15.6,
    1.5) + way('M9.500 20c4 3.500 10 3 13.500-2-.5 6-4 8-7.500 7.500s-5.500-2.500-6-5.500z', EYE)
    + way('M7 18.500h2M24 18.500h1', `stroke='#f0886a' ${THIN}`) + way('M26 1l1.300 3.700L31 6l-3.700 1.300L26 11l-1.300-3.700L21 6l3.700-1.300z',
      STAR), '#ffc94f')];
export const FACES = ART.map((s) => `url("data:image/svg+xml,${
  encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'>${s}</svg>`)}")`);
