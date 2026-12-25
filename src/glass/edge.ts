// 둥근 네모(w × h, 모서리 r)의 한 점: d 는 가장자리까지의 거리(안쪽이 음수), nx · ny 는 바깥쪽 법선.
// 부품의 유리(lens.ts)와 앱의 웹 렌즈(ui/src/glassLens.ts)가 함께 쓴다
export function boxEdge(w: number, h: number, r: number, x: number, y: number): { d: number; nx: number; ny: number } {
  const [fx, fy] = [x - w / 2, y - h / 2];
  const [ox, oy] = [Math.abs(fx) - w / 2 + r, Math.abs(fy) - h / 2 + r];
  if (ox > 0 && oy > 0) {
    const l = Math.hypot(ox, oy);
    return { d: l - r, nx: (ox / l) * Math.sign(fx), ny: (oy / l) * Math.sign(fy) };
  }
  const d = Math.max(ox, oy) - r;
  return ox > oy ? { d, nx: Math.sign(fx), ny: 0 } : { d, nx: 0, ny: Math.sign(fy) };
}
