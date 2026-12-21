<script setup>
/* 单条能力问题卡片：按题面 ui 类型给出交互入口与作答结果。 */
import { ref, computed } from 'vue';
import {
  CQ_STATUS, BODY_LABEL, BODY_ORDER, cqChapterResult, cqFigureResult, cqStateResult,
  cqTaishigongBody, cqBookBody, cqIntertextBody, cqGapBody, cqFigureFind,
} from '../lib/cq.js';

const props = defineProps({
  q: { type: Object, required: true },
  ctx: { type: Object, required: true },
});
const emit = defineEmits(['open']);

const pickChapter = ref('');
const pickFigure = ref('');
const pickState = ref('');

const st = computed(() => CQ_STATUS[props.q.status] || CQ_STATUS.gap);

const chapterGroups = computed(() => BODY_ORDER.map((b) => ({
  label: BODY_LABEL[b],
  items: (props.ctx.chapters || []).filter((c) => c.body === b),
})));

const chapterResult = computed(() => (pickChapter.value
  ? cqChapterResult(pickChapter.value, props.ctx)
  : '<p class="cq-hint">选择篇目后，显示其五体归属、卷次与篇旨。</p>'));

const figureResult = computed(() => {
  if (!pickFigure.value) return '<p class="cq-hint">输入或选择人物姓名（库内 245 人），显示其身份与所涉篇目。</p>';
  const f = cqFigureFind(pickFigure.value, props.ctx.figures || []);
  return f ? cqFigureResult(f, props.ctx) : '<p class="cq-hint">未找到该人物，请改用候选列表中的姓名（或表字、别称）。</p>';
});

const stateResult = computed(() => (pickState.value
  ? cqStateResult(pickState.value, props.ctx)
  : '<p class="cq-hint">选择后，显示世系成员、始祖与所涉大事编年。</p>'));

const staticBody = computed(() => {
  const ui = props.q.ui;
  if (ui === 'taishigong') return cqTaishigongBody(props.ctx);
  if (ui === 'book') return cqBookBody(props.ctx);
  if (ui === 'intertext') return cqIntertextBody(props.ctx);
  if (ui === 'chapter' || ui === 'figure' || ui === 'state') return '';
  return cqGapBody(props.q);
});

function onAnswerClick(e) {
  const figEl = e.target.closest('[data-fig]');
  if (figEl && !e.target.closest('a')) { emit('open', { kind: 'figure', id: figEl.dataset.fig }); return; }
  const evEl = e.target.closest('[data-ev]');
  if (evEl && !e.target.closest('a')) emit('open', { kind: 'event', id: evEl.dataset.ev });
}
</script>

<template>
  <article class="cq-card" :class="st.cls" :id="q.id">
    <header class="cq-head">
      <span class="cq-no">{{ q.id }}</span>
      <div class="cq-qwrap">
        <h3 class="cq-q">{{ q.q }}</h3>
        <div class="cq-meta"><span class="cq-coord">{{ q.by }}</span><span class="cq-status" :class="st.cls">{{ st.lab }}</span></div>
      </div>
    </header>
    <p class="cq-dataset"><b>数据源</b>{{ q.dataset }}</p>
    <div class="cq-answer" @click="onAnswerClick">
      <template v-if="q.ui === 'chapter'">
        <div class="cq-pickrow">
          <label>篇目
            <select class="cq-select" v-model="pickChapter">
              <option value="">— 选择篇目（130 篇）—</option>
              <optgroup v-for="g in chapterGroups" :key="g.label" :label="g.label">
                <option v-for="c in g.items" :key="c.id" :value="c.id">卷{{ c.volume }} {{ c.title }}</option>
              </optgroup>
            </select>
          </label>
        </div>
        <div class="cq-result" v-html="chapterResult"></div>
      </template>

      <template v-else-if="q.ui === 'figure'">
        <div class="cq-pickrow">
          <label>人物
            <input class="cq-input" list="cq-fig-list" v-model="pickFigure" placeholder="输入姓名，如 项羽、孔子、卫青">
            <datalist id="cq-fig-list"><option v-for="f in (ctx.figures || [])" :key="f.id" :value="f.name"></option></datalist>
          </label>
        </div>
        <div class="cq-result" v-html="figureResult"></div>
      </template>

      <template v-else-if="q.ui === 'state'">
        <div class="cq-pickrow">
          <label>国 / 朝
            <select class="cq-select" v-model="pickState">
              <option value="">— 选择诸侯国或朝代（20 家）—</option>
              <option v-for="l in ctx.cq.cq6.lineages" :key="l.id" :value="l.id">{{ l.polity }} · {{ l.name }}</option>
            </select>
          </label>
        </div>
        <div class="cq-result" v-html="stateResult"></div>
        <div class="cq-gapbox cq-gap-inline"><p class="cq-gap-k"><b>都城缺口</b>{{ ctx.cq.cq6.gap }}</p></div>
      </template>

      <div v-else v-html="staticBody"></div>
    </div>
  </article>
</template>
