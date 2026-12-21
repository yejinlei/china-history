<script setup>
/* 版本阅读页（原 corpus.html）：全本阅读器 · 百三十篇目录 · 版本源流与入藏状况。
 * 逻辑逐点对应老站 assets/app.js 的 ref* 系列，含交叉注释：分层开关条四层，
 * 正文四态互斥单选，三家注按家叠加，白话注随开关联动并以「收起 / 展开」折叠。 */
import { ref, reactive, computed, watch, onMounted, onUnmounted, shallowRef } from 'vue';
import TopNav from '../components/TopNav.vue';
import AppFooter from '../components/AppFooter.vue';
import BlockList from '../components/BlockList.vue';
import ParallelRows from '../components/ParallelRows.vue';
import ArchiveOverlay from '../components/ArchiveOverlay.vue';
import { loadCore, buildIdx } from '../lib/data.js';
import { BODY_LABEL, BODY_ORDER, BODY_COLOR, termLabels } from '../lib/labels.js';
import {
  REF_HOUSES, SJZ_UNITS, BODY_MODE_LABEL, BODY_MODES,
  refHousesApply, refEditionIds, refCountChars, refTableHtml, refHouseKeys, refAnyHouse,
  loadCorpusManifest, loadCorpusUnit, loadChapterNotes, buildRefSeq, refPurifyRows,
} from '../lib/corpus.js';

const REF_LS = 'shiji_ref_reader_v1';
const KIND = { chapter: '篇目', fig: '人物', ev: '事件' };

/* ---- 数据装载 ---- */
const ready = ref(false);
const errorMsg = ref('');
const chapters = ref([]);
const bodies = ref([]);
const figures = ref([]);
const eventBook = ref({ events: [], battles: [] });
const texts = ref([]);
const materials = ref([]);
const statusLabel = ref({});
const seq = ref([]);
const idx = shallowRef({ fig: new Map(), ev: new Map(), bt: new Map(), pl: new Map(), ln: new Map(), ch: new Map() });
const labels = ref({ role: {}, kind: {}, rel: {} });

/* ---- 阅读状态 ---- */
const tab = ref('reader');
const body = ref('fan');
const houses = reactive({ jj: false, sy: false, zy: false });
const panel = ref('');
const chapter = ref('sj001');
const query = ref('');

/* ---- 视图数据 ---- */
const view = reactive({
  loading: false, error: '', empty: false,
  meta: null, loc: '', kindLabel: '', kindColor: '', chars: 0, noteLabel: '', edAbbr: '',
  hints: [], mode: '', ann: false, nSel: 0, blocks: [], parallel: null,
  prev: null, next: null, idxPos: -1, total: 0,
});

const stack = ref([]);
function open(kind, id) { stack.value = stack.value.concat([{ kind, id }]); }
function back() { stack.value = stack.value.slice(0, -1); }
function closeOverlay() { stack.value = []; }

const housesApply = computed(() => refHousesApply(body.value, chapter.value));
const totalChapters = computed(() => chapters.value.length || 130);

function chaptersOf(b) { return chapters.value.filter((c) => c.body === b); }
const bodyCount = computed(() => {
  const o = {};
  BODY_ORDER.forEach((b) => { o[b] = chaptersOf(b).length; });
  return o;
});

