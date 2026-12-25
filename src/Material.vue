<script setup lang="ts">
// 떠 있는 부품의 재질. solid 는 부품이 제 바탕을 칠하고, 나머지는 뒤를 꺾는 유리를 건다(glass/useLens.ts).
// 떠 있는 부품은 유리가 기본이고, 흐름 안에 놓이는 것(단추 · 칸 · 표 · 긴 글 · 입력)은 solid 다. 유리 위에 유리를 겹치지 않는다.
// glass 는 material 이 glass 일 때의 유리다. 글이 읽히는 dense 가 기본이고, 단추처럼 작은 것은 smoke 를 준다
import { computed, ref } from 'vue';
import { glassKindOf, matClass, type MaterialKind } from './box';
import { materialGlass } from './glass/filter';
import type { GlassKind } from './glass/recipe';
import { useLens } from './glass/useLens';

const props = withDefaults(defineProps<{ material?: MaterialKind; as?: string; glass?: GlassKind }>(), { material: 'glass', as: 'div', glass: 'dense' });
const box = ref<HTMLElement | null>(null);
const film = ref<HTMLCanvasElement | null>(null);
const kind = computed(() => glassKindOf(props.material, props.glass));
const make = computed(() => kind.value && materialGlass(kind.value));
const worn = useLens(() => make.value, box, film);
</script>

<template>
  <component :is="as" ref="box" :class="matClass(kind, !!worn)" :style="worn ? { '--mat-lens': worn.lens } : undefined">
    <canvas v-if="kind" ref="film" class="mat-film" aria-hidden="true"></canvas>
    <slot />
  </component>
</template>
