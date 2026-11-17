<template>
  <SimFrame :title="$t('sims.fanal.title')" :hint="$t('sims.fanal.hint')" @reset="reset">
    <svg viewBox="0 0 760 360" class="sim-svg">
      <defs><clipPath id="fa-clip"><rect width="760" height="360" /></clipPath></defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 21" :key="'v' + k" :x1="X(k - 11)" y1="0" :x2="X(k - 11)" y2="360" /><line v-for="k in 13" :key="'h' + k" x1="0" :y1="Y(k - 7)" x2="760" :y2="Y(k - 7)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".55" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="360" stroke="#a9a6d6" stroke-opacity=".55" />
      <g clip-path="url(#fa-clip)">
        <!-- изпъкналост: фон -->
        <template v-if="showConc">
          <rect v-for="(s, i) in concav" :key="'k' + i" :x="Math.max(0, X(s.a))" y="0" :width="Math.max(0, Math.min(760, X(s.b)) - Math.max(0, X(s.a)))" height="360" :fill="s.up ? '#62b6ff' : '#ffb86b'" fill-opacity=".07" />
        </template>
        <path v-if="showD" :d="path(df)" fill="none" stroke="#9d8cff" stroke-width="2" stroke-dasharray="6 5" />
        <path v-for="(s, i) in segments" :key="'s' + i" :d="s.d" fill="none" :stroke="s.up ? '#5be39b' : '#ff6b81'" stroke-width="4" />
        <g v-for="(p, i) in points" :key="'p' + i">
          <circle :cx="X(p.x)" :cy="Y(p.y)" :r="p.t === 'zero' ? 5 : 8" :fill="COL[p.t]" stroke="#fff" stroke-width="2" />
          <text v-if="p.t !== 'zero'" :x="X(p.x)" :y="Y(p.y) + (p.t === 'min' ? 26 : -14)" text-anchor="middle" class="tk txt-halo" :style="{ fill: COL[p.t] }">{{ $t('sims.fanal.' + p.t) }}</text>
        </g>
      </g>
      <text x="20" y="28" class="lbl" style="fill:#f5c451">f(x) = {{ fStr }}</text>
      <text v-if="showD" x="20" y="50" class="lbl" style="fill:#9d8cff">f′(x) = {{ dStr }}</text>
    </svg>
    <!-- таблица на знаците -->
    <div class="sign-table q-mt-sm">
      <div class="st-row"><span class="st-h">x</span><span v-for="(c, i) in table" :key="i" class="st-c">{{ c.x }}</span></div>
      <div class="st-row"><span class="st-h">f′</span><span v-for="(c, i) in table" :key="i" class="st-c" :class="c.d === '+' ? 'up' : c.d === '−' ? 'down' : ''">{{ c.d }}</span></div>
      <div class="st-row"><span class="st-h">f</span><span v-for="(c, i) in table" :key="i" class="st-c" :class="c.f === '↗' ? 'up' : c.f === '↘' ? 'down' : 'ext'">{{ c.f }}</span></div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div v-for="k in ['a', 'b', 'c', 'd']" :key="k" class="ctl"><div class="ctl-label"><i class="sym">{{ k }}</i> <b>{{ nf(co[k]) }}</b></div><q-slider v-model="co[k]" :min="-3" :max="3" :step="0.25" color="warning" /></div>
      </div>
      <div class="row justify-center items-center q-gutter-sm q-mt-sm">
        <q-btn v-for="(p, i) in PRESETS" :key="i" dense outline rounded no-caps color="info" class="q-px-sm" :label="p.l" @click="Object.assign(co, p.c)" />
        <q-toggle v-model="showD" color="deep-purple-3" label="f′(x)" />
        <q-toggle v-model="showConc" color="info" :label="$t('sims.fanal.concavity')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v) < 1e-9 ? 0 : v)
