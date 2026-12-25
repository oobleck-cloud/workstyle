<script setup lang="ts">
// 디자인 시스템 부품 Popover: 떠 있는 고르기 판(Workstyle · Popover). 안은 MenuLabel · MenuItem 이나 자유 내용.
// 유리일 때 .popover 를 쓰지 않는 까닭: 앱이 .popover 에 제 재질(float.css · glassLens.ts)을 걸어 유리가 두 번 걸린다
import Material from './Material.vue';
import { isGlass, type MaterialKind } from './box';

withDefaults(defineProps<{ label?: string; width?: number; material?: MaterialKind }>(), { material: 'glass' });
</script>

<template>
  <Material :material="material" :class="isGlass(material) ? 'mat-popover' : 'popover'" role="listbox" :aria-label="label" :style="width ? { width: `${width}px` } : undefined" @click.stop>
    <div v-if="label" class="menu-label">{{ label }}</div>
    <slot />
  </Material>
</template>
