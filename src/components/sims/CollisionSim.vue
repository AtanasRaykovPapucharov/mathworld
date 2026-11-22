<template>
  <SimFrame :title="$t('sims.collision.title')" :hint="$t('sims.collision.hint')" @reset="reset">
    <svg viewBox="0 0 760 380" class="sim-svg">
      <rect x="20" y="150" width="720" height="8" rx="4" fill="#4a4f8a" />
      <g v-for="c in carts" :key="c.id" :transform="`translate(${X(c.x)}, 0)`">
        <rect :x="-c.w / 2" :y="146 - 40" :width="c.w" height="40" rx="8" :fill="c.color" stroke="#141731" stroke-width="2" />
        <text x="0" y="132" text-anchor="middle" class="m">{{ c.m }} kg</text>
        <line v-if="vec && Math.abs(c.v) > 0.01" x1="0" y1="90" :x2="c.v * 30" y2="90" :stroke="c.color" stroke-width="4" marker-end="url(#cl-ar)" />
        <text x="0" y="80" text-anchor="middle" class="v" :style="{ fill: c.color }">{{ nf(c.v) }} m/s</text>
      </g>
      <defs><marker id="cl-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff" /></marker></defs>
      <!-- импулси -->
      <g transform="translate(40, 210)">
        <text y="0" class="hdr">{{ $t('sims.collision.momentum') }} p = m·v</text>
        <g v-for="(row, ri) in pRows" :key="ri" :transform="`translate(0, ${20 + ri * 40})`">
          <text y="18" class="ax">{{ row.label }}</text>
          <line x1="340" x2="340" y1="0" y2="28" stroke="#a9a6d6" />
          <rect :x="340 + Math.min(0, row.p1) * 12" y="2" :width="Math.abs(row.p1) * 12" height="11" fill="#f5c451" />
          <rect :x="340 + Math.min(0, row.p2) * 12" y="15" :width="Math.abs(row.p2) * 12" height="11" fill="#3dd6c6" />
          <text x="680" y="18" text-anchor="end" class="sum">Σp = {{ nf(row.p1 + row.p2) }} kg·m/s</text>
        </g>
        <text y="118" class="ax">{{ $t('sims.collision.energy') }}: {{ nf(ke0) }} J → {{ nf(ke1) }} J</text>
      </g>
    </svg>
    <template #controls>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 sim-controls">
          <div class="ctl"><div class="ctl-label">m₁ <b>{{ m1 }} kg</b></div><q-slider v-model="m1" :min="1" :max="5" markers color="primary" :disable="running" @update:model-value="reset(true)" /></div>
          <div class="ctl"><div class="ctl-label">v₁ <b>{{ v1 }} m/s</b></div><q-slider v-model="v1" :min="-3" :max="3" :step="0.5" markers color="primary" :disable="running" @update:model-value="reset(true)" /></div>
        </div>
        <div class="col-12 col-sm-6 sim-controls">
          <div class="ctl"><div class="ctl-label">m₂ <b style="color:#3dd6c6">{{ m2 }} kg</b></div><q-slider v-model="m2" :min="1" :max="5" markers color="accent" :disable="running" @update:model-value="reset(true)" /></div>
          <div class="ctl"><div class="ctl-label">v₂ <b style="color:#3dd6c6">{{ v2 }} m/s</b></div><q-slider v-model="v2" :min="-3" :max="3" :step="0.5" markers color="accent" :disable="running" @update:model-value="reset(true)" /></div>
        </div>
      </div>
      <div class="sim-controls q-mt-sm">
        <q-btn-toggle v-model="kind" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :disable="running"
          :options="[{ label: $t('sims.collision.elastic'), value: 1 }, { label: $t('sims.collision.inelastic'), value: 0 }]" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="play_arrow" :label="$t('sims.collision.go')" :disable="running" @click="go" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
const vec = useVectors()

const { t, locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const X = m => 40 + m * 68
const m1 = ref(2); const m2 = ref(2); const v1 = ref(2); const v2 = ref(0); const kind = ref(1)
const running = ref(false); const after = ref(null)
const c1 = reactive({ id: 1, x: 2.5, v: 2 }); const c2 = reactive({ id: 2, x: 6.5, v: 0 })
const carts = computed(() => [{ ...c1, m: m1.value, w: 40 + m1.value * 12, color: '#f5c451' }, { ...c2, m: m2.value, w: 40 + m2.value * 12, color: '#3dd6c6' }])
const pRows = computed(() => {
  const rows = [{ label: t('sims.collision.before'), p1: m1.value * v1.value, p2: m2.value * v2.value }]
  if (after.value) rows.push({ label: t('sims.collision.after'), p1: m1.value * after.value[0], p2: m2.value * after.value[1] })
  return rows
})
const ke0 = computed(() => 0.5 * m1.value * v1.value ** 2 + 0.5 * m2.value * v2.value ** 2)
const ke1 = computed(() => (after.value ? 0.5 * m1.value * after.value[0] ** 2 + 0.5 * m2.value * after.value[1] ** 2 : ke0.value))
let raf = 0
function go () {
  reset(true); running.value = true; let last = performance.now(); let hit = false
  const step = now => {
    const dt = Math.min(0.03, (now - last) / 1000); last = now
    c1.x += c1.v * dt; c2.x += c2.v * dt
    const gap = (c2.x - c1.x) - ((40 + m1.value * 12) / 2 + (40 + m2.value * 12) / 2) / 68
    if (!hit && gap <= 0 && c1.v - c2.v > 0) {
      hit = true; sfx(kind.value ? 'pop' : 'land')
      const e = kind.value; const P = m1.value * c1.v + m2.value * c2.v; const M = m1.value + m2.value; const dv = c1.v - c2.v
      const n1 = (P - m2.value * e * dv) / M; const n2 = (P + m1.value * e * dv) / M
      c1.v = n1; c2.v = n2; after.value = [n1, n2]
    }
    if (c1.x < 0.3 || c2.x > 10.3 || c1.x > 10.3 || c2.x < 0.3) { running.value = false; return }
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function reset (keep) {
  cancelAnimationFrame(raf); running.value = false; after.value = null
  if (keep !== true) { m1.value = 2; m2.value = 2; v1.value = 2; v2.value = 0; kind.value = 1 }
  c1.x = 2.5; c2.x = 6.5; c1.v = v1.value; c2.v = v2.value
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.m { font-size: 13px; font-weight: 800; fill: #141731; }
.v { font-size: 13px; font-weight: 800; }
.hdr { font-size: 15px; font-weight: 800; }
.ax { font-size: 13px; fill: #a9a6d6; }
.sum { font-size: 14px; font-weight: 800; fill: #ffe7a3; }
</style>
