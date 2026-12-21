<script setup>
/* 时空舆图：时间与地理两轴。一页容纳两种视图——
   交互舆图（Leaflet，可缩放平移）与手绘舆图（Albers 投影 Canvas），
   共用同一时间轴、统计与「时代分布」「地名规范化」两张数据表。 */
import { ref, shallowRef, computed, onMounted, watch, nextTick } from 'vue';
import TopNav from '../components/TopNav.vue';
import AppFooter from '../components/AppFooter.vue';
import ArchiveOverlay from '../components/ArchiveOverlay.vue';
import AlbersMap from '../components/AlbersMap.vue';
import { loadCore, loadAtlas, buildIdx } from '../lib/data.js';
import { atYear, qualityLabel } from '../lib/labels.js';

const ready = ref(false);
const errorMsg = ref('');
const view = ref('interactive'); // interactive | scroll
const atlas = shallowRef(null);
const places = ref([]);
const placesMeta = ref(null);
const idx = shallowRef({ fig: new Map(), ev: new Map(), bt: new Map(), pl: new Map(), ln: new Map(), ch: new Map() });
const labels = ref({ role: {}, kind: {}, rel: {} });
const geoIdx = shallowRef(null);
const stack = ref([]);
const t = ref(-300);
const scrollCount = ref(0);

/* 图层开关 */
const showOnline = ref(false);
const showTerrain = ref(true);
const showSnap = ref(true);
const showGhost = ref(true);
const showCorridor = ref(true);
const showSettle = ref(true);
const showPins = ref(true);

const visibleCount = ref(0);
const mapEl = ref(null);
const placeQuery = ref('');

/* 政权分色·图例·残影·点地溯源 */
const polityLegend = ref([]);
const hoverTitle = ref('');
const snapGeo = shallowRef(null);
const placeCard = ref(null);
const milestoneRaw = shallowRef(null);
const placeIndex = shallowRef(new Map());

let map = null;
let L = null;
const ly = { osm: null, terrain: null, snap: null, ghost: null, corridor: null, settle: null, pins: null };
const snapCache = new Map();
let curSnapId = '';
const terrain = ref({ provinces: null, rivers: null, lakes: null, neighbors: null });
const corridor = shallowRef(null);
const settlement = shallowRef(null);

const PIN_COLOR = { figure: '#8b5a2b', event: '#b03a2c', battle: '#6a3d9a' };

const S = computed(() => (atlas.value && atlas.value.stats)
  || { figures: 0, events: 0, battles: 0, figuresLocated: 0, eventsLocated: 0, battlesLocated: 0 });
const curVisible = computed(() => (view.value === 'scroll' ? scrollCount.value : visibleCount.value));
const filteredPlaces = computed(() => {
  const k = placeQuery.value.trim();
  return places.value.filter((x) => !k || (x.key || '').indexOf(k) >= 0 || (x.modern || '').indexOf(k) >= 0);
});

function phaseAt(v) {
  const G = geoIdx.value;
  if (!G) return null;
  for (const dy of G.dynasties || []) {
    for (const ph of dy.phases || []) {
      const lo = ph.from == null ? -99999 : ph.from;
      const hi = ph.to == null ? 99999 : ph.to;
      if (v >= lo && v <= hi) return ph;
    }
  }
  return null;
}
function dynAt(v) {
  const G = geoIdx.value;
  if (!G) return null;
  for (const dy of G.dynasties || []) {
    const lo = dy.from == null ? -99999 : dy.from;
    const hi = dy.to == null ? 99999 : dy.to;
    if (v >= lo && v <= hi) return dy;
  }
  return null;
}
const curLabel = computed(() => {
  const d = dynAt(t.value);
  if (d) return d.title;
  return t.value < -403 ? '上古 · 无疆域快照' : '—';
});
const curOverview = computed(() => {
  const ph = phaseAt(t.value);
  return ph && ph.overview ? ph.overview : '';
});
const politySnapshot = computed(() => (placesMeta.value && placesMeta.value.politySnapshot) || null);

