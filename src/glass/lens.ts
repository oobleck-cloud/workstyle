// 유리의 광학: 뒤가 어디서 비쳐 오는지(굴절)와 유리 위에 도는 빛(광택)을 칸마다 셈한다. 그리지 않는다.
// 유리 한 장은 Optics 다. 재질 다섯(recipe.ts)은 여기의 materialOptics 이고, 다른 유리(Quidot 의 탑승권 등)는 같은 꼴을 만들어 filter.ts · useLens.ts 에 넘긴다
import { boxEdge } from './edge';
import { recipeAt, type GlassKind, type GlassRecipe } from './recipe';

export type Vec = [number, number];
export const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const bell = (v: number): number => Math.exp(-v * v);

/** 그 자리에 비치는 뒤가 얼마나 떨어진 곳의 것인가(px). sharp 는 덜 흐린 뒤를 쓰는 몫, ca 는 색이 갈라지는 몫 */
export type Bend = { x: number; y: number; sharp: number; ca: number };
/** 유리에서 빛이 도는 자리. 모양이 같으면 빛이 움직여도 그대로라 한 번만 셈한다 */
export type Facet = { x: number; y: number; d: number; nx: number; ny: number };
export type Spot = Pick<Facet, 'x' | 'y' | 'd'>;
export type Rect = [left: number, top: number, right: number, bottom: number];

/** 뒤 위에 얹는 막: 뒤 × keep + 더하는 빛. 셰이더의 덧칠을 차례대로 한 겹으로 접는다 */
export class Film {
  keep = 1;
  rgb = [0, 0, 0];
  scale(m: number): void {
    this.keep *= m;
    this.rgb = this.rgb.map((v) => v * m);
  }
  add(c: readonly number[], m: number): void {
    this.rgb = this.rgb.map((v, i) => v + c[i] * m);
  }
  lay(c: readonly number[], a: number): void {
    this.scale(1 - a);
    this.add(c, a);
  }
  /** [r, g, b, a] 0~1. 빛이 막의 두께를 넘으면 그만큼 두껍게 */
  out(): number[] {
    const a = clamp(Math.max(1 - this.keep, ...this.rgb));
    return a ? [...this.rgb.map((v) => clamp(v / a)), a] : [0, 0, 0, 0];
  }
}
export const WHITE = [1, 1, 1] as const;

export type Optics = {
  /** 광택의 열쇠. 이름이 같으면 크기가 달라도 광택의 식이 같아야 한다 */
  name: string;
  w: number;
  h: number;
  r: number;
  /** 가장자리까지의 거리. 안쪽이 음수 */
  distance(x: number, y: number): number;
  bend(x: number, y: number, d: number): Bend;
  film(f: Film, p: Spot, facing: number): void;
  /** 이 안쪽은 어디나 같다. 셈을 건너뛰는 데 쓴다. bend 는 휘지 않는 안쪽, film 은 광택이 고른 안쪽 */
  calm: { bend: Rect; film: Rect };
  /** 가장자리까지의 거리만으로 광택이 정해지지 않는 유리: full 은 가운데 줄의 광택을 쓰고, edge 는 하나씩 셈한다 */
  patch?(x: number, y: number): 'none' | 'full' | 'edge';
};

/** 바깥쪽 법선 */
export function normal(s: Optics, x: number, y: number): Vec {
  const e = 0.75;
  const nx = s.distance(x + e, y) - s.distance(x - e, y);
  const ny = s.distance(x, y + e) - s.distance(x, y - e);
  const l = Math.max(Math.hypot(nx, ny), 1e-3);
  return [nx / l, ny / l];
}
export function bendAt(s: Optics, x: number, y: number): Bend {
  const d = s.distance(x, y);
  return d > 1 ? { x: 0, y: 0, sharp: 0, ca: 0 } : s.bend(x, y, d);
}
export const facetAt = (s: Optics, x: number, y: number): Facet => {
  const [nx, ny] = normal(s, x, y);
  return { x, y, d: s.distance(x, y), nx, ny };
};
/** 그 자리에 얹을 광택. facing 은 빛을 마주한 만큼(-1~1) */
export function filmAt(s: Optics, p: Spot, facing: number): number[] {
  const cover = smooth(0.5, -0.5, p.d);
  if (!cover) return [0, 0, 0, 0];
  const f = new Film();
  s.film(f, p, facing);
  const c = f.out();
  c[3] *= cover;
  return c;
}
export const facingOf = (p: Facet, light: Vec): number => -(p.nx * light[0] + p.ny * light[1]);
/** 빛이 오는 쪽. x, y 는 가리키는 자리(화면의 0~1) */
export function lightFrom(x: number, y: number): Vec {
  const [a, b] = [0.85 - x, 1.15 - y * 0.7];
  const l = Math.hypot(a, b);
  return [a / l, b / l];
}
/** 아무것도 가리키지 않을 때의 빛 */
export const REST: Vec = [0.55, 0.835];

// ---- 둥근 네모와 재질 ----
export const boxDistance = (w: number, h: number, r: number): Optics['distance'] => {
  const round = Math.min(r, w / 2, h / 2);
  return (x, y) => boxEdge(w, h, round, x, y).d;
};
/** 가장자리에서 26px(모서리가 더 크면 그만큼) 안쪽 */
export function inner(w: number, h: number, r: number, foot = Math.max(26, r)): Rect {
  const edge = Math.max(26, r);
  return [edge, edge, w - edge, h - foot];
}
function materialBend({ w, h, r }: { w: number; h: number; r: number }, { bend, reach }: GlassRecipe): Optics['bend'] {
  // 모서리에서는 반지름의 1.6배인 원을 따라 돌아, 휘는 쪽이 옆면까지 부드럽게 이어진다
  const round = Math.min(r * 1.6, w / 2, h / 2);
  return (x, y, d) => {
    const t = clamp(1 + d / reach);
    const z = (1 - Math.sqrt(1 - t * t)) * bend;
    const { nx, ny } = boxEdge(w, h, round, x, y);
    return { x: -nx * z, y: -ny * z, sharp: 0, ca: 0 };
  };
}
/** 재질의 밝기와 색은 필터가 바꾼다. 여기서는 빛을 마주한 테와 그 안쪽으로 번지는 빛만 더한다 */
const materialFilm = ({ rim, underside }: GlassRecipe): Optics['film'] => (f, p, facing) => {
  const lit = rim * facing * facing * (facing > 0 ? 1 : underside);
  f.add(WHITE, lit * (0.8 * bell((p.d + 0.6) / 0.7) + 0.2 * clamp(1 + p.d / 9)));
};
export function materialOptics(kind: GlassKind, w: number, h: number, r: number): Optics & { recipe: GlassRecipe } {
  const recipe = recipeAt(kind, Math.min(w, h));
  const calm = inner(w, h, r);
  return { name: kind, w, h, r, recipe, distance: boxDistance(w, h, r), bend: materialBend({ w, h, r }, recipe), film: materialFilm(recipe), calm: { bend: calm, film: calm } };
}
