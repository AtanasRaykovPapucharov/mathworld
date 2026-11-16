<template>
  <SimFrame :title="$t('sims.units.title')" :hint="$t('sims.units.hint')" @reset="reset">
    <svg viewBox="0 0 680 330" class="sim-svg">
      <!-- стълбата на мерките -->
      <g transform="translate(30 40)">
        <text x="0" y="-12" class="lbl">{{ $t('sims.units.ladder') }}</text>
        <g v-for="(u, i) in ladder" :key="u.u" :transform="`translate(${i * 70} ${i * 52})`">
          <rect width="96" height="42" rx="10" :fill="u.u === pair.big || u.u === pair.small ? '#f5c451' : '#2a2e5c'" />
          <text x="48" y="28" text-anchor="middle" class="u" :style="{ fill: u.u === pair.big || u.u === pair.small ? '#141731' : '#fff' }">{{ $t('sims.units.u.' + u.u) }}</text>
          <text v-if="i < ladder.length - 1" x="104" y="44" class="mul">× {{ ladder[i + 1].f }}</text>
        </g>
      </g>
      <!-- лента: големите мерки са цели блокове, малките — парченца -->
      <g transform="translate(330 70)">
        <text x="0" y="-12" class="lbl">{{ $t('sims.units.bar') }}</text>
        <rect v-for="i in big" :key="'b' + i" :x="0" :y="(i - 1) * 26" :width="300" height="20" rx="5" fill="#f5c451" />
        <rect :x="0" :y="big * 26" :width="(300 * small) / pair.f" height="20" rx="5" fill="#3dd6c6" />
        <text :x="Math.max(8, (300 * small) / pair.f + 8)" :y="big * 26 + 15" class="part">{{ small }} {{ $t('sims.units.u.' + pair.small) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <q-btn-toggle v-model="pi" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="PAIRS.map((p, i) => ({ value: i, label: `${$t('sims.units.u.' + p.big)} → ${$t('sims.units.u.' + p.small)}` }))" />
      </div>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.35rem">
          <b style="color:#f5c451">{{ big }} {{ $t('sims.units.u.' + pair.big) }}</b> <b style="color:#3dd6c6">{{ small }} {{ $t('sims.units.u.' + pair.small) }}</b>
          = {{ big }} · {{ pair.f }} + {{ small }} = <b class="text-positive">{{ big * pair.f + small }} {{ $t('sims.units.u.' + pair.small) }}</b>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.units.u.' + pair.big) }} <b>{{ big }}</b></div><q-slider v-model="big" :min="0" :max="8" markers color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.units.u.' + pair.small) }} <b>{{ small }}</b></div><q-slider v-model="small" :min="0" :max="pair.f - pair.stepS" :step="pair.stepS" color="teal" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// двойки мерки: голяма → малка, с колко се умножава
const PAIRS = [
  { q: 'len', big: 'km', small: 'm', f: 1000, stepS: 50 },
  { q: 'len', big: 'm', small: 'cm', f: 100, stepS: 5 },
  { q: 'mass', big: 'kg', small: 'g', f: 1000, stepS: 50 },
  { q: 'time', big: 'h', small: 'min', f: 60, stepS: 5 }
]
const LADDERS = {
  len: [{ u: 'km', f: 1 }, { u: 'm', f: 1000 }, { u: 'cm', f: 100 }, { u: 'mm', f: 10 }],
  mass: [{ u: 't', f: 1 }, { u: 'kg', f: 1000 }, { u: 'g', f: 1000 }],
  time: [{ u: 'd', f: 1 }, { u: 'h', f: 24 }, { u: 'min', f: 60 }, { u: 's', f: 60 }]
}
const pi = ref(1); const big = ref(2); const small = ref(35)
const pair = computed(() => PAIRS[pi.value])
const ladder = computed(() => LADDERS[pair.value.q])
watch(pi, () => { big.value = 1; small.value = 0 })
function reset () { pi.value = 1; big.value = 2; small.value = 35 }
useReport('UnitsSim', () => ({ big: pair.value.big, small: pair.value.small, B: big.value, S: small.value, total: big.value * pair.value.f + small.value }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 14px; }
.u { font-size: 18px; font-weight: 900; }
.mul { fill: #3dd6c6; font-size: 14px; font-weight: 800; }
.part { fill: #3dd6c6; font-size: 13px; font-weight: 800; }
</style>
