<script setup>
/* 段落下方的注疏块：先按三家注开关过滤家别，白话今译常显，文言原注折叠。 */
import { ref, computed } from 'vue';
import { refHouseLabel } from '../lib/corpus.js';

const props = defineProps({
  items: { type: Array, default: () => [] },
  houses: { type: Object, default: () => ({}) },
});

const collapsed = ref(false);
const sel = computed(() => (props.items || []).filter((x) => props.houses && props.houses[x.h]));
function trOf(x) { return (x.tr && x.tr.replace(/\s+/g, '')) ? x.tr : '（此条注本站未作今译）'; }
</script>

<template>
  <div v-if="sel.length" class="rd-notebox" :class="{ collapsed }">
    <div class="rd-notebox-h">
      注疏 · 白话今译
      <button class="rd-nb-toggle" type="button" :aria-expanded="!collapsed" @click="collapsed = !collapsed">{{ collapsed ? '展开' : '收起' }}</button>
    </div>
    <div class="rd-nb-list">
      <div v-for="(x, i) in sel" :key="i" class="rd-bnote" :class="'rd-bn-' + x.h">
        <span class="rd-bn-label">{{ refHouseLabel(x.h) }}</span>
        <div class="rd-bn-body">
          <div class="rd-bn-zh">{{ trOf(x) }}</div>
          <details v-if="x.t" class="rd-bn-src"><summary>原注</summary><div>{{ x.t }}</div></details>
        </div>
      </div>
    </div>
  </div>
</template>
