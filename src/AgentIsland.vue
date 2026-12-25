<script setup lang="ts">
// 디자인 시스템 부품 AgentIsland: 에이전트가 지금 하는 일과 멈추기. percent(0~100)를 주면 막대가 보인다
import { computed } from 'vue';
import Button from './Button.vue';
import Material from './Material.vue';
import type { MaterialKind } from './box';

const props = withDefaults(defineProps<{ initial: string; task: string; progress?: string; percent?: number; material?: MaterialKind }>(), { material: 'glass' });
const emit = defineEmits<{ stop: [] }>();
const done = computed(() => (props.percent === undefined ? null : Math.round(Math.min(100, Math.max(0, props.percent)))));
</script>

<template>
  <Material class="kit-agent" role="status" :material="material">
    <span class="face" aria-hidden="true">{{ initial }}</span><span class="task">{{ task }}</span><span v-if="progress" class="did">{{ progress }}</span>
    <span v-if="done !== null" class="track" role="progressbar" :aria-label="task" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="done"><i :style="{ width: `${done}%` }"></i></span>
    <Button size="sm" @click="emit('stop')">멈추기</Button>
  </Material>
</template>
