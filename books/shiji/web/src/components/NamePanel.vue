<script setup>
import { computed } from 'vue';

const props = defineProps({ names: { type: Object, default: null } });

const typeStats = computed(() => (props.names && props.names.typeStats) || []);
const conflicts = computed(() => (props.names && props.names.conflicts) || []);
const stats = computed(() => (props.names && props.names.stats) || { figures: 0, tokens: 0 });
</script>

<template>
  <div v-if="names" class="sj-block sj-name-panel">
    <p class="sj-note">
      称谓清洗：{{ stats.figures }} 位人物共 {{ stats.tokens }} 个称谓，按 {{ typeStats.length }} 类归一（主名 · 身份 · 号／别称 · 封爵 · 称号 · 名 · 字 · 官称 · 子称 · 氏族称 · 关系）。
    </p>
    <div class="sj-chips">
      <span v-for="t in typeStats" :key="t.type" class="sj-chip">{{ t.type }} <b>{{ t.n }}</b></span>
    </div>
    <p v-if="conflicts.length" class="sj-note">
      同名封号 {{ conflicts.length }} 组已标消歧：
      <span v-for="c in conflicts" :key="c.token" class="sj-chip sj-chip-warn">{{ c.token }} × {{ c.nFigures }}（{{ c.figureIds }}）</span>
    </p>
  </div>
</template>
