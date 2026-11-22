// 박스 언어(systheme PRIMITIVES.md 와 같은 말). 보이는 박스는 둘 중 하나다:
//  Surface — 흐름 안에 붙어 자리를 차지한다(섹션·카드·이어 붙인 띠). 옆·아래 것을 민다
//  Panel   — 겹쳐 뜬다. 자리를 차지하지 않고 앵커(useAnchored·Float)나 부모 층 기준으로 놓인다
// Vue(Surface.vue·Panel.vue)와 React(react/Box.tsx)가 같은 이름·변형·클래스를 쓴다
export type SurfaceKind = 'section' | 'connected';
export type SurfaceTone = 'default' | 'subtle' | 'inverse';
export type PanelAppearance = 'solid' | 'glass';
export type PanelShape = 'overlay' | 'list' | 'compact' | 'dialog' | 'pill';

export const surfaceClass = (kind: SurfaceKind = 'section', tone: SurfaceTone = 'default') => `surface surface-${kind}${tone === 'default' ? '' : ` surface-${tone}`}`;
export const panelClass = (appearance: PanelAppearance = 'solid', shape: PanelShape = 'overlay') => `panel panel-${appearance} panel-${shape}`;