/* ---- 状态持久化与深链 ---- */
function save() {
  try { localStorage.setItem(REF_LS, JSON.stringify({ body: body.value, houses: { ...houses }, panel: panel.value })); } catch (e) { /* 隐私模式下忽略 */ }
}
function restore() {
  try {
    const o = JSON.parse(localStorage.getItem(REF_LS) || '{}');
    if (o.body && BODY_MODE_LABEL[o.body]) body.value = o.body;
    if (o.houses) REF_HOUSES.forEach((h) => { if (typeof o.houses[h.k] === 'boolean') houses[h.k] = o.houses[h.k]; });
    if (o.panel === 'appendix' || o.panel === 'materials') panel.value = o.panel;
  } catch (e) { /* 无持久化时用默认态 */ }
}
function parseHash() {
  const h = (location.hash || '').replace(/^#/, '');
  if (!h) return;
  /* 版本源流已并入主题研究，旧深链改跳其锚点 */
  if (/(?:^|&)t=editions(?:&|$)/.test(h)) { location.replace('themes.html#sf-editions'); return; }
  h.split('&').forEach((kv) => {
    const i = kv.indexOf('=');
    if (i < 0) return;
    const k = kv.slice(0, i);
    const v = decodeURIComponent(kv.slice(i + 1));
    if (k === 'c' && /^sj(?:z\d{2}|\d{3})$/.test(v)) chapter.value = v;
    else if (k === 'b' && BODY_MODE_LABEL[v]) body.value = v;
    else if (k === 'h') { REF_HOUSES.forEach((x) => { houses[x.k] = v.indexOf(x.k) >= 0; }); }
    else if (k === 't') tab.value = (v === 'catalog') ? v : 'reader';
    else if (k === 'panel') panel.value = (v === 'appendix' || v === 'materials') ? v : '';
    else if (k === 'ed') {
      const map = { baiwen: 'fan', baiwen_cn: 'jian', zh: 'baihua', kanripo: 'kanripo', kanripo_cn: 'kanripo_cn' };
      if (map[v]) body.value = map[v];
      else if (v === 'sanjiazhu') { body.value = 'fan'; houses.jj = true; houses.sy = true; houses.zy = true; }
      else if (v === 'sanjiazhu_cn') { body.value = 'jian'; houses.jj = true; houses.sy = true; houses.zy = true; }
    } else if (k === 'n') { houses.jj = v.indexOf('jj') >= 0; houses.sy = v.indexOf('sy') >= 0; houses.zy = v.indexOf('zy') >= 0; }
    else if (k === 'p' && v === '1') body.value = 'parallel';
  });
}
function hashOf() {
  let h = '#c=' + chapter.value + '&b=' + body.value;
  const hs = refHouseKeys(houses);
  h += '&h=' + (hs || '0');
  if (tab.value !== 'reader') h += '&t=' + tab.value;
  if (panel.value) h += '&panel=' + panel.value;
  return h;
}
const booting = ref(true);
function go(patch) {
  Object.keys(patch).forEach((k) => {
    if (k === 'houses') REF_HOUSES.forEach((x) => { houses[x.k] = !!patch.houses[x.k]; });
    else if (k === 'body') body.value = patch.body;
    else if (k === 'chapter') chapter.value = patch.chapter;
    else if (k === 'tab') tab.value = patch.tab;
    else if (k === 'panel') panel.value = patch.panel;
    else if (k === 'query') query.value = patch.query;
  });
  save();
  const h = hashOf();
  if (location.hash === h) afterStateChange();
  else location.hash = h;
}

/* ---- 篇目元数据 ---- */
function sjzIndex(id) { return SJZ_UNITS.findIndex((u) => u[0] === id); }
function chapterMeta(id) {
  if (/^sjz/.test(id)) {
    const i = sjzIndex(id);
    return { title: i >= 0 ? SJZ_UNITS[i][1] : id, body: 'appendix', no: null };
  }
  const c = idx.value.ch.get(id);
  return c ? { title: c.title, body: c.body, no: c.volume } : { title: id, body: 'benji', no: null };
}

/* ---- 正文加载 ---- */
function buildBlocks(unit, blockHouses, plain, notesMap) {
  return unit.blocks.map((b, i) => ({
    kind: b.t,
    text: b.t === 't' ? null : b.v,
    html: b.t === 't' ? (plain ? b.v : refTableHtml(b.v, blockHouses)) : null,
    plain,
    houses: blockHouses,
    notes: (notesMap && notesMap[i]) ? notesMap[i] : null,
  }));
}

async function loadReader() {
  if (!ready.value || query.value) return;
  const mode = body.value;
  const hs = { ...houses };
  const ch = chapter.value;
  const meta = chapterMeta(ch);
  const isApp = /^sjz/.test(ch);
  const ids = refEditionIds(mode, hs, ch);
  view.loading = true; view.error = ''; view.empty = false; view.parallel = null;
  const notesP = ((mode === 'baihua' || mode === 'parallel') && !isApp)
    ? loadChapterNotes(ch) : Promise.resolve(null);
  try {
    const [res, notes] = await Promise.all([
      Promise.all(ids.map((id) => loadCorpusUnit(texts.value, id, ch))),
      notesP,
    ]);
    const c = res[0];
    const zhC = res[1] || null;
    if (!c) { view.loading = false; view.empty = true; return; }

    const ann = (ids[0] === 'sanjiazhu' || ids[0] === 'sanjiazhu_cn');
    const nSel = REF_HOUSES.filter((h) => hs[h.k]).length;
    /* 附录·序例无独立白文本，恒以完整三家注本呈现，避免按家收起时丢字 */
    const useHouses = !ann ? {} : (isApp ? { jj: true, sy: true, zy: true } : hs);
    const blockHouses = notes ? hs : useHouses;
    const chars = refCountChars(c, useHouses);
    const ed = (texts.value || []).find((t) => t.id === ids[0]) || {};
    const apply = refHousesApply(mode, ch);
    const isBh = (mode === 'baihua') || (mode === 'parallel' && !ann);
    const noteLabel = !apply ? '无注疏'
      : (isApp ? '三家注全编'
        : (nSel ? (isBh ? '白话注：' : '三家注：')
          + REF_HOUSES.filter((h) => hs[h.k]).map((h) => h.label).join('·')
          : (isBh ? '白话无注' : '白文无注')));

    let notesMap = null;
    if (notes && notes.length) {
      notesMap = {};
      notes.forEach((x) => { (notesMap[x.b] = notesMap[x.b] || []).push(x); });
    }

    const hints = [];
    if (isApp) {
      hints.push('附录·序例七篇无独立白文本，此处径以完整三家注本（集解·索隐·正义）呈现。');
    } else if (ann && nSel > 0 && nSel < 3 && mode !== 'parallel') {
      hints.push('三家注本中注文与正文交错编排、原书未加分隔：收起某家时，该家所辖段落内的文字（含夹带的正文）会一并收起。欲读完整白文，可切到「繁体白文」「简体白文」，或把三家一齐点开。');
    } else if (mode === 'parallel' && nSel > 0) {
      hints.push('简白对照下两栏形式一致：左为纯净简体原文、右为现代白话，三家注均收在<strong>段下注疏卡</strong>——左卡是文言原注、右卡是白话今译，按上方集解·索隐·正义开关显隐，不再插入正文。');
    } else if (mode === 'parallel') {
      hints.push('左为纯净简体原文、右为现代白话，逐段对照；打开上方集解·索隐·正义任一开关，段下即出现对应注疏卡（左文言原注、右白话今译）。');
    } else if (isBh) {
      hints.push('当前为本站白话今译；每一段之下按家嵌入该处注疏的<strong>白话今译</strong>，点开「原注」可对照三家注文言原文。三家注开关在此态下控制白话注的显隐，与原文态各自独立。');
    } else if (nSel > 0 && !apply) {
      hints.push('当前正文为「' + BODY_MODE_LABEL[mode] + '」，不含注文；注疏开关已置灰。切到「繁体白文」「简体白文」或「简白对照」，即可按家显示或隐藏注文。');
    }

    const i = seq.value.indexOf(ch);
    view.meta = meta;
    view.loc = (meta.no != null) ? '卷 ' + meta.no + ' / 130' : '附录·序例';
    view.kindLabel = BODY_LABEL[meta.body] || '序例';
    view.kindColor = BODY_COLOR[meta.body] || '#7a6a4f';
    view.chars = chars;
    view.noteLabel = noteLabel;
    view.edAbbr = ed.abbr || ids[0];
    view.hints = hints;
    view.mode = mode;
    view.ann = ann;
    view.nSel = nSel;
    view.idxPos = i;
    view.total = seq.value.length;
    view.prev = i > 0 ? seq.value[i - 1] : null;
    view.next = (i >= 0 && i < seq.value.length - 1) ? seq.value[i + 1] : null;

    if (mode === 'parallel' && !isApp) {
      /* 两栏形式统一：均为「纯净正文 + 段下注疏卡」。左栏三家注夹注本现场提纯，
       * 注文收到段下（文言原注）；右栏白话用按段今注（白话今译 + 原注展开）。 */
      const zhRows = zhC ? zhC.blocks.map((b, i) => ({
        kind: b.t,
        text: b.v,
        html: null,
        notes: (notesMap && notesMap[i]) ? notesMap[i] : [],
      })) : null;
      view.parallel = {
        ann,
        nSel,
        srcRows: refPurifyRows(c, hs),
        zhRows,
      };
      view.blocks = [];
    } else {
      view.blocks = buildBlocks(c, blockHouses, !ann, notesMap);
      view.parallel = null;
    }
    view.loading = false;
  } catch (err) {
    view.loading = false;
    view.error = String((err && err.message) || err);
  }
}

function afterStateChange() {
  if (booting.value) return;
  if (tab.value === 'reader' && !query.value) loadReader();
}

/* ---- 检索 ---- */
const searchHits = computed(() => {
  const q = query.value;
  if (!q) return [];
  const out = [];
  const low = q.toLowerCase();
  chapters.value.forEach((c) => {
    if (c.title.indexOf(q) >= 0 || c.id.indexOf(low) >= 0) {
      out.push({ kind: 'chapter', id: c.id, label: c.title, sub: BODY_LABEL[c.body] + ' · 卷 ' + c.volume });
    }
  });
  figures.value.forEach((f) => {
    if (f.name.indexOf(q) >= 0 || (f.alias || []).some((a) => a.indexOf(q) >= 0)) {
      out.push({ kind: 'fig', id: f.id, label: f.name, sub: (labels.value.role[f.role] || '') + (f.era ? ' · ' + f.era : '') });
    }
  });
  (eventBook.value.events || []).forEach((e) => {
    if (e.name.indexOf(q) >= 0) out.push({ kind: 'ev', id: e.id, label: e.name, sub: (e.year || '') + ' · ' + (labels.value.kind[e.kind] || '') });
  });
  (eventBook.value.battles || []).forEach((b) => {
    if (b.event && b.name.indexOf(q) >= 0) out.push({ kind: 'ev', id: b.event, label: b.name, sub: '战役 · ' + (b.year || '') });
  });
  return out;
});

/* ---- 目录 / 版本 / 资料面板 ---- */
const catGroups = computed(() => BODY_ORDER.map((b) => {
  const items = chaptersOf(b);
  if (!items.length) return null;
  return {
    body: b,
    label: BODY_LABEL[b],
    color: BODY_COLOR[b],
    items,
    range: items.length ? '卷 ' + items[0].volume + '—' + items[items.length - 1].volume : '',
  };
}).filter(Boolean));

function matFilesHtml() { return ''; }

/* ---- 搜索输入（带中文输入法合成期处理与防抖） ---- */
let composing = false;
let searchTimer = null;
function onSearchInput(e) {
  query.value = e.target.value.trim();
  if (composing) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { /* query 变化已由 computed 处理 */ }, 260);
}
function onSearchCompositionStart() { composing = true; clearTimeout(searchTimer); }
function onSearchCompositionEnd(e) {
  composing = false;
  query.value = e.target.value.trim();
}
function onCatalogChange(e) { if (e.target.value) go({ chapter: e.target.value, query: '' }); }
function jumpTo(id) { go({ chapter: id, tab: 'reader', query: '' }); }

