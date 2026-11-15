<template>
  <SimFrame :title="$t('sims.parabola.title')" :hint="$t('sims.parabola.hint')" @reset="reset">
    <div class="row">
      <div class="col-12 col-sm-8">
        <svg viewBox="0 0 520 520" class="sim-svg">
          <defs><clipPath id="par-clip"><rect width="520" height="520" /></clipPath></defs>
          <CoordGrid />
          <g clip-path="url(#par-clip)">
            <line v-if="aT !== 0" :x1="px(vx)" :x2="px(vx)" y1="0" y2="520" stroke="#ff8fa0" stroke-dasharray="6 6" stroke-opacity=".6" />
            <path :d="curve" fill="none" stroke="#62b6ff" stroke-width="5" stroke-linecap="round" style="filter: drop-shadow(0 0 6px #62b6ff)" />
            <circle v-for="(d, i) in drops" :key="i" :cx="px(d.x)" :cy="py(d.y)" r="5" fill="#cfe8ff" :opacity="d.o" />
            <g v-if="aT !== 0">
              <circle :cx="px(vx)" :cy="py(vy)" r="8" fill="#ff8fa0" />
              <text :x="px(vx) + 12" :y="py(vy) + (aT > 0 ? 22 : -12)" class="lbl" style="fill:#ff8fa0">V({{ nf(vx) }}; {{ nf(vy) }})</text>
            </g>
            <circle v-for="(r, i) in roots" :key="'r' + i" :cx="px(r)" :cy="py(0)" r="8" fill="#5be39b" stroke="#141731" stroke-width="2" class="pop-in" />
            <circle :cx="px(0)" :cy="py(c)" r="6" fill="#f5c451" />
          </g>
        </svg>
      </div>
      <div class="col-12 col-sm-4 q-pa-md column q-gutter-md">
        <div class="formula" style="font-size:1.4rem;white-space:normal">y = {{ nf(a) }}x² {{ sg(b) }} {{ nf(Math.abs(b)) }}x {{ sg(c) }} {{ nf(Math.abs(c)) }}</div>
        <div><span class="text-soft">D = b² − 4ac =</span> <b :class="D > 0 ? 'text-positive' : D === 0 ? 'text-gold' : 'text-negative'">{{ nf(D) }}</b></div>
        <div class="text-soft">{{ D > 0 ? $t('sims.parabola.two') : D === 0 ? $t('sims.parabola.one') : $t('sims.parabola.none') }}</div>
        <div v-if="roots.length" class="formula" style="font-size:1.1rem;color:#5be39b">x = {{ roots.map(nf).join(';  ') }}</div>
        <div class="text-soft" style="font-size:.9rem">{{ $t('sims.parabola.vertex') }}: x = −b / 2a = {{ nf(vx) }}</div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">a <b>{{ nf(a) }}</b></div><q-slider v-model="a" :min="-2" :max="2" :step="0.25" color="info" @update:model-value="v => { if (v === 0) a = 0.25 }" /></div>
        <div class="ctl"><div class="ctl-label">b <b>{{ nf(b) }}</b></div><q-slider v-model="b" :min="-4" :max="4" :step="0.5" color="pink-3" /></div>
        <div class="ctl"><div class="ctl-label">c <b>{{ nf(c) }}</b></div><q-slider v-model="c" :min="-5" :max="5" color="primary" /></div>
        <q-toggle v-model="fountain" color="info" :label="$t('sims.parabola.fountain')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import CoordGrid from 'components/ui/CoordGrid.vue'
import { useTween } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => { const s = new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v)); return (v < -1e-9 ? '−' : '') + s }
const sg = v => (v < 0 ? '−' : '+')
const U = 520 / 13
const px = x => 260 + x * U
const py = y => 260 - y * U
const a = ref(-0.5); const b = ref(1); const c = ref(3); const fountain = ref(true)
const aT = useTween(() => a.value, 400); const bT = useTween(() => b.value, 400); const cT = useTween(() => c.value, 400)
const f = x => aT.value * x * x + bT.value * x + cT.value
const curve = computed(() => { let d = ''; for (let x = -7; x <= 7.001; x += 0.1) d += (d ? ' L' : 'M') + `${px(x).toFixed(1)},${Math.max(-2000, Math.min(2000, py(f(x)))).toFixed(1)}`; return d })
const vx = computed(() => -bT.value / (2 * aT.value))
const vy = computed(() => f(vx.value))
const D = computed(() => b.value * b.value - 4 * a.value * c.value)
const roots = computed(() => {
  if (D.value < 0) return []
  if (D.value === 0) return [-b.value / (2 * a.value)]
  const s = Math.sqrt(D.value); return [(-b.value - s) / (2 * a.value), (-b.value + s) / (2 * a.value)].sort((p, q) => p - q)
})

const drops = ref([])
let raf = 0; let t0 = 0
function loop (now) {
  if (!t0) t0 = now
  const t = (now - t0) / 1000
  if (fountain.value) {
    let x0 = -6.5; let x1 = 6.5
    if (aT.value < 0 && roots.value.length === 2) { x0 = roots.value[0]; x1 = roots.value[1] }
    drops.value = Array.from({ length: 16 }, (_, i) => { const u = (t * 0.35 + i / 16) % 1; const x = x0 + (x1 - x0) * u; return { x, y: f(x), o: 0.35 + 0.65 * Math.sin(u * Math.PI) } })
  } else drops.value = []
  raf = requestAnimationFrame(loop)
}
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { a.value = -0.5; b.value = 1; c.value = 3; fountain.value = true }
</script>
