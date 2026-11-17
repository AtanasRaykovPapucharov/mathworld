<template>
  <SimFrame :title="$t('sims.mandel.title')" :hint="$t('sims.mandel.hint')" @reset="home">
    <div class="wrap">
      <canvas ref="cv" :width="W" :height="H" class="cv" @pointerdown="click" @contextmenu.prevent />
      <div class="badge">{{ mode === 'm' ? $t('sims.mandel.mset') : $t('sims.mandel.julia') }} · × {{ zoomText }}</div>
      <div v-if="busy" class="busy"><q-spinner-dots color="primary" size="22px" /></div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula">z<sub>n+1</sub> = z<sub>n</sub>² + c</div>
        <div class="readout">c = <b>{{ cText }}</b> · <b :style="{ color: inside ? '#5be39b' : '#ff8fa0' }">{{ inside ? $t('sims.mandel.inside') : $t('sims.mandel.outside') }}</b></div>
      </div>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn-toggle v-model="mode" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ value: 'm', label: $t('sims.mandel.mset') }, { value: 'j', label: $t('sims.mandel.julia') }]" />
        <q-btn outline rounded no-caps color="grey-4" icon="zoom_out" :label="$t('sims.mandel.out')" @click="zoomBy(0.5)" />
        <q-btn outline rounded no-caps color="grey-4" icon="home" :label="$t('sims.mandel.home')" @click="home" />
        <q-btn v-for="p in PRESETS" :key="p.k" flat rounded no-caps color="primary" :label="$t('sims.mandel.p.' + p.k)" @click="goto(p)" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.mandel.iter') }} <b>{{ maxIt }}</b></div><q-slider v-model="maxIt" :min="40" :max="600" :step="20" color="amber" @change="render" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Множеството на Манделброт: точките c, за които z → z² + c (от z = 0) остава ограничено.
// Клик = приближаване ×2 около точката (и избор на c за Жулия).
const W = 700; const H = 440
const PRESETS = [{ k: 'seahorse', x: -0.745, y: 0.105, s: 0.012 }, { k: 'spiral', x: -0.7746, y: 0.1242, s: 0.002 }, { k: 'mini', x: -1.7686, y: 0.0017, s: 0.006 }]
const cv = ref(null); const mode = ref('m'); const maxIt = ref(160); const busy = ref(false)
const cx = ref(-0.6); const cy = ref(0); const scale = ref(3.2 / W) // единици на пиксел
const c = ref({ x: -0.8, y: 0.156 }); const zoom = ref(1); const maxZoom = ref(1); const juliaSeen = ref(false)
const zoomText = computed(() => (zoom.value >= 1000 ? Math.round(zoom.value).toLocaleString() : zoom.value.toFixed(zoom.value < 10 ? 1 : 0)))
const cText = computed(() => `${c.value.x.toFixed(4)} ${c.value.y < 0 ? '−' : '+'} ${Math.abs(c.value.y).toFixed(4)}i`)
const escapes = (x0, y0, cr, ci, it) => { let x = x0; let y = y0; for (let i = 0; i < it; i++) { const xx = x * x; const yy = y * y; if (xx + yy > 4) return i; y = 2 * x * y + ci; x = xx - yy + cr } return -1 }
const inside = computed(() => escapes(0, 0, c.value.x, c.value.y, 300) < 0)
let ctx = null; let img = null; let job = 0; let raf = 0
function colorOf (n, it, buf, k) {
  if (n < 0) { buf[k] = 13; buf[k + 1] = 18; buf[k + 2] = 51; buf[k + 3] = 255; return }
  const t = Math.sqrt(n / it)
  buf[k] = 255 * Math.min(1, 0.15 + 2.2 * t * t); buf[k + 1] = 255 * Math.min(1, 0.1 + 1.6 * t * (1 - t) + 0.9 * t * t); buf[k + 2] = 255 * Math.min(1, 0.35 + 0.9 * t); buf[k + 3] = 255
}
// рисуване на ивици, за да не замръзва страницата
function render () {
  if (!ctx) return
  const my = ++job; busy.value = true
  const it = maxIt.value; const sc = scale.value; const x0 = cx.value - (W / 2) * sc; const y0 = cy.value + (H / 2) * sc
  const isM = mode.value === 'm'; const cr = c.value.x; const ci = c.value.y
  let row = 0
  const step = () => {
    if (my !== job) return
    const end = Math.min(H, row + 24)
    for (; row < end; row++) {
      const y = y0 - row * sc
      for (let col = 0; col < W; col++) {
        const x = x0 + col * sc
        const n = isM ? escapes(0, 0, x, y, it) : escapes(x, y, cr, ci, it)
        colorOf(n, it, img.data, (row * W + col) * 4)
      }
    }
    ctx.putImageData(img, 0, 0)
    if (row < H) raf = requestAnimationFrame(step)
    else busy.value = false
  }
  raf = requestAnimationFrame(step)
}
function zoomBy (k, x = cx.value, y = cy.value) {
  cx.value = x; cy.value = y; scale.value /= k; zoom.value *= k; maxZoom.value = Math.max(maxZoom.value, zoom.value); render()
}
function click (e) {
  const b = cv.value.getBoundingClientRect()
  const px = ((e.clientX - b.left) / b.width) * W; const py = ((e.clientY - b.top) / b.height) * H
  const x = cx.value + (px - W / 2) * scale.value; const y = cy.value - (py - H / 2) * scale.value
  if (mode.value === 'm') c.value = { x, y }
  sfx('pop'); zoomBy(e.button === 2 ? 0.5 : 2, x, y)
}
function home () { cx.value = mode.value === 'm' ? -0.6 : 0; cy.value = 0; scale.value = 3.2 / W; zoom.value = 1; render() }
function goto (p) { mode.value = 'm'; cx.value = p.x; cy.value = p.y; scale.value = p.s / W; zoom.value = 3.2 / p.s; maxZoom.value = Math.max(maxZoom.value, zoom.value); c.value = { x: p.x, y: p.y }; render() }
watch(mode, m => { if (m === 'j') juliaSeen.value = true; home() })
onMounted(() => { ctx = cv.value.getContext('2d'); img = ctx.createImageData(W, H); render() })
onBeforeUnmount(() => { job++; cancelAnimationFrame(raf) })
useReport('MandelbrotSim', () => ({ zoom: maxZoom.value, julia: juliaSeen.value }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; cursor: zoom-in; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #ffe7a3; font-weight: 800; font-size: .85rem; }
.busy { position: absolute; top: 10px; right: 12px; }
</style>
