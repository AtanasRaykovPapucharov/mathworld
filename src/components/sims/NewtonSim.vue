<template>
  <SimFrame :title="$t('sims.newton.title')" :hint="$t('sims.newton.hint')" @reset="reset">
    <svg viewBox="0 0 760 430" class="sim-svg">
      <rect x="20" y="160" width="720" height="10" rx="5" fill="#4a4f8a" />
      <circle v-for="(d, i) in tape" :key="i" :cx="X(d)" cy="182" r="3" fill="#f5c451" />
      <g :transform="`translate(${X(x)}, 0)`">
        <rect x="-50" y="96" width="100" height="50" rx="8" fill="#62b6ff" stroke="#141731" stroke-width="2" />
        <rect v-for="i in m" :key="i" :x="-44 + ((i - 1) % 5) * 18" :y="78 - Math.floor((i - 1) / 5) * 16" width="15" height="15" rx="3" fill="#ffe7a3" stroke="#141731" />
        <circle cx="-28" cy="150" r="10" fill="#141731" stroke="#a9a6d6" stroke-width="3" />
        <circle cx="28" cy="150" r="10" fill="#141731" stroke="#a9a6d6" stroke-width="3" />
        <line v-if="vec && F > 0" x1="52" y1="121" :x2="52 + F * 5" y2="121" stroke="#ff6b81" stroke-width="6" marker-end="url(#nw-ar)" />
        <text v-if="vec && F > 0" :x="58 + F * 5" y="112" class="lbl" style="fill:#ff8fa0">F = {{ F }} N</text>
      </g>
      <defs><marker id="nw-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ff6b81" /></marker></defs>
      <!-- графика v(t) -->
      <g transform="translate(70, 220)">
        <rect width="640" height="170" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="170" x2="650" y2="170" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="175" stroke="#a9a6d6" />
        <text x="648" y="190" text-anchor="end" class="ax">t, s</text><text x="6" y="12" class="ax">v, m/s</text>
        <text v-for="s in 6" :key="s" :x="(s - 1) * 128" y="186" text-anchor="middle" class="ax">{{ s - 1 }}</text>
        <polyline v-for="(g, i) in graphs" :key="i" :points="g.pts" fill="none" :stroke="g.c" stroke-width="3" :opacity="i === graphs.length - 1 ? 1 : 0.35" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.25rem">a = <span v-if="fric">(F − μmg)</span><span v-else>F</span> / m = {{ nf(a) }} m/s²</div>
        <div class="readout">v = <b class="q-ml-xs">{{ nf(v) }} m/s</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.newton.force') }} <b style="color:#ff8fa0">{{ F }} N</b></div><q-slider v-model="F" :min="0" :max="20" color="negative" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.newton.mass') }} <b>{{ m }} kg</b></div><q-slider v-model="m" :min="1" :max="10" markers color="primary" :disable="running" /></div>
        <q-toggle v-model="fric" color="warning" :label="$t('sims.newton.friction')" :disable="running" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="play_arrow" :label="$t('sims.newton.go')" :disable="running" @click="go" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle forces /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const vec = useVectors()

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const X = d => 80 + d * 45
const F = ref(10); const m = ref(2); const fric = ref(false)
const x = ref(0); const v = ref(0); const running = ref(false); const tape = ref([]); const graphs = ref([])
const COL = ['#f5c451', '#3dd6c6', '#ff8fa0', '#9d8cff', '#5be39b']
const a = computed(() => Math.max(0, (F.value - (fric.value ? 0.1 * m.value * 10 : 0)) / m.value))
let raf = 0
function go () {
  x.value = 0; v.value = 0; tape.value = []; running.value = true
  const g = { c: COL[graphs.value.length % COL.length], pts: '0,170' }
  graphs.value = [...graphs.value.slice(-3), g]
  let t = 0; let last = performance.now(); let nextT = 0
  const step = now => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now; t += dt
    v.value += a.value * dt; x.value += v.value * dt
    if (t >= nextT) { tape.value.push(x.value); nextT += 0.25 }
    g.pts += ` ${(t * 128).toFixed(1)},${(170 - Math.min(170, v.value * 8.5)).toFixed(1)}`
    graphs.value = [...graphs.value]
    if (x.value < 12.5 && t < 5) raf = requestAnimationFrame(step); else running.value = false
  }
  raf = requestAnimationFrame(step)
}
function reset () { cancelAnimationFrame(raf); running.value = false; x.value = 0; v.value = 0; tape.value = []; graphs.value = []; F.value = 10; m.value = 2; fric.value = false }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.ax { font-size: 12px; fill: #a9a6d6; }
.lbl { font-size: 14px; font-weight: 800; }
</style>
