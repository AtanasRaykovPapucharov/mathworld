<template>
  <SimFrame :title="$t('sims.tenFrame.title')" :hint="$t('sims.tenFrame.hint')" @reset="reset">
    <svg viewBox="0 0 640 300" class="sim-svg">
      <!-- две рамки по десет -->
      <g v-for="f in 2" :key="'f' + f" :transform="`translate(${f === 1 ? 20 : 330} 70)`">
        <rect x="-6" y="-6" width="302" height="132" rx="14" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.25)" />
        <rect v-for="k in 10" :key="k" :x="((k - 1) % 5) * 58" :y="Math.floor((k - 1) / 5) * 62" width="54" height="58" rx="8" fill="none" stroke="rgba(255,255,255,.18)" />
        <text x="145" y="-16" text-anchor="middle" class="lbl">{{ f === 1 ? '10' : '+ ' + Math.max(0, shown - 10) }}</text>
      </g>
      <!-- жетони -->
      <g v-for="i in shown" :key="'c' + i" class="tok" :class="{ gone: mode === 'sub' && i > a - b }" :style="{ transform: `translate(${pos(i - 1).x}px, ${pos(i - 1).y}px)` }">
        <circle r="22" :fill="color(i)" stroke="#141731" stroke-width="2" />
        <path v-if="mode === 'sub' && i > a - b" d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#ff6b81" stroke-width="5" stroke-linecap="round" />
      </g>
      <text x="320" y="240" text-anchor="middle" class="eq">{{ equation }}</text>
      <text v-if="split" x="320" y="276" text-anchor="middle" class="eq2">{{ split }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <q-btn-toggle v-model="mode" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ value: 'add', label: $t('sims.tenFrame.add') }, { value: 'sub', label: $t('sims.tenFrame.sub') }]" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ mode === 'add' ? $t('sims.tenFrame.yellow') : $t('sims.tenFrame.have') }} <b style="color:#f5c451">{{ a }}</b></div>
          <q-slider v-model="a" :min="mode === 'add' ? 0 : 1" :max="mode === 'add' ? 10 : 20" markers color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ mode === 'add' ? $t('sims.tenFrame.teal') : $t('sims.tenFrame.take') }} <b style="color:#3dd6c6">{{ b }}</b></div>
          <q-slider v-model="b" :min="0" :max="mode === 'add' ? 10 : a" markers color="teal" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const mode = ref('add')
const a = ref(6); const b = ref(3)
watch(mode, m => { if (m === 'sub') { a.value = 13; b.value = 5 } else { a.value = 6; b.value = 3 } })
watch(() => a.value, v => { if (mode.value === 'sub' && b.value > v) b.value = v })
watch([a, b], () => sfx('pop'))
const shown = computed(() => (mode.value === 'add' ? a.value + b.value : a.value))
const res = computed(() => (mode.value === 'add' ? a.value + b.value : a.value - b.value))
const pos = i => {
  const f = i < 10 ? 0 : 1; const k = i % 10
  return { x: (f ? 330 : 20) + (k % 5) * 58 + 27, y: 70 + Math.floor(k / 5) * 62 + 29 }
}
const color = i => (mode.value === 'add' ? (i <= a.value ? '#f5c451' : '#3dd6c6') : '#f5c451')
const equation = computed(() => (mode.value === 'add' ? `${a.value} + ${b.value} = ${res.value}` : `${a.value} − ${b.value} = ${res.value}`))
// стратегията „до десет“: 8 + 5 = 8 + 2 + 3 = 10 + 3
const split = computed(() => {
  const A = a.value; const B = b.value
  if (mode.value === 'add' && A < 10 && A + B > 10) return `${A} + ${10 - A} + ${A + B - 10} = 10 + ${A + B - 10}`
  if (mode.value === 'sub' && A > 10 && B > A - 10 && A - B < 10) return `${A} − ${A - 10} − ${B - (A - 10)} = 10 − ${B - (A - 10)}`
  return ''
})
function reset () { mode.value = 'add'; a.value = 6; b.value = 3 }
useReport('TenFrameSim', () => ({ mode: mode.value, a: a.value, b: b.value, res: res.value }))
</script>

<style scoped>
.tok { transition: transform .35s var(--ease-spring, ease), opacity .3s; }
.tok.gone { opacity: .45; }
.lbl { fill: var(--ink-soft); font-size: 16px; font-weight: 800; }
.eq { fill: #fff; font-size: 30px; font-weight: 800; font-family: 'Philosopher', serif; }
.eq2 { fill: #ffe7a3; font-size: 20px; font-weight: 700; }
</style>
