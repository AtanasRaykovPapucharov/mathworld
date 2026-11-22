<template>
  <SimFrame :title="$t('un.sims.prefix.title')" :hint="$t('un.sims.prefix.hint')" @reset="reset">
    <svg viewBox="0 0 760 390" class="sim-svg">
      <!-- стълбата -->
      <g v-for="(r, i) in RUNGS" :key="r.p" class="rung" @click="to = r.p">
        <rect x="24" :y="Y(i) - 12" width="196" height="24" rx="7" :fill="r.p === from ? '#f5c451' : r.p === to ? '#3dd6c6' : 'rgba(255,255,255,.06)'" :stroke="r.p === from || r.p === to ? 'none' : 'rgba(255,255,255,.12)'" />
        <text x="44" :y="Y(i) + 5" class="rp" :style="{ fill: r.p === from || r.p === to ? '#141731' : '#f5c451' }">{{ r.p }}{{ unit }}</text>
        <text x="104" :y="Y(i) + 5" class="rn" :style="{ fill: r.p === from || r.p === to ? '#141731' : '#c9cbe6' }">{{ r.p ? $t('un.pre.' + r.n) : $t('un.pre.none') }}</text>
        <text x="208" :y="Y(i) + 5" text-anchor="end" class="re" :style="{ fill: r.p === from || r.p === to ? '#141731' : '#a9a6d6' }">10{{ sup(r.e) }}</text>
      </g>
      <!-- стрелката от началото към целта -->
      <g v-if="from !== to">
        <path :d="`M226 ${Y(iFrom)} C 262 ${Y(iFrom)}, 262 ${Y(iTo)}, 230 ${Y(iTo)}`" fill="none" stroke="#3dd6c6" stroke-width="2.5" marker-end="url(#pl-arr)" />
        <text :x="262" :y="(Y(iFrom) + Y(iTo)) / 2 + 5" class="op">{{ shift > 0 ? '×' : ':' }} 10{{ sup(Math.abs(shift)) }}</text>
      </g>
      <defs><marker id="pl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#3dd6c6" /></marker></defs>

      <!-- цифрите: стоят на място, мести се само запетаята -->
      <g transform="translate(0 0)">
        <text x="530" y="70" text-anchor="middle" class="cap">{{ shift === 0 ? '' : shift > 0 ? $t('un.sims.prefix.down') : $t('un.sims.prefix.up') }}</text>
        <rect x="318" y="96" width="424" height="76" rx="14" fill="rgba(255,255,255,.04)" />
        <g clip-path="url(#pl-clip)">
          <text v-for="c in CELLS" :key="c" class="dg" :x="X0 + c * W" y="150" text-anchor="middle" :style="{ opacity: c >= lo && c < hi ? 1 : 0, fill: c >= 0 && c < digits.length ? '#fff' : '#a9a6d6' }">{{ c >= 0 && c < digits.length ? digits[c] : '0' }}</text>
          <text class="comma" y="150" :style="{ transform: `translateX(${X0 + point * W - W / 2 - 5}px)`, opacity: point < hi ? 1 : 0 }">{{ sep }}</text>
        </g>
        <clipPath id="pl-clip"><rect x="322" y="96" width="416" height="76" /></clipPath>
        <text x="530" y="214" text-anchor="middle" class="res">{{ valueText }} {{ from }}{{ unit }} = {{ resultText }} {{ to }}{{ unit }}</text>
        <text x="530" y="246" text-anchor="middle" class="sci">= {{ sciText }} {{ to }}{{ unit }}</text>
        <text x="530" y="300" text-anchor="middle" class="rule">{{ $t('un.sims.prefix.rule') }}</text>
        <text v-if="shift" x="530" y="328" text-anchor="middle" class="rule">{{ $t('un.sims.prefix.step', { n: Math.abs(iTo - iFrom) }) }} · {{ shift > 0 ? '×' : ':' }} {{ pow10(Math.abs(shift)) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="pl-ctl">
        <div v-for="row in ROWS" :key="row.k" class="pl-row">
          <div class="ctl-label">{{ $t(row.label) }}</div>
          <div class="chips">
            <q-btn v-for="o in row.opts" :key="o.value" dense rounded no-caps size="md" :unelevated="row.model.value === o.value" :outline="row.model.value !== o.value"
              :color="row.model.value === o.value ? row.color : 'grey-6'" :text-color="row.model.value === o.value ? 'dark' : undefined" :label="o.label" class="chip" @click="row.model.value = o.value" />
          </div>
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { PREFIXES, SCHOOL_PREFIXES, sup } from 'src/data/units'
import { useUnitText } from 'src/composables/unitText'

const { sep: sepFn } = useUnitText()
const sep = computed(() => sepFn())
const RUNGS = [...PREFIXES.filter(p => SCHOOL_PREFIXES.includes(p.p) && p.e > 0), { p: '', e: 0, n: 'none' }, ...PREFIXES.filter(p => SCHOOL_PREFIXES.includes(p.p) && p.e < 0)]
const BASES = ['m', 'g', 'l', 's', 'W', 'Hz', 'J', 'Pa', 'V', 'A']
const VALUES = ['2.5', '1', '36', '0.75', '450', '1.08']
const Y = i => 26 + i * 27.5
const W = 21; const CELLS = Array.from({ length: 64 }, (_, i) => i - 30)

const unit = ref('m'); const vi = ref(0); const from = ref('k'); const to = ref('')
const iFrom = computed(() => RUNGS.findIndex(r => r.p === from.value))
const iTo = computed(() => RUNGS.findIndex(r => r.p === to.value))
const shift = computed(() => RUNGS[iFrom.value].e - RUNGS[iTo.value].e) // >0: запетаята надясно
// цифрите без запетая и мястото на запетаята в стойността
const parsed = computed(() => {
  const s = VALUES[vi.value]; const [a, b = ''] = s.split('.')
  let digits = (a === '0' ? '' : a) + b; let p = a === '0' ? 0 : a.length
  while (digits.startsWith('0')) { digits = digits.slice(1); p-- }
  return { digits, p }
})
const digits = computed(() => parsed.value.digits)
const point = computed(() => parsed.value.p + shift.value)
// мястото на цифрите зависи само от стойността, не от стъпалото
const X0 = computed(() => { const { digits: d, p } = parsed.value; return 530 - ((Math.min(0, p - 1) + Math.max(d.length, p)) / 2 - 0.5) * W })
const lo = computed(() => Math.min(0, point.value - 1))
const hi = computed(() => Math.max(digits.value.length, point.value))
const value = computed(() => Number(VALUES[vi.value]))
const result = computed(() => Number((value.value * 10 ** shift.value).toPrecision(6)))
const plain = x => { // без степени, с групи по три цифри
  const s = x >= 1 ? x.toLocaleString('en-US', { maximumFractionDigits: 20, useGrouping: true }).replace(/,/g, ' ') : x.toFixed(Math.min(20, Math.max(0, -Math.floor(Math.log10(x)) + 4))).replace(/0+$/, '')
  return s.replace('.', sep.value)
}
const valueText = computed(() => plain(value.value))
const resultText = computed(() => plain(result.value))
const sciText = computed(() => { const e = Math.floor(Math.log10(result.value) + 1e-9); const m = Number((result.value / 10 ** e).toPrecision(4)); return `${String(m).replace('.', sep.value)} · 10${sup(e)}` })
const pow10 = n => (n <= 6 ? String(10 ** n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '10' + sup(n))
const ROWS = computed(() => [
  { k: 'u', label: 'un.sims.prefix.base', model: unit, color: 'primary', opts: BASES.map(b => ({ label: b, value: b })) },
  { k: 'v', label: 'un.sims.prefix.value', model: vi, color: 'accent', opts: VALUES.map((v, i) => ({ label: v.replace('.', sep.value), value: i })) },
  { k: 'f', label: 'un.sims.chain.from', model: from, color: 'primary', opts: RUNGS.map(r => ({ label: r.p + unit.value, value: r.p })) },
  { k: 't', label: 'un.sims.chain.to', model: to, color: 'accent', opts: RUNGS.map(r => ({ label: r.p + unit.value, value: r.p })) }
])
function reset () { unit.value = 'm'; vi.value = 0; from.value = 'k'; to.value = '' }
</script>

<style scoped>
.rung { cursor: pointer; }
.pl-ctl { display: flex; flex-direction: column; gap: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { min-width: 44px; }
.rp { font-size: 15px; font-weight: 900; }
.rn { font-size: 13px; }
.re { font-size: 13px; font-weight: 700; }
.op { fill: #3dd6c6; font-size: 16px; font-weight: 900; }
.cap { fill: #a9a6d6; font-size: 14px; }
.dg { font-size: 30px; font-weight: 800; font-family: 'JetBrains Mono', ui-monospace, monospace; transition: opacity .45s; }
.comma { font-size: 40px; font-weight: 900; fill: #f5c451; transition: transform .55s cubic-bezier(.5, 1.6, .5, 1), opacity .3s; }
.res { fill: #fff; font-size: 20px; font-weight: 800; }
.sci { fill: #f5c451; font-size: 17px; font-weight: 700; }
.rule { fill: #a9a6d6; font-size: 14px; }
</style>
