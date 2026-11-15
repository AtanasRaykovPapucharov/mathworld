<template>
  <SimFrame :title="$t('sims.balance.title')" :hint="$t('sims.balance.hint')" @reset="newEquation(true)">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <defs>
        <linearGradient id="bal-metal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe7a3" /><stop offset="1" stop-color="#b98a2c" /></linearGradient>
      </defs>
      <!-- стойка -->
      <ellipse cx="380" cy="396" rx="110" ry="14" fill="#000" opacity=".3" />
      <path d="M350 392 L372 104 H388 L410 392 Z" fill="url(#bal-metal)" opacity=".8" />
      <rect x="300" y="384" width="160" height="14" rx="7" fill="url(#bal-metal)" />

      <!-- греда -->
      <g :transform="`rotate(${theta} 380 100)`">
        <rect x="126" y="94" width="508" height="12" rx="6" fill="url(#bal-metal)" />
        <polygon points="380,78 392,100 368,100" fill="#ffe7a3" />
      </g>
      <circle cx="380" cy="100" r="10" fill="#141731" stroke="#ffe7a3" stroke-width="3" />

      <!-- блюда -->
      <g v-for="side in ['L', 'R']" :key="side" :transform="`translate(${pan(side).x}, ${pan(side).y})`">
        <path d="M0 0 L-100 168 M0 0 L100 168" stroke="#a9a6d6" stroke-width="2" />
        <circle r="5" fill="#ffe7a3" />
        <TransitionGroup tag="g" name="item">
          <g v-for="it in layout(side)" :key="it.id" class="item" @click="remove(side, it.id)">
            <g :transform="`translate(${it.x}, ${it.y})`">
              <template v-if="it.type === 'x'">
                <rect x="-22" y="-44" width="44" height="44" rx="8" fill="#9d8cff" stroke="#d4ccff" stroke-width="2" />
                <text y="-14" text-anchor="middle" class="xlbl">{{ peek ? xVal : 'x' }}</text>
              </template>
              <template v-else>
                <circle cy="-15" r="14" fill="#f5c451" stroke="#ffe7a3" stroke-width="2" />
                <text y="-9" text-anchor="middle" class="ulbl">1</text>
              </template>
            </g>
          </g>
        </TransitionGroup>
        <path d="M-112 168 Q0 196 112 168 Z" fill="url(#bal-metal)" />
      </g>

      <!-- статус -->
      <g :key="statusKey" class="pop-in" style="transform-origin: 380px 30px">
        <rect x="250" y="12" width="260" height="38" rx="19" :fill="solved ? '#5be39b' : balanced ? 'rgba(91,227,155,.15)' : 'rgba(255,107,129,.18)'" :stroke="balanced ? '#5be39b' : '#ff6b81'" />
        <text x="380" y="37" text-anchor="middle" class="status" :style="{ fill: solved ? '#141731' : balanced ? '#5be39b' : '#ff8fa0' }">
          {{ solved ? `x = ${xVal}` : balanced ? $t('sims.balance.balanced') : $t('sims.balance.tilted') }}
        </text>
      </g>
    </svg>

    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.6rem">{{ eqSide('L') }} <span :class="balanced ? 'text-positive' : 'text-negative'" class="q-mx-sm">{{ balanced ? '=' : '≠' }}</span> {{ eqSide('R') }}</div>
      </div>
      <div class="row q-gutter-sm justify-center">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="remove" :label="$t('sims.balance.minusBoth')" :disable="!canMinus" @click="minusBoth" />
        <q-btn unelevated rounded color="secondary" no-caps icon="call_split" :label="$t('sims.balance.divideBoth', { n: divisor })" :disable="!canDivide" @click="divideBoth" />
        <q-btn outline rounded color="grey-4" no-caps icon="add" :label="$t('sims.balance.addLeft')" @click="add('L')" />
        <q-btn outline rounded color="grey-4" no-caps icon="add" :label="$t('sims.balance.addRight')" @click="add('R')" />
        <q-btn flat rounded color="grey-5" no-caps :icon="peek ? 'visibility_off' : 'visibility'" :label="$t('sims.balance.peek')" @click="peek = !peek" />
        <q-btn flat rounded color="accent" no-caps icon="casino" :label="$t('sims.balance.new')" @click="newEquation(true)" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

let uid = 0
const items = reactive({ L: [], R: [] })
const xVal = ref(2)
const peek = ref(false)
const d6 = n => 1 + Math.floor(Math.random() * n)

