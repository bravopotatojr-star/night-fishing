// 오늘 밤의 달: 날짜로 차고 기운 모양을, 사는 곳으로 기울기를 셈한다. 위치는 묻지 않고 기기의 시간대로 짐작하며 어디로도 보내지 않는다
const R = Math.PI / 180, sin = (d) => Math.sin(d * R), cos = (d) => Math.cos(d * R), DAY = 86400000;
// 시간대 이름 → [위도, 경도]. 없으면 시차로 경도를, 지역 이름으로 남북을 짐작한다
const PLACE = {
  'Asia/Seoul': [37.5, 127], 'Asia/Tokyo': [35.7, 139.7], 'Asia/Shanghai': [31.2, 121.5], 'Asia/Taipei': [25, 121.5], 'Asia/Hong_Kong': [22.3, 114.2],
  'Asia/Bangkok': [13.8, 100.5], 'Asia/Ho_Chi_Minh': [10.8, 106.7], 'Asia/Saigon': [10.8, 106.7], 'Asia/Manila': [14.6, 121], 'Asia/Singapore': [1.3, 103.8],
  'Asia/Jakarta': [-6.2, 106.8], 'Asia/Kolkata': [22.6, 88.4], 'Asia/Calcutta': [22.6, 88.4], 'Asia/Dubai': [25.2, 55.3], 'Europe/London': [51.5, 0],
  'Europe/Paris': [48.9, 2.4], 'Europe/Berlin': [52.5, 13.4], 'Europe/Madrid': [40.4, -3.7], 'Europe/Rome': [41.9, 12.5], 'Europe/Moscow': [55.8, 37.6],
  'America/New_York': [40.7, -74], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105], 'America/Los_Angeles': [34, -118.2],
  'America/Mexico_City': [19.4, -99.1], 'America/Bogota': [4.7, -74.1], 'America/Lima': [-12, -77], 'America/Sao_Paulo': [-23.5, -46.6],
  'America/Argentina/Buenos_Aires': [-34.6, -58.4], 'America/Buenos_Aires': [-34.6, -58.4], 'America/Santiago': [-33.4, -70.7],
  'Africa/Cairo': [30, 31.2], 'Africa/Lagos': [6.5, 3.4], 'Africa/Nairobi': [-1.3, 36.8], 'Africa/Johannesburg': [-26.2, 28],
  'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145], 'Australia/Perth': [-32, 115.9], 'Pacific/Auckland': [-36.8, 174.8],
  'Pacific/Honolulu': [21.3, -157.9],
};
export function placeOf(zone, offset) {
  return PLACE[zone] || [/^(Australia|Antarctica)|Auckland|Fiji|Harare|Maputo|Windhoek|Montevideo|Asuncion|La_Paz/.test(zone) ? -30 : 38, -offset / 4];
}
const toSky = (lon, lat) => {   // 황도 좌표를 적도 좌표로
  const e = 23.439, dec = Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / R;
  return [Math.atan2(sin(lon) * cos(e) - Math.tan(lat * R) * sin(e), cos(lon)) / R, dec];
};
// lit 밝은 넓이(0~1), grow 차는 중인가, turn 밝은 쪽이 화면에서 향하는 방향(라디안, 0이면 오른쪽)
export function moonAt(ms, [lat, lon]) {
  const d = ms / DAY - 10957.5, m = 357.529 + 0.98560028 * d, sunLon = 280.459 + 0.98564736 * d + 1.915 * sin(m) + 0.02 * sin(2 * m);
  const L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, D = 297.85 + 12.190749 * d;
  const lonM = L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(m) - 0.114 * sin(2 * F);
  const latM = 5.128 * sin(F) + 0.281 * sin(M + F) + 0.278 * sin(M - F) + 0.173 * sin(2 * D - F);
  const [sa, sd] = toSky(sunLon, 0), [ma, md] = toSky(lonM, latM), gap = ((lonM - sunLon) % 360 + 360) % 360;
  const lit = (1 - cos(latM) * cos(gap)) / 2;
  const limb = Math.atan2(cos(sd) * sin(sa - ma), sin(sd) * cos(md) - cos(sd) * sin(md) * cos(sa - ma)) / R;
  // 그때 달이 땅 아래 있으면 가장 가까운 뜨고 지는 때의 모습으로 본다
  const edge = Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat * R) * Math.tan(md * R)))) / R * 0.95;
  const hour = (((280.461 + 360.98564737 * d + lon - ma) % 360) + 540) % 360 - 180, H = Math.max(-edge, Math.min(edge, hour));
  const up = Math.atan2(sin(H), Math.tan(lat * R) * cos(md) - sin(md) * cos(H)) / R, a = limb - up;
  return { lit, grow: gap < 180, gap, turn: Math.atan2(-cos(a), -sin(a)) };
}
// 그날 밤 아홉 시. 새벽 여섯 시 전이면 아직 어젯밤이다
export function tonight(now) { const t = new Date(now); if (t.getHours() < 6) t.setDate(t.getDate() - 1); t.setHours(21, 0, 0, 0); return t; }
// 며칠째 밤인가. 물때(next.js)가 날마다 바뀌는 셈의 밑수다
export const realNight = () => tonight(pin?.date || Date.now()), nightNo = () => Math.floor(realNight().getTime() / DAY);
let pin = null, kept = null, when = -1;
export function pinMoon(date, place) { pin = { date: date ? new Date(`${date}T12:00:00`) : null, place: place ? place.split(',').map(Number) : null };
  kept = null; }   // 시험할 때만
export function theMoon() {
  const now = Date.now(), t = Math.floor(now / 60000);
  if (kept && t === when) return kept;
  const night = tonight(pin?.date || now); let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* 시간대를 모르면 시차만 쓴다 */ }
  when = t; kept = moonAt(night.getTime(), pin?.place || placeOf(zone, night.getTimezoneOffset()));
  return kept;
}
// 달빛의 세기: 보름이면 1, 그믐이면 희미하다
export const moonlight = () => 0.22 + 0.78 * theMoon().lit;
// 달빛의 명암: 점마다 공의 기울기를 셈해 해와 마주 본 만큼만 밝힌다. 어두운 쪽은 거의 비쳐 하늘이 그대로 보인다(지구에서 되비친 빛만 조금)
// 달 모양이 바뀔 때만 한 번 만든다. 돌려주는 것은 불투명도만 있는 그림이라 어떤 달 그림에도 겹쳐 쓴다
let mask = null, maskKey = '';
export function moonMask(size = 192) {
  const { lit, turn } = theMoon(), key = [size, lit, turn].join(); if (key === maskKey) return mask; maskKey = key;
  mask ??= document.createElement('canvas'); mask.width = mask.height = size;
  const g = mask.getContext('2d'), P = g.createImageData(size, size), d = P.data, r = size / 2, a = Math.acos(Math.max(-1, Math.min(1, 2 * lit - 1)));
  const sx = Math.sin(a) * Math.cos(turn), sy = Math.sin(a) * Math.sin(turn), sz = Math.cos(a);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i + 0.5 - r) / r, y = (j + 0.5 - r) / r, q = x * x + y * y, e = Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * r + 0.5)); if (!e) continue;
    const c = x * sx + y * sy + Math.sqrt(Math.max(0, 1 - q)) * sz, t = Math.max(0, Math.min(1, (c + 0.1) / 0.3)), s = t * t * (3 - 2 * t);
    d[(j * size + i) * 4 + 3] = 255 * e * (0.05 + 0.95 * s);
  }
  g.putImageData(P, 0, 0); return mask;
}
