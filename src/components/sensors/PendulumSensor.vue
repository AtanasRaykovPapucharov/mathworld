<template>
  <!-- Махало, което се измерва само: периодът от жироскопа (или акселерометъра), после g = 4π²L / T² -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sens.start')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('pend.clear')" :disable="!periods.length" @click="clear" />
      <q-chip v-if="on" dense :color="src === 'gyro' ? 'teal-9' : 'deep-orange-9'" text-color="white" :icon="src === 'gyro' ? '360' : 'vibration'">{{ $t('pend.src.' + src) }}</q-chip>
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <svg viewBox="0 0 600 170" class="s-graph">
      <line x1="30" x2="590" y1="85" y2="85" stroke="#2a2e5c" />
      <polyline :points="line" fill="none" stroke="#3dd6c6" stroke-width="2" />
      <line v-for="x in marks" :key="x" :x1="x" :x2="x" y1="12" y2="158" stroke="#ffd76a" stroke-dasharray="3 4" stroke-opacity=".6" />
      <text x="34" y="26" class="glabel">{{ $t('pend.graph') }}</text>
    </svg>

    <div class="row q-col-gutter-md q-mt-sm items-start">
      <div class="col-12 col-sm-6">
        <div class="text-soft q-mb-xs">{{ $t('pend.len') }}: <b>{{ nf(L, 2) }} m</b></div>
        <q-slider v-model="L" :min="0.2" :max="2" :step="0.01" color="accent" />
        <div class="s-note q-mt-none">{{ $t('pend.lenHint') }}</div>
      </div>
      <div class="col-12 col-sm-6">
        <div class="pr-big">T = {{ T ? nf(T, 2) + ' s' : '-' }}</div>
        <div class="pr text-faint">{{ $t('pend.swings', { n: periods.length }) }}</div>
        <div class="pr">g = <b>{{ g ? nf(g, 2) + ' m/s²' : '-' }}</b> <span v-if="g" :class="Math.abs(g - 9.81) / 9.81 < 0.06 ? 'text-positive' : 'text-warning'">({{ diffLabel }})</span></div>
        <div class="pr text-soft">{{ $t('pend.predict') }} <b class="text-no-wrap">T ≈ {{ nf(Tth, 2) }} s</b></div>
      </div>
    </div>
    <MathFormula class="q-mt-sm" tex="T = 2\pi\sqrt{\dfrac{L}{g}} \;\Rightarrow\; g = \dfrac{4\pi^2 L}{T^2}" block />
    <p class="s-note">{{ $t('pend.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import MathFormula from 'components/ui/MathFormula.vue'

// Свободно люлеещо се махало: акселерометърът усеща само опъна на нишката (той трепти с 2× честотата),
// затова предпочитаме жироскопа: ъгловата скорост трепти точно с периода на махалото.
const { t, locale } = useI18n()
const nf = (n, d = 1) => { const s = n.toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const on = ref(false); const err = ref(''); const src = ref('gyro'); const L = ref(0.5)
const buf = []; const hist = ref([]); const periods = ref([]); const marks = ref([])
let lastCross = 0; let armed = false; let lastPush = 0; let got = false
const T = computed(() => { const p = periods.value.slice(-8); if (p.length < 2) return 0; const s = [...p].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] })
const g = computed(() => (T.value ? 4 * Math.PI ** 2 * L.value / T.value ** 2 : 0))
const Tth = computed(() => 2 * Math.PI * Math.sqrt(L.value / 9.81))
const diffLabel = computed(() => { const d = (g.value - 9.81) / 9.81 * 100; return (d >= 0 ? '+' : '') + nf(d, 0) + '%' })
const line = computed(() => { const h = hist.value; const m = Math.max(0.5, ...h.map(Math.abs)); return h.map((v, i) => `${(30 + i * (560 / 299)).toFixed(1)},${(85 - v / m * 70).toFixed(1)}`).join(' ') })

function onMotion (e) {
  const now = performance.now() / 1000
  const r = e.rotationRate
  let v
  if (r && (r.alpha !== null || r.beta !== null)) { src.value = 'gyro'; v = [r.alpha || 0, r.beta || 0, r.gamma || 0] } else {
    const a = e.accelerationIncludingGravity; if (!a || a.x === null) return
    src.value = 'acc'; v = [Math.hypot(a.x || 0, a.y || 0, a.z || 0), 0, 0]
  }
  got = true
  buf.push([now, v]); while (buf.length && now - buf[0][0] > 6) buf.shift()
  if (buf.length < 20) return
  // оста с най-голямо трептене
  let best = 0; let bv = -1
  for (let k = 0; k < 3; k++) { let m = 0; for (const b of buf) m += b[1][k]; m /= buf.length; let s = 0; for (const b of buf) s += (b[1][k] - m) ** 2; if (s > bv) { bv = s; best = k } }
  let mean = 0; for (const b of buf) mean += b[1][best]; mean /= buf.length
  const amp = Math.sqrt(bv / buf.length)
  const x = v[best] - mean
  if (now - lastPush > 0.02) { lastPush = now; hist.value = [...hist.value.slice(-299), x] ; marks.value = marks.value.map(m => m - 560 / 299).filter(m => m > 30) }
  if (amp < (src.value === 'gyro' ? 4 : 0.15)) { armed = false; return }
  // пресичане нагоре с хистерезис; за акселерометъра два пика правят един период
  if (x < -amp * 0.3) armed = true
  if (armed && x > amp * 0.3) {
    armed = false
    if (lastCross) {
      let p = now - lastCross; if (src.value === 'acc') p *= 2
      if (p > 0.4 && p < 6) periods.value = [...periods.value.slice(-29), p]
    }
    lastCross = now; marks.value = [...marks.value, 590]
  }
}
async function start () {
  err.value = ''
  if (typeof DeviceMotionEvent === 'undefined') { err.value = t('sens.noMotion'); return }
  try { if (typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') { err.value = t('sens.denied'); return } } } catch { err.value = t('sens.denied'); return }
  got = false; window.addEventListener('devicemotion', onMotion); on.value = true
  setTimeout(() => { if (on.value && !got) err.value = t('sens.noMotion') }, 1500)
}
function stop () { window.removeEventListener('devicemotion', onMotion); on.value = false }
function clear () { periods.value = []; lastCross = 0; marks.value = [] }
onBeforeUnmount(stop)
defineExpose({ reading: () => (T.value ? { L: +L.value.toFixed(2), T: +T.value.toFixed(3), T2: +(T.value ** 2).toFixed(3), g: +g.value.toFixed(2) } : null) })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.glabel { font-size: 18px; fill: #c9cbe6; font-weight: 700; }
.pr-big { font-size: 1.8rem; font-weight: 900; font-variant-numeric: tabular-nums; color: var(--gold-hi); }
.pr { padding: 3px 0; font-variant-numeric: tabular-nums; }
</style>
