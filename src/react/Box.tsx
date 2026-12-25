/** @jsxRuntime automatic @jsxImportSource react */
// 박스 언어(../box.ts): Surface(흐름 안, 자리를 차지) · Panel(겹쳐 뜸, 자리를 차지하지 않음). Vue 의 Surface.vue·Panel.vue 와 이름·변형·클래스가 같다.
// Panel 은 겉모습(material × shape)만 정한다. 앵커에 붙여 띄우려면 Float 안에 두거나 부모 층(position)에 둔다.
import { createElement, forwardRef, type HTMLAttributes } from 'react';
import { cx } from './cx';
import { Material, ws } from './Material';
import { panelClass, surfaceClass, type MaterialKind, type PanelShape, type SurfaceKind, type SurfaceTone } from '../box';

export type SurfaceProps = HTMLAttributes<HTMLElement> & { kind?: SurfaceKind; tone?: SurfaceTone; as?: keyof HTMLElementTagNameMap };
export const Surface = forwardRef<HTMLElement, SurfaceProps>(function Surface({ kind, tone, as = 'div', className, ...rest }, ref) {
  return createElement(as, { ref, className: cx(ws(surfaceClass(kind, tone)), className), ...rest });
});

export type PanelProps = HTMLAttributes<HTMLElement> & { material?: MaterialKind; shape?: PanelShape; as?: keyof HTMLElementTagNameMap };
export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel({ shape, className, ...rest }, ref) {
  return <Material ref={ref} className={cx(ws(panelClass('solid', shape)), className)} {...rest} />;
});
