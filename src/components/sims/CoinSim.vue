<template>
  <SimFrame :title="$t('sims.coin.title')" :hint="$t('sims.coin.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- монетата -->
      <g transform="translate(110, 120)">
        <g :style="{ transform: `scaleY(${flip})` }" class="coin">
          <circle r="62" :fill="last === 'H' ? '#f5c451' : '#c9a659'" stroke="#fff6d5" stroke-width="4" />
          <text y="16" text-anchor="middle" class="face">{{ last === 'H' ? $t('sims.coin.h') : $t('sims.coin.t') }}</text>
        </g>
      </g>
      <text x="110" y="232" text-anchor="middle" class="cnt" style="fill:#f5c451">{{ $t('sims.coin.heads') }}: {{ cur.m }}</text>
      <text x="110" y="256" text-anchor="middle" class="cnt" style="fill:#a9a6d6">{{ $t('sims.coin.tails') }}: {{ cur.n - cur.m }}</text>
      <text x="110" y="292" text-anchor="middle" class="nu">ν = {{ cur.m }}/{{ cur.n }} = {{ cur.n ? nf(cur.m / cur.n) : '-' }}</text>
      <!-- графика ν(n), логаритмична ос -->
      <g transform="translate(250, 20)">
        <rect width="490" height="330" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="330" x2="490" y2="330" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="330" stroke="#a9a6d6" />
        <line x1="0" :y1="Y(p)" x2="490" :y2="Y(p)" stroke="#fff" stroke-dasharray="6 5" />
        <text x="486" :y="Y(p) - 6" text-anchor="end" class="ax" style="fill:#fff">p = {{ nf(p) }}</text>
        <text v-for="k in [1, 10, 100, 1000, 10000]" :key="k" :x="X(k)" y="348" text-anchor="middle" class="ax">{{ k }}</text>
        <text v-for="v in [0, 0.5, 1]" :key="'v' + v" x="-6" :y="Y(v) + 4" text-anchor="end" class="ax">{{ nf(v) }}</text>
        <polyline v-for="(r, i) in runs" :key="i" :points="r.pts.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')" fill="none" :stroke="r.c" stroke-width="2.5" :stroke-opacity="i === runs.length - 1 ? 1 : 0.45" />
        <text x="486" y="16" text-anchor="end" class="ax">n →  ({{ $t('sims.coin.log') }})</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn v-for="k in [1, 10, 100, 1000]" :key="k" unelevated rounded no-caps color="primary" text-color="dark" :label="'× ' + k" :disable="busy || cur.n >= 10000" @click="toss(k)" />
        <q-btn outline rounded no-caps color="grey-4" icon="add" :label="$t('sims.coin.newRun')" @click="newRun" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.coin.bias') }} p <b>{{ nf(p) }}</b></div><q-slider v-model="p" :min="0.1" :max="0.9" :step="0.05" color="primary" @update:model-value="reset" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep, animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const COLS = ['#f5c451', '#3dd6c6', '#ff8fa0', '#9d8cff', '#62b6ff']
const p = ref(0.5); const busy = ref(false); const last = ref('H'); const flip = ref(1)
const runs = ref([]); const cur = computed(() => runs.value[runs.value.length - 1] || { n: 0, m: 0, pts: [] })
const X = n => (Math.log10(Math.max(1, n)) / 4) * 490
const Y = v => 330 - v * 330
function newRun () { runs.value = [...runs.value.slice(-4), { n: 0, m: 0, pts: [], c: COLS[runs.value.length % COLS.length] }] }
function reset () { runs.value = []; newRun() }
reset()
async function toss (k) {
  busy.value = true
  const r = cur.value
  if (k === 1) { sfx('tick'); await animate(500, e => { flip.value = Math.cos(e * Math.PI * 6) }) }
  const chunk = Math.max(1, Math.ceil(k / 25))
  for (let i = 0; i < k && r.n < 10000; i++) {
    const h = Math.random() < p.value; r.n++; if (h) r.m++; last.value = h ? 'H' : 'T'
    const every = r.n < 100 ? 1 : r.n < 1000 ? 10 : 100
    if (r.n % every === 0) r.pts.push([r.n, r.m / r.n])
    if (k > 1 && i % chunk === 0) { runs.value = [...runs.value]; await sleep(16) }
  }
  flip.value = 1; runs.value = [...runs.value]; busy.value = false
}
</script>

<style scoped>
.coin { transform-box: fill-box; transform-origin: center; }
.face { font-family: 'Philosopher', serif; font-size: 30px; font-weight: 700; fill: #141731; }
.cnt { font-size: 15px; font-weight: 800; }
.nu { font-family: 'Philosopher', serif; font-size: 20px; fill: #ffe7a3; }
.ax { font-size: 12px; fill: #a9a6d6; }
</style>
