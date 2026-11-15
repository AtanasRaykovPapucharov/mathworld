<template>
  <!-- Координатна мрежа: център (S/2, S/2), единица U = S / (2R + 1). -->
  <g class="coord-grid">
    <line v-for="i in 2 * R + 1" :key="'v' + i" :x1="px(i - 1 - R)" :x2="px(i - 1 - R)" y1="0" :y2="S" stroke="rgba(255,255,255,.07)" />
    <line v-for="i in 2 * R + 1" :key="'h' + i" :y1="py(i - 1 - R)" :y2="py(i - 1 - R)" x1="0" :x2="S" stroke="rgba(255,255,255,.07)" />
    <line x1="0" :x2="S" :y1="py(0)" :y2="py(0)" stroke="#a9a6d6" stroke-width="2" />
    <line y1="0" :y2="S" :x1="px(0)" :x2="px(0)" stroke="#a9a6d6" stroke-width="2" />
    <template v-for="i in ticks" :key="'t' + i">
      <text :x="px(i)" :y="py(0) + 18" text-anchor="middle" class="ax">{{ f(i) }}</text>
      <text :x="px(0) - 8" :y="py(i) + 4" text-anchor="end" class="ax">{{ f(i) }}</text>
    </template>
    <text :x="S - 8" :y="py(0) - 8" text-anchor="end" class="axn">x</text>
    <text :x="px(0) + 10" y="20" class="axn">y</text>
  </g>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ S: { type: Number, default: 520 }, R: { type: Number, default: 6 }, step: { type: Number, default: 2 } })
const U = computed(() => props.S / (2 * props.R + 1))
const px = x => props.S / 2 + x * U.value
const py = y => props.S / 2 - y * U.value
const f = n => (n < 0 ? '−' + Math.abs(n) : String(n))
const ticks = computed(() => { const a = []; for (let i = -props.R; i <= props.R; i += props.step) if (i) a.push(i); return a })
</script>

<style scoped>
.ax { font-size: 12px; fill: #6f6ca3; }
.axn { font-size: 17px; font-style: italic; font-weight: 800; fill: #a9a6d6; }
</style>
