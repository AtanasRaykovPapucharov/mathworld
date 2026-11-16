<template>
  <SimFrame :title="$t('sims.counting.title')" :hint="$t('sims.counting.hint')" @reset="reset">
    <div class="row q-pa-sm">
      <div class="col-12 col-md-4 column items-center q-pa-sm">
        <svg viewBox="0 0 220 200" style="width:100%;max-width:240px">
          <path d="M30 40 Q20 180 110 186 Q200 180 190 40" fill="rgba(255,255,255,.04)" stroke="#a9a6d6" stroke-width="3" />
          <g v-for="(b, i) in balls" :key="b" :class="{ out: drawnNow.includes(b) && !rep }">
            <circle :cx="60 + (i % 3) * 50" :cy="150 - Math.floor(i / 3) * 46" r="20" :fill="COLS[i]" stroke="#141731" stroke-width="2" />
            <text :x="60 + (i % 3) * 50" :y="156 - Math.floor(i / 3) * 46" text-anchor="middle" class="bl">{{ b }}</text>
          </g>
        </svg>
        <div class="row q-gutter-xs q-mt-sm">
          <span v-for="(d, i) in drawnNow" :key="i + d" class="chip pop-in" :style="{ background: COLS[LET.indexOf(d)] }">{{ d }}</span>
        </div>
        <q-btn class="q-mt-sm" unelevated rounded no-caps color="primary" text-color="dark" icon="pan_tool" :label="$t('sims.counting.draw')" @click="draw" />
      </div>
      <div class="col-12 col-md-8 q-pa-sm">
        <div class="readout formula q-mb-sm" style="font-size:1.15rem;white-space:normal">{{ formula }}</div>
        <div class="outs">
          <span v-for="(o, i) in outcomes.slice(0, 220)" :key="i" class="o" :class="{ hl: o === drawnKey }">{{ o }}</span>
          <span v-if="outcomes.length > 220" class="text-faint">… +{{ outcomes.length - 220 }}</span>
        </div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">n ({{ $t('sims.counting.pop') }}) <b>{{ n }}</b></div><q-slider v-model="n" :min="2" :max="6" markers color="primary" @update:model-value="fix" /></div>
        <div class="ctl"><div class="ctl-label">k ({{ $t('sims.counting.sample') }}) <b>{{ k }}</b></div><q-slider v-model="k" :min="1" :max="4" markers color="accent" @update:model-value="fix" /></div>
        <q-toggle v-model="ordered" color="primary" :label="$t('sims.counting.ordered')" @update:model-value="drawnNow = []" />
        <q-toggle v-model="rep" color="pink-3" :label="$t('sims.counting.rep')" @update:model-value="fix" />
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

const { t } = useI18n()
const LET = ['A', 'B', 'C', 'D', 'E', 'F']
const COLS = ['#ff8fa0', '#f5c451', '#5be39b', '#62b6ff', '#9d8cff', '#ffb86b']
const n = ref(4); const k = ref(2); const ordered = ref(true); const rep = ref(false); const drawnNow = ref([])
const balls = computed(() => LET.slice(0, n.value))
const fact = m => (m <= 1 ? 1 : m * fact(m - 1))
const C = (a, b) => fact(a) / (fact(b) * fact(a - b))
function fix () { if (!rep.value && k.value > n.value) k.value = n.value; drawnNow.value = [] }
// всички извадки — изброени
const outcomes = computed(() => {
  const res = []
  const rec = (pre, start) => {
    if (pre.length === k.value) { res.push(pre.join('')); return }
    for (let i = ordered.value ? 0 : start; i < n.value; i++) {
      const c = LET[i]
      if (!rep.value && pre.includes(c)) continue
      rec([...pre, c], rep.value ? i : i + 1)
    }
  }
  rec([], 0)
  return res
})
const formula = computed(() => {
  const N = n.value; const K = k.value; const cnt = outcomes.value.length
  if (ordered.value && !rep.value) return `${t('sims.counting.var')}: V = n!/(n−k)! = ${N}!/${N - K}! = ${cnt}`
  if (ordered.value && rep.value) return `${t('sims.counting.varRep')}: nᵏ = ${N}^${K} = ${cnt}`
  if (!rep.value) return `${t('sims.counting.comb')}: C(n, k) = n!/(k!(n−k)!) = ${C(N, K)}`
  return `${t('sims.counting.combRep')}: C(n+k−1, k) = C(${N + K - 1}, ${K}) = ${C(N + K - 1, K)}`
})
const drawnKey = computed(() => {
  if (drawnNow.value.length !== k.value) return ''
  return ordered.value ? drawnNow.value.join('') : [...drawnNow.value].sort().join('')
})
async function draw () {
  drawnNow.value = []
  const pool = [...balls.value]
  for (let i = 0; i < k.value; i++) {
    const idx = Math.floor(Math.random() * pool.length); const c = pool[idx]
    if (!rep.value) pool.splice(idx, 1)
    drawnNow.value = [...drawnNow.value, c]; sfx('pop'); await sleep(350)
  }
}
function reset () { n.value = 4; k.value = 2; ordered.value = true; rep.value = false; drawnNow.value = [] }
</script>

<style scoped>
.bl { font-size: 16px; font-weight: 800; fill: #141731; }
.out { opacity: .2; transition: opacity .3s; }
.chip { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; color: #141731; font-weight: 800; }
.outs { display: flex; flex-wrap: wrap; gap: 4px; max-height: 260px; overflow-y: auto; }
.o { font-family: monospace; font-size: .85rem; padding: 2px 6px; border-radius: 6px; background: rgba(255,255,255,.05); }
.o.hl { background: #f5c451; color: #141731; font-weight: 800; }
</style>
