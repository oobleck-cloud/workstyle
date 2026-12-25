<script setup lang="ts">
// 디자인 시스템 부품 Island: 화면을 나누는 둥근 칸. 흐름 안에 놓이므로 불투명이 기본이고, 비칠 장면 위에 놓을 때만 유리를 준다
import Material from './Material.vue';
import type { MaterialKind } from './box';
withDefaults(defineProps<{ material?: MaterialKind }>(), { material: 'solid' });
</script>

<template>
  <Material class="island" :material="material"><slot /></Material>
</template>
