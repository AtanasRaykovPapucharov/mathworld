<template>
  <SimFrame :title="$t('sims.nand.title')" :hint="$t('sims.nand.hint')" @reset="reset">
    <svg viewBox="0 0 700 340" class="sim-svg">
      <path v-for="(w, i) in wires" :key="'w' + i" :d="w.d" fill="none" :stroke="w.v ? ON : OFF" stroke-width="3.5" stroke-linejoin="round" />
      <g v-for="g in plan.gates" :key="g.id" :transform="`translate(${g.x} ${g.y}) scale(${S})`"><GateShape type="nand" :on="!!sig[g.id]" /></g>
      <path :d="`M${outX},${outY} H${LAMP - 24}`" fill="none" :stroke="result ? ON : OFF" stroke-width="3.5" />
      <g :transform="`translate(${LAMP} ${outY})`">
        <circle r="24" :fill="result ? '#ffe7a3' : '#262a55'" :stroke="result ? '#f5c451' : '#4a4f8a'" stroke-width="3" :class="{ glow: result }" />
        <text y="7" text-anchor="middle" class="lbl" :style="{ fill: result ? '#141731' : '#c9cbe6' }">{{ result }}</text>
      </g>
      <g v-for="k in plan.inputs" :key="k" :transform="`translate(${IN_X} ${plan.pos[k]})`" class="inp" role="button" tabindex="0" @click="flip(k)" @keydown.enter="flip(k)">
        <rect x="-40" y="-18" width="64" height="36" rx="10" :fill="vals[k] ? '#ffd76a' : '#262a55'" :stroke="vals[k] ? '#f5c451' : '#4a4f8a'" stroke-width="2" />
        <text x="-8" y="6" text-anchor="middle" class="lbl" :style="{ fill: vals[k] ? '#141731' : '#c9cbe6' }">{{ k }} = {{ vals[k] }}</text>
      </g>
      <text x="350" y="30" text-anchor="middle" class="lbl head">{{ $t(`sims.gates.g.${target}`) }} = {{ plan.gates.length }} × NAND</text>
      <!-- сравнение с истинския елемент -->
      <g transform="translate(30 300)">
        <text class="lbl tiny" y="0">{{ $t('sims.nand.check') }}:</text>
        <text v-for="(r, i) in rows" :key="i" :x="120 + i * 130" y="0" class="lbl tiny" :style="{ fill: seenRows.has(i) ? '#7fe0a8' : '#8f95d6' }">{{ r.join('') }} → {{ evalPlan(r) }} {{ seenRows.has(i) ? '✓' : '' }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="target" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="TARGETS.map(g => ({ label: $t(`sims.gates.g.${g}`), value: g }))" />
        <div class="readout">{{ $t('sims.nand.built') }}: <b>{{ done.size }} / {{ TARGETS.length }}</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import GateShape, { OUT } from './logic/GateShape.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Всичко от NAND: НЕ, И, ИЛИ и XOR, сглобени само от елемента NAND (функционална пълнота, Шефер, 1913).
const ON = '#ffd76a'; const OFF = '#4a4f8a'; const S = 1.4; const IN_X = 70; const LAMP = 660
const nand = (a, b) => 1 - (a & b)
const PLANS = {
  not: { inputs: ['A'], pos: { A: 170 }, out: 'g1', gates: [{ id: 'g1', x: 300, y: 170, ins: ['A', 'A'] }] },
  and: { inputs: ['A', 'B'], pos: { A: 110, B: 230 }, out: 'g2', gates: [{ id: 'g1', x: 240, y: 170, ins: ['A', 'B'] }, { id: 'g2', x: 430, y: 170, ins: ['g1', 'g1'] }] },
  or: { inputs: ['A', 'B'], pos: { A: 100, B: 240 }, out: 'g3', gates: [{ id: 'g1', x: 230, y: 100, ins: ['A', 'A'] }, { id: 'g2', x: 230, y: 240, ins: ['B', 'B'] }, { id: 'g3', x: 430, y: 170, ins: ['g1', 'g2'] }] },
  xor: { inputs: ['A', 'B'], pos: { A: 80, B: 260 }, out: 'g4', gates: [{ id: 'g1', x: 200, y: 170, ins: ['A', 'B'] }, { id: 'g2', x: 360, y: 105, ins: ['A', 'g1'] }, { id: 'g3', x: 360, y: 235, ins: ['g1', 'B'] }, { id: 'g4', x: 510, y: 170, ins: ['g2', 'g3'] }] }
}
const TARGETS = ['not', 'and', 'or', 'xor']
const target = ref('not'); const vals = ref({ A: 0, B: 0 })
const seen = ref({ not: new Set(), and: new Set(), or: new Set(), xor: new Set() })
const plan = computed(() => PLANS[target.value])
function run (v) { const s = { ...v }; for (const g of plan.value.gates) s[g.id] = nand(s[g.ins[0]], s[g.ins[1]]); return s }
const sig = computed(() => run(vals.value))
const result = computed(() => sig.value[plan.value.out])
const evalPlan = r => run({ A: r[0], B: r[1] ?? 0 })[plan.value.out]
const rows = computed(() => (plan.value.inputs.length === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]))
const rowIdx = computed(() => rows.value.findIndex(r => r[0] === vals.value.A && (r.length === 1 || r[1] === vals.value.B)))
const seenRows = computed(() => seen.value[target.value])
const outG = computed(() => plan.value.gates.find(g => g.id === plan.value.out))
const outX = computed(() => outG.value.x + OUT.nand * S); const outY = computed(() => outG.value.y)
// жиците: хоризонтално от източника, вертикално точно преди елемента, после до входа
const wires = computed(() => {
  const P = plan.value; const out = []
  const src = id => (P.pos[id] !== undefined ? [IN_X + 24, P.pos[id]] : (() => { const g = P.gates.find(x => x.id === id); return [g.x + OUT.nand * S, g.y] })())
  for (const g of P.gates) {
    g.ins.forEach((id, k) => {
      const [sx, sy] = src(id); const py = g.y + (k ? 12 : -12) * S; const mx = g.x - 26
      out.push({ d: `M${sx},${sy} H${mx} V${py} H${g.x + 3}`, v: sig.value[id] })
    })
  }
  return out
})
function flip (k) { vals.value = { ...vals.value, [k]: 1 - vals.value[k] }; sfx('click') }
watch([vals, target], () => { const s = new Set(seen.value[target.value]); s.add(rowIdx.value); seen.value = { ...seen.value, [target.value]: s } }, { immediate: true })
const done = computed(() => new Set(TARGETS.filter(t => seen.value[t].size === (t === 'not' ? 2 : 4))))
watch(() => done.value.size, (n, o) => { if (n > o) sfx('success') })
function reset () { target.value = 'not'; vals.value = { A: 0, B: 0 }; seen.value = { not: new Set([0]), and: new Set(), or: new Set(), xor: new Set() } }
useReport('NandSim', () => ({ not: done.value.has('not'), or: done.value.has('or'), xor: done.value.has('xor') }))
</script>

<style scoped>
.inp { cursor: pointer; }
.inp:focus-visible rect { stroke: #fff; }
.head { font-size: 18px; fill: #ffe7a3; }
.tiny { font-size: 14px; font-family: monospace; }
.glow { filter: drop-shadow(0 0 14px #f5c451); }
</style>
