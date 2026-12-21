<script setup>
import { computed } from 'vue';

const props = defineProps({
  kind: { type: String, required: true },
  item: { type: Object, required: true },
  idx: { type: Object, required: true },
  labels: { type: Object, required: true },
});
const emit = defineEmits(['open', 'jump']);

const chapterTitle = (id) => { const c = props.idx.ch.get(id); return c ? c.title : id; };
const figName = (id) => { const f = props.idx.fig.get(id); return f ? f.name : id; };

const personNames = computed(() => (props.item.persons || []).map((p) => figName(p)));
const sideText = computed(() => (props.item.sides || [])
  .map((s) => s.side + '（' + (s.persons || []).map((p) => figName(p)).join('、') + '）')
  .join(' 对 '));
const battlePlaceName = computed(() => { const p = props.idx.pl.get(props.item.place); return p ? p.name : ''; });
</script>

<template>
  <!-- 人物 -->
  <div v-if="kind === 'figure'" class="ov-card sj-click" @click="emit('open')">
    <div class="ov-head">
      <span class="ov-no">{{ item.id }}</span>
      <span class="ec-kind ec-kind-person">{{ labels.role[item.role] || item.role || '其他' }}</span>
      <span class="ov-title">{{ item.name }}</span>
      <span class="sj-scope">{{ item.era || '' }}</span>
    </div>
    <div class="ov-brief">{{ [item.title, item.style ? '字' + item.style : '', (item.birth || '?') + '—' + (item.death || '?'), item.nativePlace].filter(Boolean).join(' · ') }}</div>
    <div class="ov-chips">
      <span class="ov-capt">出处</span>
      <span v-for="c in (item.chapters || [])" :key="c.id" class="ov-chip">{{ chapterTitle(c.id) }}</span>
    </div>
  </div>

  <!-- 事件 -->
  <div v-else-if="kind === 'event'" class="ov-card sj-click" @click="emit('open')">
    <div class="ov-head">
      <span class="ov-no">{{ item.year }}</span>
      <span class="ec-kind ec-kind-event">{{ labels.kind[item.kind] || item.kind }}</span>
      <span class="ov-title">{{ item.name }}</span>
      <span class="sj-scope">{{ item.era || '' }}</span>
    </div>
    <div class="ov-brief">{{ item.note || '' }}</div>
    <div class="ov-chips">
      <span class="ov-capt">人物</span>
      <span v-for="(n, i) in personNames.slice(0, 6)" :key="i" class="ov-chip">{{ n }}</span>
      <span v-if="personNames.length > 6" class="ov-capt">等 {{ personNames.length }} 人</span>
    </div>
  </div>

  <!-- 战役 -->
  <div v-else-if="kind === 'battle'" class="ov-card">
    <div class="ov-head">
      <span class="ov-no">{{ item.year }}</span>
      <span class="ec-kind ec-kind-event">战役</span>
      <span class="ov-title">{{ item.name }}</span>
      <span class="sj-scope">{{ battlePlaceName }}</span>
    </div>
    <div class="ov-brief">{{ sideText }}</div>
    <div class="ov-brief">结果：{{ item.result }}。{{ item.note || '' }}</div>
    <div class="ov-chips">
      <span class="ov-capt">出处</span>
      <span v-for="c in (item.chapters || [])" :key="c" class="ov-chip">{{ chapterTitle(c) }}</span>
    </div>
  </div>

  <!-- 地理 -->
  <div v-else-if="kind === 'place'" class="ov-card">
    <div class="ov-head">
      <span class="ov-no">{{ item.id }}</span>
      <span class="ec-kind ec-kind-place">{{ item.level || '地' }}</span>
      <span class="ov-title">{{ item.name }}</span>
      <span v-if="item.capitalOf" class="sj-scope">{{ item.capitalOf }} 都</span>
    </div>
    <div class="ov-brief">今地：{{ item.modernName || '待考' }}。{{ item.note || '' }}</div>
  </div>

  <!-- 世系 -->
  <div v-else-if="kind === 'lineage'" class="ov-card">
    <div class="ov-head">
      <span class="ov-no">{{ item.id }}</span>
      <span class="ec-kind ec-kind-person">{{ item.polity || '世系' }}</span>
      <span class="ov-title">{{ item.name }}</span>
      <span class="sj-scope">始祖 {{ figName(item.ancestor) }}</span>
    </div>
    <div class="ov-brief">{{ item.note || '' }}</div>
    <div class="ov-chips">
      <span class="ov-capt">成员 {{ (item.members || []).length }} 人</span>
      <span v-for="m in (item.members || [])" :key="m" class="ov-chip sj-click" @click.stop="emit('jump', { kind: 'figure', id: m })">{{ figName(m) }}</span>
    </div>
  </div>
</template>
