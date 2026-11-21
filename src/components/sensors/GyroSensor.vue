<template>
  <!-- Въртене (жироскоп): ъглова скорост от DeviceMotion.rotationRate -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sens.start')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('sens.resetMax')" @click="maxW = 0; turns = 0" />
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <svg viewBox="0 0 600 220" class="s-graph">
      <line v-for="k in 5" :key="k" x1="40" x2="590" :y1="wY((k - 1) * 180)" :y2="wY((k - 1) * 180)" stroke="#2a2e5c" />
      <text v-for="k in 5" :key="'t' + k" x="34" :y="wY((k - 1) * 180) + 4" text-anchor="end" class="s-tiny">{{ (k - 1) * 180 }}</text>
      <polyline :points="line" fill="none" stroke="#b49cff" stroke-width="2" />
      <text x="40" y="214" class="s-tiny">{{ $t('sens.last10') }} · °/s</text>
    </svg>
    <div class="row q-gutter-md q-mt-sm items-center">
      <div class="readout s-big">ω = {{ nf(w) }} °/s</div>
      <div class="readout">{{ $t('sens.gy.rpm') }}: <b>{{ nf(w / 6) }}</b></div>
      <div class="readout">{{ $t('sens.max') }}: <b>{{ nf(maxW) }} °/s</b></div>
      <div class="readout">{{ $t('sens.gy.turns') }}: <b>{{ nf(turns) }}</b></div>
    </div>
    <p class="s-note">{{ $t('sens.gy.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()
const on = ref(false); const err = ref(''); const w = ref(0); const maxW = ref(0); const turns = ref(0); const hist = ref([])
let last = 0; let lastT = 0; let got = false
const wY = v => 200 - (Math.min(v, 720) / 720) * 190
const line = computed(() => hist.value.map((v, i) => `${(40 + i * (550 / 199)).toFixed(1)},${wY(v).toFixed(1)}`).join(' '))
const nf = n => { const s = (Math.round(n * 10) / 10).toFixed(1); return locale.value === 'en' ? s : s.replace('.', ',') }
function onMotion (e) {
  const r = e.rotationRate; if (!r || r.alpha === null) return
  got = true
  const now = performance.now()
  const v = Math.hypot(r.alpha || 0, r.beta || 0, r.gamma || 0)
  if (lastT) turns.value += (v * (now - lastT) / 1000) / 360 // интеграл на ъгловата скорост = завъртян ъгъл
  lastT = now
  w.value = v; if (v > maxW.value) maxW.value = v
  if (now - last > 50) { last = now; hist.value = [...hist.value.slice(-199), v] }
}
async function start () {
  err.value = ''
  if (typeof DeviceMotionEvent === 'undefined') { err.value = t('sens.noMotion'); return }
  try { if (typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') { err.value = t('sens.denied'); return } } } catch { err.value = t('sens.denied'); return }
  got = false; lastT = 0; window.addEventListener('devicemotion', onMotion); on.value = true
  setTimeout(() => { if (on.value && !got) err.value = t('sens.gy.none') }, 1500)
}
function stop () { window.removeEventListener('devicemotion', onMotion); on.value = false; lastT = 0 }
onBeforeUnmount(stop)
defineExpose({ reading: () => (maxW.value ? { w: +w.value.toFixed(2), maxW: +maxW.value.toFixed(2), turns: +(+turns.value).toFixed(1) } : null) })
</script>

<style scoped src="./sensor.css"></style>
