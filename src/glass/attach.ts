// 요소에 유리를 건다: 뒤를 꺾는 필터와, 가리키는 쪽에서 빛이 오는 광택. 화면 틀을 모른다(Vue 는 useLens.ts, React 는 react/Material.tsx 가 감싼다).
// SVG 필터를 backdrop-filter 에 쓰는 것은 Chromium 뿐이다. 다른 브라우저 · 「투명도 줄이기」 · 「대비 높이기」에서는 걸지 않고 토큰의 불투명한 바탕을 쓴다
import { filmPainter, lensFilter, type Glass, type GlassMaker } from './filter';
import { REST, lightFrom, type Vec } from './lens';

const asks = (q: string): boolean => matchMedia(q).matches;
export function clearGlass(): boolean {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
  return !!brands?.some((b) => b.brand === 'Chromium') && !asks('(prefers-reduced-transparency: reduce)') && !asks('(prefers-contrast: more)');
}

// ---- 빛. 화면에 하나이고 모든 유리가 함께 쓴다 ----
type Lit = (light: Vec) => void;
const lit = new Set<Lit>();
let light = REST;
let shown = REST;
let frame = 0;
/** 이보다 적게(약 1.5도) 돌면 눈에 띄지 않아 다시 그리지 않는다 */
const SAME = Math.cos(0.026);
function aim(e: PointerEvent): void {
  light = lightFrom(e.clientX / innerWidth, e.clientY / innerHeight);
  if (light[0] * shown[0] + light[1] * shown[1] > SAME) return;
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    shown = light;
    for (const paint of lit) paint(light);
  });
}
function follow(paint: Lit): () => void {
  if (!lit.size && !asks('(prefers-reduced-motion: reduce)')) addEventListener('pointermove', aim, { passive: true });
  lit.add(paint);
  paint(shown);
  return () => {
    lit.delete(paint);
    if (!lit.size) removeEventListener('pointermove', aim);
  };
}

let defs: Element | null = null;
function shelf(): Element {
  if (defs?.isConnected) return defs;
  defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.setAttribute('style', 'position:absolute;width:0;height:0');
  document.body.append(defs);
  return defs;
}

/** 지금 걸린 유리: lens 는 backdrop-filter 값, glass 는 그 모양 */
export type Worn = { lens: string; glass: Glass };
/** box 에 유리를 걸고 크기를 따라간다. film 은 그 안을 덮는 캔버스. 걸 때마다 worn 을 부른다. 돌려주는 함수가 걷는다 */
export function attachGlass(box: HTMLElement, film: HTMLCanvasElement, make: GlassMaker, worn: (now: Worn) => void): () => void {
  if (!clearGlass()) return () => {};
  let now: Glass | null = null;
  let drop: (() => void)[] = [];
  const clear = (): void => drop.splice(0).forEach((f) => f());
  function fit(): void {
    const [w, h] = [box.offsetWidth, box.offsetHeight];
    if (!w || (w === now?.w && h === now.h)) return;
    const glass = make(w, h, parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0);
    const [filter, paint] = [lensFilter(glass), filmPainter(glass, film)];
    if (!filter || !paint) return;
    clear();
    shelf().append(filter.node);
    drop = [() => filter.node.remove(), follow(paint)];
    now = glass;
    worn({ lens: `url(#${filter.id})`, glass });
  }
  const ro = new ResizeObserver(fit);
  ro.observe(box);
  fit();
  return () => {
    ro.disconnect();
    clear();
  };
}
