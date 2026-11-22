<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent">{{ $t('sens.kicker') }}</div>
      <h2>{{ $t('sens.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width:720px">{{ $t('sens.intro') }}</p>

      <q-tabs v-model="tab" dense no-caps outside-arrows mobile-arrows align="left" active-color="primary" indicator-color="primary" class="q-mb-md" @update:model-value="stopAll">
        <q-tab name="motion" icon="vibration" :label="$t('sens.motion')" />
        <q-tab name="sound" icon="graphic_eq" :label="$t('sens.sound')" />
        <q-tab name="compass" icon="explore" :label="$t('sens.compass')" />
        <q-tab name="level" :icon="un.isOpen('sensor', 'level') ? 'straighten' : 'lock'" :label="$t('sens.level')" :class="{ 'tab-locked': !un.isOpen('sensor', 'level') }" />
        <q-tab name="gyro" :icon="un.isOpen('sensor', 'gyro') ? '360' : 'lock'" :label="$t('sens.gyro')" :class="{ 'tab-locked': !un.isOpen('sensor', 'gyro') }" />
        <q-tab name="light" :icon="un.isOpen('sensor', 'light') ? 'light_mode' : 'lock'" :label="$t('sens.light')" :class="{ 'tab-locked': !un.isOpen('sensor', 'light') }" />
        <q-tab name="gps" :icon="un.isOpen('sensor', 'gps') ? 'satellite_alt' : 'lock'" :label="$t('sens.gps')" :class="{ 'tab-locked': !un.isOpen('sensor', 'gps') }" />
        <q-tab name="tone" :icon="un.isOpen('sensor', 'tone') ? 'speaker' : 'lock'" :label="$t('sens.tone')" :class="{ 'tab-locked': !un.isOpen('sensor', 'tone') }" />
        <q-tab name="pend" :icon="un.isOpen('sensor', 'pend') ? 'timer' : 'lock'" :label="$t('sens.pend')" :class="{ 'tab-locked': !un.isOpen('sensor', 'pend') }" />
        <q-tab name="sky" :icon="un.isOpen('sensor', 'sky') ? 'nights_stay' : 'lock'" :label="$t('sens.sky')" :class="{ 'tab-locked': !un.isOpen('sensor', 'sky') }" />
      </q-tabs>

      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-8">
          <div class="glass q-pa-md">
            <!-- ── движение ── -->
            <template v-if="tab === 'motion'">
              <div class="row items-center q-gutter-sm q-mb-sm">
                <q-btn v-if="!motionOn" unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sens.start')" @click="startMotion" />
                <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stopAll" />
                <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('sens.resetMax')" @click="maxA = 0; minG = 99" />
                <q-toggle v-model="withG" color="accent" :label="$t('sens.withG')" />
              </div>
              <div v-if="motionErr" class="warn">{{ motionErr }}</div>
              <svg viewBox="0 0 600 220" class="graph">
                <line v-for="k in 5" :key="k" x1="40" :x2="590" :y1="aY((k - 1) * (withG ? 5 : 3))" :y2="aY((k - 1) * (withG ? 5 : 3))" stroke="#2a2e5c" />
                <text v-for="k in 5" :key="'t' + k" x="34" :y="aY((k - 1) * (withG ? 5 : 3)) + 4" text-anchor="end" class="lbl tiny">{{ (k - 1) * (withG ? 5 : 3) }}</text>
                <line v-if="withG" x1="40" x2="590" :y1="aY(9.8)" :y2="aY(9.8)" stroke="#f5c451" stroke-dasharray="6 5" />
                <text v-if="withG" x="588" :y="aY(9.8) - 6" text-anchor="end" class="lbl tiny" style="fill:#f5c451">g ≈ 9,8 m/s²</text>
                <polyline :points="aLine" fill="none" stroke="#62b6ff" stroke-width="2" />
                <text x="40" y="214" class="lbl tiny">{{ $t('sens.last10') }}</text>
              </svg>
              <div class="row q-gutter-md q-mt-sm">
                <div class="readout">|a| = <b>{{ nf(aNow) }} m/s²</b></div>
                <div class="readout">{{ $t('sens.max') }}: <b>{{ nf(maxA) }} m/s²</b></div>
                <div v-if="withG" class="readout">{{ $t('sens.min') }}: <b>{{ minG > 50 ? '-' : nf(minG) }} m/s²</b></div>
                <div class="readout">x <b>{{ nf(ax) }}</b> · y <b>{{ nf(ay) }}</b> · z <b>{{ nf(az) }}</b></div>
              </div>
            </template>

            <!-- ── звук ── -->
            <template v-else-if="tab === 'sound'">
              <div class="row items-center q-gutter-sm q-mb-sm">
                <q-btn v-if="!micOn" unelevated rounded no-caps color="primary" text-color="dark" icon="mic" :label="$t('sens.startMic')" @click="startMic" />
                <q-btn v-else outline rounded no-caps color="grey-4" icon="mic_off" :label="$t('sens.stop')" @click="stopAll" />
                <q-btn flat rounded no-caps color="grey-5" :icon="frozen ? 'play_arrow' : 'pause'" :label="frozen ? $t('sens.resume') : $t('sens.freeze')" :disable="!micOn" @click="frozen = !frozen" />
              </div>
              <div v-if="micErr" class="warn">{{ micErr }}</div>
              <svg viewBox="0 0 600 220" class="graph">
                <rect v-for="(b, i) in bars" :key="i" :x="40 + i * (550 / bars.length)" :y="200 - b * 180" :width="550 / bars.length - 1" :height="b * 180" :fill="`hsl(${200 + i * 1.2}, 80%, 62%)`" />
                <text v-for="f in [100, 500, 1000, 2000, 4000]" :key="f" :x="fx(f)" y="214" text-anchor="middle" class="lbl tiny">{{ f >= 1000 ? f / 1000 + ' kHz' : f + ' Hz' }}</text>
                <line v-if="pitch" :x1="fx(pitch)" :x2="fx(pitch)" y1="10" y2="200" stroke="#ffe7a3" stroke-dasharray="4 4" />
              </svg>
              <div class="row q-gutter-md q-mt-sm items-center">
                <div class="readout big">{{ pitch ? Math.round(pitch) + ' Hz' : '-' }}</div>
                <div class="readout">{{ $t('sens.note') }}: <b>{{ note || '-' }}</b></div>
                <div class="readout">{{ $t('sens.loud') }}: <b>{{ Math.round(level) }} %</b></div>
              </div>
              <!-- книгата-игра за китара: естествено продължение на опитите със звук -->
              <SeriesCard compact :ids="['kitarista']" class="q-mt-lg" style="max-width:none" />
            </template>

            <!-- ── компас ── -->
            <template v-else-if="tab === 'compass'">
              <div class="row items-center q-gutter-sm q-mb-sm">
                <q-btn v-if="!compassOn" unelevated rounded no-caps color="primary" text-color="dark" icon="explore" :label="$t('sens.start')" @click="startCompass" />
                <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stopAll" />
                <q-btn flat rounded no-caps color="grey-5" icon="push_pin" :label="$t('sens.zero')" :disable="heading === null" @click="zero = heading" />
              </div>
              <div v-if="compassErr" class="warn">{{ compassErr }}</div>
              <div class="row items-center justify-center" style="gap: 24px">
                <svg viewBox="-110 -110 220 220" class="dial">
                  <circle r="100" fill="#141731" stroke="#3b3f78" stroke-width="4" />
                  <g :transform="`rotate(${-(heading || 0)})`">
                    <text v-for="(d, i) in DIRS" :key="d" :transform="`rotate(${i * 90}) translate(0 -78)`" text-anchor="middle" dominant-baseline="central" class="lbl" :style="{ fill: i === 0 ? '#ff6b81' : '#c9cbe6' }">{{ d }}</text>
                    <line v-for="k in 36" :key="k" :transform="`rotate(${k * 10})`" x1="0" y1="-98" x2="0" :y2="k % 9 === 0 ? -86 : -92" stroke="#6f73b8" />
                  </g>
                  <path d="M0 -60 L9 0 L-9 0Z" fill="#ff6b81" /><path d="M0 60 L9 0 L-9 0Z" fill="#c9cbe6" />
                  <circle r="6" fill="#ffe7a3" />
                </svg>
                <div class="column q-gutter-sm">
                  <div class="readout big">{{ heading === null ? '-' : Math.round(heading) + '°' }}</div>
                  <div class="readout">{{ $t('sens.turn') }}: <b>{{ heading === null || zero === null ? '-' : (dev > 0 ? '+' : '') + Math.round(dev) + '°' }}</b></div>
                  <div v-if="micro !== null" class="readout">|B| = <b>{{ Math.round(micro) }} μT</b></div>
                </div>
              </div>
            </template>
            <LockedPanel v-else-if="!un.isOpen('sensor', tab)" :item="un.unlockOf('sensor', tab)" class="q-ma-sm" />
            <LevelSensor v-else-if="tab === 'level'" ref="devRef" />
            <GyroSensor v-else-if="tab === 'gyro'" ref="devRef" />
            <LightSensor v-else-if="tab === 'light'" ref="devRef" />
            <GpsSensor v-else-if="tab === 'gps'" ref="devRef" />
            <ToneSensor v-else-if="tab === 'tone'" ref="devRef" />
            <PendulumSensor v-else-if="tab === 'pend'" ref="devRef" />
            <SkySensor v-else-if="tab === 'sky'" ref="devRef" />
            <div v-if="un.isOpen('sensor', tab) && un.isOpen('page', 'notebook')" class="row justify-end q-mt-sm">
              <NoteButton :key="tab" :src="tab" :reading="reading" />
            </div>
          </div>
        </div>

        <!-- опити с този уред -->
        <div class="col-12 col-md-4">
          <div class="glass q-pa-md">
            <div class="text-overline text-gold q-mb-xs">{{ $t('sens.tryThis') }}</div>
            <div v-for="(e, i) in tm(`sens.exp.${tab}`)" :key="i" class="exp">
              <b>{{ rt(e.t) }}</b>
              <p class="text-soft q-mb-none">{{ rt(e.d) }}</p>
              <router-link v-if="e.ch" :to="chapterLink(rt(e.ch))" class="ch-link"><q-icon name="arrow_forward" size="14px" /> {{ $t(`chapters.${rt(e.ch)}.title`) }}</router-link>
            </div>
            <div class="safety q-mt-md"><q-icon name="health_and_safety" class="q-mr-xs" />{{ $t('sens.safety') }}</div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import SeriesCard from 'components/ui/SeriesCard.vue'
import LevelSensor from 'components/sensors/LevelSensor.vue'
import GyroSensor from 'components/sensors/GyroSensor.vue'
import LightSensor from 'components/sensors/LightSensor.vue'
import GpsSensor from 'components/sensors/GpsSensor.vue'
import ToneSensor from 'components/sensors/ToneSensor.vue'
import NoteButton from 'components/ui/NoteButton.vue'
import LockedPanel from 'components/ui/LockedPanel.vue'
import { useUnlocks } from 'src/composables/unlocks'
const un = useUnlocks()
import { defineAsyncComponent } from 'vue'
import SimSkeleton from 'components/ui/SimSkeleton.vue'
const PendulumSensor = defineAsyncComponent(() => import('components/sensors/PendulumSensor.vue'))
// небето носи каталог от звезди и астрономическа библиотека, затова се зарежда чак когато потрябва
const SkySensor = defineAsyncComponent({ loader: () => import('components/sensors/SkySensor.vue'), loadingComponent: SimSkeleton, delay: 120 })
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ALL_CHAPTERS } from 'src/data/worlds'

// Сензорна лаборатория: телефонът като уред. Датчик за движение (DeviceMotion), микрофон (Web Audio),
// компас (DeviceOrientation / Magnetometer), наклон, жироскоп, светлина (камера), GPS и генератор на тон. Всичко остава на устройството, нищо не се записва и не се изпраща.
const { t, tm, rt, locale } = useI18n(); const route = useRoute()
const TABS = ['motion', 'sound', 'compass', 'level', 'gyro', 'light', 'gps', 'tone', 'pend', 'sky']
// текущото измерване за лабораторния дневник
const devRef = ref(null)
function reading () {
  if (tab.value === 'motion') return maxA.value ? { a: +aNow.value.toFixed(2), aMax: +maxA.value.toFixed(2), ...(withG.value && minG.value < 99 ? { aMin: +minG.value.toFixed(2) } : {}) } : null
  if (tab.value === 'sound') return pitch.value || level.value ? { f: Math.round(pitch.value), note: note.value || null, lvl: Math.round(level.value) } : null
  if (tab.value === 'compass') return heading.value !== null ? { heading: Math.round(heading.value), ...(micro.value ? { B: Math.round(micro.value) } : {}) } : null
  return devRef.value?.reading ? devRef.value.reading() : null
}
const tab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'motion')
const nf = n => { const s = (Math.round(n * 10) / 10).toFixed(1); return locale.value === 'en' ? s : s.replace('.', ',') }
const chapterLink = id => { const c = ALL_CHAPTERS.find(x => x.id === id); return c ? { name: 'chapter', params: { worldId: c.worldId, chapterId: id } } : { name: 'atlas' } }
const DIRS = computed(() => (locale.value === 'en' ? ['N', 'E', 'S', 'W'] : ['С', 'И', 'Ю', 'З']))

// ── движение ──
const motionOn = ref(false); const motionErr = ref(''); const withG = ref(false)
const ax = ref(0); const ay = ref(0); const az = ref(0); const aNow = ref(0); const maxA = ref(0); const minG = ref(99)
const hist = ref([]); let lastPush = 0; let gotMotion = false
const aY = a => 200 - (Math.min(a, withG.value ? 20 : 12) / (withG.value ? 20 : 12)) * 190
const aLine = computed(() => hist.value.map((a, i) => `${(40 + i * (550 / 199)).toFixed(1)},${aY(a).toFixed(1)}`).join(' '))
function onMotion (e) {
  const g = withG.value ? e.accelerationIncludingGravity : (e.acceleration && e.acceleration.x !== null ? e.acceleration : null)
  let x; let y; let z
  if (g) { x = g.x || 0; y = g.y || 0; z = g.z || 0 } else {
    // някои телефони дават само ускорението с гравитацията, махаме земното приблизително
    const G = e.accelerationIncludingGravity || {}; x = G.x || 0; y = G.y || 0; z = (G.z || 0); const m = Math.hypot(x, y, z); const k = m ? Math.max(0, m - 9.81) / m : 0; x *= k; y *= k; z *= k
  }
  gotMotion = true
  ax.value = x; ay.value = y; az.value = z; aNow.value = Math.hypot(x, y, z)
  if (aNow.value > maxA.value) maxA.value = aNow.value
  if (withG.value && aNow.value < minG.value) minG.value = aNow.value
  const now = performance.now()
  if (now - lastPush > 50) { lastPush = now; hist.value = [...hist.value.slice(-199), aNow.value] }
}
async function startMotion () {
  motionErr.value = ''
  if (typeof DeviceMotionEvent === 'undefined') { motionErr.value = t('sens.noMotion'); return }
  try {
    if (typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') { motionErr.value = t('sens.denied'); return } }
  } catch { motionErr.value = t('sens.denied'); return }
  gotMotion = false; window.addEventListener('devicemotion', onMotion); motionOn.value = true
  setTimeout(() => { if (motionOn.value && !gotMotion) motionErr.value = t('sens.noMotion') }, 1500)
}

// ── микрофон ──
const micOn = ref(false); const micErr = ref(''); const frozen = ref(false)
const bars = ref(Array(64).fill(0)); const pitch = ref(0); const level = ref(0)
let audio = null; let stream = null; let analyser = null; let raf = 0; let lastPitchAt = 0
const FMIN = 50; const FMAX = 5000
const fx = f => 40 + (Math.log(f / FMIN) / Math.log(FMAX / FMIN)) * 550
const NOTES = computed(() => (locale.value === 'en' ? ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] : ['до', 'до♯', 'ре', 'ре♯', 'ми', 'фа', 'фа♯', 'сол', 'сол♯', 'ла', 'ла♯', 'си']))
const note = computed(() => { if (!pitch.value) return ''; const n = Math.round(12 * Math.log2(pitch.value / 440)) + 57; return `${NOTES.value[((n % 12) + 12) % 12]}${Math.floor(n / 12)}` })
async function startMic () {
  micErr.value = ''
  if (!navigator.mediaDevices?.getUserMedia) { micErr.value = t('sens.noMic'); return }
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }) } catch { micErr.value = t('sens.denied'); return }
  audio = new (window.AudioContext || window.webkitAudioContext)()
  // създаден след разрешението, звукът може да е „заспал“ събуждаме го изрично
  try { await audio.resume() } catch {}
  analyser = audio.createAnalyser(); analyser.fftSize = 4096; analyser.smoothingTimeConstant = 0.6
  audio.createMediaStreamSource(stream).connect(analyser)
  micOn.value = true; loopMic()
}
// височина на тона: автокорелация (по-надеждна от най-високия стълб за глас и свирка)
function detectPitch (buf, sr) {
  let rms = 0; for (const v of buf) rms += v * v; rms = Math.sqrt(rms / buf.length)
  level.value = Math.min(100, rms * 400)
  if (rms < 0.01) return 0
  const n = buf.length; let best = 0; let bestLag = 0
  for (let lag = Math.floor(sr / 2000); lag < Math.floor(sr / 60); lag++) {
    let s = 0; for (let i = 0; i < n - lag; i += 2) s += buf[i] * buf[i + lag]
    if (s > best) { best = s; bestLag = lag }
  }
  return bestLag ? sr / bestLag : 0
}
function loopMic () {
  if (!analyser) return
  if (!frozen.value) {
    const f = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(f)
    const binHz = audio.sampleRate / analyser.fftSize; const out = []
    for (let i = 0; i < 64; i++) {
      const lo = FMIN * (FMAX / FMIN) ** (i / 64); const hi = FMIN * (FMAX / FMIN) ** ((i + 1) / 64)
      let m = 0; for (let b = Math.floor(lo / binHz); b <= Math.ceil(hi / binHz); b++) m = Math.max(m, f[b] || 0)
      out.push(m / 255)
    }
    bars.value = out
    const tbuf = new Float32Array(2048); analyser.getFloatTimeDomainData(tbuf)
    // последният тон остава на екрана още малко, иначе между звуците веднага изчезва
    const pNow = detectPitch(tbuf, audio.sampleRate); const tNow = performance.now()
    if (pNow) { pitch.value = pNow; lastPitchAt = tNow } else if (tNow - lastPitchAt > 1500) pitch.value = 0
  }
  raf = requestAnimationFrame(loopMic)
}

