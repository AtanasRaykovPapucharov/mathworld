<template>
  <SimFrame :title="$t('sims.lotto.title')" :hint="$t('sims.lotto.hint')" @reset="reset">
    <div class="row q-pa-sm">
      <div class="col-12 col-md-6 q-pa-sm">
        <div class="grid">
          <button v-for="x in 49" :key="x" class="num" :class="{ mine: mine.includes(x), drawn: drawn.includes(x), both: mine.includes(x) && drawn.includes(x) }" @click="toggle(x)">{{ x }}</button>
        </div>
        <div class="row items-center q-gutter-xs q-mt-sm">
          <span v-for="(d, i) in drawn" :key="d" class="ball pop-in" :class="{ hit: mine.includes(d) }" :style="{ animationDelay: i * 0.15 + 's' }">{{ d }}</span>
          <q-space />
          <b v-if="drawn.length" class="text-gold">{{ $t('sims.lotto.matches', { n: lastHits }) }}</b>
        </div>
      </div>
      <div class="col-12 col-md-6 q-pa-sm">
        <svg viewBox="0 0 360 230" class="sim-svg">
          <line x1="30" y1="200" x2="350" y2="200" stroke="#a9a6d6" />
          <g v-for="h in 7" :key="h">
            <rect :x="30 + (h - 1) * 46 + 6" :y="200 - bar(freq[h - 1])" width="34" :height="bar(freq[h - 1])" rx="4" fill="#ff8fa0" class="b" />
            <line :x1="30 + (h - 1) * 46 + 3" :x2="30 + (h - 1) * 46 + 43" :y1="200 - bar(P[h - 1])" :y2="200 - bar(P[h - 1])" stroke="#fff" stroke-width="2.5" />
            <text :x="30 + (h - 0.5) * 46" y="218" text-anchor="middle" class="ax">{{ h - 1 }}</text>
          </g>
          <text x="30" y="14" class="ax">{{ $t('sims.lotto.hist', { n: games }) }}</text>
        </svg>
        <table class="pt">
          <tr v-for="h in [3, 4, 5, 6]" :key="h"><td>{{ $t('sims.lotto.k', { k: h }) }}</td><td>1 : {{ fmt(Math.round(1 / P[h])) }}</td></tr>
        </table>
      </div>
    </div>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">C(49, 6) = 49! / (6! · 43!) = {{ fmt(13983816) }}</div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="casino" :label="$t('sims.lotto.draw')" :disable="mine.length !== 6 || busy" @click="drawOnce" />
        <q-btn outline rounded no-caps color="grey-4" icon="fast_forward" :label="$t('sims.lotto.many')" :disable="mine.length !== 6 || busy" @click="drawMany" />
        <q-btn flat rounded no-caps color="accent" icon="shuffle" :label="$t('sims.lotto.quick')" @click="quick" />
        <div class="text-soft">{{ $t('sims.lotto.picked', { n: mine.length }) }}</div>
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
const fmt = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG').format(v)
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i; return r }
// хипергеометрично: вероятност за k познати от 6
const P = Array.from({ length: 7 }, (_, k) => (C(6, k) * C(43, 6 - k)) / C(49, 6))
const mine = ref([3, 7, 15, 22, 34, 41]); const drawn = ref([]); const counts = ref(Array(7).fill(0)); const busy = ref(false)
const games = computed(() => counts.value.reduce((s, v) => s + v, 0))
const freq = computed(() => counts.value.map(c => (games.value ? c / games.value : 0)))
const lastHits = computed(() => drawn.value.filter(d => mine.value.includes(d)).length)
const bar = f => Math.min(180, Math.sqrt(f) * 230) // корен — за да се виждат и малките вероятности
function toggle (x) { if (busy.value) return; drawn.value = []; const i = mine.value.indexOf(x); if (i >= 0) mine.value.splice(i, 1); else if (mine.value.length < 6) mine.value.push(x) }
function quick () { const s = new Set(); while (s.size < 6) s.add(1 + Math.floor(Math.random() * 49)); mine.value = [...s].sort((a, b) => a - b); drawn.value = [] }
function sample () { const s = new Set(); while (s.size < 6) s.add(1 + Math.floor(Math.random() * 49)); return [...s] }
async function drawOnce () {
  busy.value = true; drawn.value = []
  for (const d of sample()) { drawn.value = [...drawn.value, d]; sfx(mine.value.includes(d) ? 'ding' : 'pop'); await sleep(260) }
  counts.value[lastHits.value]++; counts.value = [...counts.value]; busy.value = false
}
async function drawMany () {
  busy.value = true
  for (let r = 0; r < 20; r++) {
    for (let i = 0; i < 500; i++) { const s = sample(); counts.value[s.filter(d => mine.value.includes(d)).length]++ }
    counts.value = [...counts.value]; await sleep(30)
  }
  sfx('tick'); busy.value = false
}
function reset () { counts.value = Array(7).fill(0); drawn.value = []; mine.value = [3, 7, 15, 22, 34, 41] }
</script>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.num { aspect-ratio: 1; border-radius: 8px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.04); color: var(--ink); font: inherit; font-weight: 800; cursor: pointer; transition: all .2s; }
.num.mine { background: rgba(98,182,255,.3); border-color: #62b6ff; }
.num.drawn { background: rgba(255,143,160,.3); border-color: #ff8fa0; }
.num.both { background: #5be39b; color: #141731; }
.ball { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #ff8fa0); color: #141731; font-weight: 800; }
.ball.hit { background: radial-gradient(circle at 35% 30%, #fff, #5be39b); }
.ax { font-size: 12px; fill: #a9a6d6; }
.b { transition: y .3s, height .3s; }
.pt { width: 100%; font-size: .9rem; } .pt td { padding: 2px 6px; } .pt td:last-child { text-align: right; color: var(--gold); font-weight: 800; }
</style>