/* ---- 生命周期 ---- */
let onHashChange = null;
watch([body, chapter, tab, panel], afterStateChange);
watch(query, () => { if (!query.value) afterStateChange(); });
watch(houses, afterStateChange, { deep: true });

onMounted(async () => {
  try {
    const core = await loadCore();
    chapters.value = core.catalog.chapters || [];
    bodies.value = core.catalog.bodies || [];
    figures.value = core.figures;
    eventBook.value = core.events;
    seq.value = buildRefSeq(chapters.value);
    idx.value = buildIdx(core);
    labels.value = {
      role: termLabels(core.schema, 'roleCategory'),
      kind: termLabels(core.schema, 'eventKind'),
      rel: termLabels(core.schema, 'relationType'),
    };
    const man = await loadCorpusManifest();
    texts.value = man.texts || [];
    materials.value = man.materials || [];
    const sl = {};
    (man.statusVocab || []).forEach((s) => { sl[s.id] = s.label; });
    statusLabel.value = sl;

    restore();
    parseHash();
    ready.value = true;
    booting.value = false;
    if (tab.value === 'reader' && !query.value) loadReader();
  } catch (e) {
    errorMsg.value = String((e && e.message) || e);
    booting.value = false;
  }
  onHashChange = () => { parseHash(); afterStateChange(); };
  window.addEventListener('hashchange', onHashChange);
});
onUnmounted(() => { if (onHashChange) window.removeEventListener('hashchange', onHashChange); });
</script>

