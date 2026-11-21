<template>
  <SimFrame :title="$t('sims.alu.title')" :hint="$t('sims.alu.hint')" @reset="reset">
    <svg viewBox="0 0 700 330" class="sim-svg">
      <g v-for="(st, i) in stages" :key="i" :transform="`translate(${st.x} ${st.y})`">
        <rect x="-55" y="-32" width="110" height="64" rx="10" :fill="st.active ? 'rgba(255,215,106,.12)' : '#1b1f48'" :stroke="st.active ? '#f5c451' : '#4a4f8a'" stroke-width="2" />
        <text y="-14" text-anchor="middle" class="lbl tiny" :style="{ fill: st.active ? '#ffe7a3' : '#8f95d6' }">{{ st.label }}</text>
        <text y="5" text-anchor="middle" class="mono">{{ b8(st.v) }}</text>
        <text y="24" text-anchor="middle" class="lbl tiny dec">{{ st.v }}</text>
      </g>
      <path v-for="(p, i) in PIPES" :key="'p' + i" :d="p" fill="none" stroke="#4a4f8a" stroke-width="3" marker-end="url(#aa)" />
      <g transform="translate(625 165)">
        <rect x="-60" y="-46" width="120" height="92" rx="14" fill="rgba(127,224,168,.1)" stroke="#5be39b" stroke-width="2.5" />
        <text y="-22" text-anchor="middle" class="lbl tiny" style="fill:#7fe0a8">out</text>
        <text y="4" text-anchor="middle" class="mono big">{{ b8(out) }}</text>
        <text y="32" text-anchor="middle" class="lbl" style="fill:#ffe7a3">{{ out }}</text>
      </g>
      <text x="625" y="240" text-anchor="middle" class="lbl tiny" :style="{ fill: out === 0 ? '#ffe7a3' : '#6b70a8' }">zr = {{ +(out === 0) }}</text>
      <text x="625" y="262" text-anchor="middle" class="lbl tiny" :style="{ fill: out < 0 ? '#ffe7a3' : '#6b70a8' }">ng = {{ +(out < 0) }}</text>
      <text x="350" y="314" text-anchor="middle" class="lbl expr">{{ fname ? $t('sims.alu.computes', { f: fname }) : $t('sims.alu.unknown') }}</text>
      <defs><marker id="aa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#8f95d6" /></marker></defs>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">x <b>{{ x }}</b></div><q-slider v-model="x" :min="-20" :max="20" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">y <b>{{ y }}</b></div><q-slider v-model="y" :min="-20" :max="20" color="accent" /></div>
      </div>
      <div class="sim-controls q-mt-sm">
        <q-toggle v-for="k in BITS" :key="k" v-model="c[k]" :label="k" color="primary" class="bitt" />
      </div>
      <div class="sim-controls q-mt-sm">
        <q-select v-model="preset" :options="FUNCS.map(f => ({ label: f.n, value: f.n }))" emit-value map-options outlined dense :label="$t('sims.alu.preset')" style="min-width:180px" @update:model-value="applyPreset" />
        <div class="readout">{{ $t('sims.alu.found') }}: <b>{{ found.size }} / {{ FUNCS.length }}</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// АЛУ с шест управляващи бита (по идеята на компютъра Hack от „The Elements of Computing Systems“ / nand2tetris):
