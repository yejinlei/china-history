<script setup>
defineProps({ extra: { type: String, default: '' } });
</script>

<template>
  <footer class="footer">
    《史记》深度本体论 · 纯静态站 · 底本为中华书局点校本《史记》修订本（2014）· 二十四史系列之一
    <template v-if="extra"><br>{{ extra }}</template>
  </footer>
</template>
