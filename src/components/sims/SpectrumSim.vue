<template>
  <SimFrame :title="$t('sims.spectrum.title')" :hint="$t('sims.spectrum.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <!-- енергийни нива -->
      <g transform="translate(40, 20)">
        <g v-for="n in 6" :key="n" style="cursor: pointer" @click="pick(n)">
          <rect x="0" :y="ly(n) - 10" width="300" height="20" fill="transparent" />
          <line x1="40" :y1="ly(n)" x2="300" :y2="ly(n)" :stroke="n === from || n === to ? '#f5c451' : '#a9a6d6'" :stroke-width="n === from || n === to ? 3 : 2" />
          <text x="0" :y="ly(n) + 5" class="lbl">n={{ n }}</text>
          <text x="305" :y="ly(n) + 4" class="tk">{{ nf(E(n)) }} eV</text>
        </g>
        <line v-if="from !== to" x1="170" :y1="ly(from)" x2="170" :y2="ly(to)" :stroke="col" stroke-width="4" marker-end="url(#sp-a)" />
        <circle :cx="170" :cy="ly(eY)" r="9" fill="#62b6ff" stroke="#fff" stroke-width="2" />
        <!-- фотон -->
        <path v-if="photon >= 0" :d="wavy" fill="none" :stroke="col" stroke-width="3" :transform="`translate(${190 + photon * 200}, ${ly(to)})`" />
      </g>
      <defs><marker id="sp-a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="col" /></marker></defs>
      <!-- спектрална лента -->
      <g transform="translate(40, 350)">
        <rect width="680" height="34" rx="6" fill="#0d0f24" stroke="#3a3f73" />
        <rect :x="sx(380)" width="0" height="34" />
        <defs><linearGradient id="sp-vis" x1="0" x2="1"><stop offset="0" stop-color="#7a00ff" /><stop offset=".25" stop-color="#0050ff" /><stop offset=".45" stop-color="#00d0a0" /><stop offset=".6" stop-color="#e8f000" /><stop offset=".8" stop-color="#ff8800" /><stop offset="1" stop-color="#ff0000" /></linearGradient></defs>
        <rect :x="sx(380)" y="0" :width="sx(750) - sx(380)" height="34" fill="url(#sp-vis)" fill-opacity=".25" />
        <line v-for="(l, i) in seen" :key="i" :x1="sx(l)" y1="0" :x2="sx(l)" y2="34" :stroke="wlColor(l)" stroke-width="3" />
        <text x="4" y="52" class="tk">UV · Lyman</text><text :x="sx(560)" y="52" text-anchor="middle" class="tk">{{ $t('sims.spectrum.visible') }} · Balmer</text><text x="676" y="52" text-anchor="end" class="tk">IR · Paschen</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">Eₙ = −13,6 / n² eV</div>
        <div class="readout formula" style="font-size:1.05rem">ΔE = {{ nf(dE) }} eV → λ = 1240 / ΔE = {{ from > to ? nf0(1240 / dE) + ' nm' : '—' }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.spectrum.from') }}</span> <b>n = {{ from }}</b></div><q-slider v-model="from" :min="2" :max="6" markers color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.spectrum.to') }}</span> <b>n = {{ to }}</b></div><q-slider v-model="to" :min="1" :max="5" markers color="info" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="flare" :label="$t('sims.spectrum.emit')" :disable="from <= to || photon >= 0" @click="emit" />
        <div class="text-soft">{{ from <= to ? $t('sims.spectrum.down') : $t('sims.spectrum.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const nf0 = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 0 }).format(v)
const E = n => -13.6 / (n * n)
const ly = n => 300 - (Math.log(n) / Math.log(6)) * 270 // схематично: n=1 долу, по-високите нива — нагоре
const from = ref(3); const to = ref(2); const photon = ref(-1); const eY = ref(3); const seen = ref([])
const dE = computed(() => Math.abs(E(from.value) - E(to.value)))
const lambda = computed(() => 1240 / dE.value)
function wlColor (l) {
  if (l < 380) return '#b48cff'; if (l > 750) return '#ff8080'
  const stops = [[380, [122, 0, 255]], [450, [0, 80, 255]], [500, [0, 208, 160]], [570, [232, 240, 0]], [620, [255, 136, 0]], [750, [255, 0, 0]]]
  for (let i = 1; i < stops.length; i++) if (l <= stops[i][0]) { const [a, ca] = stops[i - 1]; const [b, cb] = stops[i]; const k = (l - a) / (b - a); return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})` }
  return '#fff'
}
const col = computed(() => (from.value > to.value ? wlColor(lambda.value) : '#a9a6d6'))
// логаритмична скала 90–2000 nm
const sx = l => (Math.log(l / 90) / Math.log(2000 / 90)) * 680
const wavy = computed(() => { const k = Math.max(3, Math.min(14, lambda.value / 60)); let d = 'M0 0'; for (let x = 0; x <= 60; x += 2) d += ` L${x} ${Math.sin(x / k * 2) * 7}`; return d })
function pick (n) { if (n > to.value) from.value = n; else to.value = n }
async function emit () {
  eY.value = from.value; sfx('zap')
  await animate(500, k => { eY.value = from.value + (to.value - from.value) * k })
  photon.value = 0
  await animate(900, k => { photon.value = k })
  photon.value = -1; eY.value = from.value
  if (!seen.value.some(l => Math.abs(l - lambda.value) < 0.5)) seen.value = [...seen.value, lambda.value]
  sfx('crystal')
}
function reset () { from.value = 3; to.value = 2; seen.value = []; photon.value = -1; eY.value = 3 }
</script>

<style scoped>.lbl { font-size: 14px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; }</style>
