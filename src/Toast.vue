<script setup lang="ts">
// 디자인 시스템 부품 Toast(tone default · ok · bad): 방금 한 일을 알리고 되돌릴 단추 하나를 준다
import Icon from './Icon.vue';
import Material from './Material.vue';
import type { MaterialKind } from './box';
import type { IconName } from './icons';

withDefaults(defineProps<{ tone?: 'default' | 'ok' | 'bad'; action?: string; material?: MaterialKind }>(), { tone: 'default', material: 'glass' });
const emit = defineEmits<{ action: [] }>();
const ICON: Record<string, IconName> = { default: 'info', ok: 'check', bad: 'close' };
</script>

<template>
  <Material class="kit-toast" :class="tone" :role="tone === 'bad' ? 'alert' : 'status'" :material="material">
    <Icon :name="ICON[tone]" :size="16" /><span class="text"><slot /></span>
    <button v-if="action" type="button" class="act" @click="emit('action')">{{ action }}</button>
  </Material>
</template>
