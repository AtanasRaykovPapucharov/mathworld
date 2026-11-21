<template>
  <SimFrame :title="$t('sims.sw.title')" :hint="$t('sims.sw.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <!-- батерия отляво, лампа отдясно, двата ключа между тях: един след друг или един до друг -->
      <g :stroke="lit ? W_ON : W_OFF" stroke-width="5" fill="none" stroke-linecap="round">
        <path v-if="mode === 'series'" d="M90,120 V70 H180 M260,70 H380 M460,70 H560 V140 M560,220 V290 H90 V230" />
        <template v-else>
          <path d="M90,120 V70 H240 M240,70 V40 H300 M240,70 V150 H300 M380,40 H440 V70 M380,150 H440 V70 M440,70 H560 V140 M560,220 V290 H90 V230" />
        </template>
      </g>
      <!-- батерия -->
      <g transform="translate(90 175)">
        <line x1="-26" x2="26" y1="-50" y2="-50" stroke="#e9e6ff" stroke-width="4" />
        <line x1="-14" x2="14" y1="-38" y2="-38" stroke="#e9e6ff" stroke-width="8" />
        <rect x="-30" y="-55" width="60" height="110" rx="10" fill="none" stroke="#4a4f8a" stroke-width="2" stroke-dasharray="4 4" />
        <text x="-44" y="-40" class="lbl small" text-anchor="end">+</text>
        <text y="10" text-anchor="middle" class="lbl small">4,5 V</text>
      </g>
      <!-- ключове -->
      <g v-for="s in switchPos" :key="s.id" :transform="`translate(${s.x} ${s.y})`" class="sw" role="button" tabindex="0" :aria-label="`${s.id}: ${on[s.id] ? 1 : 0}`" @click="flip(s.id)" @keydown.enter="flip(s.id)">
        <rect x="-10" y="-34" width="100" height="56" rx="12" fill="transparent" />
        <circle cx="0" cy="0" r="6" fill="#e9e6ff" /><circle cx="80" cy="0" r="6" fill="#e9e6ff" />
        <line x1="0" y1="0" :x2="on[s.id] ? 80 : 66" :y2="on[s.id] ? 0 : -34" :stroke="on[s.id] ? W_ON : '#c9cbe6'" stroke-width="6" stroke-linecap="round" class="lever" />
        <text x="40" y="44" text-anchor="middle" class="lbl" :style="{ fill: on[s.id] ? W_ON : '#c9cbe6' }">{{ s.id }} = {{ on[s.id] ? 1 : 0 }}</text>
      </g>
      <!-- лампа -->
      <g transform="translate(560 180)">
        <circle r="40" :fill="lit ? '#ffe7a3' : '#262a55'" :stroke="lit ? '#f5c451' : '#4a4f8a'" stroke-width="3" :class="{ glow: lit }" />
        <path d="M-14,10 Q-8,-18 0,4 Q8,-18 14,10" fill="none" :stroke="lit ? '#c47f00' : '#6b70a8'" stroke-width="3" />
        <text y="68" text-anchor="middle" class="lbl">{{ lit ? $t('sims.sw.on') : $t('sims.sw.off') }}</text>
      </g>
      <text x="350" y="340" text-anchor="middle" class="lbl expr">{{ mode === 'series' ? 'A · B' : 'A + B' }} = {{ +on.A }} {{ mode === 'series' ? '·' : '+' }} {{ +on.B }} = {{ +lit }}</text>
      <!-- таблица на истинност -->
      <g transform="translate(610 40)" class="tt">
        <text x="0" y="0" class="lbl tiny">A B │ {{ mode === 'series' ? 'A·B' : 'A+B' }}</text>
        <g v-for="(r, i) in ROWS" :key="i" :transform="`translate(0 ${20 + i * 20})`">
          <rect x="-6" y="-14" width="78" height="18" rx="4" :fill="r[0] === +on.A && r[1] === +on.B ? 'rgba(255,215,106,.22)' : 'transparent'" />
          <text x="0" y="0" class="lbl tiny" :style="{ fill: seen[mode].has(i) ? '#e9e6ff' : '#6b70a8' }">{{ r[0] }} {{ r[1] }} │ {{ f(r[0], r[1]) }}</text>
        </g>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4"
          :options="[{ label: $t('sims.sw.series'), value: 'series' }, { label: $t('sims.sw.parallel'), value: 'parallel' }]" />
        <q-btn outline rounded no-caps color="grey-4" icon="toggle_on" label="A" @click="flip('A')" />
        <q-btn outline rounded no-caps color="grey-4" icon="toggle_on" label="B" @click="flip('B')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Ключове и лампа: последователно свързани ключове са „И“ (A · B), успоредно свързани са „ИЛИ“ (A + B).
// Това е откритието на Клод Шанън (1937): булевата алгебра описва електрическите вериги.
const W_ON = '#ffd76a'; const W_OFF = '#4a4f8a'
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]]
const mode = ref('series'); const on = ref({ A: false, B: false })
const seen = ref({ series: new Set(), parallel: new Set() })
const f = (a, b) => (mode.value === 'series' ? a & b : a | b)
const lit = computed(() => !!f(+on.value.A, +on.value.B))
const switchPos = computed(() => (mode.value === 'series' ? [{ id: 'A', x: 180, y: 70 }, { id: 'B', x: 380, y: 70 }] : [{ id: 'A', x: 300, y: 40 }, { id: 'B', x: 300, y: 150 }]))
function flip (k) { on.value = { ...on.value, [k]: !on.value[k] }; sfx('click') }
function mark () { const i = ROWS.findIndex(r => r[0] === +on.value.A && r[1] === +on.value.B); const s = new Set(seen.value[mode.value]); s.add(i); seen.value = { ...seen.value, [mode.value]: s } }
watch([on, mode], mark, { immediate: true })
watch(lit, v => { if (v) sfx('ding') })
function reset () { on.value = { A: false, B: false }; mode.value = 'series'; seen.value = { series: new Set(), parallel: new Set() }; mark() }
useReport('SwitchesSim', () => ({ series: mode.value === 'series' && lit.value, parallelOne: mode.value === 'parallel' && lit.value && on.value.A !== on.value.B, table: seen.value.series.size === 4 && seen.value.parallel.size === 4 }))
</script>

<style scoped>
.sw { cursor: pointer; }
.sw:focus-visible rect { stroke: #fff; stroke-width: 2; }
.lever { transition: all .18s var(--ease-out); }
.glow { filter: drop-shadow(0 0 18px #f5c451); }
.small { font-size: 14px; }
.tiny { font-size: 13px; font-family: monospace; }
.expr { font-size: 20px; fill: #ffe7a3; }
</style>
