<script setup lang="ts">
// 디자인 시스템 부품 CommandPalette: 찾기 칸 · 결과 목록(MenuLabel · MenuItem) · 바닥 줄
import Icon from './Icon.vue';
import Material from './Material.vue';
import type { MaterialKind } from './box';

withDefaults(defineProps<{ modelValue: string; label?: string; placeholder?: string; scope?: string; footer?: string; material?: MaterialKind }>(), { material: 'glass' });
const emit = defineEmits<{ 'update:modelValue': [query: string] }>();
</script>

<template>
  <Material class="kit-palette" role="dialog" :aria-label="label ?? '찾기'" :material="material">
    <label class="find"><Icon name="search" :size="16" /><input type="text" :value="modelValue" :placeholder="placeholder" :aria-label="label ?? '찾기'" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" /><span v-if="scope" class="scope">{{ scope }}</span></label>
    <div class="list" role="listbox"><slot /></div>
    <p v-if="footer" class="foot">{{ footer }}</p>
  </Material>
</template>
