<script setup>
/* 一组正文 blocks 的渲染：段落 / 引文 / 十表表体，逐块附白话注疏块。 */
import NoteText from './NoteText.vue';
import NoteBox from './NoteBox.vue';

defineProps({
  blocks: { type: Array, default: () => [] },
});
</script>

<template>
  <template v-for="(b, i) in blocks" :key="i">
    <blockquote v-if="b.kind === 'q'" class="rd-quote">
      <NoteText v-if="!b.plain" :text="b.text" :houses="b.houses" />
      <template v-else>{{ b.text }}</template>
    </blockquote>
    <div v-else-if="b.kind === 't'" class="rd-table-wrap" v-html="b.html"></div>
    <p v-else>
      <NoteText v-if="!b.plain" :text="b.text" :houses="b.houses" />
      <template v-else>{{ b.text }}</template>
    </p>
    <NoteBox v-if="b.notes" :items="b.notes" :houses="b.houses" />
  </template>
</template>
