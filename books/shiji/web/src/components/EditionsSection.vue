<script setup>
/* 版本源流与入藏状况（原版本阅读页第三子页签，按需求并入主题研究）。
 * 自包含数据装载：核心目录 editions 出谱系总表，语料清单 texts 出站内可读版本卡。 */
import { ref, computed, onMounted } from 'vue';
import { loadCore } from '../lib/data.js';
import { loadCorpusManifest } from '../lib/corpus.js';

const ED_HOST = {
  revised2014: 'listed', jiaoben1959: 'listed', jinling: 'listed', huangshanfu: 'listed',
  jingyou: 'listed', baina: 'listed', pinglin: 'facsimile', japanese: 'listed',
  dunhuang: 'listed', kaozheng: 'absent', jinzhu: 'absent', sanquan: 'listed',
};
const ED_HOST_LABEL = { readable: '全文入库', facsimile: '影印入藏', listed: '仅列目', absent: '未获' };

const ready = ref(false);
const editions = ref([]);
const texts = ref([]);

const edRows = computed(() => (editions.value || []).map((e) => {
  const h = ED_HOST[e.id] || 'listed';
  return {
    name: e.name,
    role: e.role || '',
    when: (e.dynasty || e.publisher || '') + (e.year ? ' ' + e.year : ''),
    host: ED_HOST_LABEL[h] || h,
    note: e.note || '',
  };
}));

onMounted(async () => {
  try {
    const core = await loadCore();
    editions.value = (core.catalog && core.catalog.editions) || [];
    const man = await loadCorpusManifest();
    texts.value = man.texts || [];
  } catch (e) { /* 缺数据时仅区块留空，不影响主题研究其余内容 */ }
  ready.value = true;
});
</script>

<template>
  <section id="sf-editions" v-if="ready" class="sj-block sf-section">
    <div class="sf-section-head">
      <span class="sf-section-badge">版</span>
      <h2 class="ink-title">版本源流与入藏状况</h2>
    </div>

    <h3 class="sf-sub-title">文本版本 · 站内可读七种</h3>
    <p class="sj-note">繁体白文、简体白文、白话今译，Kanripo 校本繁体与简体二本，及「三家注」（集解·索隐·正义）合编本繁体与简体二本，凡七本；底本仍以中华书局点校本《史记》修订本（2014）为准。</p>
    <div class="card-grid">
      <div v-for="t in texts" :key="t.id" class="card ref-ed-card">
        <h4>{{ t.title }} <span class="badge">{{ t.primary ? '底本' : '参校本' }}</span></h4>
        <p class="sj-mat-sub">{{ [t.kind, t.dynasty, t.editor].filter(Boolean).join(' · ') }}</p>
        <p>{{ t.note || '' }}</p>
        <p class="sj-mat-src">来源：{{ t.source || '—' }} · {{ t.license || '' }} · 约 {{ t.units }} 篇 {{ (t.chars / 10000).toFixed(1) }} 万字</p>
        <p v-if="t.caveat" class="rd-caveat">{{ t.caveat }}</p>
      </div>
    </div>

    <h3 class="sf-sub-title" style="margin-top:26px;">版本谱系总表（性质 · 入藏 · 出处）</h3>
    <p class="sj-note">下表为版本谱系与入藏状况：影印入藏者可就地查阅原件，「仅列目」者因在版权或未获可入库件而暂缺。本站尚未逐篇比勘异文，故以版本谱系与入藏为限，不标作「校勘依据」。</p>
    <table class="sj-table">
      <thead><tr><th>版本</th><th>性质</th><th>时代/刊者</th><th>入藏</th><th>说明</th></tr></thead>
      <tbody>
        <tr v-for="(r, i) in edRows" :key="i">
          <td><b>{{ r.name }}</b></td><td>{{ r.role }}</td><td>{{ r.when }}</td><td>{{ r.host }}</td><td>{{ r.note }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.sf-section-head { display: flex; align-items: center; gap: 12px; }
.sf-section-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px; border-radius: 6px;
  background: #a33333; color: #f5efe0; font-size: 16px;
}
.sf-sub-title { font-size: 18px; margin: 18px 0 8px; color: #5b4636; }
.ref-ed-card h4 { margin: 0 0 8px; font-size: 16px; }
.ref-ed-card .badge {
  font-size: 12px; font-weight: normal; padding: 1px 8px;
  border: 1px solid #7a6a4f; color: #7a6a4f; border-radius: 10px; margin-left: 6px;
}
</style>
