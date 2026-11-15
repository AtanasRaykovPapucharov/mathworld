<template>
  <SimFrame :title="$t('sims.sieve.title')" :hint="$t('sims.sieve.hint')" @reset="reset">
    <div class="q-pa-md">
      <div class="grid">
        <button v-for="n in 100" :key="n" class="cell" :class="cls(n)" :style="style(n)" @click="inspect(n)">
          <span>{{ n }}</span>
          <i v-if="crossedBy[n]" class="strike" />
        </button>
      </div>
    </div>
    <template #controls>
      <div class="row items-center q-gutter-md">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="filter_alt" :label="$t('sims.sieve.next')" :disable="busy || finished" @click="stepPrime" />
        <q-btn outline rounded color="grey-4" no-caps icon="fast_forward" :label="$t('sims.sieve.all')" :disable="busy || finished" @click="runAll" />
        <q-space />
        <div class="readout"><q-icon name="star" color="primary" /> {{ $t('sims.sieve.found', { n: primes.length }) }}</div>
      </div>
      <transition name="fade" mode="out-in">
        <p :key="message" class="q-mt-md q-mb-none msg">{{ message }}</p>
      </transition>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep } from 'src/composables/svg'
import { factorize } from 'src/data/challenges'
import { sfx } from 'src/composables/sound'

const { t } = useI18n()
const PALETTE = { 2: '#62b6ff', 3: '#5be39b', 5: '#ff6b81', 7: '#9d8cff' }

const primes = ref([])
const crossedBy = reactive({})
const busy = ref(false)
const finished = ref(false)
const focus = ref(null)
const info = ref('')
let cur = 1

const message = computed(() => info.value || t('sims.sieve.start'))

function cls (n) {
  return {
    one: n === 1,
    prime: primes.value.includes(n),
    crossed: !!crossedBy[n],
    focus: focus.value === n,
    rest: finished.value && n > 1 && !crossedBy[n] && !primes.value.includes(n)
  }
}
function style (n) { const p = crossedBy[n]; return p ? { '--pc': PALETTE[p] || '#a9a6d6' } : {} }

async function cross (p, fast) {
  busy.value = true
  focus.value = p
  info.value = t('sims.sieve.crossing', { p, list: [2 * p, 3 * p, 4 * p].filter(x => x <= 100).join(', ') })
  for (let m = 2 * p; m <= 100; m += p) {
    if (!crossedBy[m]) { crossedBy[m] = p; if (!fast) sfx('tick'); await sleep(fast ? 18 : 70) }
  }
  busy.value = false
}

async function stepPrime (fast = false) {
  let n = cur + 1
  while (n <= 100 && crossedBy[n]) n++
  if (n > 100) { finish(); return }
  cur = n
  primes.value.push(n); sfx('pop')
  if (n * n > 100) { finish(); return }
  await cross(n, fast === true)
}

function finish () {
  for (let n = 2; n <= 100; n++) if (!crossedBy[n] && !primes.value.includes(n)) primes.value.push(n)
  finished.value = true; focus.value = null
  info.value = t('sims.sieve.done', { n: primes.value.length })
}

async function runAll () { while (!finished.value) await stepPrime(true) }

function inspect (n) {
  if (busy.value) return
  if (n === 1) { info.value = t('sims.sieve.one'); return }
  const f = factorize(n)
  info.value = f.length === 1 ? t('sims.sieve.isPrime', { n }) : t('sims.sieve.isComposite', { n, f: f.join(' · ') })
}

function reset () {
  primes.value = []; Object.keys(crossedBy).forEach(k => delete crossedBy[k])
  finished.value = false; busy.value = false; focus.value = null; info.value = ''; cur = 1
}
</script>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; max-width: 620px; margin: 0 auto; }
.cell { position: relative; aspect-ratio: 1; border-radius: 10px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.04);
  color: var(--ink); font: inherit; font-weight: 800; font-size: clamp(.75rem, 2.2vw, 1.05rem); cursor: pointer; transition: all .35s var(--ease-out); overflow: hidden; }
.cell:hover { border-color: rgba(245,196,81,.5); }
.cell.one { color: var(--ink-faint); }
.cell.crossed { background: color-mix(in srgb, var(--pc) 14%, transparent); color: color-mix(in srgb, var(--pc) 60%, #6f6ca3); }
.strike { position: absolute; left: 12%; right: 12%; top: 50%; height: 2px; background: var(--pc); transform-origin: left; animation: strike .3s var(--ease-out) both; }
.cell.prime { background: radial-gradient(circle at 35% 30%, #fff6, transparent 60%), #f5c451; color: #141731; border-color: transparent;
  box-shadow: 0 0 14px rgba(245,196,81,.55); animation: popIn .5s var(--ease-spring); }
.cell.focus { outline: 3px solid #fff; outline-offset: 2px; }
.msg { min-height: 1.6em; color: var(--ink-soft); }
@keyframes strike { from { transform: scaleX(0) rotate(-20deg) } to { transform: scaleX(1) rotate(-20deg) } }
</style>
