<template>
  <SimFrame :title="$t('sims.system.title')" :hint="$t('sims.system.hint')" @reset="reset">
    <div class="row">
      <div class="col-12 col-sm-8">
        <svg viewBox="0 0 520 520" class="sim-svg">
          <defs><clipPath id="sys-clip"><rect width="520" height="520" /></clipPath></defs>
          <CoordGrid />
          <g clip-path="url(#sys-clip)">
            <line v-for="(l, i) in lines" :key="i" :x1="px(-9)" :y1="py(l.k * -9 + l.b)" :x2="px(9)" :y2="py(l.k * 9 + l.b)" :stroke="l.c" stroke-width="5" stroke-linecap="round" :style="{ filter: `drop-shadow(0 0 5px ${l.c})` }" />
            <g v-if="sol.kind === 'one' && Math.abs(sol.x) < 6.5 && Math.abs(sol.y) < 6.5" :key="`${sol.x}-${sol.y}`">
              <circle :cx="px(sol.x)" :cy="py(sol.y)" r="16" fill="#fff" opacity=".2" class="pulse" />
              <circle :cx="px(sol.x)" :cy="py(sol.y)" r="8" fill="#fff" />
              <path :d="`M${px(sol.x)},${py(0)} V${py(sol.y)} H${px(0)}`" fill="none" stroke="#fff" stroke-dasharray="5 5" stroke-opacity=".5" />
            </g>
          </g>
        </svg>
      </div>
      <div class="col-12 col-sm-4 q-pa-md column q-gutter-md">
        <div class="formula" style="color:#f5c451">y = {{ lin(L1.k, L1.b) }}</div>
        <div class="formula" style="color:#3dd6c6">y = {{ lin(L2.k, L2.b) }}</div>
        <q-separator dark />
        <div class="result" :class="sol.kind">
          <template v-if="sol.kind === 'one'"><div class="text-overline">{{ $t('sims.system.one') }}</div><div class="formula">x = {{ nf(sol.x) }}, y = {{ nf(sol.y) }}</div></template>
          <template v-else-if="sol.kind === 'none'"><div class="text-overline">{{ $t('sims.system.none') }}</div><div class="text-soft">{{ $t('sims.system.parallel') }}</div></template>
          <template v-else><div class="text-overline">{{ $t('sims.system.inf') }}</div><div class="text-soft">{{ $t('sims.system.same') }}</div></template>
        </div>
      </div>
    </div>
    <template #controls>
      <div class="row q-col-gutter-lg">
        <div v-for="(L, i) in [L1, L2]" :key="i" class="col-12 col-sm-6">
          <div class="sim-controls">
            <div class="ctl"><div class="ctl-label">k{{ i + 1 }} <b :style="{ color: i ? '#3dd6c6' : '#f5c451' }">{{ nf(L.k) }}</b></div><q-slider v-model="L.k" :min="-3" :max="3" :step="0.5" markers :color="i ? 'accent' : 'primary'" /></div>
            <div class="ctl"><div class="ctl-label">b{{ i + 1 }} <b :style="{ color: i ? '#3dd6c6' : '#f5c451' }">{{ nf(L.b) }}</b></div><q-slider v-model="L.b" :min="-5" :max="5" markers :color="i ? 'accent' : 'primary'" /></div>
          </div>
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import CoordGrid from 'components/ui/CoordGrid.vue'

const { locale } = useI18n()
const nf = v => { const s = new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v)); return (v < -1e-9 ? '−' : '') + s }
const U = 520 / 13
const px = x => 260 + x * U
const py = y => 260 - y * U
const L1 = reactive({ k: 1, b: 1 }); const L2 = reactive({ k: -0.5, b: 4 })
const lines = computed(() => [{ ...L1, c: '#f5c451' }, { ...L2, c: '#3dd6c6' }])
const lin = (k, b) => `${k === 0 ? '' : k === 1 ? 'x' : k === -1 ? '−x' : nf(k) + 'x'}${k === 0 ? nf(b) : b > 0 ? ' + ' + nf(b) : b < 0 ? ' − ' + nf(-b) : ''}`
const sol = computed(() => {
  if (L1.k === L2.k) return { kind: L1.b === L2.b ? 'inf' : 'none' }
  const x = (L2.b - L1.b) / (L1.k - L2.k)
  return { kind: 'one', x, y: L1.k * x + L1.b }
})
function reset () { Object.assign(L1, { k: 1, b: 1 }); Object.assign(L2, { k: -0.5, b: 4 }) }
</script>

<style scoped>
.pulse { animation: pulse 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes pulse { 0%,100% { transform: scale(1); opacity: .25 } 50% { transform: scale(1.6); opacity: .05 } }
.result { padding: 12px; border-radius: 12px; background: rgba(255,255,255,.04); }
.result.one { border-left: 3px solid #5be39b; } .result.none { border-left: 3px solid #ff6b81; } .result.inf { border-left: 3px solid #62b6ff; }
</style>
