<script setup>
/* 系列串联·跨史聚合（原 series.html 内容）：二十四史统一命名空间与跨史统一键，供主题研究页内嵌。 */
import { computed } from 'vue';
import { BOOK_LABEL } from '../lib/labels.js';

const props = defineProps({
  series: { type: Object, required: true },
  figures: { type: Array, default: () => [] },
  events: { type: Object, default: () => ({ events: [], battles: [], places: [], lineages: [], crossBookMap: [] }) },
});

const slots = computed(() => props.series.keyPrefixes || []);

/* 跨史锚点：各类实体已落 sameAs 键的比例 */
const anchors = computed(() => [
  { label: '人物', total: props.figures.length, hit: props.figures.filter((f) => f.sameAs).length },
  { label: '事件', total: props.events.events.length, hit: props.events.events.filter((e) => e.sameAs).length },
  { label: '战役', total: props.events.battles.length, hit: props.events.battles.filter((b) => b.sameAs).length },
  { label: '地理', total: props.events.places.length, hit: props.events.places.filter((g) => g.sameAs).length },
  { label: '世系', total: props.events.lineages.length, hit: props.events.lineages.filter((l) => l.sameAs).length },
]);

const keySamples = computed(() => props.figures.slice(0, 3));
const overlap = computed(() => props.series.overlap || {});
</script>

<template>
  <section class="sj-block sf-section" id="sf-series">
    <h2 class="ink-title">系列串联 · 二十四史跨史聚合</h2>
    <p class="sj-note">{{ series.desc || '' }}</p>
    <div class="card-grid">
      <div
        v-for="k in slots"
        :key="k.bookCode"
        class="card"
        :class="{ 'sj-dim-card': !k.built }"
        :style="{ borderTop: '4px solid ' + (k.built ? '#a33333' : '#c9b48a') }"
      >
        <h3>{{ k.book }} <span class="sj-chip">{{ k.prefix }}</span></h3>
        <p class="sj-dim">{{ k.era }} · 第 {{ k.order }} 部 · {{ k.chapters }} 篇</p>
        <p>ID 前缀：<span v-for="s in (k.slots || [])" :key="s" class="sj-chip">{{ s }}###</span></p>
        <p>
          <span v-if="k.built" class="sj-tag sj-tag-base">已建站</span>
          <span v-else class="sj-chip">未建站 · 预留槽位</span>
        </p>
      </div>
    </div>
  </section>

  <section class="sj-block">
    <h2 class="ink-title">跨史统一键（sameAs 锚点）</h2>
    <p class="sj-note">同一实体在各史书子站沿用同一键，图谱即自动合并节点；下表为本站已落键的实体比例。</p>
    <div class="sj-stats">
      <div v-for="a in anchors" :key="a.label" class="stat-row">
        <span class="stat-label">{{ a.label }}</span>
        <span class="stat-track"><span class="stat-bar" :style="{ width: Math.round(a.hit / a.total * 100) + '%', background: '#a33333' }"></span></span>
        <span class="stat-value">{{ a.hit }} / {{ a.total }}</span>
      </div>
    </div>
    <p class="sj-note">键示例：<span v-for="f in keySamples" :key="f.id" class="sj-chip">{{ f.sameAs || f.globalKey }}</span></p>
  </section>

  <section class="sj-block">
    <h2 class="ink-title">篇目级跨史对照</h2>
    <table class="sj-table">
      <thead><tr><th>《史记》篇目</th><th>他书对应篇目</th><th>说明</th></tr></thead>
      <tbody>
        <tr v-for="m in events.crossBookMap" :key="m.sjChapter">
          <td><b>{{ m.sjTitle }}</b><br><span class="sj-dim">{{ m.sjChapter }}</span></td>
          <td>
            <span v-for="c in (m.counterparts || [])" :key="c.title" class="sj-chip">{{ BOOK_LABEL[c.bookCode] || c.bookCode }}·{{ c.title }}</span>
            <span v-if="!(m.counterparts || []).length" class="sj-dim">他书无对应篇目</span>
          </td>
          <td>{{ m.note || '' }}</td>
        </tr>
      </tbody>
    </table>
  </section>

  <section class="sj-block">
    <h2 class="ink-title">时代重叠说明</h2>
    <p class="sj-note">{{ overlap.note || '' }}</p>
    <p class="sj-note">{{ overlap.figureBasis || '' }}</p>
    <p class="sj-dim">登记日期：{{ overlap.asOf || '' }}</p>
  </section>
</template>
