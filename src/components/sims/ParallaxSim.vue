<template>
  <SimFrame :title="$t('sims.parallax.title')" :hint="$t('sims.parallax.hint')" @reset="reset">
    <svg viewBox="0 0 760 340" class="sim-svg">
      <!-- далечни звезди (фон) -->
      <g>
        <circle v-for="(b, i) in BG" :key="i" :cx="b[0]" :cy="b[1]" :r="b[2]" fill="#cfd8ff" :opacity="b[3]" />
        <rect x="0" y="0" width="760" height="56" fill="rgba(255,255,255,.03)" />
        <text x="10" y="18" class="lbl">{{ $t('sims.parallax.bg') }}</text>
      </g>
      <!-- орбитата на Земята и Слънцето (отдолу) -->
      <g transform="translate(380 290)">
        <ellipse rx="110" ry="26" fill="none" stroke="rgba(98,182,255,.4)" stroke-dasharray="4 5" />
        <circle r="12" fill="#ffd27a" />
        <circle :cx="ex" cy="0" r="8" fill="#62b6ff" />
        <circle :cx="-ex" cy="0" r="5" fill="#62b6ff" opacity=".3" />
      </g>
      <!-- близката звезда и линиите на погледа -->
      <circle cx="380" :cy="starY" r="7" fill="#ffe7a3" class="star" />
      <line :x1="380 + ex" y1="290" :x2="proj(ex)" y2="40" stroke="#62b6ff" stroke-opacity=".7" />
      <line :x1="380 - ex" y1="290" :x2="proj(-ex)" y2="40" stroke="#62b6ff" stroke-opacity=".25" stroke-dasharray="4 4" />
      <circle :cx="proj(ex)" cy="40" r="6" fill="#ffe7a3" />
      <circle :cx="proj(-ex)" cy="40" r="5" fill="#ffe7a3" opacity=".35" />
      <path :d="`M${proj(-ex)} 30 H${proj(ex)}`" stroke="#ff6b81" stroke-width="2" />
      <text :x="380" y="76" text-anchor="middle" class="shift">{{ $t('sims.parallax.shift') }}</text>
      <text x="470" :y="starY + 4" class="lbl">{{ nf(d, 2) }} pc</text>
    </svg>
    <template #controls>
      <div class="row q-gutter-md justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">d = 1 / p = 1 / {{ nf(1 / d, 3) }}″ = <b class="text-positive">{{ nf(d, 2) }} pc</b> ≈ {{ nf(d * 3.26, 1) }} {{ $t('sims.parallax.ly') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.parallax.dist') }} <b>{{ nf(d, 2) }} pc</b></div><q-slider v-model="d" :min="1" :max="10" :step="0.05" color="amber" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="sync" :label="$t('sims.parallax.half')" :disable="busy" @click="halfYear" />
        <q-btn outline rounded no-caps color="grey-4" icon="star" :label="$t('sims.parallax.proxima')" @click="d = 1.3" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const { locale } = useI18n()
const nf = (v, k) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: k }).format(v)
const BG = Array.from({ length: 40 }, (_, i) => [(i * 97) % 760, 8 + ((i * 53) % 44), 1 + (i % 3) * 0.6, 0.35 + (i % 4) * 0.15])
const d = ref(2.5); const side = ref(1); const ex = ref(110); const busy = ref(false); const flips = ref(0)
// мащаб: звезда на 1 pc е близо до Земята, на 10 pc — близо до фона (силно преувеличено)
const starY = computed(() => 170 - Math.log10(d.value) * 100)
// правата от Земята през звездата, продължена до фона (y = 40)
const proj = x => 380 + x * (1 - 250 / (290 - starY.value))
let raf = 0
function halfYear () {
  busy.value = true; const from = ex.value; const to = -from; const t0 = performance.now()
  const step = now => {
    const k = Math.min(1, (now - t0) / 1200)
    ex.value = from + (to - from) * (1 - Math.cos(Math.PI * k)) / 2
    if (k < 1) raf = requestAnimationFrame(step)
    else { busy.value = false; flips.value++; side.value *= -1; sfx('whoosh') }
  }
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { d.value = 2.5; ex.value = 110 }
useReport('ParallaxSim', () => ({ d: d.value, flips: flips.value }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 13px; }
.shift { fill: #ff8fa0; font-size: 14px; font-weight: 800; }
.star { filter: drop-shadow(0 0 6px #ffe7a3); }
</style>
