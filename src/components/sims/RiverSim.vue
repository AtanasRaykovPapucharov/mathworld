<template>
  <SimFrame :title="$t('sims.river.title')" :hint="$t('sims.river.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <rect x="0" y="0" width="760" height="70" fill="#2f6b3a" /><rect x="0" y="330" width="760" height="70" fill="#2f6b3a" />
      <rect x="0" y="70" width="760" height="260" fill="#1f5fa8" fill-opacity=".55" />
      <g class="flow"><path v-for="i in 8" :key="i" :d="`M${(i * 97 + off) % 800 - 40} ${90 + (i * 53) % 220} q15 -6 30 0 t30 0`" stroke="#cfe8ff" stroke-opacity=".35" fill="none" stroke-width="2" /></g>
      <polyline v-if="path.length > 1" :points="path.join(' ')" fill="none" stroke="#f5c451" stroke-dasharray="5 5" stroke-width="2" />
      <line :x1="X0" y1="330" :x2="X0" y2="70" stroke="#fff" stroke-opacity=".25" stroke-dasharray="3 6" />
      <!-- лодка -->
      <g :transform="`translate(${bx}, ${by}) rotate(${theta})`">
        <path d="M0 -22 L10 0 L8 18 L-8 18 L-10 0 Z" fill="#ffb86b" stroke="#141731" stroke-width="2" />
      </g>
      <!-- вектори -->
      <g v-if="vec" :transform="`translate(${bx}, ${by})`">
        <line x1="0" y1="0" :x2="vbx * SC" :y2="-vby * SC" stroke="#ffb86b" stroke-width="4" marker-end="url(#rv-a)" />
        <line x1="0" y1="0" :x2="vc * SC" y2="0" stroke="#62b6ff" stroke-width="4" marker-end="url(#rv-b)" />
        <line x1="0" y1="0" :x2="(vbx + vc) * SC" :y2="-vby * SC" stroke="#5be39b" stroke-width="4" marker-end="url(#rv-c)" />
      </g>
      <defs>
        <marker v-for="(c, k) in { a: '#ffb86b', b: '#62b6ff', c: '#5be39b' }" :id="'rv-' + k" :key="k" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="c" /></marker>
      </defs>
      <text x="10" y="22" class="lbl" style="fill:#ffb86b">{{ $t('sims.river.boat') }}: {{ vb }} m/s</text>
      <text x="10" y="42" class="lbl" style="fill:#62b6ff">{{ $t('sims.river.current') }}: {{ vc }} m/s</text>
      <text x="10" y="62" class="lbl" style="fill:#5be39b">v = {{ nf(Math.hypot(vbx + vc, vby)) }} m/s</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">t = w / (v · cos θ) = {{ nf(T) }} s</div>
        <div class="readout formula" style="font-size:1.05rem">{{ $t('sims.river.drift') }} = {{ nf(drift) }} m</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.river.heading') }} <i class="sym">θ</i></span> <b>{{ theta }}°</b></div><q-slider v-model="theta" :min="-60" :max="60" :step="5" color="warning" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.river.boat') }}</span> <b>{{ vb }} m/s</b></div><q-slider v-model="vb" :min="1" :max="6" color="warning" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.river.current') }}</span> <b>{{ vc }} m/s</b></div><q-slider v-model="vc" :min="0" :max="4" color="info" :disable="running" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="sailing" :label="$t('sims.river.go')" :disable="running" @click="go" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
const vec = useVectors()

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const W = 52; const PXM = 260 / W; const SC = 14; const X0 = 220 // ширина на реката 52 m
const theta = ref(0); const vb = ref(3); const vc = ref(2); const running = ref(false)
const bx = ref(X0); const by = ref(330); const path = ref([]); const off = ref(0)
const rad = computed(() => (theta.value * Math.PI) / 180)
const vbx = computed(() => vb.value * Math.sin(rad.value)); const vby = computed(() => vb.value * Math.cos(rad.value))
const T = computed(() => W / vby.value)
const drift = computed(() => (vbx.value + vc.value) * T.value)
let raf = 0
function go () {
  bx.value = X0; by.value = 330; path.value = []; running.value = true; sfx('whoosh')
  let last = performance.now(); let tt = 0
  const step = now => {
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000)) * 3; last = now; tt += dt
    bx.value = X0 + (vbx.value + vc.value) * tt * PXM; by.value = 330 - vby.value * tt * PXM
    path.value.push(`${bx.value.toFixed(1)},${by.value.toFixed(1)}`)
    if (by.value > 70 && bx.value > -30 && bx.value < 790) raf = requestAnimationFrame(step); else { running.value = false; sfx('land') }
  }
  raf = requestAnimationFrame(step)
}
let raf2 = 0
function flow () { off.value = (off.value + vc.value * 0.6) % 800; raf2 = requestAnimationFrame(flow) }
function reset () { cancelAnimationFrame(raf); theta.value = 0; vb.value = 3; vc.value = 2; running.value = false; bx.value = X0; by.value = 330; path.value = [] }
onMounted(() => { raf2 = requestAnimationFrame(flow) })
onBeforeUnmount(() => { cancelAnimationFrame(raf); cancelAnimationFrame(raf2) })
</script>

<style scoped>.lbl { font-size: 14px; font-weight: 800; }</style>
