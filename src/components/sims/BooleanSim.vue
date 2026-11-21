<template>
  <SimFrame :title="$t('sims.bool.title')" :hint="$t('sims.bool.hint')" @reset="reset">
    <div class="row q-col-gutter-lg items-start bool">
      <div class="col-12 col-sm-5">
        <table class="tt">
          <thead><tr><th>x</th><th>y</th><th>z</th><th class="f">f</th></tr></thead>
          <tbody>
            <tr v-for="(r, i) in ROWS" :key="i" :class="{ one: f[i] }">
              <td>{{ r[0] }}</td><td>{{ r[1] }}</td><td>{{ r[2] }}</td>
              <td class="f"><button class="cell" :class="{ on: f[i] }" :aria-label="`f(${r.join(', ')}) = ${f[i]}`" @click="toggle(i)">{{ f[i] }}</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="col-12 col-sm-7 column q-gutter-md">
        <div>
          <div class="ctl-label">{{ $t('sims.bool.canon') }}</div>
          <div class="fbox"><MathFormula :tex="canonTex" /></div>
          <div class="text-faint small">{{ $t('sims.bool.cost', { t: canon.length, l: lits(canon) }) }}</div>
        </div>
        <div>
          <div class="ctl-label">{{ $t('sims.bool.min') }}</div>
          <div class="fbox gold"><MathFormula :tex="minTex" /></div>
          <div class="text-faint small">{{ $t('sims.bool.cost', { t: minimal.length, l: lits(minimal) }) }}</div>
          <div v-if="lits(minimal) < lits(canon)" class="text-positive small q-mt-xs"><q-icon name="auto_fix_high" /> {{ $t('sims.bool.saved', { n: lits(canon) - lits(minimal) }) }}</div>
        </div>
        <div class="demorgan">
          <div class="ctl-label">{{ $t('sims.bool.dm') }}</div>
          <MathFormula tex="\overline{x + y} = \overline{x}\cdot\overline{y} \qquad \overline{x \cdot y} = \overline{x} + \overline{y}" />
        </div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <q-btn v-for="p in PRESETS" :key="p.id" outline rounded no-caps color="grey-4" :label="$t(`sims.bool.p.${p.id}`)" @click="preset(p)" />
        <q-btn flat rounded no-caps color="grey-5" icon="clear_all" :label="$t('sims.bool.clear')" @click="f = Array(8).fill(0); custom = true" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import MathFormula from 'components/ui/MathFormula.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// От таблицата към израза: каноничният вид събира по едно произведение за всеки ред с 1 (Буул),
// а най-краткият вид се намира, като се слепват редовете, които се различават само по една променлива.
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7].map(n => [(n >> 2) & 1, (n >> 1) & 1, n & 1])
const V = ['x', 'y', 'z']
const PRESETS = [
  { id: 'maj', f: r => +(r[0] + r[1] + r[2] >= 2) },
  { id: 'par', f: r => (r[0] ^ r[1] ^ r[2]) },
  { id: 'and', f: r => r[0] & r[1] & r[2] },
  { id: 'mux', f: r => (r[2] ? r[1] : r[0]) }
]
const f = ref(ROWS.map(PRESETS[0].f)); const custom = ref(false); const usedMaj = ref(true)
// импликант: низ от '0', '1', '-' за x, y, z
const covers = (imp, r) => [...imp].every((c, k) => c === '-' || +c === r[k])
const ones = computed(() => ROWS.map((r, i) => i).filter(i => f.value[i]))
const canon = computed(() => ones.value.map(i => ROWS[i].join('')))
const minimal = computed(() => {
  const on = ones.value; if (!on.length || on.length === 8) return on.length ? ['---'] : []
  const all = []; const sym = ['0', '1', '-']
  for (const a of sym) for (const b of sym) for (const c of sym) all.push(a + b + c)
  const valid = all.filter(imp => ROWS.every((r, i) => !covers(imp, r) || f.value[i]))
  const sub = (p, q) => [...p].every((c, k) => q[k] === '-' || q[k] === c)
  const primes = valid.filter(p => !valid.some(q => q !== p && sub(p, q)))
  let best = null
  for (let m = 1; m < 1 << primes.length; m++) {
    const pick = primes.filter((_, k) => m >> k & 1)
    if (!on.every(i => pick.some(p => covers(p, ROWS[i])))) continue
    const cost = pick.length * 10 + lits(pick)
    if (!best || cost < best.cost) best = { cost, pick }
  }
  return best ? best.pick : []
})
function lits (terms) { return terms.reduce((s, t) => s + [...t].filter(c => c !== '-').length, 0) }
function termTex (t) { const p = [...t].map((c, k) => (c === '-' ? '' : c === '1' ? V[k] : `\\overline{${V[k]}}`)).filter(Boolean); return p.length ? p.join('\\,') : '1' }
const toTex = terms => (terms.length ? 'f = ' + terms.map(termTex).join(' + ') : 'f = 0')
const canonTex = computed(() => toTex(canon.value)); const minTex = computed(() => toTex(minimal.value))
function toggle (i) { const a = [...f.value]; a[i] = 1 - a[i]; f.value = a; custom.value = true; sfx('click') }
function preset (p) { f.value = ROWS.map(p.f); custom.value = false; if (p.id === 'maj') usedMaj.value = true; sfx('pop') }
function reset () { f.value = ROWS.map(PRESETS[0].f); custom.value = false }
const isMaj = computed(() => f.value.every((v, i) => v === PRESETS[0].f(ROWS[i])))
useReport('BooleanSim', () => ({ own: custom.value && ones.value.length >= 2, majority: custom.value && isMaj.value, simplify: custom.value && lits(minimal.value) < lits(canon.value) }))
</script>

<style scoped>
.bool { padding: 8px 4px; }
.tt { border-collapse: separate; border-spacing: 0 4px; margin: 0 auto; font-variant-numeric: tabular-nums; }
.tt th { color: var(--ink-soft); font-weight: 800; padding: 2px 14px; }
.tt td { text-align: center; padding: 2px 14px; font-family: monospace; font-size: 1.1rem; }
.tt tr.one td { color: #ffe7a3; }
.tt .f { border-left: 2px solid var(--line); }
.cell { width: 40px; height: 32px; border-radius: 10px; border: 2px solid #4a4f8a; background: #262a55; color: #c9cbe6; font-weight: 900; font-size: 1.05rem; cursor: pointer; }
.cell.on { background: #ffd76a; border-color: #f5c451; color: #141731; box-shadow: 0 0 12px rgba(245,196,81,.5); }
.cell:focus-visible { outline: 2px solid #fff; }
.fbox { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); border: 1px solid var(--line); overflow-x: auto; font-size: 1.15rem; min-height: 46px; }
.fbox.gold { color: #ffe7a3; border-color: rgba(245,196,81,.45); }
.small { font-size: .85rem; }
.demorgan { font-size: 1rem; color: var(--ink-soft); }
</style>
