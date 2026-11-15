<template>
  <SimFrame :title="$t('sims.division.title')" :hint="$t('sims.division.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <rect x="150" y="14" width="460" height="128" rx="18" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.1)" />
      <text x="380" y="160" text-anchor="middle" class="note">{{ $t('sims.division.pile') }}</text>
      <g v-for="j in k" :key="'bag' + j">
        <path :d="bagPath(bagX(j - 1))" fill="rgba(124,108,242,.18)" stroke="#9d8cff" stroke-width="2" />
        <text :x="bagX(j - 1)" y="392" text-anchor="middle" class="bagn">{{ countIn(j - 1) }}</text>
      </g>
      <g v-for="i in n" :key="'c' + i" class="candy" :class="{ rest: done && i - 1 >= k * q }" :style="{ transform: `translate(${pos(i - 1).x}px, ${pos(i - 1).y}px)` }">
        <ellipse rx="11" ry="8" :fill="COLORS[(i - 1) % COLORS.length]" />
        <path d="M-11 0 l-6 -5 v10 z M11 0 l6 -5 v10 z" :fill="COLORS[(i - 1) % COLORS.length]" opacity=".8" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.4rem">
          {{ n }} = {{ k }} · <span class="text-positive">{{ done ? q : '?' }}</span> + <span style="color:#ff8fa0">{{ done ? r : '?' }}</span>
          <span class="text-faint q-ml-md" style="font-size:1rem">({{ $t('sims.division.rest') }} {{ done ? r : '?' }} &lt; {{ k }})</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.division.candies') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="1" :max="30" color="primary" :disable="busy" @update:model-value="undeal" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.division.bags') }} <b style="color:#9d8cff">{{ k }}</b></div><q-slider v-model="k" :min="2" :max="7" markers color="secondary" :disable="busy" @update:model-value="undeal" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="redeem" :label="$t('sims.division.deal')" :disable="busy" @click="deal" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep } from 'src/composables/svg'

const COLORS = ['#ff6b81', '#f5c451', '#3dd6c6', '#62b6ff', '#5be39b', '#ffb86b']
const n = ref(17); const k = ref(5); const dealt = ref(0); const busy = ref(false); const done = ref(false)
const q = computed(() => Math.floor(n.value / k.value))
const r = computed(() => n.value % k.value)
const bagX = j => 760 * (j + 0.5) / k.value
const bagPath = x => `M${x - 46} 236 Q${x - 52} 380 ${x} 380 Q${x + 52} 380 ${x + 46} 236 Z`
const countIn = j => Math.max(0, Math.min(q.value, Math.ceil((dealt.value - j) / k.value)))

function pos (i) {
  if (i < dealt.value) {
    const j = i % k.value; const s = Math.floor(i / k.value)
    return { x: bagX(j) - 24 + (s % 3) * 24, y: 360 - Math.floor(s / 3) * 22 }
  }
  return { x: 182 + (i % 10) * 44, y: 44 + Math.floor(i / 10) * 36 }
}
function undeal () { dealt.value = 0; done.value = false }
async function deal () {
  undeal(); busy.value = true
  const total = k.value * q.value; const dt = Math.min(160, 2600 / Math.max(1, total))
  for (let i = 1; i <= total; i++) { dealt.value = i; await sleep(dt) }
  done.value = true; busy.value = false
}
function reset () { n.value = 17; k.value = 5; undeal() }
</script>

<style scoped>
.candy { transition: transform .45s var(--ease-spring); }
.candy.rest { animation: glow 1s ease-in-out infinite alternate; }
.note { font-size: 13px; fill: #6f6ca3; letter-spacing: .08em; text-transform: uppercase; font-weight: 800; }
.bagn { font-size: 15px; font-weight: 800; fill: #d4ccff; }
@keyframes glow { from { filter: drop-shadow(0 0 0 #ff6b81) } to { filter: drop-shadow(0 0 8px #ff6b81) } }
</style>
