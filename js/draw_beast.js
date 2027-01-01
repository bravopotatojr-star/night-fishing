// 괴담이 없는 곳에서 줄에 걸린 짐승이 머리를 내밀고 나를 보는 모습과, 풀어 주느라 엉킨 줄
import { put, wide } from './art.js';
import { glow } from './shapes.js';

// [그림, 높이, 물 위로 나온 몫, 오른쪽으로 비키는 몫]
const LOOK = { otter: ['otter', 96, 0.56, 0.1], turtle: ['turtle', 84, 0.74, 0.1], softshell: ['softshell', 78, 0.72, 0.16],
  grebe: ['grebe', 74, 0.84, 0.06], nerpa: ['bk_head', 50, 0.86, 0], furseal: ['furseal', 96, 0.94, 0] };
// up은 떠오른 정도(0이면 물속), ice면 얼음 구멍이라 물결이 좁다
export function beast(g, id, x, y, k, time, up = 1, ice = false) {
  const [n, h, out, side] = LOOK[id] || LOOK.nerpa, H = h * k, l = H * wide(n), bob = Math.sin(time * 1.7) * 2 * k, low = (1 - up) * H * out + bob,
    X = x + l * side, wave = (v) => y + Math.sin(v / 9 / k + time * 2) * 1.6 * k, lean = Math.sin(time * 1.1) * 0.03;
  glow(g, x, y - H * 0.3, H * 1.1, '200,230,235', 0.2 * up);
  g.save(); g.beginPath(); g.moveTo(X - l, y - H * 2); g.lineTo(X + l, y - H * 2);   // 물 위
  for (let v = X + l; v > X - l; v -= 6 * k) g.lineTo(v, wave(v)); g.closePath(); g.clip();
  put(g, n, X, y + H * (1 - out) + low, H, { rot: lean }); g.restore();
  g.save(); g.beginPath(); g.rect(X - l, y, l * 2, H); g.clip();   // 물속에 잠긴 몸과 비친 모습
  put(g, n, X, y + H * (1 - out) + low, H, { rot: lean, a: 0.22 * up }); put(g, n, X, y, H * 0.5, { ay: out, sy: -1, a: 0.14 * up }); g.restore();
  g.lineWidth = 1.8 * k;
  for (let i = 0; i < 3; i++) { const q = (time * 0.5 + i / 3) % 1; g.strokeStyle = `rgba(214,234,242,${0.5 * (1 - q) * up})`; g.beginPath();
    g.ellipse(x + l * side * 0.6, y + k, (ice ? 0.3 + q * 0.2 : 0.42 + q * 0.5) * l, (ice ? 3 + q * 3 : 5 + q * 9) * k, 0, 0, 7); g.stroke(); }
}
// 풀어 주느라 엉킨 줄 뭉치
export const tangle = (g, x, y, k) => put(g, 'tangle', x, y + 3 * k, 25 * k);
