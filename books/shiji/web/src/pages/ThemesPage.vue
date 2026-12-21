<script setup>
/* 主题研究页：思想史八议题 + 事件分布 + 人物群像 + 战争长编 + 世系；
 * 并已并入原「篇目·五体」「能力问题·作答台」「系列串联」三个栏目。 */
import { ref, shallowRef, reactive, computed, onMounted, nextTick } from 'vue';
import TopNav from '../components/TopNav.vue';
import AppFooter from '../components/AppFooter.vue';
import ArchiveOverlay from '../components/ArchiveOverlay.vue';
import ChaptersSection from '../components/ChaptersSection.vue';
import CqSection from '../components/CqSection.vue';
import SeriesSection from '../components/SeriesSection.vue';
import EditionsSection from '../components/EditionsSection.vue';
import { loadCore, loadThemes, buildIdx } from '../lib/data.js';
import { termLabels } from '../lib/labels.js';

const ready = ref(false);
const errorMsg = ref('');
const themes = ref(null);
const catalog = ref(null);
const figures = ref([]);
const events = ref({ events: [], battles: [], places: [], lineages: [], crossBookMap: [] });
const series = ref({});
const cq = ref(null);
const idx = shallowRef({ fig: new Map(), ev: new Map(), bt: new Map(), pl: new Map(), ln: new Map(), ch: new Map() });
const labels = ref({ role: {}, kind: {}, rel: {} });
const stack = ref([]);
const kindHost = ref(null);

const ctx = reactive({
  cq: null,
  chapters: [],
  bodies: [],
  figures: [],
  idx: { fig: new Map(), ev: new Map(), bt: new Map(), pl: new Map(), ln: new Map(), ch: new Map() },
  labels: { role: {}, kind: {}, rel: {} },
});

const counts = computed(() => (themes.value ? themes.value.meta.counts : {}));

function figName(id) {
  const f = idx.value.fig.get(id);
  return f ? f.name : id;
}
function figChip(id) {
  const f = idx.value.fig.get(id);
  return f ? { id, name: f.name } : null;
}
function evChip(id) {
  const e = idx.value.ev.get(id);
  return e ? { id, name: e.name } : null;
}
function chapterRef(cid) {
  const c = idx.value.ch.get(cid);
  return c ? { id: cid, title: c.title } : null;
}

const themeCards = computed(() => {
  if (!themes.value) return [];
  return themes.value.themes.map((t, i) => ({
    no: String(i + 1).padStart(2, '0'),
    id: t.id,
    title: t.title,
    thesis: t.thesis,
    paras: t.paras,
    evidence: t.evidence || [],
    refs: (t.refs || []).map(figChip).filter(Boolean),
    evs: (t.evs || []).map(evChip).filter(Boolean),
    chapters: (t.chapters || []).map(chapterRef).filter(Boolean),
  }));
});

function open(kind, id) { stack.value = stack.value.concat([{ kind, id }]); }
function back() { stack.value = stack.value.slice(0, -1); }
function close() { stack.value = []; }

/* 事件类型分布：纯 Canvas 横向条形图（零依赖，与老页同一套绘制参数） */
function drawKindBar() {
  const host = kindHost.value;
  const dist = themes.value ? themes.value.eventKindDist : null;
  if (!host || !dist || !dist.length) return;
  host.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'th-bars';
  const canvas = document.createElement('canvas');
  canvas.className = 'th-bars-canvas';
  wrap.appendChild(canvas);
  host.appendChild(wrap);
  requestAnimationFrame(() => {
    const cssW = wrap.clientWidth || 720;
    const W = Math.round(cssW * 2);
    const H = Math.max(40 * dist.length + 20, 120) * 2;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W / 2 + 'px';
    const ctx2 = canvas.getContext('2d');
    ctx2.scale(2, 2);
    const cw = W / 2;
    const rowH = (H / 2 - 20) / dist.length;
    const max = Math.max.apply(null, dist.map((d) => d.count));
    const labelW = 64;
    const padR = 48;
    const barH = 18;
    const colors = ['#a33333', '#7a6a4f', '#0f6b52', '#1d4ed8', '#7c2d12', '#5b4636', '#4a4a4a', '#2f4f7a'];
    ctx2.font = '13px serif';
    ctx2.textBaseline = 'middle';
    dist.forEach((d, i) => {
      const y = 10 + i * rowH + rowH / 2;
      ctx2.fillStyle = '#5b4636';
      ctx2.textAlign = 'right';
      ctx2.fillText(d.label, labelW - 8, y);
      const x0 = labelW;
      const w = ((cw - labelW - padR) * d.count) / max;
      ctx2.fillStyle = colors[i % colors.length];
      ctx2.fillRect(x0, y - barH / 2, w, barH);
      ctx2.fillStyle = '#a33333';
      ctx2.textAlign = 'left';
      ctx2.fillText(String(d.count), x0 + w + 6, y);
    });
  });
}

