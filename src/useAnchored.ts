// Panel 을 앵커에 붙이는 자리 계산(systheme useAnchoredPanel 과 같은 일). 돌려주는 style(top·left)을 fixed 층 안의 Panel 에 건다.
// Float 는 이것에 body 로 옮기기·바깥 누름·Esc 닫기를 더한 것. 닫히지 않고 늘 떠 있는 섬(입력칸 위 알약 등)은 이것만 쓴다.
// 앵커·Panel 요소가 바뀌면(v-if·다른 칸) 다시 지켜보고, 크기가 바뀌거나 스크롤·창 크기가 바뀌면 다음 그림 틀에 다시 놓는다.
// 앵커가 크기 변화 없이 자리만 옮길 수 있으면(위 흐름이 늘어남) 부르는 쪽이 place() 를 부른다.
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { PAD, placeBox, type Place } from './place';

export type AnchoredOptions = {
  anchor: () => HTMLElement | null | undefined;
  panel: Ref<HTMLElement | null>;
  place: () => Place;
  gap?: () => number;
  /** 앵커 폭에 맞춤: min(최소 폭) · width(같은 폭) */
  match?: () => 'min' | 'width' | undefined;
  /** 앵커가 문서에서 빠졌거나 크기가 0 이 됨 */
  onLost?: () => void;
};

export function useAnchored(o: AnchoredOptions) {
  const style = ref<Record<string, string>>({ top: '0px', left: '0px', visibility: 'hidden' });

  function place() {
    const p = o.panel.value;
    const an = o.anchor();
    if (!p || !an) return;
    const a = an.getBoundingClientRect();
    if (!an.isConnected || (!a.width && !a.height)) return void o.onLost?.();
    const vh = innerHeight;
    const m = o.match?.();
    const sized: Record<string, string> = m === 'width' ? { width: `${a.width}px` } : m === 'min' ? { minWidth: `${a.width}px` } : {};
    Object.assign(p.style, sized, { maxHeight: `${vh - 2 * PAD}px` });
    const { top, left } = placeBox(a, { w: p.offsetWidth, h: p.offsetHeight }, o.place(), o.gap?.() ?? 6, { w: innerWidth, h: vh });
    style.value = { top: `${top}px`, left: `${left}px`, maxHeight: `${vh - 2 * PAD}px`, ...sized };
  }

  let ro: ResizeObserver | null = null;
  let raf = 0;
  const reflow = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(place);
  };
  function observe() {
    ro?.disconnect();
    ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reflow);
    for (const el of [o.panel.value, o.anchor()]) if (el) ro?.observe(el);
    reflow();
  }
  watch([() => o.panel.value, o.anchor, o.place], observe, { flush: 'post' });
  onMounted(() => {
    place();
    observe();
    addEventListener('scroll', reflow, true);
    addEventListener('resize', reflow);
  });
  onBeforeUnmount(() => {
    ro?.disconnect();
    cancelAnimationFrame(raf);
    removeEventListener('scroll', reflow, true);
    removeEventListener('resize', reflow);
  });
  return { style, place, reflow };
}
