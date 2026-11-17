<template>
  <SimFrame :title="$t('sims.sky.title')" :hint="$t('sims.sky.hint')" @reset="reset">
    <div class="wrap">
      <canvas ref="cv" width="700" height="440" class="cv" />
      <div class="badge">{{ air ? $t('sims.sky.path', { k: am.toFixed(1) }) : $t('sims.sky.noAirShort') }}</div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.sky.ratio') }}: <b>(700 / 450)⁴ ≈ 5,9</b></div>
        <div class="readout">{{ $t('sims.sky.sunHeight') }}: <b>{{ h }}°</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.sky.sun') }} <b>{{ h }}°</b></div><q-slider v-model="h" :min="0" :max="90" color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.sky.haze') }} <b>{{ Math.round(haze * 100) }}%</b></div><q-slider v-model="haze" :min="0" :max="1" :step="0.05" color="grey-4" :disable="!air" /></div>
        <q-toggle v-model="air" color="light-blue-3" :label="$t('sims.sky.air')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Защо небето е синьо: молекулите на въздуха разсейват късите вълни (синьо) ~λ⁻⁴ пъти по-силно.
// Слънчевата светлина (черно тяло 5800 K) минава през въздух с дебелина „въздушна маса“ AM.
// Небето = разсеяната светлина; слънцето = това, което е останало след разсейването.
const { t, locale } = useI18n()
const cv = ref(null); const h = ref(45); const haze = ref(0.05); const air = ref(true)
const seen = ref({ sunset: false, noon: false, space: false })
const LS = []; for (let l = 380; l <= 720; l += 10) LS.push(l)
const planck = l => 1 / (l ** 5 * (Math.exp(1.4388e7 / (l * 5800)) - 1))
const g = (l, mu, s1, s2) => { const t = (l - mu) / (l < mu ? s1 : s2); return Math.exp(-0.5 * t * t) }
const CMF = LS.map(l => [
  1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
  0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1),
  1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8)
])
const SUN = LS.map(planck)
const tauR = l => 0.0088 * (l / 1000) ** -4.05 // молекули (Рейли)
const tauH = l => haze.value * 0.45 * (l / 550) ** -1.3 // прах и капчици (по-слабо зависят от цвета)
// въздушна маса по Кастен–Йънг
const airMass = deg => 1 / (Math.sin((Math.max(deg, 0) * Math.PI) / 180) + 0.50572 * (Math.max(deg, 0) + 6.07995) ** -1.6364)
const am = computed(() => airMass(h.value))
function toRGB (spec) {
  let X = 0; let Y = 0; let Z = 0
  spec.forEach((s, i) => { X += s * CMF[i][0]; Y += s * CMF[i][1]; Z += s * CMF[i][2] })
  return { lin: [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z], Y }
}
const gam = v => Math.round(255 * (v <= 0 ? 0 : v >= 1 ? 1 : v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
const css = (lin, k) => `rgb(${gam(lin[0] * k)},${gam(lin[1] * k)},${gam(lin[2] * k)})`
const HOR = 340
let ctx = null
function draw () {
  if (!ctx) return
  const sunY = HOR - 22 - (h.value / 90) * 290; const sunX = 470
  const amS = am.value
  if (!air.value) {
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, 700, HOR)
    for (let k = 0; k < 120; k++) { const x = (k * 197) % 700; const y = (k * 89) % HOR; ctx.fillStyle = `rgba(255,255,255,${0.3 + (k % 5) / 8})`; ctx.fillRect(x, y, 1.5, 1.5) }
  } else {
    // небето по ивици: от зенита до хоризонта гледаме през все по-дебел въздух
    const bands = []
    for (let k = 0; k <= 34; k++) {
      const e = 90 - (k / 34) * 90; const amV = airMass(e)
      // високо в небето светлината се разсейва горе, където слънчевият лъч е минал през по-малко въздух
      const sunPath = 0.6 * (1 - 0.75 * Math.sin((e * Math.PI) / 180))
      const spec = LS.map((l, i) => {
        const tr = tauR(l); const th = tauH(l); const t = tr + th
        return SUN[i] * ((tr + 0.75 * th) / t) * (1 - Math.exp(-t * amV)) * Math.exp(-t * amS * sunPath)
      })
      bands.push(toRGB(spec))
    }
    const maxY = Math.max(...bands.map(b => b.Y))
    const dim = 0.4 + 0.6 * Math.min(1, Math.sin((Math.max(h.value, 0.5) * Math.PI) / 180) * 3)
    const grad = ctx.createLinearGradient(0, 0, 0, HOR)
    bands.forEach((b, k) => {
      const k2 = (dim / maxY) * 0.9
      const mx = Math.max(...b.lin); const L = (b.lin[0] + b.lin[1] + b.lin[2]) / 3
      const vivid = b.lin.map(v => L + (v - L) * 2.1) // малко по-наситено — както го вижда окото
      grad.addColorStop(k / 34, css(vivid.map(v => (v / mx) * b.Y), k2))
    })
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 700, HOR)
  }
  // слънцето: цветът на светлината, която е стигнала до нас
  const tSpec = LS.map((l, i) => SUN[i] * (air.value ? Math.exp(-(tauR(l) + tauH(l)) * amS) : 1))
  const sun = toRGB(tSpec); const mx = Math.max(...sun.lin)
  const sc = css(sun.lin, 1 / mx)
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 90)
  glow.addColorStop(0, sc); glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.globalAlpha = air.value ? 0.55 : 0.25; ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, 7); ctx.fill(); ctx.globalAlpha = 1
  ctx.fillStyle = sc; ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, 7); ctx.fill()
  // земята
  ctx.fillStyle = '#0d1233'; ctx.beginPath(); ctx.moveTo(0, HOR)
  for (let x = 0; x <= 700; x += 20) ctx.lineTo(x, HOR - 8 - 10 * Math.sin(x / 70) - 6 * Math.sin(x / 23))
  ctx.lineTo(700, 440); ctx.lineTo(0, 440); ctx.fill()
  // каква част от всеки цвят стига до нас
  ctx.fillStyle = 'rgba(11,13,34,.75)'; ctx.fillRect(14, 14, 214, 112)
  ctx.fillStyle = '#e9e6ff'; ctx.font = '12px Nunito, sans-serif'; ctx.fillText(t('sims.sky.reach'), 24, 32)
  ;[[420, '#7b5cff'], [460, '#3d7bff'], [500, '#22c3c3'], [540, '#4fd16b'], [580, '#e6e04a'], [620, '#ff9b3d'], [680, '#ff4a4a']].forEach(([l, c], i) => {
    const f = air.value ? Math.exp(-(tauR(l) + tauH(l)) * amS) : 1
    ctx.fillStyle = '#2a2e5c'; ctx.fillRect(26 + i * 28, 44, 18, 66)
    ctx.fillStyle = c; ctx.fillRect(26 + i * 28, 44 + 66 * (1 - f), 18, 66 * f)
    ctx.fillStyle = '#a9a6d6'; ctx.font = '9px Nunito, sans-serif'; ctx.fillText(String(l), 25 + i * 28, 122)
  })
}
watch([h, haze, air], () => {
  if (air.value && h.value <= 3) seen.value.sunset = true
  if (air.value && h.value >= 60) seen.value.noon = true
  if (!air.value) seen.value.space = true
  draw()
})
onMounted(() => { ctx = cv.value.getContext('2d'); draw() })
watch(locale, draw)
function reset () { h.value = 45; haze.value = 0.05; air.value = true }
useReport('RayleighSim', () => ({ h: h.value, air: air.value, ...seen.value }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; }
.badge { position: absolute; top: 10px; right: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; }
</style>
