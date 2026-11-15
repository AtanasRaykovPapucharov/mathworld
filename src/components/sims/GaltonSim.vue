<template>
  <SimFrame :title="$t('sims.galton.title')" :hint="$t('sims.galton.hint')" @reset="clear">
    <svg viewBox="0 0 640 540" class="sim-svg">
      <path d="M270 10 L300 44 H340 L370 10" fill="none" stroke="#a9a6d6" stroke-width="2" />
      <g v-for="r in N" :key="'r' + r">
        <circle v-for="k in r" :key="k" :cx="pegX(r - 1, k - 1)" :cy="pegY(r - 1)" r="4" fill="#a9a6d6" />
      </g>
      <!-- кутийки -->
      <g v-for="k in N + 1" :key="'b' + k">
        <line :x1="binX(k - 1) - G / 2" :x2="binX(k - 1) - G / 2" :y1="BOT - 200" :y2="BOT" stroke="rgba(255,255,255,.15)" />
        <rect :x="binX(k - 1) - G / 2 + 3" :y="BOT - bh(bins[k - 1])" :width="G - 6" :height="bh(bins[k - 1])" rx="3" fill="#ff8fa0" class="bar" />
        <text :x="binX(k - 1)" :y="BOT + 18" text-anchor="middle" class="ax">{{ bins[k - 1] }}</text>
      </g>
      <path v-if="total > 0" :d="curve" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4" />
      <circle v-for="b in balls" :key="b.id" :cx="b.x" :cy="b.y" r="6" fill="#ffe7a3" />
      <text x="20" y="30" class="big">{{ total }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn unelevated rounded color="pink-3" text-color="dark" no-caps icon="sports_baseball" :label="$t('sims.galton.one')" @click="queue += 1" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="grain" :label="$t('sims.galton.many')" @click="queue += 100" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.galton.p') }} <b>{{ nf(p) }}</b></div><q-slider v-model="p" :min="0.1" :max="0.9" :step="0.05" color="pink-3" @update:model-value="clear" /></div>
        <q-toggle v-model="fast" color="accent" :label="$t('sims.galton.fast')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
let lastTick = 0

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const N = 10; const G = 40; const BOT = 520; const TOP = 70; const DY = 22
const pegX = (r, k) => 320 + (k - r / 2) * G
const pegY = r => TOP + r * DY
const binX = k => 320 + (k - N / 2) * G
const p = ref(0.5); const fast = ref(false)
const bins = ref(Array(N + 1).fill(0)); const total = ref(0); const balls = ref([]); const queue = ref(0)
const maxBin = computed(() => Math.max(10, ...bins.value))
const bh = c => (c / maxBin.value) * 190
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i; return r }
const curve = computed(() => {
  let d = ''
  for (let k = 0; k <= N; k++) { const e = total.value * C(N, k) * p.value ** k * (1 - p.value) ** (N - k); d += (d ? ' L' : 'M') + `${binX(k)},${BOT - bh(e)}` }
  return d
})
let uid = 0; let raf = 0; let last = 0; let spawnT = 0
function loop (now) {
  const dt = Math.min(50, now - (last || now)); last = now
  spawnT += dt
  const every = fast.value ? 25 : 90
  while (queue.value > 0 && spawnT > every && balls.value.length < 80) {
    spawnT -= every; queue.value--
    const path = Array.from({ length: N }, () => (Math.random() < p.value ? 1 : 0))
    const W = [[320, 30]]; let k = 0
    for (let i = 0; i < N; i++) { W.push([pegX(i, k), pegY(i) - 8]); k += path[i] }
    W.push([binX(k), BOT - 8])
    balls.value.push({ id: ++uid, path, W, t: 0, x: 320, y: 30 })
  }
  if (!queue.value) spawnT = 0
  const speed = (fast.value ? 0.012 : 0.006) * dt
  const keep = []
  for (const b of balls.value) {
    b.t += speed
    const r = Math.floor(b.t); const f = b.t - r
    if (r >= N + 1) { const k = b.path.reduce((s, v) => s + v, 0); bins.value[k]++; total.value++; if (now - lastTick > 70) { sfx('tick'); lastTick = now } continue }
    const W = b.W
    const [fromX, fromY] = W[r]; const [toX, toY] = W[r + 1]
    b.x = fromX + (toX - fromX) * f
    b.y = fromY + (toY - fromY) * f - Math.sin(f * Math.PI) * 8
    keep.push(b)
  }
  balls.value = keep
  raf = requestAnimationFrame(loop)
}
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function clear () { bins.value = Array(N + 1).fill(0); total.value = 0; balls.value = []; queue.value = 0 }
</script>

<style scoped>
.bar { transition: y .2s, height .2s; }
.ax { font-size: 12px; fill: #a9a6d6; }
.big { font-family: 'Philosopher', serif; font-size: 26px; font-weight: 700; fill: #ffe7a3; }
</style>