async function loadGeo(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('missing ' + url);
  return r.json();
}

/* ---------- 政权分色与图例 ---------- */
function tintOf(f) { return (f.properties || {}).tint || '#9c8f76'; }
function styleSnap(f) {
  const p = f.properties || {};
  if (p.layer === 'polity') {
    const c = tintOf(f);
    const isHover = hoverTitle.value && hoverTitle.value === p.title;
    const dim = hoverTitle.value && !isHover;
    return { color: c, weight: isHover ? 2.2 : 0.9, fillColor: c,
      fillOpacity: dim ? 0.04 : (isHover ? 0.5 : 0.24) };
  }
  return { color: 'rgba(120,88,46,.5)', weight: 0.7, fill: false };
}
const ghostStyle = { color: '#9a3b2e', weight: 1.1, dashArray: '5,5', fill: false, opacity: 0.5 };

function collectLegend(gj) {
  const out = [];
  const seen = new Set();
  ((gj && gj.features) || []).forEach((f) => {
    const p = f.properties || {};
    if (p.layer !== 'polity' || !p.title || seen.has(p.title)) return;
    seen.add(p.title);
    out.push({ title: p.title, tint: tintOf(f) });
  });
  return out;
}

function styleCorridor(f) {
  const k = (f.properties || {}).kind || 'wall';
  const col = (k === 'canal' || k === 'sea') ? '#2f7f96' : (k === 'road' ? '#b07d3a' : '#7a5a2e');
  return { color: col, weight: k === 'wall' ? 2 : 1.4, dashArray: k === 'sea' ? '6,5' : null };
}
function buildTerrain() {
  const layer = L.layerGroup();
  if (terrain.value.neighbors) layer.addLayer(L.geoJSON(terrain.value.neighbors, { pane: 'paneTerrain', style: { color: '#c3b79c', weight: 0.5, fillColor: '#e0d8c6', fillOpacity: 1 } }));
  if (terrain.value.provinces) layer.addLayer(L.geoJSON(terrain.value.provinces, { pane: 'paneTerrain', style: { color: '#bda87e', weight: 0.6, fillColor: '#ece0c2', fillOpacity: 1 } }));
  if (terrain.value.lakes) layer.addLayer(L.geoJSON(terrain.value.lakes, { pane: 'paneTerrain', style: { color: '#9ab8c2', weight: 0.5, fillColor: '#cfe0e6', fillOpacity: 1 } }));
  if (terrain.value.rivers) layer.addLayer(L.geoJSON(terrain.value.rivers, { pane: 'paneTerrain', style: { color: '#7ba6b8', weight: 0.8 } }));
  return layer;
}
function buildCorridor() {
  return corridor.value ? L.geoJSON(corridor.value, { pane: 'paneLine', style: styleCorridor }) : null;
}
function buildSettle() {
  if (!settlement.value) return null;
  const p = (f) => f.properties || {};
  return L.geoJSON(settlement.value, {
    pane: 'paneSettle',
    pointToLayer: (f, ll) => L.circleMarker(ll, {
      radius: p(f).capital ? 4 : 2.4,
      color: p(f).capital ? '#8b1a1a' : '#a08a5a',
      weight: 1,
      fillColor: p(f).capital ? '#8b1a1a' : '#c9b98a',
      fillOpacity: 0.9,
    }),
    onEachFeature: (f, lyr) => {
      if (p(f).ancient) lyr.bindTooltip(p(f).ancient);
      lyr.on('click', (e) => { if (e) L.DomEvent.stopPropagation(e); openPlace(f); });
    },
  });
}
function settleOn(f) {
  const q = f.properties || {};
  if (q.appear != null && t.value < q.appear) return false;
  if (q.vanish != null && t.value > q.vanish) return false;
  if (q.from != null && q.to != null) return t.value >= q.from - 1 && t.value <= q.to + 1;
  return true;
}
function pinsData() {
  const out = [];
  const A = atlas.value;
  if (!A) return out;
  const span = (a, b) => { const lo = a == null ? -99999 : a, hi = b == null ? 99999 : b; return t.value >= lo && t.value <= hi; };
  (A.figures || []).forEach((f) => { if (span(f.tFrom, f.tTo) && f.lon != null) out.push({ k: 'figure', id: f.id, name: f.name, lon: f.lon, lat: f.lat, sub: f.era + ' · ' + (f.nativePlace || '籍贯未详') }); });
  (A.events || []).forEach((e) => { if (span(e.tFrom, e.tTo) && e.lon != null) out.push({ k: 'event', id: e.id, name: e.name, lon: e.lon, lat: e.lat, sub: e.year + ' · ' + (e.placeNames || '') }); });
  (A.battles || []).forEach((b) => { if (b.yearNum != null && Math.abs(b.yearNum - t.value) <= 30 && b.lon != null) out.push({ k: 'battle', id: b.id, name: b.name, lon: b.lon, lat: b.lat, sub: b.year + ' · ' + (b.result || '') }); });
  return out;
}
function buildPins() {
  const list = pinsData();
  const layer = L.layerGroup();
  list.forEach((p) => {
    const m = L.circleMarker([p.lat, p.lon], {
      pane: 'panePins',
      radius: p.k === 'battle' ? 6 : 4.5, color: PIN_COLOR[p.k], weight: 1,
      fillColor: PIN_COLOR[p.k], fillOpacity: 0.85,
    });
    m.bindTooltip('<b>' + p.name + '</b><br>' + p.sub);
    m.on('click', () => open(p.k === 'figure' ? 'figure' : 'event', p.id));
    layer.addLayer(m);
  });
  visibleCount.value = list.length;
  return layer;
}

