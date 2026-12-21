<script setup>
/* 段落文本渲染：把〔集解〕…〔索隱〕…〔正義〕… 按当前开启的家别拆成
 * 白文 / 外来标记 / 注文三种片段，未开启的注文不渲染。 */
import { computed } from 'vue';
import { refSplitNotes } from '../lib/corpus.js';

const props = defineProps({
  text: { type: String, default: '' },
  houses: { type: Object, default: () => ({}) },
});

const segs = computed(() => refSplitNotes(props.text));
</script>

<template>
  <template v-for="(s, i) in segs" :key="i">
    <template v-if="s.p != null">{{ s.p }}</template>
    <span v-else-if="s.mark != null" class="rd-foreign-mark">{{ s.mark }}</span>
    <span v-else-if="houses[s.note.k]" class="rd-note" :class="'rd-n-' + s.note.k">
      <span class="rd-n-label">{{ s.note.label }}</span>{{ s.note.body }}
    </span>
  </template>
</template>