// zx нулира x, nx обръща x, zy и ny същото за y, f избира x + y или x & y, no обръща изхода. Тук числата са 8-битови.
const BITS = ['zx', 'nx', 'zy', 'ny', 'f', 'no']
const w = v => { const m = ((v % 256) + 256) % 256; return m >= 128 ? m - 256 : m } // 8-битов допълнителен код
const not = v => w(~v)
const FUNCS = [
  { n: '0', b: '101010', f: () => 0 }, { n: '1', b: '111111', f: () => 1 }, { n: '−1', b: '111010', f: () => -1 },
  { n: 'x', b: '001100', f: x => x }, { n: 'y', b: '110000', f: (x, y) => y }, { n: '¬x', b: '001101', f: x => not(x) }, { n: '¬y', b: '110001', f: (x, y) => not(y) },
  { n: '−x', b: '001111', f: x => w(-x) }, { n: '−y', b: '110011', f: (x, y) => w(-y) }, { n: 'x + 1', b: '011111', f: x => w(x + 1) }, { n: 'y + 1', b: '110111', f: (x, y) => w(y + 1) },
  { n: 'x − 1', b: '001110', f: x => w(x - 1) }, { n: 'y − 1', b: '110010', f: (x, y) => w(y - 1) }, { n: 'x + y', b: '000010', f: (x, y) => w(x + y) },
  { n: 'x − y', b: '010011', f: (x, y) => w(x - y) }, { n: 'y − x', b: '000111', f: (x, y) => w(y - x) }, { n: 'x & y', b: '000000', f: (x, y) => w(x & y) }, { n: 'x | y', b: '010101', f: (x, y) => w(x | y) }
]
function alu (x, y, c) {
  const x1 = c.zx ? 0 : x; const x2 = c.nx ? not(x1) : x1
  const y1 = c.zy ? 0 : y; const y2 = c.ny ? not(y1) : y1
  const o = c.f ? w(x2 + y2) : w(x2 & y2); return { x1, x2, y1, y2, o, out: c.no ? not(o) : o }
}
const x = ref(5); const y = ref(3); const c = ref({ zx: false, nx: false, zy: false, ny: false, f: true, no: false }); const preset = ref('x + y')
const r = computed(() => alu(x.value, y.value, c.value)); const out = computed(() => r.value.out)
const b8 = v => (((v % 256) + 256) % 256).toString(2).padStart(8, '0')
const stages = computed(() => [
  { x: 80, y: 75, label: 'x', v: x.value, active: false }, { x: 210, y: 75, label: `zx = ${+c.value.zx}`, v: r.value.x1, active: c.value.zx }, { x: 340, y: 75, label: `nx = ${+c.value.nx}`, v: r.value.x2, active: c.value.nx },
  { x: 80, y: 255, label: 'y', v: y.value, active: false }, { x: 210, y: 255, label: `zy = ${+c.value.zy}`, v: r.value.y1, active: c.value.zy }, { x: 340, y: 255, label: `ny = ${+c.value.ny}`, v: r.value.y2, active: c.value.ny },
  { x: 480, y: 165, label: c.value.f ? 'f=1: +' : 'f=0: &', v: r.value.o, active: true }
])
const PIPES = ['M135,75 H153', 'M265,75 H283', 'M135,255 H153', 'M265,255 H283', 'M395,75 H408 V150 H423', 'M395,255 H408 V180 H423', 'M535,165 H563']
// коя функция смятат битовете: проверяваме с много двойки числа
const SAMPLE = [[5, 3], [-7, 2], [0, 9], [12, -4], [-1, -1], [6, 6]]
const fname = computed(() => { const hit = FUNCS.find(fn => SAMPLE.every(([a, b]) => alu(a, b, c.value).out === fn.f(a, b))); return hit ? hit.n : '' })
const found = ref(new Set(['x + y']))
watch(fname, v => { if (v && !found.value.has(v)) { const s = new Set(found.value); s.add(v); found.value = s; sfx('success') } })
watch(c, () => { if (!FUNCS.some(fn => fn.n === preset.value && fn.b === BITS.map(k => +c.value[k]).join(''))) preset.value = null }, { deep: true })
function applyPreset (n) { const fn = FUNCS.find(f => f.n === n); if (fn) c.value = Object.fromEntries(BITS.map((k, i) => [k, fn.b[i] === '1'])); sfx('pop') }
function reset () { x.value = 5; y.value = 3; applyPreset('x + y'); preset.value = 'x + y'; found.value = new Set(['x + y']) }
useReport('AluSim', () => ({ sub: found.value.has('x − y'), neg: found.value.has('−x') || found.value.has('−y'), many: found.value.size >= 8 }))
</script>

<style scoped>
.mono { font-family: monospace; font-size: 15px; fill: #e9e6ff; font-weight: 700; }
.mono.big { font-size: 19px; }
.dec { fill: #ffe7a3; }
.tiny { font-size: 13px; }
.expr { font-size: 18px; fill: #ffe7a3; }
.bitt { font-family: monospace; font-weight: 800; }
</style>