onMounted(async () => {
  try {
    const core = await loadCore();
    idx.value = buildIdx(core);
    labels.value = {
      role: termLabels(core.schema, 'roleCategory'),
      kind: termLabels(core.schema, 'eventKind'),
      rel: termLabels(core.schema, 'relationType'),
    };
    catalog.value = core.catalog;
    figures.value = core.figures;
    events.value = core.events;
    series.value = core.series || {};
    ctx.chapters = core.catalog.chapters || [];
    ctx.bodies = core.catalog.bodies || [];
    ctx.figures = core.figures;
    ctx.idx = idx.value;
    ctx.labels = labels.value;
    themes.value = await loadThemes();
    try {
      const cqRes = await fetch('./data/json/cq.json');
      if (cqRes.ok) {
        const cqData = await cqRes.json();
        cq.value = cqData;
        ctx.cq = cqData;
      }
    } catch (e) { /* 能力问题数据缺失时静默降级，不阻断主题内容 */ }
    ready.value = true;
    await nextTick();
    drawKindBar();
  } catch (e) {
    errorMsg.value = String((e && e.message) || e);
  }
});
</script>

<template>
  <TopNav active="themes" />
  <main class="main-container">
    <p v-if="!ready && !errorMsg" class="sj-note">主题数据载入中……</p>
    <p v-else-if="errorMsg" class="sj-note">数据载入失败：{{ errorMsg }}</p>
    <template v-else>
      <section class="sj-block th-hero">
        <h2 class="ink-title">{{ themes.meta.title }}</h2>
        <p class="sj-note">{{ themes.meta.subtitle }}</p>
        <div class="sj-stats">
          <div class="stat-pill"><b>{{ counts.themes }}</b><span>思想议题</span></div>
          <div class="stat-pill"><b>{{ counts.figures }}</b><span>库内人物</span></div>
          <div class="stat-pill"><b>{{ counts.events }}</b><span>大事</span></div>
          <div class="stat-pill"><b>{{ counts.battles }}</b><span>战役</span></div>
          <div class="stat-pill"><b>{{ counts.lineages }}</b><span>世系</span></div>
        </div>
        <nav class="th-nav">
          <a v-for="(t, i) in themes.themes" :key="t.id" class="th-anchor" :href="'#' + t.id">
            <span class="th-anchor-no">{{ String(i + 1).padStart(2, '0') }}</span>{{ t.title.split('：')[0] }}
          </a>
        </nav>
        <nav class="th-nav sf-nav">
          <a class="th-anchor" href="#sf-chapters"><span class="th-anchor-no">篇</span>篇目·五体</a>
          <a class="th-anchor" href="#sf-cq"><span class="th-anchor-no">问</span>能力问题</a>
          <a class="th-anchor" href="#sf-series"><span class="th-anchor-no">系</span>系列串联</a>
          <a class="th-anchor" href="#sf-editions"><span class="th-anchor-no">版</span>版本源流</a>
        </nav>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">议题：司马迁的八个核心追问</h2>
        <article v-for="t in themeCards" :id="t.id" :key="t.id" class="th-card">
          <header class="th-card-head">
            <span class="th-no">{{ t.no }}</span>
            <div>
              <h3 class="th-title">{{ t.title }}</h3>
              <p class="th-thesis">{{ t.thesis }}</p>
            </div>
          </header>
          <div class="th-body"><p v-for="(p, i) in t.paras" :key="i">{{ p }}</p></div>
          <div v-if="t.evidence.length" class="th-evidence">
            <b>原文据</b>
            <ul><li v-for="(e, i) in t.evidence" :key="i">{{ e }}</li></ul>
          </div>
          <div class="th-links">
            <div v-if="t.refs.length" class="th-link-row">
              <span>相关人物</span>
              <div><span v-for="f in t.refs" :key="f.id" class="th-chip sj-jump" :title="f.id" @click="open('figure', f.id)">{{ f.name }}</span></div>
            </div>
            <div v-if="t.evs.length" class="th-link-row">
              <span>相关事件</span>
              <div><span v-for="e in t.evs" :key="e.id" class="th-chip th-chip-ev sj-jump" :title="e.id" @click="open('event', e.id)">{{ e.name }}</span></div>
            </div>
            <div v-if="t.chapters.length" class="th-link-row">
              <span>本证篇目</span>
              <div><span v-for="c in t.chapters" :key="c.id" class="th-chip th-chip-ch" :title="c.id">《{{ c.title }}》</span></div>
            </div>
          </div>
        </article>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">事件类型分布</h2>
        <p class="sj-note">库内 {{ counts.events }} 件大事按本体 eventKind 词表统计；战争与嗣统两类最密，正见三千年"国之大事在祀与戎"。</p>
        <div ref="kindHost"></div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">人物群像：十五类入史者</h2>
        <p class="sj-note">依本体身份词表自动分组，点击姓名可开人物档案卡；分组口径即《史记》列传的社会覆盖面。</p>
        <div class="th-groups">
          <div v-for="g in themes.groups" :key="g.title" class="th-group">
            <div class="th-group-head"><b>{{ g.title }}</b><span class="th-group-count">{{ g.count }} 人</span></div>
            <p class="th-group-intro">{{ g.intro }}</p>
            <div class="th-group-chips">
              <span v-for="m in g.members" :key="m.id" class="th-chip sj-jump" :title="m.id" @click="open('figure', m.id)">{{ m.name }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">战争长编：十七役编年</h2>
        <table class="sj-table">
          <thead><tr><th>时间</th><th>战役</th><th>地</th><th>结局</th></tr></thead>
          <tbody>
            <tr v-for="b in themes.battles" :key="b.id">
              <td class="th-year">{{ b.year }}</td>
              <td>
                <span v-if="b.eventId" class="sj-jump th-evlink" @click="open('event', b.eventId)">{{ b.name }}</span>
                <template v-else>{{ b.name }}</template>
              </td>
              <td>{{ b.placeName || '—' }}</td>
              <td class="th-result">{{ b.result || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">王朝世系：二十家</h2>
        <table class="sj-table">
          <thead><tr><th>世系</th><th>国 / 朝</th><th>始祖或首封</th><th>入谱</th><th>说明</th></tr></thead>
          <tbody>
            <tr v-for="l in themes.lineages" :key="l.id">
              <td><b>{{ l.name }}</b></td>
              <td>{{ l.polity || '—' }}</td>
              <td>{{ l.ancestor ? figName(l.ancestor) : '—' }}</td>
              <td>{{ l.members }} 人</td>
              <td class="sj-dim">{{ l.note || '' }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">方法与依据</h2>
        <ul class="th-method"><li v-for="(m, i) in themes.meta.method" :key="i">{{ m }}</li></ul>
        <p class="sj-dim">{{ themes.meta.sourceNote }}</p>
      </section>

      <div class="sf-divider"><span>以下栏目已并入「主题研究」</span></div>

      <ChaptersSection v-if="catalog" :catalog="catalog" />
      <CqSection v-if="cq" :cq="cq" :ctx="ctx" @open="(o) => open(o.kind, o.id)" />
      <SeriesSection :series="series" :figures="figures" :events="events" />
      <EditionsSection />
    </template>
  </main>
  <AppFooter />
  <ArchiveOverlay
    :stack="stack"
    :idx="idx"
    :labels="labels"
    @close="close"
    @back="back"
    @jump="(j) => open(j.kind, j.id)"
  />
</template>
