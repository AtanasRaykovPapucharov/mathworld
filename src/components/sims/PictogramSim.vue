<template>
  <SimFrame :title="$t('sims.pictogram.title')" :hint="$t('sims.pictogram.hint')" @reset="reset">
    <svg viewBox="0 0 680 340" class="sim-svg">
      <!-- пиктограма -->
      <g transform="translate(20 30)">
        <text x="0" y="-8" class="lbl">{{ $t('sims.pictogram.picto') }} · {{ $t('sims.pictogram.key', { n: scale }) }}</text>
        <g v-for="(f, r) in FRUITS" :key="f.k" :transform="`translate(0 ${20 + r * 64})`">
          <text x="0" y="28" class="fname">{{ $t('sims.pictogram.fruits.' + f.k) }}</text>
          <g v-for="i in icons(r)" :key="i" :transform="`translate(${92 + (i - 1) * 30} 20)`">
            <path v-if="half(r, i)" d="M0 -12 A12 12 0 0 0 0 12 Z" :fill="f.c" stroke="#141731" stroke-width="1.5" />
            <g v-else>
              <circle r="12" :fill="f.c" stroke="#141731" stroke-width="1.5" />
              <path d="M0 -12 q3 -6 7 -7" stroke="#5be39b" stroke-width="3" fill="none" />
            </g>
          </g>
        </g>
      </g>
      <!-- стълбчеста диаграма -->
      <g transform="translate(470 30)">
        <text x="0" y="-8" class="lbl">{{ $t('sims.pictogram.bars') }}</text>
        <line v-for="k in 6" :key="'g' + k" x1="0" :x2="190" :y1="270 - (k - 1) * 50" :y2="270 - (k - 1) * 50" stroke="rgba(255,255,255,.08)" />
        <text v-for="k in 6" :key="'t' + k" x="-6" :y="274 - (k - 1) * 50" text-anchor="end" class="ax">{{ (k - 1) * 4 }}</text>
        <g v-for="(f, r) in FRUITS" :key="'b' + f.k">
          <rect :x="10 + r * 46" :y="270 - votes[r] * 12.5" width="34" :height="votes[r] * 12.5" rx="5" :fill="f.c" class="bar" />
          <text :x="27 + r * 46" :y="262 - votes[r] * 12.5" text-anchor="middle" class="bv">{{ votes[r] }}</text>
        </g>
      </g>
    </svg>
    <template #controls>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <div v-for="(f, r) in FRUITS" :key="f.k" class="vote row items-center no-wrap">
          <q-btn flat round dense icon="remove" :disable="!votes[r]" @click="vote(r, -1)" />
          <span class="dot" :style="{ background: f.c }" /><b class="q-mx-xs">{{ votes[r] }}</b>
          <q-btn flat round dense icon="add" :disable="votes[r] >= 20" @click="vote(r, 1)" />
        </div>
      </div>
      <div class="row q-gutter-md justify-center items-center">
        <q-btn-toggle v-model="scale" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ value: 1, label: '1 = 1' }, { value: 2, label: '1 = 2' }, { value: 5, label: '1 = 5' }]" />
        <div class="readout">{{ $t('sims.pictogram.total') }}: <b>{{ sum }}</b> · {{ $t('sims.pictogram.most') }}: <b>{{ most }}</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const FRUITS = [{ k: 'apple', c: '#ff6b81' }, { k: 'banana', c: '#f5c451' }, { k: 'pear', c: '#9ccc65' }, { k: 'plum', c: '#9d8cff' }]
const { t } = useI18n()
const votes = ref([6, 4, 2, 5]); const scale = ref(1)
const icons = r => Math.ceil(votes.value[r] / scale.value)
const half = (r, i) => scale.value === 2 && i === icons(r) && votes.value[r] % 2 === 1
const sum = computed(() => votes.value.reduce((a, b) => a + b, 0))
const most = computed(() => {
  const m = Math.max(...votes.value)
  return FRUITS.filter((_, r) => votes.value[r] === m).map(f => t('sims.pictogram.fruits.' + f.k)).join(', ')
})
function vote (r, d) { const v = [...votes.value]; v[r] = Math.max(0, Math.min(20, v[r] + d)); votes.value = v; sfx(d > 0 ? 'pop' : 'click') }
function reset () { votes.value = [6, 4, 2, 5]; scale.value = 1 }
useReport('PictogramSim', () => ({ votes: [...votes.value], scale: scale.value, sum: sum.value }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 14px; }
.fname { fill: #fff; font-size: 16px; font-weight: 800; }
.ax { fill: var(--ink-faint); font-size: 12px; }
.bar { transition: y .35s, height .35s; }
.bv { fill: #fff; font-size: 13px; font-weight: 800; }
.vote { background: rgba(255,255,255,.04); border-radius: 999px; padding: 0 4px; }
.dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
</style>
