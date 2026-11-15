<template>
  <SimFrame :title="$t('sims.sequence.title')" :hint="$t('sims.sequence.hint')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.sequence.arith'), value: 'arith' }, { label: $t('sims.sequence.geom'), value: 'geom' }]" @update:model-value="gauss = false" />
    </div>
    <svg viewBox="0 0 760 380" class="sim-svg">
      <line x1="40" y1="340" x2="730" y2="340" stroke="#a9a6d6" />
      <g v-for="(v, i) in terms" :key="mode + i" class="col" :style="{ animationDelay: i * 0.08 + 's' }">
        <rect :x="X(i)" :y="340 - H(v)" :width="bw - 8" :height="H(v)" rx="4" :fill="mode === 'arith' ? '#9d8cff' : '#ff8fa0'" class="bar" />
        <rect v-if="gauss" :x="X(i)" :y="340 - H(v) - H(terms[n - 1 - i])" :width="bw - 8" :height="H(terms[n - 1 - i])" rx="4" fill="#f5c451" fill-opacity=".75" class="bar flip" :style="{ animationDelay: (n - i) * 0.06 + 's' }" />
        <text :x="X(i) + (bw - 8) / 2" :y="332 - H(v)" text-anchor="middle" class="val">{{ nf(v) }}</text>
        <text :x="X(i) + (bw - 8) / 2" y="360" text-anchor="middle" class="idx">a{{ sub(i + 1) }}</text>
      </g>
      <g v-if="gauss">
        <line x1="40" :x2="X(n - 1) + bw - 8" :y1="340 - H(terms[0] + terms[n - 1])" :y2="340 - H(terms[0] + terms[n - 1])" stroke="#fff" stroke-dasharray="6 5" />
        <text x="44" :y="332 - H(terms[0] + terms[n - 1])" class="val" style="fill:#ffe7a3">a₁ + a{{ sub(n) }} = {{ nf(terms[0] + terms[n - 1]) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.2rem;white-space:normal;text-align:center">
          <template v-if="mode === 'arith'">a{{ sub(n) }} = a₁ + (n − 1)·d = {{ nf(terms[n - 1]) }} &nbsp;·&nbsp; S{{ sub(n) }} = n(a₁ + a{{ sub(n) }})/2 = {{ nf(sum) }}</template>
          <template v-else>a{{ sub(n) }} = a₁ · q<sup>n−1</sup> = {{ nf(terms[n - 1]) }} &nbsp;·&nbsp; S{{ sub(n) }} = {{ nf(sum) }}</template>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">a₁ <b>{{ a1 }}</b></div><q-slider v-model="a1" :min="1" :max="10" markers color="primary" /></div>
        <div v-if="mode === 'arith'" class="ctl"><div class="ctl-label">d <b>{{ d }}</b></div><q-slider v-model="d" :min="0" :max="5" markers color="secondary" /></div>
        <div v-else class="ctl"><div class="ctl-label">q <b>{{ nf(q) }}</b></div><q-slider v-model="q" :min="0.5" :max="2" :step="0.25" markers color="pink-3" /></div>
        <div class="ctl"><div class="ctl-label">n <b>{{ n }}</b></div><q-slider v-model="n" :min="2" :max="12" markers color="accent" /></div>
        <q-btn v-if="mode === 'arith'" unelevated rounded color="primary" text-color="dark" no-caps icon="swap_vert" :label="$t('sims.sequence.gauss')" @click="gauss = !gauss" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useTween } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const SUB = '₀₁₂₃₄₅₆₇₈₉'
const sub = k => String(k).split('').map(ch => SUB[+ch]).join('')
const mode = ref('arith'); const a1 = ref(2); const d = ref(3); const q = ref(1.5); const n = ref(8); const gauss = ref(false)
const terms = computed(() => Array.from({ length: n.value }, (_, i) => (mode.value === 'arith' ? a1.value + i * d.value : a1.value * q.value ** i)))
const sum = computed(() => terms.value.reduce((s, v) => s + v, 0))
const maxV = computed(() => (gauss.value ? terms.value[0] + terms.value[n.value - 1] : Math.max(...terms.value)))
const maxT = useTween(() => maxV.value, 400)
const bw = computed(() => 690 / n.value)
const X = i => 44 + i * bw.value
const H = v => (v / Math.max(1, maxT.value)) * 290
function reset () { mode.value = 'arith'; a1.value = 2; d.value = 3; q.value = 1.5; n.value = 8; gauss.value = false }
</script>

<style scoped>
.col { animation: fadeUp .4s var(--ease-out) both; }
.bar { transition: y .4s var(--ease-out), height .4s var(--ease-out); }
.flip { animation: drop .6s var(--ease-spring) both; }
.val { font-size: 13px; font-weight: 800; }
.idx { font-size: 13px; fill: #a9a6d6; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes drop { from { opacity: 0; transform: translateY(-60px) } to { opacity: 1; transform: none } }
</style>
