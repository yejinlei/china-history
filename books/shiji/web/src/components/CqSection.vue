<script setup>
/* 能力问题·作答台（原 cq.html 内容）：八条能力问题逐条作答，供主题研究页内嵌。 */
import CqCard from './CqCard.vue';
import { CQ_STATUS } from '../lib/cq.js';

defineProps({
  cq: { type: Object, required: true },
  ctx: { type: Object, required: true },
});
const emit = defineEmits(['open']);

function statusOf(q) { return CQ_STATUS[q.status] || CQ_STATUS.gap; }
</script>

<template>
  <section class="sj-block cq-hero sf-section" id="sf-cq">
    <h2 class="ink-title">{{ cq.meta.title }}</h2>
    <p class="sj-note">{{ cq.meta.subtitle }}</p>
    <div class="sj-stats">
      <div class="stat-pill"><b>{{ cq.meta.counts.total }}</b><span>能力问题</span></div>
      <div class="stat-pill"><b>{{ cq.meta.counts.answerable }}</b><span>站内可答</span></div>
      <div class="stat-pill"><b>{{ cq.meta.counts.partial }}</b><span>部分可答</span></div>
      <div class="stat-pill"><b>{{ cq.meta.counts.gap }}</b><span>数据待补</span></div>
    </div>
    <nav class="cq-nav">
      <a v-for="q in cq.questions" :key="q.id" class="cq-anchor" :class="statusOf(q).cls" :href="'#' + q.id"><span class="cq-anchor-no">{{ q.id }}</span>{{ q.short || '' }}</a>
    </nav>
  </section>

  <section class="sj-block">
    <div class="cq-list">
      <CqCard v-for="q in cq.questions" :key="q.id" :q="q" :ctx="ctx" @open="(o) => emit('open', o)" />
    </div>
  </section>

  <section class="sj-block">
    <h2 class="ink-title">口径与方法</h2>
    <ul class="cq-method"><li v-for="(x, i) in cq.meta.method" :key="i">{{ x }}</li></ul>
    <p class="sj-dim">{{ cq.meta.sourceNote }}</p>
  </section>
</template>
