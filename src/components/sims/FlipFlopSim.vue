<template>
  <SimFrame :title="$t('sims.ff.title')" :hint="$t('sims.ff.hint')" @reset="reset">
    <!-- Тригер от два елемента NOR, свързани кръстосано: помни един бит -->
    <svg v-if="mode === 'latch'" viewBox="0 0 700 330" class="sim-svg">
      <g v-for="inp in [{ k: 'S', y: 93 }, { k: 'R', y: 247 }]" :key="inp.k" :transform="`translate(80 ${inp.y})`" class="inp" role="button" tabindex="0" @click="flip(inp.k)" @keydown.enter="flip(inp.k)">
        <rect x="-36" y="-22" width="72" height="44" rx="12" :fill="sr[inp.k] ? '#ffd76a' : '#262a55'" :stroke="sr[inp.k] ? '#f5c451' : '#4a4f8a'" stroke-width="2" />
        <text y="7" text-anchor="middle" class="lbl big" :style="{ fill: sr[inp.k] ? '#141731' : '#c9cbe6' }">{{ inp.k }} = {{ sr[inp.k] }}</text>
      </g>
      <!-- горен NOR: S и Q → Q̄; долен NOR: Q̄ и R → Q. Изходите се връщат на кръст като входове. -->
      <path d="M116,93 H302" fill="none" :stroke="sr.S ? ON : OFF" stroke-width="3.5" />
      <path d="M116,247 H302" fill="none" :stroke="sr.R ? ON : OFF" stroke-width="3.5" />
      <path d="M440,110 V150 L270,190 V213 H302" fill="none" :stroke="qb ? ON : OFF" stroke-width="3" stroke-dasharray="7 4" />
      <path d="M455,230 V190 L255,150 V127 H302" fill="none" :stroke="q ? ON : OFF" stroke-width="3" stroke-dasharray="7 4" />
      <g transform="translate(300 110) scale(1.4)"><GateShape type="nor" :on="!!qb" /></g>
      <g transform="translate(300 230) scale(1.4)"><GateShape type="nor" :on="!!q" /></g>
      <path :d="`M${300 + 72 * 1.4},110 H530`" fill="none" :stroke="qb ? ON : OFF" stroke-width="3.5" />
      <path :d="`M${300 + 72 * 1.4},230 H526`" fill="none" :stroke="q ? ON : OFF" stroke-width="3.5" />
      <circle cx="440" cy="110" r="4.5" :fill="qb ? ON : OFF" /><circle cx="455" cy="230" r="4.5" :fill="q ? ON : OFF" />
      <g transform="translate(560 110)"><circle r="26" :fill="qb ? '#ffe7a3' : '#262a55'" stroke="#4a4f8a" stroke-width="2" /><text y="6" text-anchor="middle" class="lbl" :style="{ fill: qb ? '#141731' : '#c9cbe6' }">Q̄={{ qb }}</text></g>
      <g transform="translate(560 230)"><circle r="32" :fill="q ? '#7fe0a8' : '#262a55'" :stroke="q ? '#5be39b' : '#4a4f8a'" stroke-width="3" :class="{ glow: q }" /><text y="7" text-anchor="middle" class="lbl big" :style="{ fill: q ? '#141731' : '#c9cbe6' }">Q={{ q }}</text></g>
      <text x="350" y="300" text-anchor="middle" class="lbl note" :style="{ fill: sr.S && sr.R ? '#ff9fae' : '#ffe7a3' }">{{ latchNote }}</text>
    </svg>
    <!-- Регистър от 1 бит: при всеки такт out(t) = in(t − 1), ако load = 1 -->
    <svg v-else viewBox="0 0 700 330" class="sim-svg">
      <g v-for="(row, ri) in ROWS2" :key="row" :transform="`translate(0 ${60 + ri * 70})`">
        <text x="20" y="5" class="lbl">{{ row }}</text>
        <path :d="wave(row)" fill="none" :stroke="row === 'out' ? '#7fe0a8' : row === 'clock' ? '#8f95d6' : ON" stroke-width="3" />
      </g>
      <line v-for="k in 12" :key="'g' + k" :x1="100 + (k - 1) * 48" :x2="100 + (k - 1) * 48" y1="30" y2="300" stroke="#262a55" stroke-dasharray="3 5" />
      <text x="350" y="320" text-anchor="middle" class="lbl note">out = {{ out }} · {{ $t('sims.ff.ticks', { n: ticks }) }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[{ label: $t('sims.ff.latch'), value: 'latch' }, { label: $t('sims.ff.reg'), value: 'reg' }]" />
        <template v-if="mode === 'reg'">
          <q-toggle v-model="inp" :true-value="1" :false-value="0" label="in" color="primary" />
          <q-toggle v-model="load" :true-value="1" :false-value="0" label="load" color="primary" />
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="schedule" :label="$t('sims.ff.tick')" @click="tick" />
        </template>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import GateShape from './logic/GateShape.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
import { useI18n } from 'vue-i18n'

// Памет от логика. Тригерът (Eccles и Jordan, 1918) помни, защото изходите му се връщат обратно като входове.
// Регистърът добавя такт: стойността се записва само при „тик“ и само ако load = 1.
const { t: tr } = useI18n()
const ON = '#ffd76a'; const OFF = '#4a4f8a'
const mode = ref('latch'); const sr = ref({ S: 0, R: 0 }); const q = ref(0); const qb = ref(1)
const nor = (a, b) => 1 - (a | b)
function settle () { for (let i = 0; i < 4; i++) { const nq = nor(sr.value.R, qb.value); const nqb = nor(sr.value.S, nq); q.value = nq; qb.value = nqb } }
const held = ref(false); const cleared = ref(false); let wasSet = false
function flip (k) {
  sr.value = { ...sr.value, [k]: 1 - sr.value[k] }; settle(); sfx('click')
  if (!sr.value.S && !sr.value.R) { if (q.value && wasSet) held.value = true; if (!q.value && held.value) cleared.value = true }
  if (sr.value.S && !sr.value.R) wasSet = true
}
const latchNote = computed(() => {
  const { S, R } = sr.value; const t = k => `sims.ff.n.${k}`
  return S && R ? tr(t('both')) : S ? tr(t('set')) : R ? tr(t('reset')) : tr(t('hold'), { q: q.value })
})

// регистър
const ROWS2 = ['clock', 'in', 'load', 'out']
const inp = ref(1); const load = ref(1); const out = ref(0); const ticks = ref(0); const hist = ref([{ in: 1, load: 1, out: 0 }])
const loaded = ref(false)
function tick () {
  const prev = out.value
  if (load.value) out.value = inp.value
  ticks.value++; hist.value = [...hist.value, { in: inp.value, load: load.value, out: out.value }].slice(-12)
  if (!load.value && prev === 1 && inp.value === 0 && out.value === 1) loaded.value = true
  sfx('tick')
}
watch([inp, load], () => { const h = [...hist.value]; h[h.length - 1] = { ...h[h.length - 1], in: inp.value, load: load.value }; hist.value = h })
function wave (row) {
  const H = hist.value; let d = ''
  H.forEach((s, i) => {
    const x0 = 100 + i * 48; const x1 = x0 + 48
    if (row === 'clock') { d += `M${x0},20 V-20 H${x0 + 24} V20 H${x1} ` } else { const y = s[row] ? -20 : 20; d += i ? `V${y} H${x1} ` : `M${x0},${y} H${x1} ` }
  })
  return d
}
function reset () { sr.value = { S: 0, R: 0 }; q.value = 0; qb.value = 1; held.value = false; cleared.value = false; wasSet = false; inp.value = 1; load.value = 1; out.value = 0; ticks.value = 0; hist.value = [{ in: 1, load: 1, out: 0 }]; loaded.value = false }
useReport('FlipFlopSim', () => ({ hold: held.value, reset: cleared.value, keep: loaded.value }))
</script>

<style scoped>
.inp { cursor: pointer; }
.inp:focus-visible rect { stroke: #fff; }
.big { font-size: 18px; }
.note { font-size: 17px; }
.glow { filter: drop-shadow(0 0 14px #5be39b); }
</style>
