<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps({ active: { type: String, default: '' } });

const open = ref(false);
const root = ref(null);

function onDocClick(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false;
}
onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));

/* 顶层菜单：站内只保留四项。
 * 原「篇目·五体」「能力问题」「系列串联」并入「主题研究」，
 * 原「实体·索引」并入「本体架构」；
 * 「时空舆图」不再用本站页面，统一改由中国通史本体论（总站）提供。 */
const NAV = [
  ['index.html', 'home', '总览'],
  ['corpus.html', 'corpus', '版本阅读'],
  ['ontology.html', 'ontology', '本体架构'],
  ['themes.html', 'themes', '主题研究'],
];

/* 跨子站入口：中国通史本体论（总站）。
 * 「上下五千年」→ 总站门厅主页；「时空舆图」→ 总站时空舆图页。
 * 两站同属 yejinlei.github.io 域，主题风格记忆可跨站延续。 */
const TOTAL_HOME = '../../';
const TOTAL_MAP = '../../map.html';
</script>

<template>
  <nav class="topnav">
    <div class="topnav-inner">
      <a class="topnav-brand" href="index.html">《史记》深度本体论</a>
      <span class="topnav-sub">OWL 2 DL · 六轴七层 · 纪传之祖</span>
      <div class="topnav-links">
        <a v-for="[href, key, label] in NAV" :key="key" :href="href" :class="{ active: key === active }">{{ label }}</a>
        <div ref="root" class="topnav-dropdown" :class="{ open: open }">
          <button class="topnav-dropbtn" type="button" aria-haspopup="true" :aria-expanded="open" @click.stop="open = !open">总站 <span class="topnav-caret">▾</span></button>
          <div class="topnav-menu" role="menu" @click="open = false">
            <a :href="TOTAL_HOME" role="menuitem" title="前往中国通史本体论 · 总站主页">上下五千年</a>
            <a :href="TOTAL_MAP" role="menuitem" title="前往中国通史本体论 · 时空舆图">时空舆图</a>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