/* ---------- 快照切换：新快照 + 上一阶段残影 ---------- */
async function refreshSnap() {
  const ph = phaseAt(t.value);
  if (!ph) {
    if (ly.snap) { map.removeLayer(ly.snap); ly.snap = null; }
    if (ly.ghost) { map.removeLayer(ly.ghost); ly.ghost = null; }
    curSnapId = ''; snapGeo.value = null; polityLegend.value = [];
    return;
  }
  if (curSnapId === ph.snapshot && ly.snap) return;
  let gj = snapCache.get(ph.snapshot);
  if (!gj) { gj = await loadGeo('./data/geo/' + ph.file); snapCache.set(ph.snapshot, gj); }
  // 把当前快照留作残影（虚线勾出上一阶段疆界）
  if (ly.ghost) { map.removeLayer(ly.ghost); ly.ghost = null; }
  if (ly.snap && snapGeo.value) ly.ghost = L.geoJSON(snapGeo.value, { pane: 'paneGhost', style: ghostStyle, interactive: false });
  if (ly.snap) map.removeLayer(ly.snap);
  ly.snap = L.geoJSON(gj, { pane: 'paneSnap', style: styleSnap });
  curSnapId = ph.snapshot;
  snapGeo.value = gj;
  polityLegend.value = collectLegend(gj);
  if (showSnap.value) ly.snap.addTo(map);
  if (showGhost.value && ly.ghost) ly.ghost.addTo(map);
}
function refreshPins() {
  if (ly.pins) { map.removeLayer(ly.pins); ly.pins = null; }
  if (showPins.value) ly.pins = buildPins().addTo(map);
  else visibleCount.value = 0;
}
function applyVisibility() {
  const setL = (key, on) => {
    const lyr = ly[key];
    if (!lyr || !map) return;
    if (on) { if (!map.hasLayer(lyr)) map.addLayer(lyr); }
    else if (map.hasLayer(lyr)) map.removeLayer(lyr);
  };
  setL('terrain', showTerrain.value);
  setL('snap', showSnap.value);
  setL('ghost', showGhost.value);
  setL('corridor', showCorridor.value);
  setL('settle', showSettle.value);
  setL('pins', showPins.value);
  if (ly.osm) {
    if (showOnline.value) { if (!map.hasLayer(ly.osm)) { ly.osm.addTo(map); ly.osm.bringToBack(); } }
    else if (map.hasLayer(ly.osm)) map.removeLayer(ly.osm);
  }
}

