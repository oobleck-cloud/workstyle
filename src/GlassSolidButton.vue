<script setup lang="ts">
// 유리 판 안의 단추. 할 일은 불투명한 밝은 색으로, 곁의 일은 quiet 로 옅게
defineProps<{ quiet?: boolean; disabled?: boolean }>();
</script>

<template>
  <button class="kit-solid-button" :class="{ quiet }" type="button" :disabled="disabled"><slot /></button>
</template>
