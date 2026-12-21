<script setup>
/* 手绘舆图：Albers 等积圆锥投影 Canvas 渲染。
   由 GeoPage 传入历朝快照底图与站内落点，随共享时间轴重绘。 */
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  t: { type: Number, default: -300 },
  atlasData: { type: Object, default: null },
  geoIdx: { type: Object, default: null },
  base: { type: Object, default: () => ({ provinces: null, rivers: null, lakes: null, neighbors: null }) },
  corridors: { type: Object, default: null },
  settlements: { type: Object, default: null },
  showTerrain: { type: Boolean, default: true },
  showCorridor: { type: Boolean, default: true },
  showSettle: { type: Boolean, default: true },
});
const emit = defineEmits(['open', 'count']);

const RAD = Math.PI / 180;

/* ---------- 投影：Albers 等积圆锥（中国标准参数） ---------- */
const AB = { lon0: 105, lat0: 35, phi1: 25, phi2: 47 };
const AB_N = (Math.sin(AB.phi1 * RAD) + Math.sin(AB.phi2 * RAD)) / 2;
const AB_C = Math.cos(AB.phi1 * RAD) ** 2 + 2 * AB_N * Math.sin(AB.phi1 * RAD);
const AB_R0 = Math.sqrt(AB_C - 2 * AB_N * Math.sin(AB.lat0 * RAD)) / AB_N;

function albers(lon, lat) {
  const th = AB_N * (lon - AB.lon0) * RAD;
  const r = Math.sqrt(Math.max(1e-9, AB_C - 2 * AB_N * Math.sin(lat * RAD))) / AB_N;
  return [r * Math.sin(th), AB_R0 - r * Math.cos(th)];
}

const VIEW = { lon0: 74, lon1: 135, lat0: 16, lat1: 53 };
const AB_EXT = (() => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let lon = VIEW.lon0; lon <= VIEW.lon1; lon += 2) {
    for (let lat = VIEW.lat0; lat <= VIEW.lat1; lat += 1) {
      const [x, y] = albers(lon, lat);
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
})();

let SC = { s: 1, ox: 0, oy: 0 };
function fit(W, H) {
  const s = Math.min(W / AB_EXT.w, H / AB_EXT.h);
  SC = { s, ox: (W - AB_EXT.w * s) / 2, oy: (H - AB_EXT.h * s) / 2 };
}
function proj(W, H, lon, lat) {
  const [x, y] = albers(lon, lat);
  return [(x - AB_EXT.x0) * SC.s + SC.ox, H - ((y - AB_EXT.y0) * SC.s + SC.oy)];
}

/* ---------- 配色 ---------- */
const C = {
  paper: '#f7efdd', land: '#ece0c2', landEdge: '#bda87e',
  water: '#cfe0e6', river: '#7ba6b8', neigh: '#e0d8c6', neighEdge: '#c3b79c',
  polity: 'rgba(160,52,40,.15)', polityEdge: '#8b1a1a',
  region: 'rgba(120,88,46,.30)',
  grid: 'rgba(120,90,50,.10)',
};
const PIN = { figure: '#8b5a2b', event: '#b03a2c', battle: '#6a3d9a' };
const CORRIDOR_COLOR = { wall: '#7a5a2e', road: '#b07d3a', canal: '#2f7f96', sea: '#2f6f96' };

/* ---------- 状态 ---------- */
const canvasEl = ref(null);
const tip = ref({ show: false, left: 0, top: 0, html: '' });
const snap = ref(null);
const snapId = ref('');
const snapCache = new Map();
let pts = [];

const CW = 1200;
const CH = 724;

