<template>
  <SimFrame :title="$t('sims.numberLine.title')" :hint="$t('sims.numberLine.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 900 250" class="sim-svg">
      <defs>
        <radialGradient id="nl-orb" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffdf0" /><stop offset=".5" stop-color="#f5c451" /><stop offset="1" stop-color="#f5c451" stop-opacity=".2" /></radialGradient>
      </defs>
      <!-- полета: отрицателни / положителни -->
      <rect :x="X(-12) - 14" y="150" :width="X(0) - X(-12) + 14" height="44" rx="10" fill="#ff6b81" opacity=".07" />
      <rect :x="X(0)" y="150" :width="X(12) - X(0) + 14" height="44" rx="10" fill="#62b6ff" opacity=".07" />
      <text :x="X(-12)" y="232" class="side" fill="#ff8fa0">← {{ $t('sims.numberLine.less') }}</text>
      <text :x="X(12)" y="232" class="side" text-anchor="end" fill="#8fc8ff">{{ $t('sims.numberLine.more') }} →</text>

      <line :x1="X(-12) - 16" y1="172" :x2="X(12) + 16" y2="172" stroke="#a9a6d6" stroke-width="3" stroke-linecap="round" />
      <g v-for="n in ticks" :key="n">
        <line :x1="X(n)" :x2="X(n)" :y1="n === 0 ? 160 : 165" :y2="n === 0 ? 184 : 179" :stroke="n === 0 ? '#fff' : '#a9a6d6'" :stroke-width="n === 0 ? 3 : 2" />
        <text :x="X(n)" y="208" text-anchor="middle" class="tick" :class="{ start: n === start && !moving, end: landed && n === result, zero: n === 0 }">{{ fmt(n) }}</text>
      </g>

      <!-- следа на скока -->
      <polyline v-if="trail.length > 1" :points="trail.map(p => p.join(',')).join(' ')" fill="none" :stroke="jump < 0 ? '#ff6b81' : '#3dd6c6'" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" />
      <g v-if="landed && jump !== 0" class="pop-in">
        <rect :x="(X(start) + X(result)) / 2 - 32" :y="172 - arcH - 40" width="64" height="30" rx="15" :fill="jump < 0 ? '#ff6b81' : '#3dd6c6'" />
        <text :x="(X(start) + X(result)) / 2" :y="172 - arcH - 19" text-anchor="middle" class="lbl" fill="#141731" style="fill:#141731">{{ signed(jump) }}</text>
      </g>

      <!-- Нула -->
      <g :transform="`translate(${orb.x}, ${orb.y})`">
        <ellipse :rx="14 - Math.min(10, (172 - 24 - orb.y) / 8)" ry="4" :cy="172 - orb.y - 2" fill="#000" opacity=".3" />
        <circle r="24" fill="#f5c451" opacity=".15" />
        <circle r="17" fill="url(#nl-orb)" />
        <ellipse cx="-5" cy="-2" rx="2.2" ry="3" fill="#141731" /><ellipse cx="5" cy="-2" rx="2.2" ry="3" fill="#141731" />
        <path d="M-5 6 Q0 10 5 6" stroke="#141731" stroke-width="2" fill="none" stroke-linecap="round" />
      </g>
    </svg>

    <template #controls>
      <div class="sim-controls">
        <div class="ctl">
          <div class="ctl-label">{{ $t('sims.numberLine.start') }} <b>{{ fmt(start) }}</b></div>
          <q-slider v-model="start" :min="-8" :max="8" color="primary" markers :disable="moving" @update:model-value="settle" />
        </div>
        <div class="ctl">
          <div class="ctl-label">{{ $t('sims.numberLine.jump') }} <b :style="{ color: jump < 0 ? '#ff6b81' : '#3dd6c6' }">{{ signed(jump) }}</b></div>
          <q-slider v-model="jump" :min="jMin" :max="jMax" :color="jump < 0 ? 'negative' : 'accent'" markers :disable="moving" @update:model-value="settle" />
        </div>
        <q-toggle v-model="stepwise" :label="$t('sims.numberLine.stepwise')" color="accent" :disable="moving" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="directions_run" :label="$t('sims.numberLine.go')" :disable="moving || jump === 0" @click="go" />
      </div>
      <div class="row justify-center q-mt-md">
        <div class="readout formula">{{ fmt(start) }} + {{ par(jump) }} = <span :class="landed ? 'text-accent' : 'text-faint'">{{ landed ? fmt(result) : '?' }}</span></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate, sleep } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const M = '−'
const fmt = n => (n < 0 ? M + Math.abs(n) : String(n))
const par = n => (n < 0 ? `(${fmt(n)})` : String(n))
const signed = n => (n < 0 ? M + Math.abs(n) : '+' + n)
const X = n => 450 + n * 34
const ticks = Array.from({ length: 25 }, (_, i) => i - 12)

const start = ref(3)
const jump = ref(-5)
const stepwise = ref(false)
const moving = ref(false)
const landed = ref(false)
const trail = ref([])
const orb = reactive({ x: X(3), y: 148 })

const jMin = computed(() => Math.max(-10, -12 - start.value))
const jMax = computed(() => Math.min(10, 12 - start.value))
const result = computed(() => start.value + jump.value)
const arcH = computed(() => (stepwise.value ? 34 : Math.min(120, 30 + Math.abs(jump.value) * 10)))

function settle () {
  jump.value = Math.min(jMax.value, Math.max(jMin.value, jump.value))
  landed.value = false; trail.value = []
  orb.x = X(start.value); orb.y = 148
}

async function hop (from, to, h, ms, keepTrail) {
  const x0 = X(from); const x1 = X(to)
  sfx('boing')
  const base = keepTrail ? [...trail.value] : []
  await animate(ms, t => {
    orb.x = x0 + (x1 - x0) * t
    orb.y = 148 - h * 4 * t * (1 - t)
    trail.value = [...base, [orb.x, orb.y + 24]]
    base.push([orb.x, orb.y + 24])
  }, t => t)
}

async function go () {
  settle(); moving.value = true
  const s = start.value; const j = jump.value
  if (stepwise.value) {
    const dir = Math.sign(j)
    for (let k = 0; k < Math.abs(j); k++) { await hop(s + k * dir, s + (k + 1) * dir, 34, 260, true); await sleep(40) }
  } else {
    await hop(s, s + j, arcH.value, 650 + Math.abs(j) * 50, false)
  }
  landed.value = true; moving.value = false
}

function reset () { start.value = 3; jump.value = -5; stepwise.value = false; settle() }
</script>

<style scoped>
.tick { font-size: 14px; font-weight: 700; fill: #a9a6d6; transition: all .3s; }
.tick.zero { fill: #fff; font-weight: 800; }
.tick.start { fill: #f5c451; font-size: 22px; font-weight: 800; }
.tick.end { fill: #3dd6c6; font-size: 22px; font-weight: 800; }
.side { font-size: 14px; font-weight: 800; letter-spacing: .05em; }
</style>
