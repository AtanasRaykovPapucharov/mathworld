<template>
  <!-- GPS: скорост, изминат път, време и средна скорост v = s / t; височина -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="my_location" :label="$t('sens.gp.start')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('sens.resetMax')" @click="reset" />
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <div class="grid">
      <div class="cell"><div class="k">{{ $t('sens.gp.speed') }}</div><div class="v">{{ speed === null ? '-' : nf(speed * 3.6) }} <small>km/h</small></div><div class="k2">{{ speed === null ? '' : nf(speed) + ' m/s' }}</div></div>
      <div class="cell"><div class="k">{{ $t('sens.gp.dist') }} s</div><div class="v">{{ nf(dist, 0) }} <small>m</small></div></div>
      <div class="cell"><div class="k">{{ $t('sens.gp.time') }} t</div><div class="v">{{ clock }}</div></div>
      <div class="cell"><div class="k">v = s / t</div><div class="v">{{ secs > 2 ? nf(dist / secs) : '-' }} <small>m/s</small></div></div>
      <div class="cell"><div class="k">{{ $t('sens.gp.alt') }}</div><div class="v">{{ alt === null ? '-' : nf(alt, 0) }} <small>m</small></div></div>
      <div class="cell"><div class="k">{{ $t('sens.gp.acc') }}</div><div class="v">{{ acc === null ? '-' : '± ' + nf(acc, 0) }} <small>m</small></div></div>
    </div>
    <p class="s-note">{{ $t('sens.gp.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()
const on = ref(false); const err = ref(''); const speed = ref(null); const alt = ref(null); const acc = ref(null); const dist = ref(0); const secs = ref(0)
let watch = null; let prev = null; let t0 = 0; let timer = 0
const nf = (n, d = 1) => { const s = n.toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const clock = computed(() => { const s = Math.floor(secs.value); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })
function hav (a, b) { const R = 6371000; const r = x => x * Math.PI / 180; const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) }
function onPos (p) {
  const c = p.coords; err.value = ''
  acc.value = c.accuracy; alt.value = c.altitude ?? null
  const here = { lat: c.latitude, lng: c.longitude }
  // скачанията от неточност не се броят: само отсечки, по-дълги от грешката
  if (prev) { const d = hav(prev, here); if (d > Math.max(3, c.accuracy * 0.6)) { dist.value += d; prev = here } } else prev = here
  speed.value = typeof c.speed === 'number' && !Number.isNaN(c.speed) ? c.speed : null
}
function start () {
  err.value = ''
  if (!navigator.geolocation) { err.value = t('sens.gp.none'); return }
  watch = navigator.geolocation.watchPosition(onPos, e => { err.value = e.code === 1 ? t('sens.denied') : t('sens.gp.weak') }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 })
  on.value = true; t0 = performance.now() - secs.value * 1000
  timer = setInterval(() => { secs.value = (performance.now() - t0) / 1000 }, 250)
}
function stop () { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; clearInterval(timer); on.value = false }
function reset () { dist.value = 0; secs.value = 0; prev = null; t0 = performance.now() }
onBeforeUnmount(stop)
defineExpose({ reading: () => (speed.value !== null || dist.value ? { v: speed.value === null ? null : +speed.value.toFixed(2), alt: alt.value === null ? null : Math.round(alt.value), s: Math.round(dist.value), t: Math.round(secs.value) } : null) })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.cell { padding: 10px 14px; border-radius: 14px; background: rgba(255,255,255,.04); border: 1px solid var(--line); }
.cell .k { font-size: .75rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-faint); font-weight: 800; }
.cell .v { font-size: 1.5rem; font-weight: 800; font-variant-numeric: tabular-nums; }
.cell .v small { font-size: .8rem; color: var(--ink-soft); }
.cell .k2 { font-size: .8rem; color: var(--ink-soft); }
</style>
