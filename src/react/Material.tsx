/** @jsxRuntime automatic @jsxImportSource react */
// 떠 있는 부품의 재질(Material.vue 와 같은 규칙): solid 는 부품이 제 바탕을 칠하고, 나머지는 뒤를 꺾는 유리를 건다(../glass/attach.ts).
import { createElement, forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from './cx';
import { glassKindOf, matClass, type MaterialKind } from '../box';
import { attachGlass } from '../glass/attach';
import { materialGlass } from '../glass/filter';
import type { GlassKind } from '../glass/recipe';

/** 킷의 클래스 이름에 ws- 를 붙인다(ws.css) */
export const ws = (cls: string): string => cls.split(' ').filter(Boolean).map((c) => `ws-${c}`).join(' ');

export type MaterialProps = HTMLAttributes<HTMLElement> & { material?: MaterialKind; as?: keyof HTMLElementTagNameMap; glass?: GlassKind };
export const Material = forwardRef<HTMLElement, MaterialProps>(function Material({ material = 'glass', as = 'div', glass = 'dense', className, style, children, ...rest }, ref) {
  const box = useRef<HTMLElement | null>(null);
  const film = useRef<HTMLCanvasElement | null>(null);
  const [lens, setLens] = useState('');
  const kind = glassKindOf(material, glass);
  useImperativeHandle(ref, () => box.current as HTMLElement, [as]);
  useLayoutEffect(() => {
    if (!kind || !box.current || !film.current) return;
    const off = attachGlass(box.current, film.current, materialGlass(kind), (now) => setLens(now.lens));
    return () => {
      off();
      setLens('');
    };
  }, [kind, as]);
  const worn = lens ? ({ ...style, '--mat-lens': lens } as CSSProperties) : style;
  return createElement(as, { ref: box, className: cx(ws(matClass(kind, !!lens)), className), style: worn, ...rest }, kind && <canvas ref={film} className="ws-mat-film" aria-hidden="true" />, children);
});
