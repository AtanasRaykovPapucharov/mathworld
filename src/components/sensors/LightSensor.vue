<template>
  <!-- Светлина и цвят: средната яркост и цветът от камерата (или AmbientLightSensor, ако го има) -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!on" unelevated rounded no-caps color="primary" text-color="dark" icon="photo_camera" :label="$t('sens.li.start')" @click="start" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="stop" :label="$t('sens.stop')" @click="stop" />
      <q-btn-toggle v-model="facing" dense rounded unelevated no-caps toggle-color="accent" toggle-text-color="dark" color="dark" text-color="grey-4" :disable="on"
        :options="[{ label: $t('sens.li.front'), value: 'user' }, { label: $t('sens.li.back'), value: 'environment' }]" />
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <div class="row items-center q-col-gutter-md">
      <div class="col-12 col-sm-5">
        <div class="swatch" :style="{ background: `rgb(${r},${g},${b})` }">
          <video ref="vid" playsinline muted class="vid" />
          <span class="sw-l">{{ hueName }}</span>
        </div>
      </div>
      <div class="col-12 col-sm-7">
        <div class="readout s-big q-mb-sm">{{ lux !== null ? Math.round(lux) + ' lx' : $t('sens.li.bright') + ': ' + Math.round(bright) + ' %' }}</div>
        <div v-for="c in CH" :key="c.k" class="row items-center no-wrap q-mb-xs">
          <span class="ch" :style="{ color: c.c }">{{ c.k }}</span>
          <div class="bar col"><i :style="{ width: (c.v() / 2.55) + '%', background: c.c }" /></div>
          <span class="num">{{ c.v() }}</span>
        </div>
        <svg viewBox="0 0 300 60" class="s-graph q-mt-sm"><polyline :points="line" fill="none" stroke="#ffe7a3" stroke-width="2" /></svg>
      </div>
    </div>
    <p class="s-note">{{ $t(manual ? 'sens.li.hintManual' : 'sens.li.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const on = ref(false); const err = ref(''); const facing = ref('environment'); const vid = ref(null)
const r = ref(0); const g = ref(0); const b = ref(0); const bright = ref(0); const lux = ref(null); const manual = ref(false); const hist = ref([])
let stream = null; let raf = 0; let als = null; let cvs = null; let ctx = null; let lastPush = 0
const CH = [{ k: 'R', c: '#ff6b81', v: () => r.value }, { k: 'G', c: '#5be39b', v: () => g.value }, { k: 'B', c: '#62b6ff', v: () => b.value }]
const line = computed(() => hist.value.map((v, i) => `${(i * 300 / 99).toFixed(1)},${(58 - v * 0.56).toFixed(1)}`).join(' '))
// цвят по нюанс (HSV), за да се назове на глас какво „вижда“ камерата
const hueName = computed(() => {
  const mx = Math.max(r.value, g.value, b.value); const mn = Math.min(r.value, g.value, b.value)
  if (mx < 40) return t('sens.li.c.dark'); if (mx - mn < 25) return mx > 200 ? t('sens.li.c.white') : t('sens.li.c.grey')
  let h; const d = mx - mn
  if (mx === r.value) h = ((g.value - b.value) / d) % 6; else if (mx === g.value) h = (b.value - r.value) / d + 2; else h = (r.value - g.value) / d + 4
  h = (h * 60 + 360) % 360
  const k = h < 15 || h >= 345 ? 'red' : h < 45 ? 'orange' : h < 70 ? 'yellow' : h < 165 ? 'green' : h < 200 ? 'cyan' : h < 255 ? 'blue' : h < 290 ? 'violet' : 'pink'
  return t('sens.li.c.' + k)
})
function loop () {
  if (!stream) return
  const v = vid.value
  if (v && v.readyState >= 2) {
    ctx.drawImage(v, 0, 0, 32, 24)
    const d = ctx.getImageData(0, 0, 32, 24).data
    let R = 0; let G = 0; let B = 0
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2] }
    const n = d.length / 4; r.value = Math.round(R / n); g.value = Math.round(G / n); b.value = Math.round(B / n)
    bright.value = (0.2126 * r.value + 0.7152 * g.value + 0.0722 * b.value) / 2.55
    const now = performance.now(); if (now - lastPush > 100) { lastPush = now; hist.value = [...hist.value.slice(-99), lux.value !== null ? Math.min(100, lux.value / 10) : bright.value] }
  }
  raf = requestAnimationFrame(loop)
}
async function start () {
  err.value = ''
  // истински датчик за осветеност (само някои браузъри)
  if ('AmbientLightSensor' in window) { try { als = new window.AmbientLightSensor(); als.addEventListener('reading', () => { lux.value = als.illuminance }); als.start() } catch { als = null } }
  if (!navigator.mediaDevices?.getUserMedia) { err.value = t('sens.li.noCam'); return }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing.value, width: 320, height: 240 }, audio: false }) } catch { err.value = t('sens.denied'); return }
  // опит да се спре автоматичната експозиция, за да се мери яркостта честно (не на всички телефони)
  const tr = stream.getVideoTracks()[0]
  try { const caps = tr.getCapabilities?.() || {}; if (caps.exposureMode?.includes('manual')) { await tr.applyConstraints({ advanced: [{ exposureMode: 'manual' }] }); manual.value = true } } catch { manual.value = false }
  vid.value.srcObject = stream; try { await vid.value.play() } catch {}
  cvs = document.createElement('canvas'); cvs.width = 32; cvs.height = 24; ctx = cvs.getContext('2d', { willReadFrequently: true })
  on.value = true; loop()
}
function stop () { cancelAnimationFrame(raf); stream?.getTracks().forEach(x => x.stop()); stream = null; try { als?.stop() } catch {} als = null; on.value = false; if (vid.value) vid.value.srcObject = null }
onBeforeUnmount(stop)
defineExpose({ reading: () => (on.value || bright.value ? { bright: Math.round(bright.value), lux: lux.value === null ? null : Math.round(lux.value), rgb: `${Math.round(r.value)}, ${Math.round(g.value)}, ${Math.round(b.value)}` } : null) })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.swatch { position: relative; aspect-ratio: 4 / 3; border-radius: 14px; overflow: hidden; border: 2px solid var(--line); box-shadow: inset 0 0 30px rgba(0,0,0,.4); transition: background .2s; }
.vid { position: absolute; right: 8px; bottom: 8px; width: 34%; border-radius: 8px; opacity: .85; }
.sw-l { position: absolute; left: 10px; top: 8px; padding: 2px 10px; border-radius: 99px; background: rgba(13,18,51,.75); font-weight: 800; }
.ch { width: 18px; font-weight: 900; }
.bar { height: 10px; border-radius: 6px; background: rgba(255,255,255,.08); overflow: hidden; margin: 0 8px; }
.bar i { display: block; height: 100%; border-radius: 6px; transition: width .15s; }
.num { width: 32px; text-align: right; font-variant-numeric: tabular-nums; }
</style>