<template>
  <TopNav active="corpus" />
  <main class="main-container">
    <section class="sj-block">
      <p v-if="!ready && !errorMsg" class="sj-note">数据载入中……</p>
      <p v-else-if="errorMsg" class="sj-note">数据载入失败：{{ errorMsg }}</p>
      <template v-else>
        <div class="subtabs" id="ref-tabs">
          <button class="subtab" :class="{ active: tab === 'reader' }" @click="go({ tab: 'reader', query: '' })">📖 全本阅读器（{{ totalChapters }} 篇 · 繁/简/白话/三家注）</button>
          <button class="subtab" :class="{ active: tab === 'catalog' }" @click="go({ tab: 'catalog', query: '' })">📑 百三十篇目录（五体）</button>
        </div>

        <!-- 阅读器 -->
        <div v-if="tab === 'reader'" class="ancient-border ref-panel">
          <div class="ref-layer-bar">
            <div class="ref-layer-row is-layer" data-layer="L1">
              <span class="ref-layer-idx">层 1</span><span class="ref-layer-tag">正文四态</span>
              <div class="ref-layer-group">
                <button v-for="k in BODY_MODES" :key="k" class="ref-layer-btn" :class="{ on: body === k }" @click="go({ body: k })">{{ BODY_MODE_LABEL[k] }}</button>
              </div>
              <span class="ref-layer-note">繁·简·白话·对照，四态互斥单选；三家注附于繁体·简体原文</span>
            </div>
            <div class="ref-layer-row is-layer" data-layer="L2">
              <span class="ref-layer-idx">层 2</span><span class="ref-layer-tag">三家注按家</span>
              <div class="ref-layer-group">
                <button
                  v-for="h in REF_HOUSES" :key="h.k"
                  class="ref-layer-btn"
                  :class="{ on: houses[h.k] && housesApply }"
                  :disabled="!housesApply"
                  :title="housesApply ? '' : '白话今译／Kanripo 校本（繁简）为独立无注本，切回原文态即可按家显示注文'"
                  @click="go({ houses: { ...houses, [h.k]: !houses[h.k] } })"
                >{{ h.label }}</button>
              </div>
              <span class="ref-layer-note">{{ housesApply ? '可按家叠加显隐：集解·索隐·正义各自独立开关' : '当前「' + BODY_MODE_LABEL[body] + '」为独立无注本，注疏开关暂不生效' }}</span>
            </div>
            <div class="ref-layer-row is-layer" data-layer="L3">
              <span class="ref-layer-idx">层 3</span><span class="ref-layer-tag">序例七篇</span>
              <div class="ref-layer-group">
                <button v-for="u in SJZ_UNITS" :key="u[0]" class="ref-layer-btn" :class="{ on: chapter === u[0] }" @click="jumpTo(u[0])">{{ u[1] }}</button>
                <button class="ref-layer-btn" :class="{ on: panel === 'appendix' }" @click="go({ panel: panel === 'appendix' ? '' : 'appendix' })">七篇说明</button>
              </div>
              <span class="ref-layer-note">集解序·补史记序·索隐序与后序·正义序与论例·三皇本纪，共 {{ SJZ_UNITS.length }} 篇，点击即读</span>
            </div>
            <div class="ref-layer-row is-layer" data-layer="L4">
              <span class="ref-layer-idx">层 4</span><span class="ref-layer-tag">影印·考订</span>
              <div class="ref-layer-group">
                <button class="ref-layer-btn" :class="{ on: panel === 'materials' }" @click="go({ panel: panel === 'materials' ? '' : 'materials' })">资料索引（{{ materials.length }} 种）</button>
              </div>
              <span class="ref-layer-note">影印善本 · 注疏 · 考订著作，已随站入库者可在线查阅与下载</span>
            </div>
            <div class="ref-layer-row" data-layer="L0">
              <span class="ref-layer-idx">参校</span><span class="ref-layer-tag">参校本</span>
              <div class="ref-layer-group">
                <button class="ref-layer-btn" :class="{ on: body === 'kanripo' }" @click="go({ body: 'kanripo' })">Kanripo 校本</button>
                <button class="ref-layer-btn" :class="{ on: body === 'kanripo_cn' }" @click="go({ body: 'kanripo_cn' })">Kanripo 校本·简</button>
              </div>
              <span class="ref-layer-note">独立无注校本，繁简两态，供异文比勘</span>
            </div>
          </div>

          <div class="ref-tools">
            <input class="ref-search" :value="query" placeholder="检索百三十篇篇目 · 人物 · 事件（如「淮阴侯」「鸿门」）" @input="onSearchInput" @compositionstart="onSearchCompositionStart" @compositionend="onSearchCompositionEnd">
            <select class="rd-select" :value="chapter" @change="onCatalogChange">
              <option value="">— 选择篇目，直接跳转 —</option>
              <optgroup v-for="b in BODY_ORDER" :key="b" :label="BODY_LABEL[b] + ' · ' + bodyCount[b] + ' 篇'">
                <option v-for="c in chaptersOf(b)" :key="c.id" :value="c.id">{{ c.title }}（卷 {{ c.volume }}）</option>
              </optgroup>
              <optgroup label="附录 · 序例">
                <option v-for="u in SJZ_UNITS" :key="u[0]" :value="u[0]">{{ u[1] }}</option>
              </optgroup>
            </select>
          </div>

          <div id="ref-reader">
            <div v-if="query" class="ref-layer-block">
              <div class="ref-search-sum">检索“<strong>{{ query }}</strong>”命中 <strong>{{ searchHits.length }}</strong> 条<span v-if="searchHits.length > 80">，先列前 80 条</span>。篇目点击即读，人物／事件点击看档案卡。</div>
              <div v-for="(h, i) in searchHits.slice(0, 80)" :key="i" class="ref-search-row">
                <div class="ref-search-row-h">
                  <span class="ref-search-row-kind">{{ KIND[h.kind] }}</span>
                  <span class="ref-search-row-cite">{{ h.label }}</span>
                  <span class="ref-search-row-sub">{{ h.sub || '' }}</span>
                  <button v-if="h.kind === 'chapter'" class="btn btn-sm" style="margin-left:auto;" @click="jumpTo(h.id)">阅读 →</button>
                  <button v-else class="btn btn-sm" style="margin-left:auto;" @click="open(h.kind === 'fig' ? 'figure' : 'event', h.id)">档案卡 →</button>
                </div>
              </div>
              <div v-if="!searchHits.length" class="ref-layer-empty">未找到匹配条目。可试篇题（如「本纪」「淮阴侯」）、人物名或事件名（如「鸿门」）。</div>
            </div>

            <div v-else-if="view.loading" class="rd-loading">正在载入《{{ view.meta ? view.meta.title : '' }}》…</div>
            <div v-else-if="view.error" class="empty-state">
              <h3>正文未能载入</h3>
              <p>{{ view.error }}</p>
              <p class="text-sm">本页正文以独立文件保存（corpus/texts/），请通过 http(s) 访问本页。</p>
            </div>
            <div v-else-if="view.empty" class="empty-state"><p>该篇在本版本文本中暂缺。</p></div>
            <template v-else-if="view.meta">
              <div class="rd-head">
                <div class="rd-head-line">
                  <span class="ov-kind" :style="{ color: view.kindColor, borderColor: view.kindColor }">{{ view.kindLabel }}</span>
                  <h3 class="rd-title">{{ view.meta.title }}</h3>
                </div>
                <div class="rd-head-sub">{{ view.loc }} · {{ view.edAbbr }} · 约 {{ view.chars }} 字 · {{ view.noteLabel }}</div>
              </div>

              <div v-for="(h, i) in view.hints" :key="i" class="ref-hint" v-html="h"></div>

              <div v-if="view.mode === 'parallel' && view.parallel" class="ref-parallel">
                <div class="ref-pcol ref-pcol-src">
                  <div class="ref-pcol-h">简体原文<span v-if="view.parallel.nSel">（三家注：{{ view.parallel.nSel }} 家）</span></div>
                  <ParallelRows
                    v-if="view.parallel.srcRows && view.parallel.srcRows.length"
                    :rows="view.parallel.srcRows"
                    :houses="houses"
                    variant="src"
                  />
                  <div v-else class="ref-layer-empty">本篇原文暂缺。</div>
                </div>
                <div class="ref-pcol ref-pcol-zh">
                  <div class="ref-pcol-h">现代白话（本站今译）<span v-if="view.parallel.nSel">（注疏今译随开关）</span></div>
                  <ParallelRows
                    v-if="view.parallel.zhRows && view.parallel.zhRows.length"
                    :rows="view.parallel.zhRows"
                    :houses="houses"
                    variant="zh"
                  />
                  <div v-else class="ref-layer-empty">本篇白话今译暂缺。</div>
                </div>
              </div>
              <article v-else class="reader-content ancient-text">
                <BlockList :blocks="view.blocks" />
              </article>

              <nav class="rd-pager">
                <button v-if="view.prev" class="btn btn-sm" @click="jumpTo(view.prev)">← {{ chapterMeta(view.prev).title }}</button>
                <span v-else></span>
                <span class="rd-page-pos">{{ view.idxPos >= 0 ? (view.idxPos + 1) + ' / ' + view.total : '' }}</span>
                <button v-if="view.next" class="btn btn-sm" @click="jumpTo(view.next)">{{ chapterMeta(view.next).title }} →</button>
              </nav>
            </template>
          </div>

          <div id="ref-panels">
            <div v-if="panel === 'appendix'" class="ref-layer-block">
              <div class="ref-layer-h">附录 · 序例七篇（三家注合编本增收）</div>
              <div class="ref-app-btns">
                <button v-for="u in SJZ_UNITS" :key="u[0]" class="btn btn-sm" :class="{ active: chapter === u[0] }" @click="jumpTo(u[0])">{{ u[1] }}</button>
              </div>
              <div class="ref-layer-empty">集解序、补史记序、索隐序与后序、正义序与论例，及补史记·三皇本纪，共七篇；仅三家注合编本收录，点击即在上方阅读区翻开。</div>
            </div>
            <div v-if="panel === 'materials'" class="ref-layer-block">
              <div class="ref-layer-h">影印与考订资料（已随站入库 · 可在线查阅与下载）</div>
              <div class="card-grid">
                <div v-for="m in materials" :key="m.id" class="card sj-mat-card">
                  <h3>{{ m.title }} <span class="mat-status" :class="'mat-' + (m.status || 'absent')">{{ statusLabel[m.status] || m.status }}</span></h3>
                  <p class="sj-mat-sub">{{ [m.author, m.form, m.extent, m.size].filter(Boolean).join(' · ') }}</p>
                  <p>{{ m.note || '' }}</p>
                  <details v-if="(m.files || []).length" class="sj-mat-files">
                    <summary>影印件 {{ m.files.length }} 件 · 在线查阅</summary>
                    <a v-for="f in m.files" :key="f.label" class="sj-mat-file" :href="encodeURI(f.path)" target="_blank" rel="noopener">{{ f.label }}</a>
                  </details>
                  <p class="sj-mat-src">底本/来源：{{ m.edition || '—' }}<span v-if="m.source">（{{ m.source }}）</span></p>
                </div>
              </div>
              <div class="ref-layer-empty">与正文相关的影印善本、注疏与考订著作；影印件已随站入库，可就地查阅与下载；未获全文者仅列目以志待补。</div>
            </div>
          </div>
        </div>

        <!-- 目录（五体编次） -->
        <div v-else-if="tab === 'catalog'" class="ancient-border ref-panel">
          <h2 class="ink-title">百三十篇目录 · 依五体编次</h2>
          <p class="sj-note">点击篇名即回阅读器翻开该篇；阅读器现置「{{ BODY_MODE_LABEL[body] }}」<span v-if="housesApply">{{ refAnyHouse(houses) ? '、三家注按家显示' : '' }}</span><span v-else>（三家注开关已留待原文态生效）</span>。</p>
          <div v-for="g in catGroups" :key="g.body" class="ref-cat-group">
            <div class="ref-cat-h" :style="{ borderLeftColor: g.color }">{{ g.label }}<span class="ref-cat-meta">{{ g.items.length }} 篇 · {{ g.range }}</span></div>
            <div class="ref-cat-list">
              <button v-for="c in g.items" :key="c.id" class="ref-cat-item" :class="{ active: c.id === chapter }" @click="jumpTo(c.id)"><span class="rd-toc-no">{{ c.volume }}</span>{{ c.title }}</button>
            </div>
          </div>
          <div class="ref-cat-group">
            <div class="ref-cat-h" style="border-left-color:#7a6a4f;">附录 · 序例<span class="ref-cat-meta">7 篇 · 仅三家注本收录</span></div>
            <div class="ref-cat-list">
              <button v-for="u in SJZ_UNITS" :key="u[0]" class="ref-cat-item" :class="{ active: u[0] === chapter }" @click="jumpTo(u[0])"><span class="rd-toc-no">附</span>{{ u[1] }}</button>
            </div>
          </div>
        </div>
      </template>
    </section>
  </main>
  <AppFooter />
  <ArchiveOverlay :stack="stack" :idx="idx" :labels="labels" @close="closeOverlay" @back="back" @jump="(j) => open(j.kind, j.id)" />
</template>
