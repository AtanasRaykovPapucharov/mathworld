<template>
  <!-- Наклон (либела): ъглите β и γ от DeviceOrientation -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sens.start')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn flat rounded no-caps color="grey-5" icon="push_pin" :label="$t('sens.lv.zero')" :disable="!got" @click="zb = beta; zg = gamma" />
      <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('sens.lv.unzero')" :disable="zb === 0 && zg === 0" @click="zb = 0; zg = 0" />
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <div class="row items-center justify-center" style="gap: 24px">
      <svg viewBox="-110 -110 220 220" class="lv" :class="{ flat: isFlat }">
        <circle r="100" fill="#0b0d22" stroke="#3b3f78" stroke-width="4" />
        <circle r="60" fill="none" stroke="#2a2e5c" stroke-width="2" />
        <circle r="20" fill="none" stroke="#5be39b" stroke-width="2" stroke-dasharray="4 4" />
        <line x1="-100" x2="100" y1="0" y2="0" stroke="#2a2e5c" /><line y1="-100" y2="100" x1="0" x2="0" stroke="#2a2e5c" />
        <circle :cx="bx" :cy="by" r="17" :fill="isFlat ? '#5be39b' : '#ffe7a3'" fill-opacity=".85" class="bubble" />
      </svg>
      <div class="column q-gutter-sm">
        <div class="readout s-big">{{ got ? nf(tilt) + '°' : '-' }}</div>
        <div class="readout">{{ $t('sens.lv.fb') }}: <b>{{ got ? nf(b) + '°' : '-' }}</b></div>
        <div class="readout">{{ $t('sens.lv.lr') }}: <b>{{ got ? nf(g) + '°' : '-' }}</b></div>
        <div class="readout">sin α = <b>{{ got ? nf(Math.sin(tilt * Math.PI / 180), 3) : '-' }}</b></div>
        <div v-if="isFlat" class="text-positive text-weight-bold"><q-icon name="check_circle" /> {{ $t('sens.lv.flat') }}</div>
      </div>
    </div>
    <p class="s-note">{{ $t('sens.lv.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()
const on = ref(false); const err = ref(''); const got = ref(false)
const beta = ref(0); const gamma = ref(0); const zb = ref(0); const zg = ref(0)
const b = computed(() => beta.value - zb.value); const g = computed(() => gamma.value - zg.value)
// общият наклон спрямо хоризонталата (малки ъгли: почти √(β² + γ²))
const tilt = computed(() => {
  const r = Math.PI / 180
  const c = Math.cos(b.value * r) * Math.cos(g.value * r)
  return Math.acos(Math.max(-1, Math.min(1, c))) / r
})
const isFlat = computed(() => got.value && tilt.value < 1)
const clamp = v => Math.max(-80, Math.min(80, v))
const bx = computed(() => clamp(-g.value * 4)); const by = computed(() => clamp(-b.value * 4))
const nf = (n, d = 1) => { const s = n.toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
function onOrient (e) { if (typeof e.beta === 'number') { beta.value = e.beta; gamma.value = e.gamma || 0; got.value = true } }
async function start () {
  err.value = ''
  try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { err.value = t('sens.denied'); return } } } catch { err.value = t('sens.denied'); return }
  if (typeof DeviceOrientationEvent === 'undefined') { err.value = t('sens.noMotion'); return }
  window.addEventListener('deviceorientation', onOrient); on.value = true
  setTimeout(() => { if (on.value && !got.value) err.value = t('sens.noMotion') }, 1500)
}
function stop () { window.removeEventListener('deviceorientation', onOrient); on.value = false }
onBeforeUnmount(stop)
defineExpose({ reading: () => (got.value ? { tilt: +tilt.value.toFixed(1), fb: +b.value.toFixed(1), lr: +g.value.toFixed(1) } : null) })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.lv { width: 220px; max-width: 70vw; }
.bubble { transition: cx .12s linear, cy .12s linear; filter: drop-shadow(0 0 8px rgba(255,231,163,.6)); }
.lv.flat .bubble { filter: drop-shadow(0 0 10px rgba(91,227,155,.8)); }
</style>
