<template>
  <SimFrame :title="$t('sims.dh.title')" :hint="$t('sims.dh.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.dh.colors'), value: 'c', icon: 'palette' }, { label: $t('sims.dh.numbers'), value: 'n', icon: 'pin' }]" />
    </div>
    <!-- цветове: смесването е лесно, разделянето, практически невъзможно -->
    <svg v-if="mode === 'c'" viewBox="0 0 700 380" class="sim-svg">
      <text x="120" y="26" text-anchor="middle" class="lbl" style="fill:#62b6ff">{{ $t('sims.dh.ina') }}</text>
      <text x="350" y="26" text-anchor="middle" class="lbl" style="fill:#ff6b81">{{ $t('sims.dh.eve') }}</text>
      <text x="580" y="26" text-anchor="middle" class="lbl" style="fill:#7fe0a8">{{ $t('sims.dh.bobo') }}</text>
      <g v-for="row in rows" :key="row.y">
        <g v-for="cell in row.cells" :key="cell.x" :transform="`translate(${cell.x} ${row.y})`">
          <path d="M-26 -20 h52 l-6 44 h-40 z" :fill="cell.color" stroke="rgba(255,255,255,.35)" stroke-width="2" />
          <text y="44" text-anchor="middle" class="lbl tiny">{{ cell.label }}</text>
          <text v-if="cell.lock" x="24" y="-14" class="lbl tiny">🔒</text>
        </g>
      </g>
      <path d="M160 214 C 260 190, 440 190, 540 214" fill="none" stroke="#c9cbe6" stroke-dasharray="5 5" marker-end="url(#dh-ar)" />
      <path d="M540 236 C 440 260, 260 260, 160 236" fill="none" stroke="#c9cbe6" stroke-dasharray="5 5" marker-end="url(#dh-ar)" />
      <defs><marker id="dh-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#c9cbe6" /></marker></defs>
      <text x="350" y="370" text-anchor="middle" class="lbl" :style="{ fill: same ? '#7fe0a8' : '#ffb86b' }">{{ same ? $t('sims.dh.sameColor') : '' }}</text>
    </svg>
    <!-- числа: g^a mod p -->
    <div v-else class="nums">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-4"><div class="glass q-pa-md party ina">
          <b>{{ $t('sims.dh.ina') }}</b>
          <div>a = <b>{{ a }}</b> 🔒</div>
          <div>A = {{ g }}<sup>{{ a }}</sup> mod {{ p }} = <b>{{ A }}</b></div>
          <div class="key">s = B<sup>a</sup> mod p = <b>{{ sA }}</b></div>
        </div></div>
        <div class="col-12 col-sm-4"><div class="glass q-pa-md party eve">
          <b>{{ $t('sims.dh.eve') }}</b>
          <div>p = {{ p }}, g = {{ g }}</div>
          <div>A = {{ A }}, B = {{ B }}</div>
          <div class="text-faint small">{{ $t('sims.dh.eveTries', { n: eveTries }) }}</div>
        </div></div>
        <div class="col-12 col-sm-4"><div class="glass q-pa-md party bobo">
          <b>{{ $t('sims.dh.bobo') }}</b>
          <div>b = <b>{{ b }}</b> 🔒</div>
          <div>B = {{ g }}<sup>{{ b }}</sup> mod {{ p }} = <b>{{ B }}</b></div>
          <div class="key">s = A<sup>b</sup> mod p = <b>{{ sB }}</b></div>
        </div></div>
      </div>
      <div class="text-center q-mt-md text-positive text-weight-bold">{{ sA === sB ? $t('sims.dh.sameKey', { s: sA }) : '' }}</div>
    </div>
    <template #controls>
      <div v-if="mode === 'c'" class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.dh.secretIna') }}</div><q-slider v-model="hA" :min="0" :max="359" color="blue-4" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.dh.secretBobo') }}</div><q-slider v-model="hB" :min="0" :max="359" color="green-4" /></div>
      </div>
      <div v-else class="sim-controls">
        <div class="ctl"><div class="ctl-label">p <b>{{ p }}</b></div>
          <q-btn-toggle v-model="p" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" :options="PRIMES.map(x => ({ label: String(x), value: x }))" />
        </div>
        <div class="ctl"><div class="ctl-label">a <b>{{ a }}</b></div><q-slider v-model="a" :min="2" :max="Math.min(p - 2, 999)" color="blue-4" /></div>
        <div class="ctl"><div class="ctl-label">b <b>{{ b }}</b></div><q-slider v-model="b" :min="2" :max="Math.min(p - 2, 999)" color="green-4" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Обмен на ключ на Дифи–Хелман: двама си създават обща тайна, без да я изпращат.
