<template>
  <SimFrame :title="$t('sims.doppler.title')" :hint="$t('sims.doppler.hint')" @reset="reset">
    <canvas ref="cv" class="cv" />
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout"><q-icon name="hearing" color="info" /> {{ $t('sims.doppler.front') }}: <b class="q-ml-xs text-info">{{ vs < 1 ? nf(f / (1 - vs)) + ' Hz' : '-' }}</b></div>
        <div class="readout"><q-icon name="hearing" color="negative" /> {{ $t('sims.doppler.back') }}: <b class="q-ml-xs text-negative">{{ nf(f / (1 + vs)) }} Hz</b></div>
        <div class="readout formula" style="font-size:1.05rem">f′ = f · v / (v ∓ vₛ)</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.doppler.speed') }} <i class="sym">vₛ / v</i></span> <b>{{ nf(vs) }}</b></div><q-slider v-model="vs" :min="0" :max="1.5" :step="0.05" color="primary" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">f</i></span> <b>{{ f }} Hz</b></div><q-slider v-model="f" :min="200" :max="800" :step="50" color="info" /></div>
        <div class="text-soft">{{ vs >= 1 ? $t('sims.doppler.boom') : $t('sims.doppler.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const W = 760; const H = 360; const C = 90 // px/s, скорост на звука в мащаба на сцената
const cv = ref(null); const vs = ref(0.5); const f = ref(400)
let ctx = null; let raf = 0; let last = 0; let t = 0; let x = 120; let fronts = []; let nextEmit = 0
function step (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt
  x += vs.value * C * dt; if (x > W + 60) { x = -40; fronts = [] }
  const period = 400 / f.value * 0.5
  if (t >= nextEmit) { fronts.push({ x, y: H / 2, t0: t }); nextEmit = t + period }
  fronts = fronts.filter(fr => (t - fr.t0) * C < 900)
  const c = ctx; c.clearRect(0, 0, W, H)
  c.lineWidth = 2
  for (const fr of fronts) { const r = (t - fr.t0) * C; c.strokeStyle = `rgba(98,182,255,${Math.max(0.05, 0.8 - r / 700)})`; c.beginPath(); c.arc(fr.x, fr.y, r, 0, Math.PI * 2); c.stroke() }
  // наблюдатели
  for (const [ox, col] of [[W - 40, '#62b6ff'], [40, '#ff6b81']]) { c.fillStyle = col; c.beginPath(); c.arc(ox, H / 2, 12, 0, Math.PI * 2); c.fill() }
  // източник (линейка)
  c.fillStyle = '#f5c451'; c.fillRect(x - 22, H / 2 - 12, 44, 24); c.fillStyle = '#ff6b81'; c.fillRect(x - 6, H / 2 - 20, 12, 8)
  raf = requestAnimationFrame(step)
}
function reset () { vs.value = 0.5; f.value = 400; fronts = []; x = 120 }
onMounted(() => { const d = Math.min(2, window.devicePixelRatio || 1); cv.value.width = W * d; cv.value.height = H * d; ctx = cv.value.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); raf = requestAnimationFrame(step) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.cv { width: 100%; aspect-ratio: 760 / 360; display: block; }</style>
