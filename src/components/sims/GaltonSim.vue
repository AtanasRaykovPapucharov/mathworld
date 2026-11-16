<template>
  <SimFrame :title="$t('sims.galton.title')" :hint="$t('sims.galton.hint')" @reset="clear">
    <svg viewBox="0 0 640 540" class="sim-svg">
      <path d="M270 10 L300 44 H340 L370 10" fill="none" stroke="#a9a6d6" stroke-width="2" />
      <g v-for="r in N" :key="'r' + r">
        <circle v-for="k in r" :key="k" :cx="pegX(r - 1, k - 1)" :cy="pegY(r - 1)" r="4" fill="#a9a6d6" />
      </g>
      <!-- кутийки -->
      <!-- нормалната крива: площта между k − ½ и k + ½ -->
      <path v-if="showNormal" :d="areaPath" fill="#62b6ff" fill-opacity=".28" />
      <g v-for="k in N + 1" :key="'b' + k" style="cursor: pointer" @click="sel = k - 1">
        <rect :x="binX(k - 1) - G / 2" :y="BOT - 200" :width="G" height="200" fill="transparent" />
        <line :x1="binX(k - 1) - G / 2" :x2="binX(k - 1) - G / 2" :y1="BOT - 200" :y2="BOT" stroke="rgba(255,255,255,.15)" />
        <rect :x="binX(k - 1) - G / 2 + 3" :y="BOT - bh(bins[k - 1])" :width="G - 6" :height="bh(bins[k - 1])" rx="3" :fill="sel === k - 1 ? '#f5c451' : '#ff8fa0'" class="bar" />
        <text v-if="bins[k - 1]" :x="binX(k - 1)" :y="BOT - bh(bins[k - 1]) - 5" text-anchor="middle" class="cnt">{{ bins[k - 1] }}</text>
        <text :x="binX(k - 1)" :y="BOT + 18" text-anchor="middle" class="ax" :style="sel === k - 1 ? 'fill:#f5c451;font-weight:800' : ''">{{ k - 1 }}</text>
      </g>
      <path v-if="total > 0 && showBinom" :d="curve" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 5" />
      <g v-if="total > 0 && showBinom"><circle v-for="(pt, i) in binomPts" :key="'bp' + i" :cx="pt[0]" :cy="pt[1]" r="4.5" fill="#fff" /></g>
      <path v-if="showNormal" :d="normalPath" fill="none" stroke="#62b6ff" stroke-width="3" />
      <circle v-for="b in balls" :key="b.id" :cx="b.x" :cy="b.y" r="6" fill="#ffe7a3" />
      <text x="20" y="30" class="big">{{ total }}</text>
    </svg>
    <template #controls>
      <!-- най-важното: дискретно срещу непрекъснато -->
      <div class="dc-grid q-mb-md">
        <div class="dc dc-d">
          <div class="dc-t"><span class="sw sw-d" />{{ $t('sims.galton.dTitle') }}</div>
          <p>{{ $t('sims.galton.dText') }}</p>
          <div class="formula dc-f">P(X = {{ sel }}) = C({{ N }}, {{ sel }})·p<sup>{{ sel }}</sup>·(1 − p)<sup>{{ N - sel }}</sup> = <b>{{ nf3(pk) }}</b></div>
        </div>
        <div class="dc dc-c">
          <div class="dc-t"><span class="sw sw-c" />{{ $t('sims.galton.cTitle') }}</div>
          <p>{{ $t('sims.galton.cText') }}</p>
          <div class="formula dc-f">P({{ nf(sel - 0.5) }} &lt; X &lt; {{ nf(sel + 0.5) }}) ≈ <b>{{ nf3(area) }}</b> &nbsp; · &nbsp; P(X = {{ sel }}{{ dec }}000…) = <b>0</b></div>
        </div>
      </div>
      <div class="text-soft text-center q-mb-md">{{ $t('sims.galton.click') }}</div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="pink-3" text-color="dark" no-caps icon="sports_baseball" :label="$t('sims.galton.one')" @click="queue += 1" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="grain" :label="$t('sims.galton.many')" @click="queue += 100" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.galton.p') }} <b>{{ nf(p) }}</b></div><q-slider v-model="p" :min="0.1" :max="0.9" :step="0.05" color="pink-3" @update:model-value="clear" /></div>
        <q-toggle v-model="fast" color="accent" :label="$t('sims.galton.fast')" />
        <q-toggle v-model="showBinom" color="grey-3" :label="$t('sims.galton.binom')" />
        <q-toggle v-model="showNormal" color="info" :label="$t('sims.galton.normal')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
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
const dec = computed(() => nf(1.5).charAt(1)) // десетичен знак според езика
const sel = ref(5); const showNormal = ref(true); const showBinom = ref(true)
const nf3 = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i; return r }
const curve = computed(() => {
  let d = ''
  for (let k = 0; k <= N; k++) { const e = total.value * C(N, k) * p.value ** k * (1 - p.value) ** (N - k); d += (d ? ' L' : 'M') + `${binX(k)},${BOT - bh(e)}` }
  return d
})
const binomPts = computed(() => Array.from({ length: N + 1 }, (_, k) => [binX(k), BOT - bh(total.value * C(N, k) * p.value ** k * (1 - p.value) ** (N - k))]))
// нормално приближение: μ = Np, σ = √(Np(1 − p)); височината е мащабирана като стълбчетата (× брой топчета)
const mu = computed(() => N * p.value); const sigma = computed(() => Math.sqrt(N * p.value * (1 - p.value)))
const pdf = x => Math.exp(-((x - mu.value) ** 2) / (2 * sigma.value ** 2)) / (sigma.value * Math.sqrt(2 * Math.PI))
const scale = () => Math.max(total.value, 1)
const xPx = x => 320 + (x - N / 2) * G
const normalPath = computed(() => { let d = ''; for (let i = 0; i <= 220; i++) { const x = -0.5 + (i / 220) * (N + 1); d += (i ? ' L' : 'M') + `${xPx(x).toFixed(1)},${(BOT - bh(scale() * pdf(x))).toFixed(1)}` } return d })
const areaPath = computed(() => { const a = sel.value - 0.5; const b = sel.value + 0.5; let d = `M${xPx(a)},${BOT}`; for (let i = 0; i <= 30; i++) { const x = a + (i / 30) * (b - a); d += ` L${xPx(x).toFixed(1)},${(BOT - bh(scale() * pdf(x))).toFixed(1)}` } return d + ` L${xPx(b)},${BOT} Z` })
// erf (приближение на Абрамовиц–Стегун) → площ под нормалната крива
const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)) }
const Phi = x => 0.5 * (1 + erf((x - mu.value) / (sigma.value * Math.SQRT2)))
const pk = computed(() => C(N, sel.value) * p.value ** sel.value * (1 - p.value) ** (N - sel.value))
const area = computed(() => Phi(sel.value + 0.5) - Phi(sel.value - 0.5))
useReport('GaltonSim', () => ({ total: total.value, p: p.value, sel: sel.value }))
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

.cnt { font-size: 10px; fill: #a9a6d6; }
.dc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dc { padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.03); }
.dc-d { border: 1px solid rgba(255,143,160,.4); } .dc-c { border: 1px solid rgba(98,182,255,.4); }
.dc-t { font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
.dc p { margin: 0 0 8px; color: var(--ink-soft); font-size: .92rem; line-height: 1.45; }
.dc-f { font-size: .98rem; white-space: normal; }
.sw { display: inline-block; width: 16px; height: 12px; border-radius: 3px; }
.sw-d { background: #ff8fa0; } .sw-c { background: linear-gradient(90deg, transparent, #62b6ff, transparent); border-bottom: 3px solid #62b6ff; }
@media (max-width: 700px) { .dc-grid { grid-template-columns: 1fr; } }
</style>
