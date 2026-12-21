<script setup>
/* 简白对照专用：纯净正文 + 段下注疏卡。
 * variant="src" 左栏简体原文，注卡显示三家注文言原注；
 * variant="zh"  右栏现代白话，注卡显示白话今译并保留「原注」展开。
 * 两栏形式统一：正文一律不再内联高亮注文。 */
import { ref, computed } from 'vue';
import { refHouseLabel } from '../lib/corpus.js';

const props = defineProps({
  rows: { type: Array, default: () => [] },
  houses: { type: Object, default: () => ({}) },
  variant: { type: String, default: 'src' }, // src | zh
});

function visible(items) {
  return (items || []).filter((x) => props.houses && props.houses[x.h]);
}
function zhTr(x) {
  return (x.tr && x.tr.replace(/\s+/g, '')) ? x.tr : '（此条注本站未作今译）';
}

const openSet = ref({});
function toggle(i) { openSet.value[i] = !openSet.value[i]; }
function isOpen(i) { return !!openSet.value[i]; }
</script>

<template>
  <template v-for="(r, i) in rows" :key="i">
    <blockquote v-if="r.kind === 'q'" class="rd-quote">{{ r.text }}</blockquote>
    <div v-else-if="r.kind === 't'" class="rd-table-wrap" v-html="r.html"></div>
    <p v-else>{{ r.text }}</p>

    <div
      v-if="visible(variant === 'zh' ? r.notes : r.notes).length"
      class="rd-notebox rd-pnote"
      :class="['rd-pnote-' + variant, { collapsed: !isOpen(i) }]"
    >
      <div class="rd-notebox-h">
        {{ variant === 'zh' ? '注疏 · 白话今译' : '注疏 · 三家原注' }}
        <button
          class="rd-nb-toggle"
          type="button"
          :aria-expanded="isOpen(i)"
          @click="toggle(i)"
        >{{ isOpen(i) ? '收起' : '展开' }}（{{ visible(r.notes).length }}）</button>
      </div>
      <div v-show="isOpen(i)" class="rd-nb-list">
        <template v-for="(x, j) in visible(r.notes)" :key="j">
          <!-- 左栏：文言原注 -->
          <div v-if="variant === 'src'" class="rd-bnote" :class="'rd-bn-' + x.h">
            <span class="rd-bn-label">{{ refHouseLabel(x.h) }}</span>
            <div class="rd-bn-body"><div class="rd-bn-src-text">{{ x.t }}</div></div>
          </div>
          <!-- 右栏：白话今译 + 可展开文言原注 -->
          <div v-else class="rd-bnote" :class="'rd-bn-' + x.h">
            <span class="rd-bn-label">{{ refHouseLabel(x.h) }}</span>
            <div class="rd-bn-body">
              <div class="rd-bn-zh">{{ zhTr(x) }}</div>
              <details v-if="x.t" class="rd-bn-src"><summary>原注</summary><div>{{ x.t }}</div></details>
            </div>
          </div>
        </template>
      </div>
    </div>
  </template>
</template>
