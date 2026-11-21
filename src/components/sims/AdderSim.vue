<template>
  <SimFrame :title="$t('sims.adder.title')" :hint="$t('sims.adder.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <text x="18" y="66" class="lbl" text-anchor="middle">A</text>
      <text x="18" y="126" class="lbl" text-anchor="middle">B</text>
      <text x="18" y="306" class="lbl" text-anchor="middle">S</text>
      <g v-for="i in [3, 2, 1, 0]" :key="i" :transform="`translate(${X(i)} 0)`">
        <text y="22" text-anchor="middle" class="lbl tiny">2{{ SUP[i] }} = {{ 2 ** i }}</text>
        <g class="bit" role="button" tabindex="0" @click="flip('a', i)" @keydown.enter="flip('a', i)"><rect x="-22" y="40" width="44" height="40" rx="10" :fill="a[i] ? '#ffd76a' : '#262a55'" :stroke="a[i] ? '#f5c451' : '#4a4f8a'" stroke-width="2" /><text y="68" text-anchor="middle" class="lbl big" :style="{ fill: a[i] ? '#141731' : '#c9cbe6' }">{{ a[i] }}</text></g>
        <g class="bit" role="button" tabindex="0" @click="flip('b', i)" @keydown.enter="flip('b', i)"><rect x="-22" y="100" width="44" height="40" rx="10" :fill="b[i] ? '#ffd76a' : '#262a55'" :stroke="b[i] ? '#f5c451' : '#4a4f8a'" stroke-width="2" /><text y="128" text-anchor="middle" class="lbl big" :style="{ fill: b[i] ? '#141731' : '#c9cbe6' }">{{ b[i] }}</text></g>
        <line y1="140" y2="168" stroke="#4a4f8a" stroke-width="3" />
        <rect x="-36" y="168" width="72" height="58" rx="10" fill="#1b1f48" :stroke="cin[i] || a[i] || b[i] ? '#8f95d6' : '#4a4f8a'" stroke-width="2.5" />
        <text y="194" text-anchor="middle" class="lbl tiny">{{ i === 0 && half ? 'HA' : 'FA' }}</text>
        <text y="214" text-anchor="middle" class="lbl tiny" style="fill:#c9cbe6">{{ a[i] }}+{{ b[i] }}+{{ cin[i] }}</text>
        <line y1="226" y2="262" :stroke="s[i] ? ON : OFF" stroke-width="3" />
        <rect x="-22" y="262" width="44" height="40" rx="10" :fill="s[i] ? '#7fe0a8' : '#262a55'" :stroke="s[i] ? '#5be39b' : '#4a4f8a'" stroke-width="2" />
        <text y="290" text-anchor="middle" class="lbl big" :style="{ fill: s[i] ? '#141731' : '#c9cbe6' }">{{ s[i] }}</text>
        <!-- пренос към следващия (по-ляв) суматор -->
        <path :d="i === 3 ? `M-36,197 H${-STEP} V258` : `M-36,197 H${-STEP + 36}`" fill="none" :stroke="cout[i] ? '#ff9f5a' : OFF" stroke-width="3" marker-end="url(#arr)" />
        <text :x="i === 3 ? -STEP + 30 : -STEP / 2" y="188" text-anchor="middle" class="lbl tiny" :style="{ fill: cout[i] ? '#ff9f5a' : '#6b70a8' }">c={{ cout[i] }}</text>
      </g>
      <g :transform="`translate(${X(3) - STEP} 0)`">
        <rect x="-22" y="262" width="44" height="40" rx="10" :fill="cout[3] ? '#ff9f5a' : '#262a55'" :stroke="cout[3] ? '#ff9f5a' : '#4a4f8a'" stroke-width="2" />
        <text y="290" text-anchor="middle" class="lbl big" :style="{ fill: cout[3] ? '#141731' : '#c9cbe6' }">{{ cout[3] }}</text>
      </g>
      <text x="350" y="344" text-anchor="middle" class="lbl expr">{{ bin(a) }}₂ + {{ bin(b) }}₂ = {{ cout[3] }}{{ bin(s) }}₂ · {{ A }} + {{ B }} = {{ A + B }}</text>
      <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8f95d6" /></marker></defs>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="readout">A = <b>{{ A }}</b></div>
        <div class="readout">B = <b>{{ B }}</b></div>
        <div class="readout">S = <b>{{ A + B }}</b> <span v-if="A + B > 15" class="text-warning">({{ $t('sims.adder.over') }})</span></div>
        <q-btn outline rounded no-caps color="grey-4" icon="casino" :label="$t('sims.adder.random')" @click="random" />
      </div>
      <p class="text-faint q-mt-sm q-mb-none" style="font-size:.88rem">{{ $t('sims.adder.rule') }}</p>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Четирибитов суматор: четири пълни суматора един до друг, преносът тече отдясно наляво (ripple carry).
// Пълен суматор: s = a ⊕ b ⊕ c, пренос = a·b + c·(a ⊕ b).
const ON = '#7fe0a8'; const OFF = '#4a4f8a'; const STEP = 120; const SUP = ['⁰', '¹', '²', '³']
const X = i => 160 + (3 - i) * STEP + 20
const a = ref([1, 1, 0, 0]); const b = ref([1, 0, 1, 0]) // индекс 0 е най-младшият бит
const half = true
const calc = computed(() => { const cin = []; const s = []; const cout = []; let c = 0; for (let i = 0; i < 4; i++) { cin[i] = c; const t = a.value[i] + b.value[i] + c; s[i] = t & 1; c = t >> 1; cout[i] = c } return { cin, s, cout } })
const cin = computed(() => calc.value.cin); const s = computed(() => calc.value.s); const cout = computed(() => calc.value.cout)
const num = v => v.reduce((t, x, i) => t + x * 2 ** i, 0)
const A = computed(() => num(a.value)); const B = computed(() => num(b.value))
const bin = v => [...v].reverse().join('')
const sawCarry = ref(false); const sawOver = ref(false); const saw15 = ref(false)
watch([A, B], () => { if (cout.value.some(Boolean)) sawCarry.value = true; if (cout.value[3]) sawOver.value = true; if (A.value + B.value === 15 && A.value && B.value) saw15.value = true })
function flip (w, i) { const r = w === 'a' ? a : b; const v = [...r.value]; v[i] = 1 - v[i]; r.value = v; sfx('click') }
function random () { a.value = [0, 1, 2, 3].map(() => Math.round(Math.random())); b.value = [0, 1, 2, 3].map(() => Math.round(Math.random())); sfx('pop') }
function reset () { a.value = [1, 1, 0, 0]; b.value = [1, 0, 1, 0]; sawCarry.value = false; sawOver.value = false; saw15.value = false }
useReport('AdderSim', () => ({ carry: sawCarry.value, over: sawOver.value, fifteen: saw15.value }))
</script>

<style scoped>
.bit { cursor: pointer; }
.bit:focus-visible rect { stroke: #fff; }
.big { font-size: 20px; }
.tiny { font-size: 13px; }
.expr { font-size: 17px; fill: #ffe7a3; font-family: monospace; }
</style>
