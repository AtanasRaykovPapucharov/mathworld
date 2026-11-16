<template>
  <SimFrame :title="$t('sims.equation.title')" :hint="$t('sims.equation.hint')" @reset="reset">
    <div class="row justify-center q-pt-sm q-gutter-xs">
      <q-btn v-for="(r, i) in REACTIONS" :key="i" :outline="ri !== i" rounded no-caps dense unelevated :color="ri === i ? 'primary' : 'grey-6'" :text-color="ri === i ? 'dark' : 'grey-4'"
        class="q-px-sm" :label="r.left.concat(r.right).map(sub).join(' · ')" @click="pick(i)" />
    </div>
    <div class="text-center q-mt-xs"><q-badge outline color="warning" :label="$t('sims.equation.types.' + r.type)" /></div>
    <svg viewBox="0 0 760 300" class="sim-svg">
      <rect x="10" y="10" width="740" height="280" rx="14" :fill="balanced ? 'rgba(91,227,155,.08)' : 'transparent'" class="glow" />
      <text x="380" y="160" text-anchor="middle" class="arrow">→</text>
      <g v-for="(sp, si) in species" :key="ri + '-' + si">
        <g v-for="c in coef[si]" :key="c" :transform="`translate(${sp.x}, ${40 + (c - 0.5) * (230 / Math.max(4, coef[si]))})`">
          <g class="mol">
            <circle v-for="(a, ai) in sp.atoms" :key="ai" :cx="a.x" :cy="a.y" :r="a.r" :fill="atomColor(a.el)" stroke="#141731" stroke-width="1.5" />
          </g>
        </g>
        <text :x="sp.x" y="290" text-anchor="middle" class="lbl">{{ coef[si] > 1 ? coef[si] : '' }}{{ sub(sp.f) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center items-center q-gutter-md q-mb-md">
        <template v-for="(sp, si) in species" :key="si">
          <span v-if="si === r.left.length" class="formula">→</span>
          <span v-else-if="si > 0" class="formula">+</span>
          <div class="coef column items-center">
            <q-btn flat dense round icon="keyboard_arrow_up" size="sm" :disable="coef[si] >= 6" @click="coef[si]++" />
            <span class="formula">{{ coef[si] }}{{ sub(sp.f) }}</span>
            <q-btn flat dense round icon="keyboard_arrow_down" size="sm" :disable="coef[si] <= 1" @click="coef[si]--" />
          </div>
        </template>
      </div>
      <div class="row justify-center q-gutter-sm">
        <div v-for="el in elems" :key="el" class="count" :class="{ ok: cnt(0, el) === cnt(1, el) }">
          <span class="dot" :style="{ background: atomColor(el) }" /> <b>{{ el }}</b>: {{ cnt(0, el) }} | {{ cnt(1, el) }}
          <q-icon :name="cnt(0, el) === cnt(1, el) ? 'check' : 'close'" />
        </div>
        <div class="count" :class="{ ok: balanced }"><q-icon name="scale" /> {{ nf(mass(0)) }} g | {{ nf(mass(1)) }} g</div>
      </div>
      <p class="text-center q-mt-sm q-mb-none" :class="balanced ? 'text-positive' : 'text-soft'">{{ balanced ? $t('sims.equation.balanced') : $t('sims.equation.notYet') }}</p>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sub } from 'src/data/elements'
import { parseAnyFormula as parseFormula, schoolMass, atomColor } from 'src/data/periodic'
const molarMass = f => Object.entries(parseFormula(f)).reduce((s, [el, k]) => s + schoolMass(el) * k, 0)
import { sfx } from 'src/composables/sound'
import { watch } from 'vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
// реакции от всички основни типове: съединяване, разлагане, заместване, обмен, горене
const REACTIONS = [
  { left: ['H2', 'O2'], right: ['H2O'], type: 'synth' },
  { left: ['N2', 'H2'], right: ['NH3'], type: 'synth' },
  { left: ['Na', 'Cl2'], right: ['NaCl'], type: 'synth' },
  { left: ['Mg', 'O2'], right: ['MgO'], type: 'synth' },
  { left: ['Al', 'O2'], right: ['Al2O3'], type: 'synth' },
  { left: ['Fe', 'O2'], right: ['Fe2O3'], type: 'synth' },
  { left: ['H2O2'], right: ['H2O', 'O2'], type: 'decomp' },
  { left: ['CaCO3'], right: ['CaO', 'CO2'], type: 'decomp' },
  { left: ['KClO3'], right: ['KCl', 'O2'], type: 'decomp' },
  { left: ['Zn', 'HCl'], right: ['ZnCl2', 'H2'], type: 'single' },
  { left: ['Al', 'HCl'], right: ['AlCl3', 'H2'], type: 'single' },
  { left: ['Fe2O3', 'CO'], right: ['Fe', 'CO2'], type: 'redox' },
  { left: ['NaOH', 'H2SO4'], right: ['Na2SO4', 'H2O'], type: 'double' },
  { left: ['CH4', 'O2'], right: ['CO2', 'H2O'], type: 'combust' },
  { left: ['C3H8', 'O2'], right: ['CO2', 'H2O'], type: 'combust' },
  { left: ['C2H5OH', 'O2'], right: ['CO2', 'H2O'], type: 'combust' }
]
const ri = ref(0)
const r = computed(() => REACTIONS[ri.value])
const coef = ref([1, 1, 1])
function pick (i) { ri.value = i; coef.value = Array(REACTIONS[i].left.length + REACTIONS[i].right.length).fill(1) }
const all = computed(() => [...r.value.left, ...r.value.right])

function layout (f) {
  const counts = parseFormula(f); const list = []
  const els = Object.keys(counts).sort((a, b) => counts[a] - counts[b] || schoolMass(b) - schoolMass(a))
  els.forEach(el => { for (let k = 0; k < counts[el]; k++) list.push(el) })
  const R = el => (el === 'H' ? 6 : 9)
  if (list.length === 1) return [{ el: list[0], x: 0, y: 0, r: R(list[0]) }]
  if (list.length === 2) return list.map((el, i) => ({ el, x: (i ? 1 : -1) * 8, y: 0, r: R(el) }))
  const [c, ...rest] = list
  return [{ el: c, x: 0, y: 0, r: R(c) }, ...rest.map((el, i) => { const a = (i / rest.length) * 2 * Math.PI - Math.PI / 2; return { el, x: 14 * Math.cos(a), y: 14 * Math.sin(a), r: R(el) } })]
}
const species = computed(() => {
  const L = r.value.left.length; const Rn = r.value.right.length
  return all.value.map((f, i) => {
    const left = i < L; const k = left ? i : i - L; const n = left ? L : Rn
    const x = left ? 30 + ((k + 0.5) * 320) / n : 410 + ((k + 0.5) * 320) / n
    return { f, x, atoms: layout(f) }
  })
})
const elems = computed(() => [...new Set(all.value.flatMap(f => Object.keys(parseFormula(f))))])
function cnt (side, el) {
  const L = r.value.left.length
  return all.value.reduce((s, f, i) => ((side === 0 ? i < L : i >= L) ? s + (parseFormula(f)[el] || 0) * coef.value[i] : s), 0)
}
const mass = side => { const L = r.value.left.length; return all.value.reduce((s, f, i) => ((side === 0 ? i < L : i >= L) ? s + molarMass(f) * coef.value[i] : s), 0) }
const balanced = computed(() => elems.value.every(el => cnt(0, el) === cnt(1, el)))
watch(balanced, v => { if (v) sfx('ding') })
useReport('EquationSim', () => ({ balanced: balanced.value, key: r.value.left.join('+') }))
function reset () { pick(ri.value) }
</script>

<style scoped>
.arrow { font-size: 44px; fill: #ffb86b; }
.lbl { font-family: 'Philosopher', serif; font-size: 18px; font-weight: 700; fill: #ffe0bf; }
.mol { animation: popIn .35s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
.glow { transition: fill .4s; }
.coef { padding: 0 4px; border-radius: 12px; background: rgba(255,255,255,.04); }
.count { padding: 4px 12px; border-radius: 999px; border: 1px solid rgba(255,107,129,.4); color: #ff8fa0; font-size: .9rem; }
.count.ok { border-color: rgba(91,227,155,.5); color: #5be39b; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 1px solid #141731; }
</style>
