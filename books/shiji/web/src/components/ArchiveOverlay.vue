<script setup>
import { computed } from 'vue';
import { BOOK_LABEL } from '../lib/labels.js';

const props = defineProps({
  stack: { type: Array, default: () => [] },
  idx: { type: Object, required: true },
  labels: { type: Object, required: true },
});
const emit = defineEmits(['close', 'jump', 'back']);

const top = computed(() => (props.stack.length ? props.stack[props.stack.length - 1] : null));
const fig = computed(() => (top.value && top.value.kind === 'figure' ? props.idx.fig.get(top.value.id) : null));
const ev = computed(() => (top.value && top.value.kind === 'event' ? props.idx.ev.get(top.value.id) : null));

const figName = (id) => { const f = props.idx.fig.get(id); return f ? f.name : id; };
const chapterTitle = (id) => { const c = props.idx.ch.get(id); return c ? c.title : id; };

const head = computed(() => {
  if (fig.value) {
    const f = fig.value;
    return {
      bg: '#a33333',
      title: f.name,
      style: f.style || '',
      sub: [f.id, props.labels.role[f.role] || f.role || '', f.title || ''].filter(Boolean).join(' · '),
    };
  }
  if (ev.value) {
    const e = ev.value;
    return {
      bg: '#b45309',
      title: e.name,
      style: '',
      sub: [e.id, e.year, props.labels.kind[e.kind] || e.kind].filter(Boolean).join(' · '),
    };
  }
  return null;
});

const sections = computed(() => {
  if (fig.value) {
    const f = fig.value;
    const evs = (f.events || []).filter((id) => props.idx.ev.get(id))
      .map((id) => ({ text: props.idx.ev.get(id).year + ' · ' + props.idx.ev.get(id).name, jump: { kind: 'event', id } }));
    return [
      { k: '时代', items: [{ text: f.era || '—' }] },
      { k: '生卒', items: [{ text: (f.birth || '?') + ' — ' + (f.death || '?') }] },
      { k: '籍贯', items: [{ text: f.nativePlace || '—' }] },
      { k: '别称', items: [{ text: (f.alias || []).join('、') || '—' }] },
      { k: '篇目', rel: true, items: (f.chapters || []).map((c) => ({ text: chapterTitle(c.id), b: c.role === 'main' ? '本传' : c.role === 'support' ? '参见' : '旁及' })) },
      { k: '亲属', rel: true, items: (f.kin || []).map((k) => ({ text: figName(k.target), b: k.label || '', jump: { kind: 'figure', id: k.target } })) },
      { k: '关系', rel: true, items: (f.relations || []).map((r) => ({ text: (props.labels.rel[r.type] || r.type) + ' · ' + figName(r.target), b: r.label || '', jump: { kind: 'figure', id: r.target } })) },
      { k: '事件', rel: true, items: evs },
      { k: '跨史', rel: true, items: (f.crossRefs || []).map((c) => ({ text: (BOOK_LABEL[c.bookCode] || c.bookCode) + '：' + (c.chapters || []).join('、') + (c.note ? '（' + c.note + '）' : '') })) },
    ];
  }
  if (ev.value) {
    const e = ev.value;
    const ps = (e.persons || []).filter((p) => props.idx.fig.get(p)).map((p) => ({ text: figName(p), jump: { kind: 'figure', id: p } }));
    const gs = (e.places || []).filter((g) => props.idx.pl.get(g)).map((g) => ({ text: props.idx.pl.get(g).name }));
    const chs = (e.chapters || []).map((c) => ({ text: chapterTitle(c) }));
    const bt = Array.from(props.idx.bt.values()).filter((b) => b.event === e.id)
      .map((b) => ({ text: b.year + ' · ' + b.name + ' — ' + b.result }));
    const out = [
      { k: '时代', items: [{ text: e.era || '—' }] },
      { k: '释义', items: [{ text: e.note || '—' }] },
      { k: '涉及人物', rel: true, items: ps },
      { k: '地点', rel: true, items: gs },
    ];
    if (bt.length) out.push({ k: '关联战役', rel: true, items: bt });
    out.push({ k: '出处', rel: true, items: chs });
    return out;
  }
  return [];
});
</script>

<template>
  <div v-if="head" class="pc-overlay" @click.self="emit('close')">
    <div class="pc-card">
      <div class="pc-head" :style="{ background: head.bg }">
        <div class="pc-title">{{ head.title }}<span v-if="head.style" class="pc-style">字 {{ head.style }}</span></div>
        <div class="pc-sub">{{ head.sub }}</div>
      </div>
      <div class="pc-body">
        <div v-for="sec in sections" :key="sec.k" class="pc-sec">
          <span class="pc-k">{{ sec.k }}</span>
          <span class="pc-v" :class="{ 'pc-rel': sec.rel }">
            <template v-if="sec.items && sec.items.length">
              <span
                v-for="(it, i) in sec.items"
                :key="i"
                class="pc-rel-item"
                :class="{ 'sj-jump': !!it.jump }"
                @click="it.jump && emit('jump', it.jump)"
              >{{ it.text }}<b v-if="it.b"> · {{ it.b }}</b></span>
            </template>
            <span v-else class="sj-dim">无</span>
          </span>
        </div>
      </div>
      <div class="pc-foot">
        <button v-if="stack.length > 1" class="pc-close" @click="emit('back')">返回上一张</button>
        <button class="pc-close" @click="emit('close')">关闭</button>
      </div>
    </div>
  </div>
</template>