// ── компас ──
const compassOn = ref(false); const compassErr = ref(''); const heading = ref(null); const zero = ref(null); const micro = ref(null)
let mag = null; let gotHeading = false
const dev = computed(() => { if (heading.value === null || zero.value === null) return 0; let d = heading.value - zero.value; while (d > 180) d -= 360; while (d < -180) d += 360; return d })
function onOrient (e) {
  let h = null
  if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading
  else if (e.absolute !== false && typeof e.alpha === 'number') h = (360 - e.alpha) % 360
  if (h !== null) { heading.value = h; gotHeading = true }
}
async function startCompass () {
  compassErr.value = ''; gotHeading = false
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { compassErr.value = t('sens.denied'); return } }
  } catch { compassErr.value = t('sens.denied'); return }
  window.addEventListener('deviceorientationabsolute', onOrient); window.addEventListener('deviceorientation', onOrient)
  // истински магнитометър (само някои браузъри): показва силата на полето в μT
  if ('Magnetometer' in window) {
    try { mag = new window.Magnetometer({ frequency: 10 }); mag.addEventListener('reading', () => { micro.value = Math.hypot(mag.x, mag.y, mag.z) }); mag.start() } catch { mag = null }
  }
  compassOn.value = true
  setTimeout(() => { if (compassOn.value && !gotHeading) compassErr.value = t('sens.noCompass') }, 1500)
}

