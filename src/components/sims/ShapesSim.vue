<template>
  <SimFrame :title="$t('sims.shapes.title')" :hint="$t('sims.shapes.hint')" @reset="reset">
    <svg viewBox="0 0 640 360" class="sim-svg">
      <g transform="translate(220 185)">
        <circle v-if="n === 0" r="130" :fill="fill" fill-opacity=".25" :stroke="fill" stroke-width="5" />
        <template v-else>
          <polygon :points="pts.map(p => p.join(',')).join(' ')" :fill="fill" fill-opacity=".25" stroke="none" />
          <line v-for="(p, i) in pts" :key="'s' + i" :x1="p[0]" :y1="p[1]" :x2="pts[(i + 1) % n][0]" :y2="pts[(i + 1) % n][1]"
            :stroke="i < sideStep ? '#3dd6c6' : fill" :stroke-width="i < sideStep ? 8 : 5" stroke-linecap="round" />
          <g v-for="(p, i) in pts" :key="'v' + i">
            <circle :cx="p[0]" :cy="p[1]" :r="i < vStep ? 13 : 8" :fill="i < vStep ? '#ff6b81' : '#fff'" />
            <text v-if="i < vStep" :x="p[0] * 1.2" :y="p[1] * 1.2 + 6" text-anchor="middle" class="num">{{ i + 1 }}</text>
          </g>
        </template>
      </g>
      <!-- предмети от живота -->
      <g transform="translate(470 40)">
        <text x="60" y="0" text-anchor="middle" class="lbl">{{ $t('sims.shapes.life') }}</text>
        <text x="60" y="34" text-anchor="middle" class="life">{{ $t('sims.shapes.things.' + (n === 0 ? 'c' : n)) }}</text>
      </g>
      <g transform="translate(470 120)">
        <text x="0" y="0" class="k">{{ $t('sims.shapes.sides') }}</text><text x="150" y="0" text-anchor="end" class="v">{{ n === 0 ? '0' : n }}</text>
        <text x="0" y="40" class="k">{{ $t('sims.shapes.vertices') }}</text><text x="150" y="40" text-anchor="end" class="v">{{ n === 0 ? '0' : n }}</text>
        <text x="0" y="80" class="k">{{ $t('sims.shapes.angles') }}</text><text x="150" y="80" text-anchor="end" class="v">{{ n === 0 ? '0' : n }}</text>
      </g>
      <text x="220" y="30" text-anchor="middle" class="name">{{ $t('sims.shapes.names.' + (n === 0 ? 'c' : n)) }}</text>
    </svg>
    <template #controls>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn v-for="k in [3, 4, 5, 6, 7, 8, 0]" :key="k" :unelevated="n === k" :outline="n !== k" rounded no-caps :color="n === k ? 'primary' : 'grey-5'" :text-color="n === k ? 'dark' : undefined"
          :label="$t('sims.shapes.names.' + (k === 0 ? 'c' : k))" @click="set(k)" />
      </div>
      <div class="row q-gutter-sm justify-center">
        <q-btn unelevated rounded no-caps color="secondary" icon="pin" :label="$t('sims.shapes.count')" :disable="n === 0 || busy" @click="count" />
        <q-toggle v-model="wobbly" color="accent" :label="$t('sims.shapes.wobbly')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { sleep } from 'src/composables/svg'
import { useReport } from 'src/composables/report'

const COLORS = { 0: '#f5c451', 3: '#ff8a65', 4: '#62b6ff', 5: '#9d8cff', 6: '#f5c451', 7: '#5be39b', 8: '#ff6b81' }
const n = ref(4); const wobbly = ref(false); const vStep = ref(0); const sideStep = ref(0); const busy = ref(false); const counted = ref(0)
const fill = computed(() => COLORS[n.value])
// „накриво“: върховете са разместени — фигурата пак има същия брой страни и върхове
const pts = computed(() => Array.from({ length: n.value }, (_, i) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n.value + (n.value === 4 ? Math.PI / 4 : 0)
  const r = wobbly.value ? 85 + ((i * 53) % 45) : 115
  const da = wobbly.value ? (((i * 37) % 7) - 3) * 0.05 : 0
  return [Math.round(r * Math.cos(a + da)), Math.round(r * Math.sin(a + da))]
}))
function set (k) { n.value = k; vStep.value = 0; sideStep.value = 0; sfx('pop') }
async function count () {
  busy.value = true; vStep.value = 0; sideStep.value = 0
  for (let i = 1; i <= n.value; i++) { sideStep.value = i; vStep.value = i; sfx('tick'); await sleep(450) }
  counted.value = n.value; busy.value = false; sfx('ding')
}
function reset () { set(4); wobbly.value = false }
useReport('ShapesSim', () => ({ n: n.value, counted: counted.value, wobbly: wobbly.value }))
</script>

<style scoped>
.num { fill: #ff6b81; font-size: 20px; font-weight: 900; }
.name { fill: #fff; font-size: 26px; font-weight: 800; font-family: 'Philosopher', serif; }
.lbl { fill: var(--ink-soft); font-size: 14px; }
.life { fill: #ffe7a3; font-size: 18px; font-weight: 800; }
.k { fill: var(--ink-soft); font-size: 17px; }
.v { fill: #fff; font-size: 24px; font-weight: 900; }
</style>
