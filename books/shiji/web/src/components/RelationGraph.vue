<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { groupColor } from '../lib/labels.js';

const props = defineProps({
  figures: { type: Array, default: () => [] },
  labels: { type: Object, required: true },
});
const emit = defineEmits(['open']);

const canvasEl = ref(null);
const tipHtml = ref('<span class="sj-dim">悬停节点查看；点击节点打开档案卡。连线：红=亲缘，蓝=事功。</span>');

let raf = null;
let hover = null;
let G = null;
let ctx = null;
let W = 0;
let H = 0;
let alpha = 1;

function build() {
  const nodes = props.figures.map((f) => ({
    id: f.id, name: f.name, role: f.role, era: f.era, x: 0, y: 0, vx: 0, vy: 0, deg: 0,
  }));
  const by = new Map(nodes.map((n) => [n.id, n]));
  const links = [];
  props.figures.forEach((f) => {
    (f.relations || []).forEach((r) => {
      if (by.has(r.target)) links.push({ s: f.id, t: r.target, kind: 'rel', label: props.labels.rel[r.type] || r.type });
    });
    (f.kin || []).forEach((k) => {
      if (by.has(k.target)) links.push({ s: f.id, t: k.target, kind: 'kin', label: k.label });
    });
  });
  links.forEach((l) => { by.get(l.s).deg++; by.get(l.t).deg++; });
  return { nodes, links, by };
}

function stop() {
  if (raf) { cancelAnimationFrame(raf); raf = null; }
}

function init() {
  const canvas = canvasEl.value;
  if (!canvas || !canvas.getContext) return;
  stop();
  ctx = canvas.getContext('2d');
  G = build();
  W = canvas.clientWidth || 900;
  H = canvas.clientHeight || 560;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const N = G.nodes.length;
  G.nodes.forEach((n, i) => {
    const a = (i / N) * Math.PI * 2;
    n.x = W / 2 + Math.cos(a) * Math.min(W, H) * 0.34;
    n.y = H / 2 + Math.sin(a) * Math.min(W, H) * 0.34;
  });
  hover = null;
  alpha = 1;
  raf = requestAnimationFrame(step);
}

const R = 120 * 120;

function step() {
  if (!G || !ctx) return;
  const N = G.nodes.length;
  for (let i = 0; i < N; i++) {
    const a = G.nodes[i];
    for (let j = i + 1; j < N; j++) {
      const b = G.nodes[j];
      let dx = a.x - b.x, dy = a.y - b.y;
      const d2 = dx * dx + dy * dy || 0.01;
      if (d2 > R * 6) continue;
      const f = R / d2;
      const d = Math.sqrt(d2);
      dx /= d; dy /= d;
      a.vx += dx * f; a.vy += dy * f;
      b.vx -= dx * f; b.vy -= dy * f;
    }
  }
  G.links.forEach((l) => {
    const a = G.by.get(l.s), b = G.by.get(l.t);
    let dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
    const rest = l.kind === 'kin' ? 46 : 66;
    const f = (d - rest) * 0.035;
    dx /= d; dy /= d;
    a.vx += dx * f; a.vy += dy * f;
    b.vx -= dx * f; b.vy -= dy * f;
  });
  G.nodes.forEach((n) => {
    n.vx += (W / 2 - n.x) * 0.0016;
    n.vy += (H / 2 - n.y) * 0.0016;
    n.vx *= 0.86; n.vy *= 0.86;
    n.x += n.vx; n.y += n.vy;
    n.x = Math.max(8, Math.min(W - 8, n.x));
    n.y = Math.max(8, Math.min(H - 8, n.y));
  });
  alpha *= 0.995;

  ctx.clearRect(0, 0, W, H);
  G.links.forEach((l) => {
    const a = G.by.get(l.s), b = G.by.get(l.t);
    const on = hover && (l.s === hover.id || l.t === hover.id);
    ctx.strokeStyle = on ? (l.kind === 'kin' ? '#a33333' : '#1d4ed8')
      : (l.kind === 'kin' ? 'rgba(163,51,51,.32)' : 'rgba(29,78,216,.22)');
    ctx.lineWidth = on ? 1.6 : 0.8;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  });
  G.nodes.forEach((n) => {
    const r = 2.6 + Math.min(4, n.deg * 0.5) + (n === hover ? 2 : 0);
    ctx.beginPath();
    ctx.fillStyle = groupColor(n.role);
    ctx.globalAlpha = (hover && n !== hover && n.era !== hover.era) ? 0.28 : 1;
    ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (hover && (n === hover || (n.deg >= 4 && alpha < 0.06))) {
      ctx.fillStyle = '#2a1e0f';
      ctx.font = '12px system-ui,sans-serif';
      ctx.fillText(n.name, n.x + r + 3, n.y + 4);
    }
  });
  if (alpha > 0.008) raf = requestAnimationFrame(step);
}

function onMove(e) {
  const canvas = canvasEl.value;
  if (!canvas || !G) return;
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  let best = null, bd = 14 * 14;
  G.nodes.forEach((n) => {
    const d = (n.x - mx) ** 2 + (n.y - my) ** 2;
    if (d < bd) { bd = d; best = n; }
  });
  hover = best;
  canvas.style.cursor = best ? 'pointer' : 'default';
  tipHtml.value = best
    ? '<b>' + best.name + '</b> <span class="sj-dim">' + (props.labels.role[best.role] || '') + ' · ' + (best.era || '') + ' · ' + best.deg + ' 度</span>'
    : '<span class="sj-dim">悬停节点查看；点击节点打开档案卡。连线：红=亲缘，蓝=事功。</span>';
}

function onClick() {
  if (hover) emit('open', hover.id);
}

onMounted(() => { init(); });
onBeforeUnmount(() => { stop(); });
</script>

<template>
  <div class="sj-ef-bar">
    <span class="sj-count">{{ figures.length }} 节点 · 关系与亲缘边由人物卡片生成</span>
  </div>
  <div class="sj-net-wrap">
    <canvas ref="canvasEl" class="relnet-chart" @mousemove="onMove" @click="onClick"></canvas>
    <div class="sj-net-tip" v-html="tipHtml"></div>
    <div class="sj-net-legend">
      <span class="sj-net-key"><i style="background:#a33333"></i>亲缘连线</span>
      <span class="sj-net-key"><i style="background:#1d4ed8"></i>事功连线</span>
      <span class="sj-net-key sj-dim">节点按角色着色</span>
    </div>
  </div>
</template>