function stopAll () {
  window.removeEventListener('devicemotion', onMotion); motionOn.value = false
  cancelAnimationFrame(raf); stream?.getTracks().forEach(tr => tr.stop()); audio?.close?.(); audio = null; analyser = null; stream = null; micOn.value = false
  window.removeEventListener('deviceorientationabsolute', onOrient); window.removeEventListener('deviceorientation', onOrient); try { mag?.stop() } catch {} mag = null; compassOn.value = false
}
onBeforeUnmount(stopAll)
</script>

<style scoped>
.graph { width: 100%; height: auto; background: #0b0d22; border-radius: 12px; }
.tiny { font-size: 10px; }
.lbl { fill: #c9cbe6; font-weight: 700; }
.big { font-size: 1.4rem; font-weight: 800; }
.dial { width: 220px; max-width: 70vw; }
.warn { padding: 8px 12px; border-radius: 10px; background: rgba(255,184,107,.12); color: #ffd3a0; margin-bottom: 8px; }
.exp { padding: 8px 0; border-bottom: 1px solid var(--line); }
.exp:last-of-type { border-bottom: 0; }
.ch-link { font-size: .85rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; }
.safety { font-size: .85rem; padding: 8px 10px; border-radius: 10px; background: rgba(127,224,168,.08); color: #bff0d3; }
.tab-locked { opacity: .6; }
</style>
