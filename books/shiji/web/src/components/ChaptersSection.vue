<script setup>
/* 篇目·五体（原 chapters.html 内容）：一百三十篇按五体分类浏览，供主题研究页内嵌。 */
import { ref, computed } from 'vue';
import { BODY_LABEL, BODY_ORDER, BODY_COLOR } from '../lib/labels.js';

const props = defineProps({ catalog: { type: Object, required: true } });

const filter = ref('all');
const stats = computed(() => props.catalog.stats || { byBody: {}, totalChapters: 0 });
const tabs = computed(() => [{ k: 'all', t: '全部 ' + stats.value.totalChapters }]
  .concat(BODY_ORDER.map((b) => ({ k: b, t: BODY_LABEL[b] + ' ' + (stats.value.byBody[b] || 0) }))));
const list = computed(() => (props.catalog.chapters || [])
  .filter((c) => filter.value === 'all' || c.body === filter.value));
</script>

<template>
  <section class="sj-block sf-section" id="sf-chapters">
    <h2 class="ink-title">篇目 · 五体</h2>
    <p class="sj-note">
      共 {{ stats.totalChapters }} 篇 · 当前显示 <b>{{ list.length }}</b> 篇 ·
      <a class="sf-link" href="corpus.html">前往版本阅读逐篇对读全文 →</a>
    </p>
    <div class="subtabs">
      <div
        v-for="t in tabs"
        :key="t.k"
        class="subtab"
        :class="{ active: filter === t.k }"
        @click="filter = t.k"
      >{{ t.t }}</div>
    </div>
    <div class="ov-list">
      <div v-for="c in list" :key="c.id" class="ov-card ov-chapter">
        <div class="ov-head">
          <span class="ov-no">卷{{ c.volume }}</span>
          <span class="ov-kind" :style="{ color: BODY_COLOR[c.body], borderColor: BODY_COLOR[c.body] }">{{ BODY_LABEL[c.body] }}</span>
          <span class="ov-title">{{ c.title }}</span>
          <span class="sj-scope">{{ c.scope || '' }}</span>
        </div>
        <div class="ov-brief">{{ c.brief }}</div>
        <div v-if="c.figures && c.figures.length" class="ov-chips">
          <span class="ov-capt">主要人物</span>
          <span v-for="f in c.figures" :key="f" class="ov-chip">{{ f }}</span>
        </div>
        <div class="ov-foot"><a class="ov-read" :href="'corpus.html#ed=baiwen&c=' + c.id + '&s=t'">对读正文 →</a></div>
      </div>
    </div>
  </section>
</template>
