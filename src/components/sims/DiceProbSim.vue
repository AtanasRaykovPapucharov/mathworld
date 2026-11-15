<template>
  <SimFrame :title="$t('sims.diceProb.title')" :hint="$t('sims.diceProb.hint')" @reset="clear">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.diceProb.one'), value: 1 }, { label: $t('sims.diceProb.two'), value: 2 }]" @update:model-value="clear" />
    </div>
    <svg viewBox="0 0 760 360" class="sim-svg">
      <line x1="50" x2="740" y1="300" y2="300" stroke="#a9a6d6" />
      <g v-for="(o, i) in outcomes" :key="mode + '-' + o">
        <rect :x="X(i) + 4" :y="300 - H(freq[i])" :width="bw - 8" :height="H(freq[i])" rx="5" fill="#ff8fa0" class="bar" />
        <line :x1="X(i) + 2" :x2="X(i) + bw - 2" :y1="300 - H(theory[i])" :y2="300 - H(theory[i])" stroke="#fff" stroke-width="3" />
        <text :x="X(i) + bw / 2" y="322" text-anchor="middle" class="ax">{{ o }}</text>
        <text v-if="total" :x="X(i) + bw / 2" :y="292 - H(Math.max(freq[i], theory[i]))" text-anchor="middle" class="pct">{{ nf(freq[i] * 100) }}%</text>
      </g>
      <text x="50" y="30" class="ax">{{ $t('sims.diceProb.legend') }}</text>
      <text x="740" y="30" text-anchor="end" class="big">{{ $t('sims.diceProb.total') }}: {{ total }}</text>
      <text v-if="last" x="740" y="62" text-anchor="end" class="last">🎲 {{ last }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn v-for="n in [1, 10, 100, 1000]" :key="n" unelevated rounded color="pink-3" text-color="dark" no-caps :label="'× ' + n" :disable="busy" @click="roll(n)" />
        <div class="text-soft">{{ mode === 1 ? $t('sims.diceProb.noteOne') : $t('sims.diceProb.noteTwo') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const mode = ref(1); const counts = ref(Array(6).fill(0)); const total = ref(0); const busy = ref(false); const last = ref('')
const outcomes = computed(() => (mode.value === 1 ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]))
const theory = computed(() => (mode.value === 1 ? Array(6).fill(1 / 6) : outcomes.value.map(s => (6 - Math.abs(7 - s)) / 36)))
const freq = computed(() => counts.value.map(c => (total.value ? c / total.value : 0)))
const bw = computed(() => 690 / outcomes.value.length)
const X = i => 50 + i * bw.value
const H = f => Math.min(250, f * (mode.value === 1 ? 900 : 1300))
const d6 = () => 1 + Math.floor(Math.random() * 6)
function clear () { counts.value = Array(outcomes.value.length).fill(0); total.value = 0; last.value = '' }
async function roll (n) {
  busy.value = true; sfx('dice')
  const chunks = Math.min(n, 30); const per = Math.ceil(n / chunks); let done = 0
  while (done < n) {
    const c = [...counts.value]
    for (let k = 0; k < per && done < n; k++, done++) {
      if (mode.value === 1) { const v = d6(); c[v - 1]++; last.value = String(v) } else { const a = d6(); const b = d6(); c[a + b - 2]++; last.value = `${a} + ${b} = ${a + b}` }
    }
    counts.value = c
    total.value = counts.value.reduce((s, v) => s + v, 0)
    await sleep(n === 1 ? 0 : 30)
  }
  busy.value = false
}
</script>

<style scoped>
.bar { transition: y .25s, height .25s; }
.ax { font-size: 14px; fill: #a9a6d6; font-weight: 700; }
.pct { font-size: 11px; fill: #ffd1d9; }
.big { font-size: 18px; font-weight: 800; fill: #ffe7a3; }
.last { font-size: 18px; font-weight: 800; fill: #ff8fa0; }
</style>