function newEquation (random) {
  const a = random ? d6(3) + (Math.random() < 0.7 ? 1 : 0) : 2
  const x = random ? d6(5) : 2
  const b = random ? d6(6) : 3
  const aa = Math.min(a, 3)
  xVal.value = x; peek.value = false
  items.L = [...Array(aa)].map(() => ({ id: ++uid, type: 'x' })).concat([...Array(b)].map(() => ({ id: ++uid, type: 'u' })))
  items.R = [...Array(aa * x + b)].map(() => ({ id: ++uid, type: 'u' }))
}
newEquation(false)

const count = (s, type) => items[s].filter(i => i.type === type).length
const weight = s => count(s, 'x') * xVal.value + count(s, 'u')
const balanced = computed(() => weight('L') === weight('R'))
const solved = computed(() => balanced.value && ((count('L', 'x') === 1 && count('L', 'u') === 0 && count('R', 'x') === 0) || (count('R', 'x') === 1 && count('R', 'u') === 0 && count('L', 'x') === 0)))
watch(solved, v => { if (v) sfx('ding') })
const statusKey = computed(() => (solved.value ? 's' : balanced.value ? 'b' : 't'))

// Наклон с „пружина“ — за жива анимация
const target = computed(() => Math.max(-16, Math.min(16, (weight('R') - weight('L')) * 3)))
const theta = ref(0)
let vel = 0; let raf = 0
function spring () {
  vel += (target.value - theta.value) * 0.06; vel *= 0.86; theta.value += vel
  if (Math.abs(vel) > 0.01 || Math.abs(target.value - theta.value) > 0.01) raf = requestAnimationFrame(spring)
  else theta.value = target.value
}
watch(target, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(spring) })
onBeforeUnmount(() => cancelAnimationFrame(raf))

function pan (side) {
  const r = (theta.value * Math.PI) / 180; const s = side === 'L' ? -1 : 1
  return { x: 380 + s * 250 * Math.cos(r), y: 100 + s * 250 * Math.sin(r) }
}

// Подреждане: кутиите отдолу, тежестите на редове над тях
function layout (side) {
  const out = []; let y = 172
  const boxes = items[side].filter(i => i.type === 'x'); const units = items[side].filter(i => i.type === 'u')
  boxes.forEach((b, i) => { out.push({ ...b, x: (i - (boxes.length - 1) / 2) * 50, y }) })
  if (boxes.length) y -= 48
  units.forEach((u, i) => {
    const row = Math.floor(i / 6); const inRow = Math.min(6, units.length - row * 6)
    out.push({ ...u, x: ((i % 6) - (inRow - 1) / 2) * 31, y: y - row * 31 })
  })
  return out
}

function eqSide (s) {
  const xs = count(s, 'x'); const us = count(s, 'u')
  const parts = []
  if (xs) parts.push(xs === 1 ? 'x' : `${xs}x`)
  if (us || !xs) parts.push(String(us))
  return parts.join(' + ')
}

const canMinus = computed(() => count('L', 'u') > 0 && count('R', 'u') > 0)
const divisor = computed(() => Math.max(count('L', 'x'), count('R', 'x')))
const canDivide = computed(() => {
  const d = divisor.value
  if (d < 2) return false
  return ['L', 'R'].every(s => count(s, 'x') % d === 0 && count(s, 'u') % d === 0)
})

function removeOne (s, type) { const i = items[s].findLastIndex(it => it.type === type); if (i >= 0) items[s].splice(i, 1) }
function minusBoth () { removeOne('L', 'u'); removeOne('R', 'u') }
function divideBoth () {
  const d = divisor.value
  for (const s of ['L', 'R']) {
    const xs = count(s, 'x') / d; const us = count(s, 'u') / d
    items[s] = items[s].filter(it => it.type === 'x').slice(0, xs).concat(items[s].filter(it => it.type === 'u').slice(0, us))
  }
}
function add (s) { items[s].push({ id: ++uid, type: 'u' }) }
function remove (s, id) { const i = items[s].findIndex(it => it.id === id); if (i >= 0) items[s].splice(i, 1) }
</script>

<style scoped>
.item { cursor: pointer; }
.item:hover { filter: brightness(1.2); }
.xlbl { font-family: 'Philosopher', serif; font-style: italic; font-size: 26px; font-weight: 700; fill: #141731; }
.ulbl { font-size: 15px; font-weight: 800; fill: #141731; }
.status { font-size: 18px; font-weight: 800; }
.item-enter-active, .item-leave-active { transition: transform .45s var(--ease-spring), opacity .35s; }
.item-enter-from { opacity: 0; transform: translateY(-40px); }
.item-leave-to { opacity: 0; transform: translateY(-60px) scale(.6); }
</style>
