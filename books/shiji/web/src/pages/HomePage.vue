<script setup>
import { ref, computed, onMounted } from 'vue';
import TopNav from '../components/TopNav.vue';
import AppFooter from '../components/AppFooter.vue';
import { loadCore } from '../lib/data.js';
import { BODY_LABEL, BODY_ORDER, BODY_COLOR } from '../lib/labels.js';

const ready = ref(false);
const errorMsg = ref('');
const catalog = ref(null);
const ontology = ref(null);
const figures = ref([]);
const eventBook = ref({ events: [], battles: [], places: [], lineages: [], crossBookMap: [] });

/* 首页版本卡只列「底本 / 底本来源 / 参校本 / 注疏参考 / 今注参考」五类，口径与老页一致 */
const ED_ROLES = ['底本', '底本来源', '参校本', '注疏参考', '今注参考'];

const edList = computed(() => ((catalog.value && catalog.value.editions) || [])
  .filter((e) => ED_ROLES.indexOf(e.role) >= 0));

const bodyCards = computed(() => BODY_ORDER
  .map((b) => ((catalog.value && catalog.value.bodies) || []).find((x) => x.id === b))
  .filter(Boolean));

const bodyStats = computed(() => {
  if (!catalog.value) return [];
  const stats = catalog.value.stats;
  return BODY_ORDER.map((b) => {
    const n = (stats.byBody || {})[b] || 0;
    return { label: BODY_LABEL[b], color: BODY_COLOR[b], n, pct: Math.round((n / stats.totalChapters) * 100) };
  });
});

const navCards = computed(() => [
  {
    href: 'corpus.html',
    title: '版本阅读',
    desc: '一百三十篇逐篇阅读，顶部分层开关条四层：正文四态·繁简白话对照、三家注按家切换、序例七篇入口、影印与考订资料索引。',
  },
  {
    href: '../../map.html',
    title: '时空舆图',
    tag: '总站',
    desc: '已并入中国通史本体论总站：交互舆图可缩放平移，按年叠加历朝政权疆域与一级政区，点地即开溯源卡；手绘舆图以 Albers 等积圆锥投影绘出政区底图。点击前往总站时空舆图。',
  },
  {
    href: 'ontology.html',
    title: '本体架构',
    desc: '6 轴 × 7 层正交本体：版本注疏、篇章体例、人物谱系、时代典制、时间、地理六轴与七层抽象阶梯；并含实体·索引（人物 / 图谱 / 事件 / 战役 / 地理 / 世系 / 跨史对照）。',
  },
  {
    href: 'themes.html',
    title: '主题研究',
    desc: `天人之际、通古今之变等八个思想史议题，据本文与三家注立说；并含篇目·五体（${catalog.value ? catalog.value.stats.totalChapters : 130} 篇）、能力问题作答台、系列串联，及人物群像、十七役编年与世系结构。`,
  },
]);

onMounted(async () => {
  try {
    const core = await loadCore();
    catalog.value = core.catalog;
    ontology.value = core.schema;
    figures.value = core.figures;
    eventBook.value = core.events;
    ready.value = true;
  } catch (e) {
    errorMsg.value = String((e && e.message) || e);
  }
});
</script>

<template>
  <TopNav active="home" />
  <main class="main-container">
    <p v-if="!ready && !errorMsg" class="sj-note">数据载入中……</p>
    <p v-else-if="errorMsg" class="sj-note">数据载入失败：{{ errorMsg }}</p>
    <template v-else>
      <section class="sj-hero">
        <h1 class="sj-hero-title">《史记》深度本体论</h1>
        <p class="sj-hero-sub">Records of the Grand Historian · Deep Ontology</p>
        <p class="sj-hero-desc">{{ ontology.meta.scope }}</p>
        <div class="sj-hero-meta">
          <span class="sj-meta-item"><b>4</b> 轴 × <b>7</b> 层正交本体</span>
          <span class="sj-meta-item"><b>{{ catalog.stats.totalChapters }}</b> 篇 · <b>{{ catalog.stats.totalVolumes }}</b> 卷</span>
          <span class="sj-meta-item"><b>{{ figures.length }}</b> 位人物 · <b>{{ eventBook.events.length }}</b> 事件</span>
          <span class="sj-meta-item">三家注 · <b>{{ catalog.stats.editions }}</b> 种版本</span>
          <span class="sj-meta-item">系列：{{ ontology.series.title }}</span>
        </div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">五体结构</h2>
        <p class="sj-note">《史记》立纪传体之规模，以本纪、表、书、世家、列传五体统摄全书一百三十篇。</p>
        <div class="sj-body-grid">
          <div v-for="b in bodyCards" :key="b.id" class="sj-body-card" :style="{ borderTopColor: BODY_COLOR[b.id] }">
            <div class="sj-body-name">{{ BODY_LABEL[b.id] }} <span class="sj-body-count">{{ b.count }} 篇</span></div>
            <div class="sj-body-range">{{ b.volumeRange }}</div>
            <div class="sj-body-desc">{{ b.desc }}</div>
          </div>
        </div>
        <div class="sj-stats">
          <div v-for="s in bodyStats" :key="s.label" class="stat-row">
            <span class="stat-label">{{ s.label }}</span>
            <span class="stat-track"><span class="stat-bar" :style="{ width: s.pct + '%', background: s.color }"></span></span>
            <span class="stat-value">{{ s.n }} 篇</span>
          </div>
        </div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">版本体系</h2>
        <p class="sj-note">以中华书局点校本《史记》修订本（2014）为底本，广校宋刻至清刻诸本及日本古钞、敦煌写本；三家注合刊。</p>
        <div class="card-grid">
          <div v-for="e in edList" :key="e.id" class="card">
            <h3>{{ e.name }}<span v-if="e.role === '底本'" class="sj-tag sj-tag-base">底本</span></h3>
            <p>{{ e.publisher || e.author || '' }}{{ e.year ? ' · ' + e.year : '' }}</p>
            <p>{{ e.note || '' }}</p>
            <p v-if="e.features" class="sj-feat">
              <span v-for="f in e.features" :key="f" class="sj-chip">{{ f }}</span>
            </p>
          </div>
        </div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">本站结构</h2>
        <div class="card-grid">
          <a v-for="c in navCards" :key="c.href" class="card sj-navcard" :href="c.href">
            <h3>{{ c.title }}<span v-if="c.tag" class="sj-navcard-tag">{{ c.tag }} ↗</span></h3>
            <p>{{ c.desc }}</p>
          </a>
        </div>
      </section>
    </template>
  </main>
  <AppFooter />
</template>
