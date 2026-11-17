<template>
  <SimFrame :title="$t('sims.chaosgame.title')" :hint="$t('sims.chaosgame.hint')" @reset="clear">
    <div class="wrap">
      <canvas ref="cv" width="700" height="440" class="cv" @pointerdown="pickStart" />
      <div class="badge">{{ $t('sims.chaosgame.points', { n: count.toLocaleString() }) }}</div>
    </div>
    <template #controls>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.chaosgame.pause') : $t('sims.chaosgame.play')" @click="running = !running" />
        <q-btn outline rounded no-caps color="grey-4" label="+1" @click="steps(1, true)" />
        <q-btn outline rounded no-caps color="grey-4" label="+1000" @click="steps(1000)" />
        <q-btn outline rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.chaosgame.clear')" @click="clear" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.chaosgame.vertices') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="3" :max="6" markers color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.chaosgame.ratio') }} <b>{{ r.toFixed(2) }}</b></div><q-slider v-model="r" :min="0.3" :max="0.7" :step="0.01" color="teal" /></div>
        <q-btn flat rounded no-caps color="primary" :label="$t('sims.chaosgame.golden')" @click="() => { n = 5; r = 0.62 }" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// „Играта на хаоса“: от случайна точка вървиш към случайно избран връх, но само до част r от пътя,
// и слагаш точка. Случайността ражда съвършен ред — триъгълника на Серпински.
const COLORS = ['#f5c451', '#62b6ff', '#ff6b81', '#5be39b', '#9d8cff', '#ffb86b']
const cv = ref(null); const n = ref(3); const r = ref(0.5); const running = ref(false); const count = ref(0)
let ctx = null; let V = []; let p = { x: 350, y: 300 }; let raf = 0
function vertices () {
  const cx = 350; const cy = n.value === 3 ? 260 : 225; const R = n.value === 3 ? 230 : 205
  return Array.from({ length: n.value }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n.value; return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) } })
}
function clear () {
  if (!ctx) return
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 700, 440)
  V = vertices()
  V.forEach((v, i) => { ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(v.x, v.y, 6, 0, 7); ctx.fill() })
  p = { x: 350 + (Math.random() - 0.5) * 80, y: 250 + (Math.random() - 0.5) * 80 }
  count.value = 0
}
function steps (k, show = false) {
  for (let i = 0; i < k; i++) {
    const j = Math.floor(Math.random() * V.length)
    p = { x: p.x + (V[j].x - p.x) * r.value, y: p.y + (V[j].y - p.y) * r.value }
    if (count.value > 10 || show) { ctx.fillStyle = COLORS[j]; ctx.globalAlpha = show ? 1 : 0.75; ctx.fillRect(p.x, p.y, show ? 4 : 1.2, show ? 4 : 1.2); ctx.globalAlpha = 1 }
    count.value++
  }
  if (show) sfx('tick')
}
function pickStart (e) {
  const b = cv.value.getBoundingClientRect()
  p = { x: ((e.clientX - b.left) / b.width) * 700, y: ((e.clientY - b.top) / b.height) * 440 }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill()
}
const loop = () => { if (running.value) steps(400); raf = requestAnimationFrame(loop) }
watch([n, r], clear)
onMounted(() => { ctx = cv.value.getContext('2d'); clear(); raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
useReport('ChaosGameSim', () => ({ n: n.value, r: r.value, count: count.value }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; cursor: crosshair; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #ffe7a3; font-weight: 800; font-size: .85rem; }
</style>
