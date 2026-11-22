<script setup lang="ts">
// 박스 언어 Surface: 흐름 안에 붙어 자리를 차지하는 박스(섹션·카드·이어 붙인 띠). 옆·아래 것을 민다.
// 겹쳐 떠야 하면(메뉴·알약·토스트) Surface 가 아니라 Panel. 입력칸·고르개 틀은 .input·.field·.select 가 Surface(control) 자리다
import { surfaceClass, type SurfaceKind, type SurfaceTone } from './box';
withDefaults(defineProps<{ kind?: SurfaceKind; tone?: SurfaceTone; as?: string }>(), { kind: 'section', tone: 'default', as: 'div' });
</script>

<template>
  <component :is="as" :class="surfaceClass(kind, tone)"><slot /></component>
</template>
