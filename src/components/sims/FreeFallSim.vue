<template>
  <SimFrame :title="$t('sims.freefall.title')" :hint="$t('sims.freefall.hint')" @reset="reset">
    <svg viewBox="0 0 760 450" class="sim-svg">
      <!-- кула -->
      <path d="M150 430 L170 50 H230 L250 430 Z" fill="#4a4f8a" />
      <path d="M160 50 V30 H240 V50" fill="#5b619e" />
      <g v-for="m in [0, 10, 20, 30, 40, 45]" :key="m">
        <line x1="270" x2="282" :y1="Y(45 - m)" :y2="Y(45 - m)" stroke="#a9a6d6" />
        <text x="290" :y="Y(45 - m) + 4" class="ax">{{ m }} m</text>
      </g>
      <line x1="276" x2="276" :y1="Y(45)" :y2="Y(0)" stroke="#a9a6d6" />
      <rect x="0" :y="Y(0)" width="760" height="20" fill="#2a2f66" />
      <rect v-if="air" x="320" y="30" width="420" height="400" fill="#62b6ff" opacity=".04" />
      <text x="730" y="30" text-anchor="end" class="ax">{{ air ? $t('sims.freefall.air') : $t('sims.freefall.vacuum') }}</text>
      <!-- стробоскоп -->
      <g v-for="o in objs" :key="o.id">
        <circle v-for="(g, i) in o.ghosts" :key="i" :cx="o.x" :cy="Y(g)" :r="o.id === 'ball' ? 12 : 8" :fill="o.color" opacity=".25" />
        <g v-for="(g, i) in o.ghosts" :key="'l' + i">
          <text v-if="o.id === 'ball' && i > 0" :x="o.x - 26" :y="(Y(o.ghosts[i - 1]) + Y(g)) / 2 + 4" text-anchor="end" class="seg">{{ nf(o.ghosts[i - 1] - g) }}</text>
        </g>
        <g :transform="`translate(${o.x}, ${Y(o.h)})`">
          <circle v-if="o.id === 'ball'" r="13" fill="#ff6b81" stroke="#fff" stroke-width="2" />
          <path v-else d="M-4 14 C -14 0, -10 -14, 0 -18 C 10 -14, 14 0, 4 14 Z M0 -18 V18" fill="#fffbe8" stroke="#a9a6d6" :transform="`rotate(${o.wob})`" />
        </g>
        <text :x="o.x" y="446" text-anchor="middle" class="ax" :style="{ fill: o.color }">{{ $t('sims.freefall.' + o.id) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">t = <b class="q-ml-xs">{{ nf(t) }} s</b></div>
        <div class="readout formula" style="font-size:1.15rem">h = g·t²/2 = 5 · {{ nf(t) }}² = {{ nf(5 * t * t) }} m</div>
        <div class="readout">v = <b class="q-ml-xs">{{ nf(objs[0].v) }} m/s</b></div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="south" :label="$t('sims.freefall.drop')" :disable="running" @click="drop" />
        <q-toggle v-model="air" color="info" :label="$t('sims.freefall.airToggle')" :disable="running" />
        <q-toggle v-model="strobe" color="pink-3" :label="$t('sims.freefall.strobe')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const Y = h => 430 - h * (380 / 45)
const air = ref(true); const strobe = ref(true); const running = ref(false); const t = ref(0)
const mk = () => [
  reactive({ id: 'ball', x: 420, color: '#ff8fa0', h: 45, v: 0, k: 0.004, ghosts: [], wob: 0 }),
  reactive({ id: 'feather', x: 600, color: '#fffbe8', h: 45, v: 0, k: 2.2, ghosts: [], wob: 0 })
]
const objs = ref(mk())
let raf = 0
function drop () {
  objs.value = mk(); t.value = 0; running.value = true
  let last = performance.now(); let nextG = 0
  const step = now => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now
    t.value += dt
    if (strobe.value && t.value >= nextG) { objs.value.forEach(o => o.ghosts.push(o.h)); nextG += 0.5 }
    let moving = false
    objs.value.forEach(o => {
      if (o.h <= 0) return
      const k = air.value ? o.k : 0
      o.v += (10 - k * o.v * o.v) * dt; o.h = Math.max(0, o.h - o.v * dt)
      if (o.h === 0 && !o.landed) { o.landed = true; sfx(o.id === 'ball' ? 'land' : 'pop') }
      if (o.id === 'feather' && air.value) o.wob = Math.sin(t.value * 4) * 25
      if (o.h > 0) moving = true
    })
    if (moving) raf = requestAnimationFrame(step); else running.value = false
  }
  raf = requestAnimationFrame(step)
}
function reset () { cancelAnimationFrame(raf); running.value = false; objs.value = mk(); t.value = 0 }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.ax { font-size: 13px; fill: #a9a6d6; font-weight: 700; }
.seg { font-size: 12px; fill: #ff8fa0; font-weight: 800; }
</style>
