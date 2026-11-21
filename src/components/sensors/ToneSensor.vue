<template>
  <!-- Генератор на тон: високоговорителят като уред (Web Audio). Един или два тона за биене. -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="volume_up" :label="$t('sens.tn.play')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn-toggle v-model="wave" dense rounded unelevated no-caps toggle-color="accent" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="WAVES.map(w => ({ label: $t('sens.tn.w.' + w), value: w }))" />
      <q-toggle v-model="beats" color="accent" :label="$t('sens.tn.beats')" />
    </div>
    <div class="lbl row justify-between"><span>{{ $t('sens.tn.freq') }}</span><b>{{ fmtHz(freq) }}</b></div>
    <q-slider v-model="logF" :min="Math.log10(20)" :max="Math.log10(20000)" :step="0.001" color="primary" />
    <div class="row q-gutter-xs q-mb-sm">
      <q-btn v-for="p in PRESETS" :key="p.f" dense flat rounded no-caps size="sm" color="grey-4" :label="p.l" @click="logF = Math.log10(p.f)" />
    </div>
    <template v-if="beats">
      <div class="lbl row justify-between"><span>{{ $t('sens.tn.diff') }}</span><b>{{ df }} Hz</b></div>
      <q-slider v-model="df" :min="0" :max="12" :step="0.5" color="accent" />
    </template>
    <div class="lbl row justify-between"><span>{{ $t('sens.tn.vol') }}</span><b>{{ Math.round(vol * 100) }} %</b></div>
    <q-slider v-model="vol" :min="0" :max="0.6" :step="0.01" color="grey-5" />
    <svg viewBox="0 0 600 120" class="s-graph q-mt-sm"><polyline :points="wavePts" fill="none" stroke="#3dd6c6" stroke-width="2" /></svg>
    <div class="row q-gutter-md q-mt-sm">
      <div class="readout">T = 1 / f = <b>{{ period }}</b></div>
      <div class="readout">λ = v / f = <b>{{ lambda }}</b></div>
      <div v-if="beats" class="readout">{{ $t('sens.tn.beatRate') }}: <b>{{ df }} / s</b></div>
    </div>
    <p class="s-note">{{ $t('sens.tn.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettings } from 'stores/settings'
const { t, locale } = useI18n(); const settings = useSettings()
const WAVES = ['sine', 'square', 'triangle', 'sawtooth']
const PRESETS = computed(() => { const en = locale.value === 'en'; return [{ f: 50, l: '50 Hz' }, { f: 261.63, l: en ? 'C4' : 'до₄' }, { f: 440, l: en ? 'A 440' : 'ла 440' }, { f: 1000, l: '1 kHz' }, { f: 8000, l: '8 kHz' }, { f: 15000, l: '15 kHz' }, { f: 17400, l: en ? '17.4 kHz' : '17,4 kHz' }] })
const on = ref(false); const wave = ref('sine'); const logF = ref(Math.log10(440)); const vol = ref(0.2); const beats = ref(false); const df = ref(3)
const freq = computed(() => 10 ** logF.value)
let ac = null; let o1 = null; let o2 = null; let gain = null
const nf = (n, d) => { const s = n.toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const fmtHz = f => (f >= 1000 ? nf(f / 1000, 2) + ' kHz' : nf(f, f < 100 ? 1 : 0) + ' Hz')
const period = computed(() => { const T = 1 / freq.value; return T >= 0.001 ? nf(T * 1000, 2) + ' ms' : nf(T * 1e6, 0) + ' μs' })
const lambda = computed(() => { const l = 343 / freq.value; return l >= 1 ? nf(l, 2) + ' m' : nf(l * 100, 1) + ' cm' })
// картинка на вълната: 3 периода (при биене — обвивката на сбора)
const wavePts = computed(() => {
  const pts = []
  for (let i = 0; i <= 300; i++) {
    const x = i / 300; let y
    const ph = x * 3
    const s = p => { const f = p - Math.floor(p); return wave.value === 'sine' ? Math.sin(2 * Math.PI * p) : wave.value === 'square' ? (f < 0.5 ? 1 : -1) : wave.value === 'triangle' ? 1 - 4 * Math.abs(f - 0.5) : 2 * f - 1 }
    if (beats.value) { const P = x * 24; y = (s(P) + s(P * (1 + Math.max(0.04, df.value / 40)))) / 2 } else y = s(ph)
    pts.push(`${(i * 2).toFixed(1)},${(60 - y * 48).toFixed(1)}`)
  }
  return pts.join(' ')
})
function apply () {
  if (!ac) return
  const now = ac.currentTime
  o1.frequency.setTargetAtTime(freq.value, now, 0.02); o1.type = wave.value
  if (o2) { o2.frequency.setTargetAtTime(freq.value + df.value, now, 0.02); o2.type = wave.value }
  const master = settings.volume ?? 1
  gain.gain.setTargetAtTime(vol.value * master * (o2 ? 0.5 : 1), now, 0.03)
}
async function start () {
  ac = new (window.AudioContext || window.webkitAudioContext)(); try { await ac.resume() } catch {}
  gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination)
  o1 = ac.createOscillator(); o1.connect(gain); o1.start()
  if (beats.value) { o2 = ac.createOscillator(); o2.connect(gain); o2.start() }
  on.value = true; apply()
}
function stop () { try { gain?.gain.setTargetAtTime(0, ac.currentTime, 0.02) } catch {} const a = ac; setTimeout(() => a?.close?.(), 120); ac = null; o1 = null; o2 = null; gain = null; on.value = false }
watch([freq, wave, vol, df, () => settings.volume], apply)
watch(beats, () => { if (on.value) { stop(); setTimeout(start, 150) } })
onBeforeUnmount(stop)
defineExpose({ reading: () => ({ f: Math.round(10 ** logF.value), wave: t('sens.tn.w.' + wave.value) }) })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.lbl { font-size: .78rem; text-transform: uppercase; letter-spacing: .1em; font-weight: 800; color: var(--ink-soft); }
.lbl b { color: var(--teal); letter-spacing: 0; text-transform: none; font-size: .95rem; }
</style>