const S = 32; const X = u => 380 + u * S; const Y = v => 180 - v * S
const COL = { max: '#ff6b81', min: '#5be39b', infl: '#62b6ff', zero: '#f5c451' }
// f(x) = a·x³ + b·x² + c·x + d
const co = reactive({ a: 0.25, b: 0, c: -3, d: 0 })
const PRESETS = [
  { l: 'x³/4 − 3x', c: { a: 0.25, b: 0, c: -3, d: 0 } },
  { l: '−x³/4 + 3x', c: { a: -0.25, b: 0, c: 3, d: 0 } },
  { l: 'x²/2 − 2', c: { a: 0, b: 0.5, c: 0, d: -2 } },
  { l: 'x³/4', c: { a: 0.25, b: 0, c: 0, d: 0 } }
]
const f = x => co.a * x ** 3 + co.b * x * x + co.c * x + co.d
const df = x => 3 * co.a * x * x + 2 * co.b * x + co.c
const d2 = x => 6 * co.a * x + 2 * co.b
const showD = ref(true); const showConc = ref(false)
function path (fn) { let d = ''; let pen = false; for (let i = 0; i <= 760; i += 2) { const x = (i - 380) / S; const y = fn(x); if (Math.abs(y) > 30) { pen = false; continue } d += `${pen ? 'L' : 'M'}${i} ${Y(y).toFixed(1)} `; pen = true } return d }
// корени на f′ (квадратно уравнение или линейно)
const crit = computed(() => {
  const A = 3 * co.a; const B = 2 * co.b; const C = co.c
  if (Math.abs(A) < 1e-9) return Math.abs(B) < 1e-9 ? [] : [-C / B]
  const D = B * B - 4 * A * C; if (D < 0) return []
  if (D < 1e-12) return [-B / (2 * A)]
  return [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].sort((p, q) => p - q)
})
const points = computed(() => {
  const out = []
  for (const x of crit.value) {
    const l = df(x - 1e-3); const r = df(x + 1e-3)
    if (l > 0 && r < 0) out.push({ x, y: f(x), t: 'max' }); else if (l < 0 && r > 0) out.push({ x, y: f(x), t: 'min' })
  }
  if (Math.abs(co.a) > 1e-9) { const xi = -co.b / (3 * co.a); out.push({ x: xi, y: f(xi), t: 'infl' }) }
  // нули на f, сканиране със смяна на знака
  for (let i = 0; i < 480; i++) { const x1 = -12 + i * 0.05; const x2 = x1 + 0.05; if (f(x1) === 0 || f(x1) * f(x2) < 0) { let lo = x1; let hi = x2; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m } out.push({ x: (lo + hi) / 2, y: 0, t: 'zero' }) } }
  return out
})
const segments = computed(() => {
  const segs = []; let cur = null
  for (let i = 0; i <= 760; i += 2) {
    const x = (i - 380) / S; const y = f(x); if (Math.abs(y) > 30) { cur = null; continue }
    const up = df(x) >= 0
    if (!cur || cur.up !== up) { if (cur) cur.d += ` L${i} ${Y(y).toFixed(1)}`; cur = { up, d: `M${i} ${Y(y).toFixed(1)}` }; segs.push(cur) } else cur.d += ` L${i} ${Y(y).toFixed(1)}`
  }
  return segs
})
const concav = computed(() => {
  if (Math.abs(co.a) < 1e-9) return [{ a: -12, b: 12, up: co.b >= 0 }]
  const xi = -co.b / (3 * co.a)
  return [{ a: -12, b: xi, up: d2(xi - 1) > 0 }, { a: xi, b: 12, up: d2(xi + 1) > 0 }]
})
const table = computed(() => {
  const cs = crit.value.filter(x => points.value.some(p => (p.t === 'max' || p.t === 'min') && Math.abs(p.x - x) < 1e-9))
  const cells = []; const edges = [-Infinity, ...cs, Infinity]
  for (let i = 0; i < edges.length - 1; i++) {
    const mid = Number.isFinite(edges[i]) && Number.isFinite(edges[i + 1]) ? (edges[i] + edges[i + 1]) / 2 : Number.isFinite(edges[i]) ? edges[i] + 1 : Number.isFinite(edges[i + 1]) ? edges[i + 1] - 1 : 0
    const s = df(mid)
    cells.push({ x: '', d: Math.abs(s) < 1e-9 ? '0' : s > 0 ? '+' : '−', f: Math.abs(s) < 1e-9 ? '→' : s > 0 ? '↗' : '↘' })
    if (i < cs.length) { const p = points.value.find(q => Math.abs(q.x - cs[i]) < 1e-9); cells.push({ x: nf(cs[i]), d: '0', f: p.t === 'max' ? 'max' : 'min' }) }
  }
  return [{ x: '−∞', d: '', f: '' }, ...cells, { x: '+∞', d: '', f: '' }]
})
const term = (v, s, first) => { if (Math.abs(v) < 1e-9) return ''; const sign = v < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '; const n = Math.abs(v); return sign + (n === 1 && s ? '' : nf(n)) + s }
function poly (cs) { let out = ''; for (const [v, s] of cs) { const t = term(v, s, out === ''); out += t } return out || '0' }
const fStr = computed(() => poly([[co.a, 'x³'], [co.b, 'x²'], [co.c, 'x'], [co.d, '']]))
const dStr = computed(() => poly([[3 * co.a, 'x²'], [2 * co.b, 'x'], [co.c, '']]))
function reset () { Object.assign(co, { a: 0.25, b: 0, c: -3, d: 0 }); showD.value = true; showConc.value = false }
</script>

<style scoped>
.lbl { font-size: 15px; font-weight: 800; } .tk { font-size: 12px; font-weight: 800; }
.sign-table { display: flex; flex-direction: column; gap: 2px; max-width: 100%; overflow-x: auto; padding: 8px 10px; border-radius: 12px; background: rgba(255,255,255,.03); border: 1px solid var(--line); }
.st-row { display: flex; gap: 2px; }
.st-h { width: 34px; flex: none; font-weight: 800; color: var(--gold-hi); font-style: italic; }
.st-c { flex: 1; min-width: 52px; text-align: center; font-weight: 700; color: var(--ink-soft); }
.st-c.up { color: #5be39b; } .st-c.down { color: #ff6b81; } .st-c.ext { color: var(--gold-hi); }
</style>
