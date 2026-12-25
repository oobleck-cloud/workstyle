<script setup lang="ts">
// Workstyle Button. kind ghost|secondary|primary|danger, size sm|md|lg, state default|disabled.
// 유리(material=glass 는 smoke)는 장면 위에 바로 놓는 단추(lg 가 화면의 할 일). 유리 판 안에서는 유리가 겹치므로 GlassSolidButton 을 쓴다
import Material from './Material.vue';
import { isGlass, type MaterialKind } from './box';

withDefaults(defineProps<{ kind?: 'ghost' | 'secondary' | 'primary' | 'danger'; size?: 'sm' | 'md' | 'lg'; state?: 'default' | 'disabled'; material?: MaterialKind }>(), {
  kind: 'ghost',
  size: 'sm',
  state: 'default',
  material: 'solid',
});
</script>

<template>
  <Material as="button" glass="smoke" :material="material" type="button" class="btn" :class="[kind === 'ghost' || isGlass(material) ? '' : kind, size === 'md' ? '' : size]" :disabled="state === 'disabled'">
    <slot />
  </Material>
</template>
