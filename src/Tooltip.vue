<script setup lang="ts">
// 디자인 시스템 부품 Tooltip: 짧은 이름과 단축키. 놓는 자리는 useAnchored 로
import Material from './Material.vue';
import type { MaterialKind } from './box';
withDefaults(defineProps<{ label: string; shortcut?: string; material?: MaterialKind }>(), { material: 'glass' });
</script>

<template>
  <Material class="tooltip" role="tooltip" glass="smoke" :material="material">{{ label }}<span v-if="shortcut" class="kbd-hint">{{ shortcut }}</span></Material>
</template>
