<template>
  <SimFrame :title="$t('sims.events.title')" :hint="$t('sims.events.hint')" @reset="reset">
    <div class="row">
      <div class="col-12 col-sm-7">
        <svg viewBox="0 0 420 420" class="sim-svg">
          <text v-for="i in 6" :key="'c' + i" :x="40 + (i - 0.5) * 60" y="26" text-anchor="middle" class="hd">{{ i }}</text>
          <text v-for="i in 6" :key="'r' + i" x="22" :y="40 + (i - 0.5) * 60 + 5" text-anchor="middle" class="hd">{{ i }}</text>
          <g v-for="c in cells" :key="c.k">
            <rect :x="40 + (c.a - 1) * 60 + 3" :y="40 + (c.b - 1) * 60 + 3" width="54" height="54" rx="8" class="cell"
              :fill="c.res ? '#f5c451' : c.inA && c.inB ? 'rgba(157,140,255,.35)' : c.inA ? 'rgba(255,143,160,.25)' : c.inB ? 'rgba(61,214,198,.25)' : 'rgba(255,255,255,.04)'"
              :stroke="c.res ? '#fff' : 'rgba(255,255,255,.1)'" :stroke-width="c.res ? 2.5 : 1" />
            <text :x="40 + (c.a - 0.5) * 60" :y="40 + (c.b - 0.5) * 60 + 5" text-anchor="middle" class="pair" :style="{ fill: c.res ? '#141731' : '#a9a6d6' }">{{ c.a }},{{ c.b }}</text>
          </g>
        </svg>
      </div>
      <div class="col-12 col-sm-5 q-pa-md column q-gutter-sm">
        <svg viewBox="0 0 220 130" style="width:100%;max-width:260px">
          <rect x="2" y="2" width="216" height="126" rx="10" :fill="op === 'notA' ? '#f5c451' : 'rgba(255,255,255,.04)'" stroke="#a9a6d6" />
          <text x="12" y="20" style="fill:#a9a6d6;font-size:13px;font-weight:800">Ω</text>
          <circle cx="85" cy="68" r="44" :fill="['A', 'union', 'AminusB'].includes(op) ? '#f5c451' : op === 'notA' ? '#141731' : 'rgba(255,143,160,.25)'" stroke="#ff8fa0" stroke-width="2" />
          <circle cx="135" cy="68" r="44" :fill="['B', 'union'].includes(op) ? '#f5c451' : op === 'AminusB' ? '#141731' : 'rgba(61,214,198,.25)'" stroke="#3dd6c6" stroke-width="2" fill-opacity=".9" />
          <path v-if="op === 'inter' || op === 'union'" d="M110 32 A44 44 0 0 1 110 104 A44 44 0 0 1 110 32 Z" fill="#f5c451" />
          <path v-if="op === 'AminusB'" d="M110 32 A44 44 0 0 1 110 104 A44 44 0 0 1 110 32 Z" fill="#141731" />
          <text x="62" y="72" style="fill:#fff;font-weight:800">A</text><text x="150" y="72" style="fill:#fff;font-weight:800">B</text>
        </svg>
        <div class="formula" style="font-size:1.25rem">{{ OPS[op] }}</div>
        <div class="readout formula" style="font-size:1.15rem">P = {{ count }}/36 = {{ nf(count / 36) }}</div>
        <div v-if="!interCount" class="text-soft" style="font-size:.9rem">{{ $t('sims.events.disjoint') }}</div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div><div class="ctl-label q-mb-xs" style="color:#ff8fa0">A</div><q-select v-model="ea" dense dark outlined rounded emit-value map-options :options="EV.map(e => ({ value: e, label: $t('sims.events.ev.' + e) }))" style="min-width:200px" /></div>
        <div><div class="ctl-label q-mb-xs" style="color:#3dd6c6">B</div><q-select v-model="eb" dense dark outlined rounded emit-value map-options :options="EV.map(e => ({ value: e, label: $t('sims.events.ev.' + e) }))" style="min-width:200px" /></div>
        <q-btn-toggle v-model="op" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :options="Object.keys(OPS).map(k => ({ label: OPS[k], value: k }))" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
// Събития при хвърляне на два зара (a — първи, b — втори)
const TESTS = {
  sum7: (a, b) => a + b === 7,
  even: (a, b) => (a + b) % 2 === 0,
  first6: a => a === 6,
  double: (a, b) => a === b,
  gt8: (a, b) => a + b > 8,
  any6: (a, b) => a === 6 || b === 6,
  firstSmaller: (a, b) => a < b
}
const EV = Object.keys(TESTS)
const OPS = { A: 'A', B: 'B', union: 'A ∪ B', inter: 'A ∩ B', notA: 'Ā', AminusB: 'A \\ B' }
const ea = ref('even'); const eb = ref('gt8'); const op = ref('inter')
const inRes = (A, B) => ({ A, B, union: A || B, inter: A && B, notA: !A, AminusB: A && !B })[op.value]
const cells = computed(() => {
  const out = []
  for (let b = 1; b <= 6; b++) for (let a = 1; a <= 6; a++) { const A = TESTS[ea.value](a, b); const B = TESTS[eb.value](a, b); out.push({ k: `${a}${b}`, a, b, inA: A, inB: B, res: inRes(A, B) }) }
  return out
})
const count = computed(() => cells.value.filter(c => c.res).length)
const interCount = computed(() => cells.value.filter(c => c.inA && c.inB).length)
function reset () { ea.value = 'even'; eb.value = 'gt8'; op.value = 'inter' }
</script>

<style scoped>
.hd { font-size: 14px; font-weight: 800; fill: #a9a6d6; }
.pair { font-size: 13px; font-weight: 800; pointer-events: none; }
.cell { transition: fill .3s; }
</style>