/* ---------- 点地溯源 ---------- */
function openPlace(f) {
  const p = f.properties || {};
  const name = p.ancient || p.modern || '';
  const pl = placeIndex.value.get(name) || (p.modern ? placeIndex.value.get(p.modern) : null) || null;
  const ms = [];
  (((milestoneRaw.value || {}).features) || []).forEach((x) => {
    const site = (x.properties || {}).site || '';
    const parts = site.split(/[·、·\s]+/).filter(Boolean);
    if (parts.some((s) => s === name || (p.modern && s === p.modern))) {
      ms.push({ year: x.properties.year, headline: x.properties.headline });
    }
  });
  ms.sort((a, b) => a.year - b.year);
  placeCard.value = {
    name, modern: p.modern || '', capital: !!p.capital, remark: p.remark || '',
    dynasty: p.dynasty || '', from: p.from, to: p.to, pl, ms,
  };
}
function jumpYear(y) { t.value = y; }

function open(kind, id) { stack.value = stack.value.concat([{ kind, id }]); }
function back() { stack.value = stack.value.slice(0, -1); }
function close() { stack.value = []; }

const eraFigCount = (era) => ((atlas.value && atlas.value.figures) || []).filter((f) => f.era === era).length;
const eraEvCount = (era) => ((atlas.value && atlas.value.events) || []).filter((e) => e.era === era).length;
const qualityTip = (x) => ((x.quality === 'conflict' && x.conflictKm != null)
  ? '与史籍坐标约差 ' + Math.round(x.conflictKm) + ' km，已取史籍坐标为准' : '');

let timer = null;
watch(t, () => { clearTimeout(timer); timer = setTimeout(() => { refreshSnap(); refreshPins(); }, 180); });
watch([showTerrain, showSnap, showGhost, showCorridor, showSettle, showPins, showOnline], () => applyVisibility());
watch(hoverTitle, () => { if (ly.snap) ly.snap.setStyle(styleSnap); });
watch(view, async (v) => {
  if (v === 'interactive' && map) { await nextTick(); map.invalidateSize(); }
});

onMounted(async () => {
  try {
    const [core, a, gi] = await Promise.all([loadCore(), loadAtlas(), loadGeo('./data/geo/index.json')]);
    atlas.value = a.atlas;
    places.value = a.places;
    placesMeta.value = a.placesMeta;
    idx.value = buildIdx(core);
    geoIdx.value = gi;
    placeIndex.value = new Map((a.places || []).filter((x) => x.key).map((x) => [x.key, x]));
    const [prov, rivers, lakes, neigh, corr, settle, ms] = await Promise.all([
      loadGeo('./data/geo/base/provinces.geojson').catch(() => null),
      loadGeo('./data/geo/modern/rivers.geojson').catch(() => null),
      loadGeo('./data/geo/modern/lakes.geojson').catch(() => null),
      loadGeo('./data/geo/neighbors.geojson').catch(() => null),
      loadGeo('./data/geo/corridors.geojson').catch(() => null),
      loadGeo('./data/geo/settlements.geojson').catch(() => null),
      loadGeo('./data/geo/milestones.geojson').catch(() => null),
    ]);
    terrain.value = { provinces: prov, rivers, lakes, neighbors: neigh };
    corridor.value = corr;
    settlement.value = settle;
    milestoneRaw.value = ms;
    if (!window.L) throw new Error('地图库未载入');
    L = window.L;
    map = L.map(mapEl.value, { center: [35, 106], zoom: 4, minZoom: 3, maxZoom: 9, zoomControl: true });
    ['paneTerrain', 'paneGhost', 'paneSnap', 'paneLine', 'paneSettle', 'panePins'].forEach((n, i) => {
      map.createPane(n).style.zIndex = 350 + i * 10;
    });
    ly.osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 9, attribution: '© OpenStreetMap' });
    ly.terrain = buildTerrain().addTo(map);
    await refreshSnap();
    ly.corridor = buildCorridor(); if (ly.corridor) ly.corridor.addTo(map);
    ly.settle = buildSettle(); if (ly.settle) ly.settle.addTo(map);
    refreshPins();
    applyVisibility();
    map.on('click', () => { placeCard.value = null; });
    ready.value = true;
  } catch (e) {
    errorMsg.value = String((e && e.message) || e);
  }
});
</script>

