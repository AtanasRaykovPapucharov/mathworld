<template>
  <SimFrame :title="$t('un.sims.chain.title')" :hint="$t('un.sims.chain.hint')" @reset="reset">
    <div class="chain-stage">
      <div class="qname">{{ qName(qid) }}</div>
      <div class="chain">
        <!-- началото -->
        <div class="frac">
          <div class="nu"><b class="val">{{ num(value, 6) }}</b> <template v-for="(a, i) in start.nu" :key="'sn' + i"><span :class="{ x: a.x }">{{ a.s }}</span>{{ ' ' }}</template></div>
          <template v-if="start.de.length"><div class="bar" /><div class="de"><template v-for="(a, i) in start.de" :key="'sd' + i"><span :class="{ x: a.x }">{{ a.s }}</span>{{ ' ' }}</template></div></template>
        </div>
        <!-- дробите, равни на 1 -->
        <template v-for="(f, i) in steps" :key="i">
          <span class="dot">·</span>
          <span v-if="f.pow > 1" class="paren">(</span>
          <div class="frac one">
            <div class="nu">{{ f.nuN }} <span :class="{ x: f.nuX }">{{ f.nuU }}</span></div>
            <div class="bar" />
            <div class="de">{{ f.deN }} <span :class="{ x: f.deX }">{{ f.deU }}</span></div>
          </div>
          <span v-if="f.pow > 1" class="paren">)<sup>{{ f.pow }}</sup></span>
        </template>
        <span class="dot">=</span>
        <div class="result"><b>{{ num(result, 6) }}</b> {{ uSym(to) }}</div>
      </div>
      <p class="ones">{{ $t('un.sims.chain.ones') }}</p>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('un.sims.chain.qty') }}</div>
          <q-select v-model="qid" dense outlined dark emit-value map-options options-dense color="primary" :options="Q_OPTS.map(q => ({ label: qName(q.id), value: q.id }))" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('un.sims.chain.value') }}</div>
          <q-input v-model="raw" dense outlined dark color="primary" inputmode="decimal" :error="!Number.isFinite(value)" hide-bottom-space />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('un.sims.chain.from') }}</div>
          <q-select v-model="from" dense outlined dark emit-value map-options options-dense color="primary" :options="uOpts" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('un.sims.chain.to') }}</div>
          <div class="row no-wrap items-center q-gutter-xs">
            <q-select v-model="to" class="col" dense outlined dark emit-value map-options options-dense color="accent" :options="uOpts" />
            <q-btn flat round dense icon="swap_horiz" color="grey-4" @click="swap"><q-tooltip>{{ $t('un.sims.chain.swap') }}</q-tooltip></q-btn>
          </div>
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { QUANTITIES, Q_BY_ID, UNITS, chainOf, convert, parseNum, sup, stepFrac } from 'src/data/units'
import { useUnitText } from 'src/composables/unitText'

const { uSym, uName, qName, num } = useUnitText()
const Q_OPTS = QUANTITIES.filter(q => q.lv && q.id !== 'temp' && q.u.some(u => UNITS[u]?.f))
const qid = ref('speed'); const from = ref('kmh'); const to = ref('ms1'); const raw = ref('72')
const units = computed(() => [Q_BY_ID[qid.value].si, ...Q_BY_ID[qid.value].u].filter(u => UNITS[u]?.f && u !== 'pct'))
const uOpts = computed(() => units.value.map(u => ({ label: `${uSym(u)} · ${uName(u)}`, value: u })))
watch(qid, () => { const u = units.value; from.value = u[1] || u[0]; to.value = u[0]; raw.value = '1' })
watch(from, v => { if (v === to.value) to.value = units.value.find(u => u !== v) })
watch(to, v => { if (v === from.value) from.value = units.value.find(u => u !== v) })
const value = computed(() => parseNum(raw.value))
const result = computed(() => (Number.isFinite(value.value) ? convert(value.value, from.value, to.value) : NaN))
const supE = e => (e === 1 ? '' : sup(e))

const chain = computed(() => chainOf(from.value, to.value))
// началото като дроб: в числителя положителните степени, в знаменателя отрицателните
const start = computed(() => {
  const p = UNITS[from.value].p; const conv = new Set((chain.value || []).map(c => c.a))
  if (!p || !chain.value) return { nu: [{ s: uSym(from.value), x: true }], de: [] }
  const nu = []; const de = []
  for (const [k, e] of Object.entries(p)) (e > 0 ? nu : de).push({ s: k + supE(Math.abs(e)), x: conv.has(k) })
  return { nu, de }
})
const steps = computed(() => {
  const f = from.value; const t = to.value
  if (chain.value) {
    return chain.value.map(c => {
      const f = stepFrac(c)
      return { nuN: num(f.nuN, 6), nuU: f.nuU, nuX: f.aUp, deN: num(f.deN, 6), deU: f.deU, deX: !f.aUp, pow: Math.abs(c.e) }
    })
  }
  // през единицата на SI
  const si = Q_BY_ID[qid.value].si; const out = []
  const k1 = UNITS[f].f / UNITS[si].f; const k2 = UNITS[t].f / UNITS[si].f
  if (f !== si) out.push({ nuN: num(k1 >= 1 ? k1 : 1, 6), nuU: uSym(si), nuX: t !== si, deN: num(k1 >= 1 ? 1 : 1 / k1, 6), deU: uSym(f), deX: true, pow: 1 })
  if (t !== si) out.push({ nuN: num(k2 >= 1 ? 1 : 1 / k2, 6), nuU: uSym(t), deN: num(k2 >= 1 ? k2 : 1, 6), deU: uSym(si), deX: true, pow: 1 })
  return out
})
function swap () { const a = from.value; from.value = to.value; to.value = a }
function reset () { qid.value = 'speed'; setTimeout(() => { from.value = 'kmh'; to.value = 'ms1'; raw.value = '72' }) }
</script>

<style scoped>
.chain-stage { padding: 22px 16px 10px; min-height: 230px; display: flex; flex-direction: column; justify-content: center; }
.qname { text-align: center; color: var(--q-accent); font-weight: 800; letter-spacing: .04em; text-transform: uppercase; font-size: .85rem; margin-bottom: 10px; }
.chain { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 8px; font-size: 1.35rem; }
.frac { display: inline-flex; flex-direction: column; align-items: center; padding: 4px 10px; border-radius: 12px; }
.frac.one { background: rgba(61,214,198,.09); border: 1px dashed rgba(61,214,198,.5); }
.frac .bar { align-self: stretch; height: 2px; background: currentColor; margin: 3px 0; opacity: .8; }
.nu, .de { white-space: nowrap; }
.val { color: #f5c451; }
.x { position: relative; color: #ff8fa0; }
.x::after { content: ''; position: absolute; left: -2px; right: -2px; top: 52%; border-top: 2px solid #ff8fa0; transform: rotate(-14deg); }
.dot { color: var(--ink-soft); font-weight: 800; }
.paren { font-size: 2.2rem; color: var(--ink-soft); line-height: 1; }
.paren sup { font-size: 1rem; color: #3dd6c6; font-weight: 800; }
.result { padding: 6px 14px; border-radius: 12px; background: rgba(91,227,155,.14); color: #5be39b; white-space: nowrap; }
.ones { text-align: center; color: var(--ink-soft); font-size: .9rem; margin: 14px 0 0; }
@media (max-width: 599px) { .chain { font-size: 1.1rem; } }
</style>
