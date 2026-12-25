// 박스 언어(systheme PRIMITIVES.md 와 같은 말). 보이는 박스는 둘 중 하나다:
//  Surface — 흐름 안에 붙어 자리를 차지한다(섹션·카드·이어 붙인 띠). 옆·아래 것을 민다
//  Panel   — 겹쳐 뜬다. 자리를 차지하지 않고 앵커(useAnchored·Float)나 부모 층 기준으로 놓인다
// Vue(Surface.vue·Panel.vue)와 React(react/Box.tsx)가 같은 이름·변형·클래스를 쓴다
import type { GlassKind } from './glass/recipe';

export type SurfaceKind = 'section' | 'connected';
export type SurfaceTone = 'default' | 'subtle' | 'inverse';
/** 떠 있는 부품의 재질(Material.vue). glass 는 부품마다 정한 유리, 나머지는 유리 재질의 이름(glass/recipe.ts) */
export type MaterialKind = 'solid' | 'glass' | GlassKind;
export const isGlass = (material: MaterialKind): boolean => material !== 'solid';
/** material 이 거는 유리. glass 는 그 부품의 유리(own)를 쓰고, solid 는 null */
export const glassKindOf = (material: MaterialKind, own: GlassKind = 'dense'): GlassKind | null => (material === 'solid' ? null : material === 'glass' ? own : material);
/** 유리의 클래스. 뒤가 또렷이 비치는 재질(mat-thin)은 굴절을 걸지 못할 때도 옅은 바탕을 쓴다 */
const THIN: readonly GlassKind[] = ['clear', 'smoke', 'bubble'];
export const matClass = (kind: GlassKind | null, lensed: boolean): string => (kind ? ['mat-glass', THIN.includes(kind) && 'mat-thin', lensed && 'lensed'].filter(Boolean).join(' ') : '');
export type PanelAppearance = 'solid' | 'glass';
export type PanelShape = 'overlay' | 'list' | 'compact' | 'dialog' | 'pill';

export const surfaceClass = (kind: SurfaceKind = 'section', tone: SurfaceTone = 'default') => `surface surface-${kind}${tone === 'default' ? '' : ` surface-${tone}`}`;
export const panelClass = (appearance: PanelAppearance = 'solid', shape: PanelShape = 'overlay') => `panel panel-${appearance} panel-${shape}`;
