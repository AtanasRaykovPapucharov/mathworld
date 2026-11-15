<template>
  <SimFrame :title="$t('sims.square.title')" :hint="$t('sims.square.hint')" @reset="reset">
    <svg viewBox="0 0 480 480" class="sim-svg sq" :class="{ split }">
      <!-- надписи на страните -->
      <g class="sides">
        <path :d="`M${O} ${O - 18} h${aT * u - 4}`" stroke="#f5c451" stroke-width="3" />
        <path :d="`M${O + aT * u + 4} ${O - 18} h${bT * u - 4}`" stroke="#3dd6c6" stroke-width="3" />
        <text :x="O + (aT * u) / 2" :y="O - 28" text-anchor="middle" class="side" style="fill:#f5c451">a = {{ a }}</text>
        <text :x="O + aT * u + (bT * u) / 2" :y="O - 28" text-anchor="middle" class="side" style="fill:#3dd6c6">b = {{ b }}</text>
        <path :d="`M${O - 18} ${O} v${aT * u - 4}`" stroke="#f5c451" stroke-width="3" />
        <path :d="`M${O - 18} ${O + aT * u + 4} v${bT * u - 4}`" stroke="#3dd6c6" stroke-width="3" />
      </g>

      <g v-for="p in pieces" :key="p.id" class="piece" :class="[p.id, { hot: hot === p.term }]" @pointerenter="hot = p.term" @pointerleave="hot = null">
        <rect :x="O + p.x" :y="O + p.y" :width="p.w" :height="p.h" :fill="p.color" rx="4" />
        <g v-if="grid" stroke="#141731" stroke-opacity=".35">
          <line v-for="i in Math.max(0, Math.round(p.w / u) - 1)" :key="'gx' + i" :x1="O + p.x + i * u" :x2="O + p.x + i * u" :y1="O + p.y" :y2="O + p.y + p.h" />
          <line v-for="i in Math.max(0, Math.round(p.h / u) - 1)" :key="'gy' + i" :y1="O + p.y + i * u" :y2="O + p.y + i * u" :x1="O + p.x" :x2="O + p.x + p.w" />
        </g>
        <text :x="O + p.x + p.w / 2" :y="O + p.y + p.h / 2 + 8" text-anchor="middle" class="plbl" :style="{ fontSize: Math.min(30, Math.min(p.w, p.h) / 2.4 + 8) + 'px' }">{{ p.label }}</text>
      </g>
    </svg>

    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout column items-center" style="border-radius:18px">
          <div class="formula" style="font-size:1.5rem">
            (a + b)² = <span class="term t-a" :class="{ hot: hot === 'a' }" @pointerenter="hot = 'a'" @pointerleave="hot = null">a²</span>
            + <span class="term t-ab" :class="{ hot: hot === 'ab' }" @pointerenter="hot = 'ab'" @pointerleave="hot = null">2ab</span>
            + <span class="term t-b" :class="{ hot: hot === 'b' }" @pointerenter="hot = 'b'" @pointerleave="hot = null">b²</span>
          </div>
          <div class="formula text-soft" style="font-size:1.2rem">({{ a }} + {{ b }})² = {{ a * a }} + {{ 2 * a * b }} + {{ b * b }} = <span class="text-gold">{{ (a + b) ** 2 }}</span></div>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">a <b>{{ a }}</b></div><q-slider v-model="a" :min="1" :max="7" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">b <b style="color:#3dd6c6">{{ b }}</b></div><q-slider v-model="b" :min="1" :max="7" markers color="accent" /></div>
        <q-btn unelevated rounded color="secondary" no-caps :icon="split ? 'join_inner' : 'open_in_full'" :label="split ? $t('sims.square.join') : $t('sims.square.split')" @click="split = !split" />
        <q-toggle v-model="grid" color="primary" :label="$t('sims.square.grid')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useTween } from 'src/composables/svg'

const O = 70; const S = 360
const a = ref(3); const b = ref(2)
const split = ref(false); const grid = ref(true); const hot = ref(null)
const aT = useTween(() => a.value, 500)
const bT = useTween(() => b.value, 500)
const u = computed(() => S / (aT.value + bT.value))

const pieces = computed(() => {
  const A = aT.value * u.value; const B = bT.value * u.value
  return [
    { id: 'pa', term: 'a', x: 0, y: 0, w: A, h: A, color: '#f5c451', label: `a² = ${a.value * a.value}` },
    { id: 'pab1', term: 'ab', x: A, y: 0, w: B, h: A, color: '#9d8cff', label: `ab = ${a.value * b.value}` },
    { id: 'pab2', term: 'ab', x: 0, y: A, w: A, h: B, color: '#9d8cff', label: `ab = ${a.value * b.value}` },
    { id: 'pb', term: 'b', x: A, y: A, w: B, h: B, color: '#3dd6c6', label: `b² = ${b.value * b.value}` }
  ]
})
function reset () { a.value = 3; b.value = 2; split.value = false; grid.value = true }
</script>

<style scoped>
.piece { transition: transform .7s var(--ease-spring), filter .25s; cursor: default; }
.piece rect { stroke: #141731; stroke-width: 3; }
.piece.hot { filter: brightness(1.18) drop-shadow(0 0 12px rgba(255,255,255,.35)); }
.split .pa { transform: translate(-16px, -16px); }
.split .pab1 { transform: translate(16px, -16px); }
.split .pab2 { transform: translate(-16px, 16px); }
.split .pb { transform: translate(16px, 16px); }
.sides { transition: opacity .4s; }
.split .sides { opacity: .35; }
.plbl { font-family: 'Philosopher', serif; font-weight: 700; fill: #141731; pointer-events: none; }
.side { font-size: 17px; font-weight: 800; }
.term { padding: 0 4px; border-radius: 6px; transition: background .2s; cursor: default; }
.t-a { color: #f5c451; } .t-ab { color: #b8abff; } .t-b { color: #3dd6c6; }
.term.hot { background: rgba(255,255,255,.12); }
</style>
