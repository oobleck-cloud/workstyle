// Vue 부품에 유리를 건다(attach.ts)
import { onBeforeUnmount, onMounted, shallowRef, watch, type Ref } from 'vue';
import { attachGlass, type Worn } from './attach';
import type { GlassMaker } from './filter';

/** box 유리 요소, film 그 안을 덮는 캔버스. 돌려주는 값은 지금 걸린 유리(걸지 않으면 null). make 가 null 인 동안은 걸지 않는다.
 * make 가 새 함수를 내면 다시 건다: 부를 때마다 새로 만들지 말고 재질마다 하나를 준다(computed 등) */
export function useLens(make: () => GlassMaker | null, box: Ref<HTMLElement | null>, film: Ref<HTMLCanvasElement | null>): Ref<Worn | null> {
  const worn = shallowRef<Worn | null>(null);
  let off = (): void => {};
  const stop = (): void => {
    off();
    worn.value = null;
  };
  function start(): void {
    stop();
    const now = make();
    if (now && box.value && film.value) off = attachGlass(box.value, film.value, now, (w) => (worn.value = w));
  }
  onMounted(start);
  watch(make, start, { flush: 'post' });
  onBeforeUnmount(stop);
  return worn;
}
