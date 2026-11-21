<template>
  <SimFrame :title="$t('sims.gates.title')" :hint="$t('sims.gates.hint')" @reset="reset">
    <svg viewBox="0 0 700 340" class="sim-svg">
      <!-- входове -->
      <g v-for="(inp, k) in inputs" :key="k" :transform="`translate(70 ${inp.y})`" class="inp" role="button" tabindex="0" :aria-label="`${k}: ${vals[k]}`" @click="flip(k)" @keydown.enter="flip(k)">
        <rect x="-34" y="-22" width="68" height="44" rx="12" :fill="vals[k] ? '#ffd76a' : '#262a55'" :stroke="vals[k] ? '#f5c451' : '#4a4f8a'" stroke-width="2" />
        <text y="7" text-anchor="middle" class="lbl big" :style="{ fill: vals[k] ? '#141731' : '#c9cbe6' }">{{ k }} = {{ vals[k] }}</text>
      </g>
      <!-- жици -->
      <path v-for="(inp, k) in inputs" :key="'w' + k" :d="`M104,${inp.y} H${(gx - 104) / 2 + 104} V${inp.pin} H${gx + 4}`" fill="none" :stroke="vals[k] ? ON : OFF" stroke-width="4" />
      <g :transform="`translate(${gx} 150) scale(1.9)`"><GateShape :type="gate" :on="!!out" /></g>
      <path :d="`M${gx + OUT[gate] * 1.9},150 H520`" fill="none" :stroke="out ? ON : OFF" stroke-width="4" />
      <g transform="translate(560 150)">
        <circle r="34" :fill="out ? '#ffe7a3' : '#262a55'" :stroke="out ? '#f5c451' : '#4a4f8a'" stroke-width="3" :class="{ glow: out }" />
        <text y="9" text-anchor="middle" class="lbl big" :style="{ fill: out ? '#141731' : '#c9cbe6' }">{{ out }}</text>
      </g>
      <text x="350" y="290" text-anchor="middle" class="lbl expr">{{ exprText }}</text>
      <!-- таблица на истинност на избрания елемент -->
      <g transform="translate(470 222)">
        <text v-for="(r, i) in rows" :key="i" :x="i * 56" y="0" text-anchor="middle" class="lbl tiny" :style="{ fill: isNow(r) ? '#ffe7a3' : '#8f95d6' }">{{ r.slice(0, ar).join('') }}→{{ F[gate](...r) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="gate" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="GATES.map(g => ({ label: $t(`sims.gates.g.${g}`), value: g }))" />
        <div class="readout">{{ $t('sims.gates.tried') }}: <b>{{ tried.size }} / {{ GATES.length }}</b></div>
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

// Шестте основни логически елемента. Всеки е малка машинка: 0 и 1 влизат, 0 или 1 излиза.
const ON = '#ffd76a'; const OFF = '#4a4f8a'
const GATES = ['not', 'and', 'or', 'xor', 'nand', 'nor']
const F = { not: a => 1 - a, and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, nand: (a, b) => 1 - (a & b), nor: (a, b) => 1 - (a | b) }
const EXPR = { not: '¬A', and: 'A · B', or: 'A + B', xor: 'A ⊕ B', nand: '¬(A · B)', nor: '¬(A + B)' }
const gate = ref('and'); const vals = ref({ A: 0, B: 0 }); const tried = ref(new Set(['and'])); const xorOne = ref(false); const nandZero = ref(false)
const gx = 250
const ar = computed(() => (gate.value === 'not' ? 1 : 2))
const inputs = computed(() => (ar.value === 1 ? { A: { y: 150, pin: 150 } } : { A: { y: 90, pin: 150 - 12 * 1.9 }, B: { y: 210, pin: 150 + 12 * 1.9 } }))
const out = computed(() => F[gate.value](vals.value.A, vals.value.B))
const rows = computed(() => (ar.value === 1 ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]]))
const isNow = r => r[0] === vals.value.A && (ar.value === 1 || r[1] === vals.value.B)
const exprText = computed(() => `${EXPR[gate.value]} = ${EXPR[gate.value].replace('A', vals.value.A).replace('B', vals.value.B)} = ${out.value}`)
function flip (k) { vals.value = { ...vals.value, [k]: 1 - vals.value[k] }; sfx('click') }
watch(gate, g => { const s = new Set(tried.value); s.add(g); tried.value = s; sfx('pop') })
watch(out, () => { if (gate.value === 'xor' && out.value) xorOne.value = true; if (gate.value === 'nand' && !out.value) nandZero.value = true })
function reset () { gate.value = 'and'; vals.value = { A: 0, B: 0 }; tried.value = new Set(['and']); xorOne.value = false; nandZero.value = false }
useReport('GatesSim', () => ({ all: tried.value.size === GATES.length, xor: xorOne.value, nand: nandZero.value }))
</script>

<style scoped>
.inp { cursor: pointer; }
.inp:focus-visible rect { stroke: #fff; }
.big { font-size: 18px; }
.tiny { font-size: 14px; font-family: monospace; }
.expr { font-size: 22px; fill: #ffe7a3; }
.glow { filter: drop-shadow(0 0 16px #f5c451); }
</style>