// Цветове: обща жълта боя + тайни бои; смесването е еднопосочно. Ева вижда само смесите, смесени заедно,
// те съдържат двойно повече жълто и не дават тайния цвят. Числа: A = gᵃ mod p, B = gᵇ mod p, s = Bᵃ = Aᵇ (mod p).
const { t } = useI18n()
const mode = ref('c'); const hA = ref(200); const hB = ref(330)
const hsl = (h, s = 75, l = 55) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255] }
const BASE = [245, 210, 70]
const mix = (...cs) => cs[0].map((_, i) => cs.reduce((s, c) => s + c[i], 0) / cs.length)
const css = c => `rgb(${c.map(Math.round).join(',')})`
const cA = computed(() => hsl(hA.value)); const cB = computed(() => hsl(hB.value))
const mA = computed(() => mix(BASE, cA.value)); const mB = computed(() => mix(BASE, cB.value))
const finalA = computed(() => mix(BASE, cB.value, cA.value)); const finalB = computed(() => mix(BASE, cA.value, cB.value))
const eveMix = computed(() => mix(BASE, cA.value, BASE, cB.value))
const same = computed(() => css(finalA.value) === css(finalB.value))
const rows = computed(() => [
  { y: 80, cells: [{ x: 70, color: css(BASE), label: t('sims.dh.public') }, { x: 170, color: css(cA.value), label: t('sims.dh.secret'), lock: true }, { x: 350, color: css(BASE), label: t('sims.dh.public') }, { x: 530, color: css(BASE), label: t('sims.dh.public') }, { x: 630, color: css(cB.value), label: t('sims.dh.secret'), lock: true }] },
  { y: 200, cells: [{ x: 120, color: css(mA.value), label: t('sims.dh.mixSent') }, { x: 350, color: css(eveMix.value), label: t('sims.dh.eveMix') }, { x: 580, color: css(mB.value), label: t('sims.dh.mixSent') }] },
  { y: 310, cells: [{ x: 120, color: css(finalA.value), label: t('sims.dh.shared') }, { x: 580, color: css(finalB.value), label: t('sims.dh.shared') }] }
])
// числа
const PRIMES = [23, 101, 1009, 10007]
const p = ref(23); const g = 5; const a = ref(6); const b = ref(15)
const powmod = (base, e, m) => { let r = 1n; let x = BigInt(base) % BigInt(m); let k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) r = (r * x) % M; x = (x * x) % M; k >>= 1n } return Number(r) }
const A = computed(() => powmod(g, a.value, p.value)); const B = computed(() => powmod(g, b.value, p.value))
const sA = computed(() => powmod(B.value, a.value, p.value)); const sB = computed(() => powmod(A.value, b.value, p.value))
// Ева пробва всички тайни подред, докато намери a, броят опити расте с p
const eveTries = computed(() => { for (let x = 1; x < p.value; x++) if (powmod(g, x, p.value) === A.value) return x; return p.value })
const seen = ref({ color: false, num: false, big: false })
watch([hA, hB], () => { seen.value.color = true })
watch([a, b, p], () => { if (mode.value === 'n') { seen.value.num = true; if (eveTries.value > 100) seen.value.big = true } })
watch(mode, () => sfx('click'))
watch(p, () => { a.value = Math.min(a.value, p.value - 2); b.value = Math.min(b.value, p.value - 2) })
function reset () { mode.value = 'c'; hA.value = 200; hB.value = 330; p.value = 23; a.value = 6; b.value = 15 }
useReport('DHSim', () => ({ ...seen.value }))
</script>

<style scoped>
.tiny { font-size: 11px; }
.small { font-size: .85rem; }
.party { line-height: 1.9; }
.party.ina { border-top: 3px solid #62b6ff; } .party.eve { border-top: 3px solid #ff6b81; } .party.bobo { border-top: 3px solid #7fe0a8; }
.key { margin-top: 4px; padding: 4px 8px; border-radius: 8px; background: rgba(127,224,168,.12); }
</style>
