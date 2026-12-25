<script setup lang="ts">
// 박스 언어 Panel: 겹쳐 뜨는 박스. 자리를 차지하지 않아 흐름 안의 것을 밀지 않는다.
// 이것은 겉모습(material × shape)만 정한다. 놓는 자리는 따로:
//  - 앵커에 붙여 늘 떠 있게: useAnchored(style 을 fixed 층 안의 Panel 에 건다)
//  - 앵커에 붙여 열고 닫게(메뉴·고르개): Float 안에 Panel
//  - 부모 층 기준(absolute): 부모에 position 을 두고 그대로
import Material from './Material.vue';
import { panelClass, type MaterialKind, type PanelShape } from './box';
withDefaults(defineProps<{ material?: MaterialKind; shape?: PanelShape; as?: string; title?: string }>(), { material: 'glass', shape: 'overlay', as: 'div' });
</script>

<template>
  <Material :as="title && as === 'div' ? 'section' : as" :material="material" :class="panelClass('solid', shape)" :aria-label="title">
    <h2 v-if="title" class="kit-panel-title">{{ title }}</h2>
    <slot />
  </Material>
</template>
