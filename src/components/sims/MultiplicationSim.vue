<template>
  <SimFrame :title="$t('sims.multiply.title')" :hint="$t('sims.multiply.hint')" @reset="reset">
    <svg viewBox="0 0 560 520" class="sim-svg">
      <g class="field" :style="{ transform: rotated ? 'rotate(90deg)' : 'none' }" style="transform-origin: 270px 260px">
        <rect :x="X0 - 10" :y="Y0 - 10" :width="b * C + 20" :height="a * C + 20" rx="14" fill="rgba(91,227,155,.07)" stroke="#5be39b" stroke-opacity=".5" stroke-dasharray="6 5" />
        <g v-for="i in a * b" :key="`${a}x${b}-${i}`" class="tree" :style="{ animationDelay: (i - 1) * Math.min(30, 900 / (a * b)) + 'ms' }">
          <circle :cx="X0 + ((i - 1) % b) * C + C / 2" :cy="Y0 + Math.floor((i - 1) / b) * C + C / 2" r="14" fill="#5be39b" />
          <circle :cx="X0 + ((i - 1) % b) * C + C / 2 - 4" :cy="Y0 + Math.floor((i - 1) / b) * C + C / 2 - 4" r="4" fill="#ff6b81" />
        </g>
        <g v-if="rowsOn">
          <text v-for="r in a" :key="'r' + r" :x="X0 + b * C + 22" :y="Y0 + (r - 0.5) * C + 6" class="cnt" :style="{ animationDelay: r * 0.12 + 's' }">{{ r * b }}</text>
        </g>
        <text :x="X0 + (b * C) / 2" :y="Y0 - 20" text-anchor="middle" class="dim" style="fill:#f5c451">{{ b }}</text>
        <text :x="X0 - 22" :y="Y0 + (a * C) / 2 + 7" text-anchor="middle" class="dim" style="fill:#62b6ff">{{ a }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.6rem">
          <template v-if="!rotated"><span style="color:#62b6ff">{{ a }}</span> × <span style="color:#f5c451">{{ b }}</span></template>
          <template v-else><span style="color:#f5c451">{{ b }}</span> × <span style="color:#62b6ff">{{ a }}</span></template>
          = <span class="text-positive">{{ a * b }}</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.multiply.rows') }} <b style="color:#62b6ff">{{ a }}</b></div><q-slider v-model="a" :min="1" :max="10" markers color="info" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.multiply.cols') }} <b>{{ b }}</b></div><q-slider v-model="b" :min="1" :max="10" markers color="primary" /></div>
        <q-toggle v-model="rowsOn" color="positive" :label="$t('sims.multiply.skip')" />
        <q-btn unelevated rounded color="secondary" no-caps icon="rotate_90_degrees_cw" :label="$t('sims.multiply.rotate')" @click="rotated = !rotated" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
const C = 40
const a = ref(3); const b = ref(4); const rotated = ref(false); const rowsOn = ref(true)
const X0 = computed(() => 270 - (b.value * C) / 2)
const Y0 = computed(() => 260 - (a.value * C) / 2)
function reset () { a.value = 3; b.value = 4; rotated.value = false; rowsOn.value = true }
</script>

<style scoped>
.field { transition: transform 1s var(--ease-spring); }
.tree { animation: popIn .45s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
.cnt { font-size: 15px; font-weight: 800; fill: #5be39b; animation: fadeIn .4s both; }
.dim { font-family: 'Philosopher', serif; font-size: 24px; font-weight: 700; }
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
</style>