<template>
  <TopNav active="geo" />
  <main class="main-container">
    <section class="sj-block">
      <h2 class="ink-title">时空舆图 · 时间与地理两轴</h2>
      <p class="sj-note">以时间轴与地理坐标两轴定位站内实体。同一页提供两种视图：交互舆图可在 Leaflet 上缩放平移、按年叠加历朝政权疆域与一级政区；手绘舆图以 Albers 等积圆锥投影绘出同一年代的政区底图。</p>
      <div class="gt-tabs">
        <a class="gt-tab" :class="{ on: view === 'interactive' }" @click="view = 'interactive'">交互舆图</a>
        <a class="gt-tab" :class="{ on: view === 'scroll' }" @click="view = 'scroll'">手绘舆图</a>
      </div>
      <div v-if="ready" class="at-stats">
        <div class="stat-pill"><b>{{ S.figuresLocated }}</b><span>人物落点 / {{ S.figures }}</span></div>
        <div class="stat-pill"><b>{{ S.eventsLocated }}</b><span>事件落点 / {{ S.events }}</span></div>
        <div class="stat-pill"><b>{{ S.battlesLocated }}</b><span>战役落点 / {{ S.battles }}</span></div>
        <div class="stat-pill"><b>{{ curVisible }}</b><span>当前时段可见</span></div>
      </div>
      <div class="at-controls">
        <label class="at-tl">时间轴 <input type="range" min="-2900" max="25" step="5" v-model.number="t"></label>
        <span class="at-tnow">当前 <b>{{ atYear(t) }}</b> · 底图 <b>{{ curLabel }}</b></span>
      </div>
      <p v-if="curOverview" class="mp-overview">{{ curOverview }}</p>
      <div class="at-toggles" v-show="view === 'interactive'">
        <label><input type="checkbox" v-model="showTerrain"> 自然底图</label>
        <label><input type="checkbox" v-model="showSnap"> 历朝疆域</label>
        <label><input type="checkbox" v-model="showGhost"> 疆域残影</label>
        <label><input type="checkbox" v-model="showCorridor"> 长城运河</label>
        <label><input type="checkbox" v-model="showSettle"> 历代聚落</label>
        <label><input type="checkbox" v-model="showPins"> 站内点位</label>
        <label><input type="checkbox" v-model="showOnline"> 在线底图</label>
      </div>
      <div class="at-toggles" v-show="view === 'scroll'">
        <label><input type="checkbox" v-model="showTerrain"> 自然底图</label>
        <label><input type="checkbox" v-model="showCorridor"> 长城运河</label>
        <label><input type="checkbox" v-model="showSettle"> 历代聚落</label>
      </div>

      <div class="mp-wrap" v-show="view === 'interactive'">
        <div ref="mapEl" class="mp-map"></div>
        <p v-if="!ready" class="mp-load">{{ errorMsg || '数据载入中……' }}</p>
        <div v-if="placeCard" class="mp-card">
          <button class="mp-card-x" @click="placeCard = null">×</button>
          <h4 class="mp-card-h">{{ placeCard.name }}
            <span v-if="placeCard.capital" class="mp-badge">王朝都城</span>
          </h4>
          <p class="mp-card-sub">今地：{{ placeCard.modern || '未详' }}</p>
          <p v-if="placeCard.remark" class="mp-card-remark">{{ placeCard.remark }}</p>
          <div v-if="placeCard.pl && (placeCard.pl.polity_zhanguo || placeCard.pl.polity_qin || placeCard.pl.polity_xihan || placeCard.pl.polity_donghan)" class="mp-card-sec">
            <b>历代政权归属</b>
            <ul>
              <li v-if="placeCard.pl.polity_zhanguo">战国（{{ (politySnapshot && politySnapshot.zhanguo) || '前260年' }}）：{{ placeCard.pl.polity_zhanguo }}</li>
              <li v-if="placeCard.pl.polity_qin">秦（{{ (politySnapshot && politySnapshot.qin) || '前214—210年' }}）：{{ placeCard.pl.polity_qin }}</li>
              <li v-if="placeCard.pl.polity_xihan">西汉（{{ (politySnapshot && politySnapshot.xihan) || '前108—60年' }}）：{{ placeCard.pl.polity_xihan }}</li>
              <li v-if="placeCard.pl.polity_donghan">东汉（{{ (politySnapshot && politySnapshot.donghan) || '91—107年' }}）：{{ placeCard.pl.polity_donghan }}</li>
            </ul>
          </div>
          <div v-if="placeCard.ms.length" class="mp-card-sec">
            <b>史事纪要</b>
            <ul>
              <li v-for="(m, i) in placeCard.ms" :key="i">
                <a class="mp-year" @click="jumpYear(m.year)">{{ atYear(m.year) }}</a> {{ m.headline }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <AlbersMap v-show="view === 'scroll'"
        :t="t" :atlasData="atlas" :geoIdx="geoIdx" :base="terrain"
        :corridors="corridor" :settlements="settlement"
        :showTerrain="showTerrain" :showCorridor="showCorridor" :showSettle="showSettle"
        @open="(kind, id) => open(kind, id)" @count="(n) => (scrollCount = n)" />

      <div class="at-legend">
        <span><i style="background:#8b5a2b"></i>人物</span>
        <span><i style="background:#b03a2c"></i>事件</span>
        <span><i style="background:#6a3d9a"></i>战役</span>
        <span class="at-tip-inline">{{ view === 'interactive' ? '缩放看细节，点击开档案' : '悬停看点名，点击开档案' }}</span>
      </div>
      <div v-if="view === 'interactive' && polityLegend.length" class="mp-legend">
        <span class="mp-legend-t">政权</span>
        <span v-for="p in polityLegend" :key="p.title" class="mp-lg-item"
          :class="{ on: hoverTitle === p.title }"
          @mouseenter="hoverTitle = p.title" @mouseleave="hoverTitle = ''">
          <i :style="{ background: p.tint }"></i>{{ p.title }}
        </span>
      </div>
    </section>

    <section v-if="ready" class="sj-block">
      <h2 class="ink-title">时代分布 · 时间维一览</h2>
      <table class="sj-table">
        <thead><tr><th>时代</th><th>纪年区间</th><th>人物</th><th>事件</th></tr></thead>
        <tbody>
          <tr v-for="er in atlas.era" :key="er.era">
            <td>{{ er.era }}</td>
            <td>{{ atYear(er.fromYear) }} — {{ atYear(er.toYear) }}</td>
            <td>{{ eraFigCount(er.era) }}</td>
            <td>{{ eraEvCount(er.era) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="ready" class="sj-block">
      <h2 class="ink-title">地名规范化 · 古名与今地对照</h2>
      <p class="sj-note">共 {{ places.length }} 条地名，按 CHGIS V6 点位与史注核定今地、经纬与依据。</p>
      <div class="sj-ef-bar">
        <input class="sj-input" v-model="placeQuery" placeholder="搜古名 / 今地，如：平阳、洛阳、邯郸">
        <span class="sj-count">共 {{ filteredPlaces.length }} / {{ places.length }} 条</span>
      </div>
      <div class="sj-tablewrap">
        <table class="sj-table">
          <thead><tr><th>古名</th><th>类型</th><th>今地</th><th>经纬</th><th>互校</th><th>依据</th></tr></thead>
          <tbody>
            <tr v-for="(x, i) in filteredPlaces" :key="(x.key || '') + '#' + i">
              <td><b>{{ x.key }}</b></td>
              <td>{{ x.locType }}</td>
              <td>{{ x.modern }}</td>
              <td>{{ x.lon != null && x.lat != null ? x.lon.toFixed(3) + ', ' + x.lat.toFixed(3) : '—' }}</td>
              <td>
                <b v-if="x.quality === 'conflict'" :title="qualityTip(x)">{{ qualityLabel(x.quality) }}</b>
                <span v-else class="sj-dim" :title="qualityTip(x)">{{ qualityLabel(x.quality) }}</span>
              </td>
              <td class="sj-dim">{{ x.src }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
  <AppFooter extra="政权疆域与一级政区底图引自「江山时序 Jiangshan Atlas」（GPL-3.0，https://github.com/DeanChensj/jiangshan-map）；交互地图由 Leaflet 渲染，可选叠加 OpenStreetMap 在线底图；现代省界取自 DataV GeoAtlas。" />
  <ArchiveOverlay :stack="stack" :idx="idx" :labels="labels" @close="close" @back="back" @jump="(j) => open(j.kind, j.id)" />
</template>

<style scoped>
.gt-tabs { display: flex; gap: 6px; margin: 12px 0 4px; border-bottom: 1px solid var(--t-line); }
.gt-tab { padding: 5px 16px; font-size: 13.5px; color: var(--t-ink-3); cursor: pointer; border-radius: 4px 4px 0 0;
  border: 1px solid transparent; border-bottom: none; }
.gt-tab:hover { background: var(--t-panel-2); }
.gt-tab.on { background: var(--t-panel); border-color: var(--t-line); color: var(--t-zhu); font-weight: 700; margin-bottom: -1px; }
.mp-wrap { position: relative; margin: 8px 0; }
.mp-map { height: 640px; width: 100%; border: 1px solid var(--t-line); border-radius: 6px; background: var(--t-panel-2); z-index: 1; }
.mp-load { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  color: var(--t-ink-3); background: rgba(251, 246, 234, .86); z-index: 2; font-size: 14px; }
.mp-overview { margin: 6px 0 4px; padding: 6px 10px; background: var(--t-panel-2); border-left: 3px solid var(--t-zhu-deep);
  color: var(--t-ink-3); font-size: 13px; line-height: 1.6; border-radius: 3px; }
.mp-legend { margin: 8px 0 0; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; }
.mp-legend-t { color: var(--t-ink-3); font-weight: 700; }
.mp-lg-item { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: 10px;
  border: 1px solid transparent; cursor: default; color: var(--t-ink-2); transition: .15s; }
.mp-lg-item i { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.mp-lg-item.on { border-color: var(--t-zhu-deep); background: var(--t-panel-2); }
.mp-card { position: absolute; top: 10px; right: 10px; width: 290px; max-height: 88%; overflow: auto;
  background: var(--t-panel); border: 1px solid #c9b98a; border-radius: 6px; box-shadow: 0 4px 18px rgba(90,60,20,.18);
  padding: 12px 14px 14px; z-index: 500; }
.mp-card-x { position: absolute; top: 6px; right: 8px; border: 0; background: transparent; cursor: pointer;
  font-size: 18px; color: var(--t-ink-3); line-height: 1; }
.mp-card-h { margin: 0 0 6px; font-size: 17px; color: var(--t-heading); }
.mp-badge { display: inline-block; margin-left: 6px; padding: 1px 6px; font-size: 11px; font-weight: 400;
  color: var(--t-on-accent); background: var(--t-zhu-deep); border-radius: 8px; vertical-align: middle; }
.mp-card-sub { margin: 2px 0; font-size: 12px; color: var(--t-ink-3); }
.mp-card-remark { margin: 4px 0 8px; font-size: 12px; color: var(--t-ink-3); line-height: 1.6;
  border-left: 2px solid var(--t-line); padding-left: 8px; }
.mp-card-sec { margin-top: 8px; font-size: 12px; color: var(--t-ink-2); }
.mp-card-sec b { color: var(--t-heading); }
.mp-card-sec ul { margin: 4px 0 0; padding-left: 16px; }
.mp-card-sec li { margin: 3px 0; line-height: 1.5; }
.mp-year { color: var(--t-zhu-deep); cursor: pointer; text-decoration: underline dotted; }
</style>
