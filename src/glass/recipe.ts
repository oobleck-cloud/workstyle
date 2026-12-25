// 유리 재질 다섯의 값(1판). canvas 저장소의 packages/document/src/glass/material/GLASS_MATERIALS_1.ts 의 어두운 모양과 같다.
// 재질의 판은 한 번 내면 고치지 않는다: 값을 바꾸려면 canvas 에 새 판을 더하고 여기도 그 판으로 옮긴다.
// frosted 서리(뒤를 흐린다) · clear 맑은(거의 흐리지 않는 렌즈) · smoke 연기(뒤를 가라앉힌다) · dense 짙은(거의 불투명) · bubble 방울(테만 빛난다)
export const GLASS_KINDS = ['frosted', 'clear', 'smoke', 'dense', 'bubble'] as const;
export type GlassKind = (typeof GLASS_KINDS)[number];

/** 짧은 변의 두 지점과 그때의 값. 사이는 곧게 잇고 밖에서는 멈춘다 */
type Ramp = readonly [from: readonly [side: number, value: number], to: readonly [side: number, value: number]];
export type GlassRecipe = {
  /** 뒤의 흐림(표준 편차, px) */
  blur: number;
  /** 가장자리에서 당겨 오는 거리와, 휘는 띠의 폭(px) */
  bend: number;
  reach: number;
  /** 검정과 흰색이 옮겨 가는 밝기, 채도, 밝은 쪽을 누르는 몫 */
  black: number;
  white: number;
  saturation: number;
  ceiling: number;
  /** 덧칠 [r, g, b, a] */
  fill: readonly number[];
  /** 한 번 더 크게 흐린 뒤(px)와 섞는 몫, 어두운 쪽을 고르는 몫 */
  softBlur: number;
  soft: number;
  darken: number;
  /** 테 빛의 세기와, 빛 반대쪽 테가 되비치는 몫 */
  rim: number;
  underside: number;
};
type Source = Partial<{ [K in keyof GlassRecipe]: K extends 'fill' ? readonly number[] : number | Ramp }>;

const PLAIN: GlassRecipe = { blur: 0, bend: 0, reach: 20, black: 0, white: 1, saturation: 1, ceiling: 1, fill: [0, 0, 0, 0], softBlur: 0, soft: 0, darken: 0, rim: 0, underside: 1 };
const RECIPES: Record<GlassKind, Source> = {
  frosted: { blur: 2.5, bend: [[28, 14], [120, 60]], reach: [[28, 7], [80, 20]], softBlur: 20, soft: 0.6, black: 0.125, white: 1.125, saturation: 1.3, ceiling: [[64, 0.6], [104, 0.35]], darken: 0.9, rim: 0.2 },
  clear: { blur: 0.75, bend: [[28, 18], [92, 60]], reach: [[28, 10], [56, 20]], black: 0.125, white: 1.08, saturation: 1.06, rim: 0.4 },
  smoke: { blur: 1, bend: 60, reach: 20, black: 0.05, white: 0.3, saturation: 0.8, rim: 0.29 },
  dense: { blur: 2.5, bend: [[28, 8.4], [200, 60]], reach: 20, underside: 0, black: 0.1, white: 0.5, saturation: 1.4, fill: [0.15, 0.15, 0.15, 0.75], rim: 0.125 },
  bubble: { bend: 50, reach: 20, rim: 0.88 },
};

function atSide([[fromSide, from], [toSide, to]]: Ramp, side: number): number {
  return from + (to - from) * Math.min(1, Math.max(0, (side - fromSide) / (toSide - fromSide)));
}
/** 짧은 변이 side 인 판의 값 */
export function recipeAt(kind: GlassKind, side: number): GlassRecipe {
  const { fill = PLAIN.fill, ...rest } = RECIPES[kind];
  const sized = Object.entries(rest).map(([k, v]) => [k, typeof v === 'number' ? v : atSide(v, side)]);
  return { ...PLAIN, ...(Object.fromEntries(sized) as Partial<GlassRecipe>), fill };
}

/** 뒤의 밝기 l(0~1)이 유리 너머로 보이는 밝기 */
export const toneOf = (r: GlassRecipe, l: number): number => r.black + (r.white - r.black) * l * (1 - (1 - r.ceiling) * l);
