<script setup>
/* 实体·索引（原 entities.html 内容）：人物／图谱／事件／战役／地理／世系／跨史对照，供本体架构页内嵌。 */
import { ref, computed } from 'vue';
import NamePanel from './NamePanel.vue';
import EntityCard from './EntityCard.vue';
import RelationGraph from './RelationGraph.vue';
import { ENT_TABS, BOOK_LABEL } from '../lib/labels.js';

const props = defineProps({
  figures: { type: Array, default: () => [] },
  events: { type: Object, required: true },
  idx: { type: Object, required: true },
  labels: { type: Object, required: true },
  names: { type: Object, default: null },
});
const emit = defineEmits(['open']);

const entTab = ref('figure');
const figQuery = ref('');

const counts = computed(() => ({
  figure: props.figures.length,
  event: props.events.events.length,
  battle: props.events.battles.length,
  place: props.events.places.length,
  lineage: props.events.lineages.length,
  graph: props.figures.length,
  crossbook: props.events.crossBookMap.length,
}));

const figList = computed(() => {
  const q = figQuery.value.trim();
  return props.figures.filter((f) => !q
    || f.name.indexOf(q) >= 0
    || (f.alias || []).some((a) => a.indexOf(q) >= 0)
    || (f.style || '').indexOf(q) >= 0);
});
</script>

<template>
  <section class="sj-block sf-section" id="sf-entities">
    <h2 class="ink-title">实体 · 索引</h2>
    <p class="sj-note">以 {{ figures.length }} 位人物、{{ events.events.length }} 起事件、{{ events.battles.length }} 场战役、{{ events.places.length }} 处地理、{{ events.lineages.length }} 条世系为实例，逐一挂接篇目。</p>
    <div class="subtabs">
      <div v-for="[k, t] in ENT_TABS" :key="k" class="subtab" :class="{ active: entTab === k }" @click="entTab = k">{{ t }} {{ counts[k] }}</div>
    </div>

    <template v-if="entTab === 'figure'">
      <div class="sj-ef-bar">
        <input class="sj-input" v-model="figQuery" placeholder="搜人物名 / 字 / 别名，如：项羽、孔丘">
        <span class="sj-count">共 {{ figList.length }} / {{ figures.length }} 位</span>
      </div>
      <NamePanel :names="names" />
      <div class="sj-grid">
        <EntityCard v-for="f in figList" :key="f.id" kind="figure" :item="f" :idx="idx" :labels="labels" @open="emit('open', { kind: 'figure', id: f.id })" />
      </div>
    </template>

    <template v-else-if="entTab === 'graph'">
      <RelationGraph :figures="figures" :labels="labels" @open="(id) => emit('open', { kind: 'figure', id })" />
    </template>

    <template v-else-if="entTab === 'event'">
      <div class="sj-ef-bar"><span class="sj-count">共 {{ events.events.length }} 起 · 依纪年先后排列</span></div>
      <div class="sj-grid">
        <EntityCard v-for="e in events.events" :key="e.id" kind="event" :item="e" :idx="idx" :labels="labels" @open="emit('open', { kind: 'event', id: e.id })" />
      </div>
    </template>

    <template v-else-if="entTab === 'battle'">
      <div class="sj-ef-bar"><span class="sj-count">共 {{ events.battles.length }} 场</span></div>
      <div class="sj-grid">
        <EntityCard v-for="b in events.battles" :key="b.id" kind="battle" :item="b" :idx="idx" :labels="labels" />
      </div>
    </template>

    <template v-else-if="entTab === 'place'">
      <div class="sj-ef-bar"><span class="sj-count">共 {{ events.places.length }} 处</span></div>
      <div class="sj-grid">
        <EntityCard v-for="g in events.places" :key="g.id" kind="place" :item="g" :idx="idx" :labels="labels" />
      </div>
    </template>

    <template v-else-if="entTab === 'lineage'">
      <div class="sj-ef-bar"><span class="sj-count">共 {{ events.lineages.length }} 系</span></div>
      <div class="sj-grid">
        <EntityCard v-for="l in events.lineages" :key="l.id" kind="lineage" :item="l" :idx="idx" :labels="labels" @jump="(j) => emit('open', j)" />
      </div>
    </template>

    <template v-else>
      <div class="sj-ef-bar"><span class="sj-count">以《史记》篇目为纲，列出其在《汉书》等书中的对应篇目</span></div>
      <table class="sj-table">
        <thead><tr><th>《史记》篇目</th><th>他书对应</th><th>说明</th></tr></thead>
        <tbody>
          <tr v-for="(m, i) in events.crossBookMap" :key="i">
            <td><b>{{ m.sjTitle }}</b><br><span class="sj-dim">{{ m.sjChapter }}</span></td>
            <td>
              <span v-for="c in (m.counterparts || [])" :key="c.title" class="sj-chip">{{ BOOK_LABEL[c.bookCode] || c.bookCode }}·{{ c.title }}</span>
              <span v-if="!(m.counterparts || []).length" class="sj-dim">他书无对应篇目</span>
            </td>
            <td>{{ m.note || '' }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </section>
</template>
