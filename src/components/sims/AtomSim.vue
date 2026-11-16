<template>
  <SimFrame :title="$t('sims.atom.title')" :hint="$t('sims.atom.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <circle v-for="(r, i) in RADII.slice(0, Math.max(1, sh.length))" :key="'o' + i" :cx="CX" :cy="CY" :r="r" fill="none" stroke="#a9a6d6" stroke-opacity=".28" stroke-dasharray="3 5" />
      <!-- ядро -->
      <g>
        <circle v-for="(nu, i) in nucleus" :key="'n' + i" :cx="CX + nu.x" :cy="CY + nu.y" :r="nucR" :fill="nu.p ? '#ff6b81' : '#a9a6d6'" stroke="#141731" :stroke-width="nucR > 4 ? 1 : 0.5" class="nuc" />
      </g>
      <!-- електрони по слоеве -->
      <g v-for="(cnt, s) in sh" :key="'s' + s">
        <circle v-for="k in cnt" :key="k" :cx="CX + RADII[s] * Math.cos(ang(s, k, cnt))" :cy="CY + RADII[s] * Math.sin(ang(s, k, cnt))" :r="cnt > 18 ? 3.2 : 4.6" fill="#62b6ff" style="filter: drop-shadow(0 0 3px #62b6ff)" />
        <text :x="CX + RADII[s] * 0.71 + 4" :y="CY - RADII[s] * 0.71 - 4" class="shl">{{ 'KLMNOPQ'[s] }} {{ cnt }}</text>
      </g>
      <!-- карта на елемента -->
      <g transform="translate(430, 22)">
        <rect width="310" height="356" rx="18" :fill="el ? tint : 'rgba(255,255,255,.04)'" :stroke="el ? color : '#6f6ca3'" stroke-width="2" />
        <text x="18" y="38" class="z" :style="{ fill: color }">{{ p }}</text>
        <text x="292" y="38" text-anchor="end" class="a">A = {{ p + n }}</text>
        <text x="155" y="122" text-anchor="middle" class="sym">{{ el ? el.sym : '?' }}<tspan v-if="charge && el" class="chg" dy="-34">{{ chargeStr }}</tspan></text>
        <text x="155" y="158" text-anchor="middle" class="nm">{{ el ? el[locale === 'en' ? 'en' : 'bg'] : '—' }}</text>
        <template v-if="el">
          <text x="155" y="184" text-anchor="middle" class="cat" :style="{ fill: color }">{{ $t('sims.atom.cats.' + el.cat) }}{{ el.radioactive ? ' · ☢' : '' }}</text>
          <line x1="20" y1="200" x2="290" y2="200" stroke="#a9a6d6" stroke-opacity=".25" />
          <text x="20" y="226" class="k">{{ $t('sims.atom.mass') }}</text><text x="290" y="226" text-anchor="end" class="v">{{ nf(el.mass) }} u</text>
          <text x="20" y="252" class="k">{{ $t('sims.atom.period') }} / {{ $t('sims.atom.group') }}</text><text x="290" y="252" text-anchor="end" class="v">{{ el.period }} / {{ el.row <= 7 ? el.col : $t('sims.atom.fblock') }}</text>
          <text x="20" y="278" class="k">{{ $t('sims.atom.shells') }}</text><text x="290" y="278" text-anchor="end" class="v">{{ sh.join(' · ') || '—' }}</text>
          <text x="20" y="304" class="k">{{ $t('sims.atom.valence') }}</text><text x="290" y="304" text-anchor="end" class="v">{{ sh.length ? sh[sh.length - 1] : 0 }}</text>
          <text x="155" y="336" text-anchor="middle" class="sm">{{ charge === 0 ? $t('sims.atom.neutral') : $t('sims.atom.ion') }} · {{ n === el.n ? $t('sims.atom.common') : $t('sims.atom.isotope') }}</text>
        </template>
      </g>
    </svg>
    <template #controls>
      <div class="row q-gutter-md justify-center items-center">
        <div v-for="c in CTRL" :key="c.k" class="part column items-center">
          <div class="row items-center no-wrap q-gutter-xs">
            <q-btn round dense flat icon="remove" :disable="vals[c.k] <= 0" @click="vals[c.k]--" />
            <span class="cnt" :style="{ color: c.color }">{{ vals[c.k] }}</span>
            <q-btn round dense flat icon="add" :disable="vals[c.k] >= max(c.k)" @click="vals[c.k]++" />
          </div>
          <q-slider v-model="vals[c.k]" :min="0" :max="max(c.k)" dense :style="{ width: '150px', color: c.color }" />
          <div class="text-soft" style="font-size:.85rem"><span class="dot" :style="{ background: c.color }" /> {{ $t('sims.atom.' + c.k) }}</div>
        </div>
        <div class="column q-gutter-xs">
          <q-btn flat rounded color="warning" no-caps dense icon="auto_fix_high" :label="$t('sims.atom.neutralize')" @click="vals.e = vals.p" />
          <q-btn flat rounded color="grey-4" no-caps dense icon="balance" :label="$t('sims.atom.stable')" :disable="!el" @click="vals.n = el.n" />
        </div>
      </div>

      <!-- цялата Менделеева таблица -->
      <div class="text-center text-soft q-mt-lg q-mb-sm">{{ $t('sims.atom.pickHint') }}</div>
      <div class="ptable-wrap thin-scroll">
        <div class="ptable">
          <button v-for="e in PERIODIC" :key="e.Z" type="button" class="pt" :class="{ on: e.Z === vals.p }"
            :style="{ gridRow: e.row, gridColumn: e.col, '--c': CAT_COLOR[e.cat] }" :title="`${e.Z} ${e[locale === 'en' ? 'en' : 'bg']}`" @click="pick(e)">
            <span class="pz">{{ e.Z }}</span><span class="ps">{{ e.sym }}</span>
          </button>
          <div class="pt ph" style="grid-row: 6; grid-column: 3; --c: #f48fb1">57–71</div>
          <div class="pt ph" style="grid-row: 7; grid-column: 3; --c: #ce93d8">89–103</div>
          <div class="gap" />
        </div>
      </div>
      <div class="legend row justify-center q-gutter-sm q-mt-sm">
        <span v-for="c in CATEGORIES" :key="c" class="lg"><span class="sw" :style="{ background: CAT_COLOR[c] }" />{{ $t('sims.atom.cats.' + c) }}</span>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { reactive, computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import SimFrame from 'components/ui/SimFrame.vue'
import { PERIODIC, CATEGORIES, CAT_COLOR, ionShells } from 'src/data/periodic'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const CX = 210; const CY = 200; const RADII = [48, 72, 96, 120, 144, 168, 191]
const CTRL = [{ k: 'p', color: '#ff6b81' }, { k: 'n', color: '#a9a6d6' }, { k: 'e', color: '#62b6ff' }]
const vals = reactive({ p: 6, n: 6, e: 6 })
const max = k => (k === 'p' ? 118 : k === 'n' ? 180 : Math.min(121, vals.p + 3))
watch(() => vals.p, v => { if (vals.e > v + 3) vals.e = v + 3 })
const p = computed(() => vals.p); const n = computed(() => vals.n)
const el = computed(() => PERIODIC[vals.p - 1])
const color = computed(() => (el.value ? CAT_COLOR[el.value.cat] : '#6f6ca3'))
const tint = computed(() => color.value + '1f')
const charge = computed(() => vals.p - vals.e)
const chargeStr = computed(() => (Math.abs(charge.value) === 1 ? '' : Math.abs(charge.value)) + (charge.value > 0 ? '+' : '−'))
const sh = computed(() => (vals.p ? ionShells(vals.p, vals.e) : []))
// ядрото: точки по „слънчогледова“ спирала; размерът се смалява при много нуклони, за да се побере
const total = computed(() => vals.p + vals.n)
const nucR = computed(() => Math.max(1.5, Math.min(7, 33 / Math.sqrt(Math.max(1, total.value)))))
const nucleus = computed(() => {
  const T = total.value; const c = nucR.value * 0.98
  return Array.from({ length: T }, (_, k) => {
    const r = c * Math.sqrt(k + 0.5); const a = k * 2.39996
    return { x: r * Math.cos(a), y: r * Math.sin(a), p: Math.floor(((k + 1) * vals.p) / T) > Math.floor((k * vals.p) / T) }
  })
})
function pick (e) { vals.p = e.Z; vals.n = e.n; vals.e = e.Z; sfx('pop') }
// /lab?sim=atom&z=26 — отваря атома на дадения елемент (напр. от Албума)
const qz = Number(useRoute()?.query?.z)
if (qz >= 1 && qz <= 118) { const e0 = PERIODIC[qz - 1]; vals.p = e0.Z; vals.n = e0.n; vals.e = e0.Z }
useReport('AtomSim', () => ({ p: vals.p, n: vals.n, e: vals.e }))
const time = ref(0); let raf = 0
const ang = (s, k, cnt) => (2 * Math.PI * k) / cnt + time.value * (0.9 / (s + 1))
function loop (t) { time.value = t / 1000; raf = requestAnimationFrame(loop) }
function reset () { vals.p = 6; vals.n = 6; vals.e = 6 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.nuc { animation: popIn .35s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
.shl { font-size: 10px; fill: #a9a6d6; opacity: .7; }
.z { font-size: 24px; font-weight: 800; }
.a { font-size: 16px; font-weight: 800; fill: #a9a6d6; }
.sym { font-family: 'Philosopher', serif; font-size: 76px; font-weight: 700; fill: #ffe0bf; }
.chg { font-size: 28px; fill: #ffb86b; }
.nm { font-size: 20px; font-weight: 800; }
.cat { font-size: 14px; font-weight: 800; }
.k { font-size: 13px; fill: #a9a6d6; } .v { font-size: 14px; font-weight: 800; fill: #e6e9ff; }
.sm { font-size: 12.5px; fill: #a9a6d6; }
.cnt { font-size: 1.6rem; font-weight: 800; min-width: 44px; text-align: center; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.part { padding: 6px 14px; border-radius: 14px; background: rgba(255,255,255,.04); }
.ptable-wrap { overflow-x: auto; padding-bottom: 4px; }
.ptable { display: grid; grid-template-columns: repeat(18, minmax(30px, 1fr)); grid-template-rows: repeat(7, auto) 10px repeat(2, auto); gap: 3px; min-width: 600px; }
.gap { grid-row: 8; grid-column: 1 / -1; }
.pt { position: relative; aspect-ratio: 1 / 1.05; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0; border-radius: 5px; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--c) 55%, transparent); background: color-mix(in srgb, var(--c) 16%, transparent); color: #e6e9ff; font: inherit; transition: transform .15s, background .15s; }
.pt:hover { transform: scale(1.12); z-index: 2; background: color-mix(in srgb, var(--c) 35%, transparent); }
.pt.on { background: var(--c); color: #141731; transform: scale(1.18); z-index: 3; box-shadow: 0 0 0 2px #fff, 0 0 14px var(--c); }
.pz { font-size: 8px; line-height: 1; opacity: .8; }
.ps { font-size: 13px; font-weight: 800; line-height: 1.1; }
.ph { cursor: default; font-size: 8px; font-weight: 700; color: var(--c); }
.ph:hover { transform: none; }
.legend { font-size: .78rem; color: var(--ink-soft); }
.lg { display: inline-flex; align-items: center; gap: 4px; }
.sw { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
</style>