function phaseAt(v) {
  const G = props.geoIdx;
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

function eachRing(geom, fn) {
  const g = geom;
  if (!g) return;
  if (g.type === 'Polygon') g.coordinates.forEach((r) => fn(r, true));
  else if (g.type === 'MultiPolygon') g.coordinates.forEach((p) => p.forEach((r) => fn(r, true)));
  else if (g.type === 'LineString') fn(g.coordinates, false);
  else if (g.type === 'MultiLineString') g.coordinates.forEach((l) => fn(l, false));
}
function path(ctx, ring) {
  ring.forEach((c, i) => {
    const p = proj(CW, CH, c[0], c[1]);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  });
}

async function loadGeo(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('missing ' + url);
  return r.json();
}

async function ensureSnap() {
  const ph = phaseAt(props.t);
  if (!ph || !ph.file) return;
  if (snapId.value === ph.snapshot) return;
  if (snapCache.has(ph.snapshot)) {
    snap.value = snapCache.get(ph.snapshot);
    snapId.value = ph.snapshot;
    return;
  }
  const gj = await loadGeo('./data/geo/' + ph.file);
  snapCache.set(ph.snapshot, gj);
  snap.value = gj;
  snapId.value = ph.snapshot;
}

function settleShown(f, v) {
  const p = f.properties || {};
  const lo = p.from == null ? p.appear : p.from;
  const hi = p.to == null ? p.vanish : p.to;
  if (p.appear != null && v < p.appear) return false;
  if (p.vanish != null && v > p.vanish) return false;
  if (lo != null && hi != null) return v >= lo - 1 && v <= hi + 1;
  return true;
}

function drawGraticule(ctx) {
  ctx.strokeStyle = C.grid; ctx.lineWidth = 0.5;
  for (let lon = 80; lon <= 130; lon += 10) {
    ctx.beginPath();
    for (let lat = VIEW.lat0; lat <= VIEW.lat1; lat += 1) {
      const pt = proj(CW, CH, lon, lat);
      if (lat === VIEW.lat0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();
  }
  for (let lat = 20; lat <= 50; lat += 10) {
    ctx.beginPath();
    for (let lon = VIEW.lon0; lon <= VIEW.lon1; lon += 1) {
      const pt = proj(CW, CH, lon, lat);
      if (lon === VIEW.lon0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();
  }
}

function drawBase(ctx) {
  const B = props.base;
  if (!props.showTerrain || !B) return;
  if (B.neighbors) {
    ctx.beginPath();
    B.neighbors.features.forEach((f) => eachRing(f.geometry, (r) => path(ctx, r)));
    ctx.fillStyle = C.neigh; ctx.fill();
    ctx.strokeStyle = C.neighEdge; ctx.lineWidth = 0.5; ctx.stroke();
  }
  if (B.provinces) {
    ctx.beginPath();
    B.provinces.features.forEach((f) => eachRing(f.geometry, (r) => path(ctx, r)));
    ctx.fillStyle = C.land; ctx.fill();
    ctx.strokeStyle = C.landEdge; ctx.lineWidth = 0.5; ctx.stroke();
  }
  if (B.lakes) {
    ctx.beginPath();
    B.lakes.features.forEach((f) => eachRing(f.geometry, (r) => path(ctx, r)));
    ctx.fillStyle = C.water; ctx.fill();
  }
  if (B.rivers) {
    ctx.beginPath();
    B.rivers.features.forEach((f) => eachRing(f.geometry, (r) => path(ctx, r)));
    ctx.strokeStyle = C.river; ctx.lineWidth = 0.6; ctx.stroke();
  }
}

function drawSnap(ctx) {
  const g = snap.value;
  if (!g) return;
  // region 先画（细线），polity 后画（填充）
  g.features.forEach((f) => {
    if (((f.properties || {}).layer) !== 'region') return;
    ctx.beginPath(); eachRing(f.geometry, (r) => path(ctx, r));
    ctx.strokeStyle = C.region; ctx.lineWidth = 0.6; ctx.stroke();
  });
  g.features.forEach((f) => {
    if (((f.properties || {}).layer) !== 'polity') return;
    ctx.beginPath(); eachRing(f.geometry, (r) => path(ctx, r));
    ctx.fillStyle = C.polity; ctx.fill();
    ctx.strokeStyle = C.polityEdge; ctx.lineWidth = 1.0; ctx.stroke();
  });
}

function drawCorridor(ctx) {
  const g = props.corridors;
  if (!g || !props.showCorridor) return;
  g.features.forEach((f) => {
    const k = f.properties.kind || 'wall';
    ctx.beginPath(); eachRing(f.geometry, (r) => path(ctx, r));
    ctx.strokeStyle = CORRIDOR_COLOR[k] || '#7a5a2e';
    ctx.lineWidth = k === 'wall' ? 1.6 : 1.1;
    ctx.setLineDash(k === 'sea' ? [5, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

function drawSettle(ctx) {
  const g = props.settlements;
  if (!g || !props.showSettle) return;
  ctx.textAlign = 'center';
  ctx.font = '11px "STSong", "SimSun", serif';
  g.features.forEach((f) => {
    if (!settleShown(f, props.t)) return;
    const c = f.geometry.coordinates;
    const p = proj(CW, CH, c[0], c[1]);
    const cap = f.properties.capital;
    ctx.beginPath();
    ctx.arc(p[0], p[1], cap ? 2.8 : 1.6, 0, Math.PI * 2);
    ctx.fillStyle = cap ? 'rgba(139,26,26,.85)' : 'rgba(120,100,60,.45)';
    ctx.fill();
    if (cap) {
      ctx.fillStyle = 'rgba(60,30,8,.9)';
      ctx.fillText(f.properties.ancient || '', p[0], p[1] - 5);
    }
  });
}

function collect(v) {
  const out = [];
  const A = props.atlasData;
  if (!A) return out;
  const inSpan = (val, a, b) => {
    const lo = a == null ? -99999 : a, hi = b == null ? 99999 : b;
    return val >= lo && val <= hi;
  };
  (A.figures || []).forEach((f) => {
    if (inSpan(v, f.tFrom, f.tTo) && f.lon != null)
      out.push({ k: 'figure', id: f.id, name: f.name, lon: f.lon, lat: f.lat, sub: f.era + ' · ' + (f.nativePlace || '籍贯未详') });
  });
  (A.events || []).forEach((e) => {
    if (inSpan(v, e.tFrom, e.tTo) && e.lon != null)
      out.push({ k: 'event', id: e.id, name: e.name, lon: e.lon, lat: e.lat, sub: e.year + ' · ' + (e.placeNames || '') });
  });
  (A.battles || []).forEach((b) => {
    if (b.yearNum != null && Math.abs(b.yearNum - v) <= 30 && b.lon != null)
      out.push({ k: 'battle', id: b.id, name: b.name, lon: b.lon, lat: b.lat, sub: b.year + ' · ' + (b.result || '') });
  });
  return out;
}

function draw() {
  const cv = canvasEl.value;
  if (!cv) return;
  fit(CW, CH);
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, CW, CH);
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, CW, CH);
  drawGraticule(ctx);
  drawBase(ctx);
  drawSnap(ctx);
  drawCorridor(ctx);
  drawSettle(ctx);
  const list = collect(props.t);
  pts = [];
  list.forEach((p) => {
    const xy = proj(CW, CH, p.lon, p.lat);
    pts.push({ x: xy[0], y: xy[1], p });
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], p.k === 'battle' ? 4.4 : 3.2, 0, Math.PI * 2);
    ctx.fillStyle = PIN[p.k]; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.8; ctx.stroke();
  });
  emit('count', list.length);
}

function hit(ev) {
  const cv = canvasEl.value;
  if (!cv) return null;
  const r = cv.getBoundingClientRect();
  const x = (ev.clientX - r.left) * CW / r.width;
  const y = (ev.clientY - r.top) * CH / r.height;
  let best = null, bd = 1e9;
  pts.forEach((o) => {
    const d = (o.x - x) ** 2 + (o.y - y) ** 2;
    if (d < bd) { bd = d; best = o; }
  });
  return (best && bd < 100) ? best : null;
}
function onMove(ev) {
  const cv = canvasEl.value;
  if (!cv) return;
  const h = hit(ev);
  if (h) {
    const r = cv.getBoundingClientRect();
    tip.value = { show: true, left: ev.clientX - r.left + 12, top: ev.clientY - r.top + 12, html: '<b>' + h.p.name + '</b><br>' + h.p.sub };
    cv.style.cursor = 'pointer';
  } else { tip.value = { ...tip.value, show: false }; cv.style.cursor = 'default'; }
}
function onLeave() { tip.value = { ...tip.value, show: false }; }
function onClick(ev) {
  const h = hit(ev);
  if (!h) return;
  emit('open', h.p.k === 'figure' ? 'figure' : 'event', h.p.id);
}

async function refresh() {
  await ensureSnap();
  draw();
}

watch(() => props.t, () => { refresh(); });
watch(() => [props.showTerrain, props.showCorridor, props.showSettle], () => draw());
watch(() => [props.base, props.corridors, props.settlements, props.geoIdx, props.atlasData], () => { refresh(); });

onMounted(() => { refresh(); });
</script>

<template>
  <div class="at-mapwrap">
    <canvas ref="canvasEl" :width="CW" :height="CH" @mousemove="onMove" @mouseleave="onLeave" @click="onClick"></canvas>
    <div class="at-tip" :style="{ display: tip.show ? 'block' : 'none', left: tip.left + 'px', top: tip.top + 'px' }" v-html="tip.html"></div>
  </div>
</template>
