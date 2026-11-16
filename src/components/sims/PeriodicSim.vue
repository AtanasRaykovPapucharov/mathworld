<template>
  <SimFrame :title="$t('sims.periodic.title')" :hint="$t('sims.periodic.hint')" @reset="reset">
    <div class="pt-top row no-wrap items-center q-mb-sm">
      <!-- модел на Бор на избрания елемент -->
      <svg viewBox="-120 -120 240 240" class="bohr">
        <circle v-for="(c, i) in cur.shells" :key="'r' + i" :r="22 + i * 14" fill="none" stroke="#a9a6d6" stroke-opacity=".35" />
        <circle r="14" :fill="CAT_COLOR[cur.cat]" /><text y="4" text-anchor="middle" class="nuc">+{{ cur.Z }}</text>
        <g v-for="(c, i) in cur.shells" :key="'s' + i">
          <circle v-for="k in c" :key="k" :cx="(22 + i * 14) * Math.cos(rot(i, k, c))" :cy="(22 + i * 14) * Math.sin(rot(i, k, c))" :r="c > 18 ? 2.2 : 3.2" :fill="i === cur.shells.length - 1 ? '#ffb86b' : '#62b6ff'" />
        </g>
      </svg>
      <div class="col q-pl-md">
        <div class="row items-baseline q-gutter-sm">
          <span class="big" :style="{ color: CAT_COLOR[cur.cat] }">{{ cur.sym }}</span>
          <span class="nm">{{ cur[locale === 'en' ? 'en' : 'bg'] }}</span>
          <span class="text-faint">Z = {{ cur.Z }} · Ar ≈ {{ nf(cur.mass) }}{{ cur.radioactive ? ' · ☢' : '' }}</span>
        </div>
        <div class="text-soft q-mt-xs">{{ $t('sims.atom.cats.' + cur.cat) }} · {{ $t('sims.periodic.block', { b: block(cur) }) }}</div>
        <div class="q-mt-xs">{{ $t('sims.periodic.period', { p: cur.period, s: cur.shells.length }) }}</div>
        <div>{{ groupLine }}</div>
        <div class="text-faint q-mt-xs">{{ $t('sims.atom.shells') }}: {{ cur.shells.join(' · ') }}</div>
      </div>
    </div>

    <div class="ptable-wrap thin-scroll">
      <div class="ptable">
        <div v-for="g in 18" :key="'g' + g" class="gh" :style="{ gridRow: 1, gridColumn: g }">{{ g }}</div>
        <div v-for="pp in 7" :key="'p' + pp" class="ph" :style="{ gridRow: pp + 1, gridColumn: 19 }">{{ pp }}</div>
        <button v-for="e in PERIODIC" :key="e.Z" type="button" class="pt" :class="{ on: e.Z === sel, dim: dimmed(e) }"
          :style="{ gridRow: e.row + 1, gridColumn: e.col, '--c': fill(e), animationDelay: e.Z * 8 + 'ms' }" :title="`${e.Z} ${e[locale === 'en' ? 'en' : 'bg']}`" @click="pickEl(e)">
          <span class="pz">{{ e.Z }}</span><span class="ps">{{ e.sym }}</span>
          <span v-if="mode === 'val' && valence(e)" class="pv">{{ valence(e) }}</span>
        </button>
        <div class="pt ph2" :style="{ gridRow: 7, gridColumn: 3, '--c': fill(PERIODIC[56]) }">57–71</div>
        <div class="pt ph2" :style="{ gridRow: 8, gridColumn: 3, '--c': fill(PERIODIC[88]) }">89–103</div>
      </div>
    </div>

    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
          :options="MODES.map(m => ({ label: $t('sims.periodic.modes.' + m), value: m }))" />
      </div>
      <div class="legend row justify-center items-center q-gutter-sm q-mb-sm">
        <template v-if="mode === 'cat'"><span v-for="c in CATEGORIES" :key="c" class="lg"><span class="sw" :style="{ background: CAT_COLOR[c] }" />{{ $t('sims.atom.cats.' + c) }}</span></template>
        <template v-else-if="mode === 'block'"><span v-for="b in ['s', 'p', 'd', 'f']" :key="b" class="lg"><span class="sw" :style="{ background: BLOCK[b] }" />{{ $t('sims.periodic.block', { b }) }}</span></template>
        <template v-else-if="mode === 'radio'"><span class="lg"><span class="sw" style="background:#5be39b" />{{ $t('sims.periodic.stable') }}</span><span class="lg"><span class="sw" style="background:#ff6b81" />{{ $t('sims.periodic.radioactive') }}</span></template>
        <template v-else><span class="lg">{{ $t('sims.periodic.low') }}</span><span class="grad" :class="mode" /><span class="lg">{{ $t('sims.periodic.high') }}</span></template>
      </div>
      <div class="text-soft text-center">{{ $t('sims.periodic.notes.' + mode) }}</div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { PERIODIC, CATEGORIES, CAT_COLOR } from 'src/data/periodic'
import { sfx } from 'src/composables/sound'

const { locale, t } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const MODES = ['cat', 'block', 'val', 'shells', 'mass', 'radio']
const BLOCK = { s: '#ff8a65', p: '#62b6ff', d: '#f5c451', f: '#ce93d8' }
const VAL = ['#ff6b81', '#ff9f6b', '#ffd23d', '#c8e86b', '#5be39b', '#3dd6c6', '#62b6ff', '#9d8cff']
const sel = ref(11); const mode = ref('cat')
const cur = computed(() => PERIODIC[sel.value - 1])
const block = e => (e.row > 7 ? 'f' : e.Z === 2 || e.col <= 2 ? 's' : e.col >= 13 ? 'p' : 'd')
// външни (валентни) електрони — за главните групи е лесно: 1, 2 и 13–18
const valence = e => (e.Z === 2 ? 2 : block(e) === 's' ? e.col : block(e) === 'p' ? e.col - 10 : 0)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const groupLine = computed(() => {
  const e = cur.value
  if (e.row > 7) return t('sims.periodic.groupF')
  const v = valence(e)
  return v ? t('sims.periodic.group', { g: e.col, r: ROMAN[v - 1], v }) : t('sims.periodic.groupD', { g: e.col })
})
const hsl = (k, h1 = 230, h2 = 0) => `hsl(${h1 + (h2 - h1) * k}, 75%, 62%)`
function fill (e) {
  switch (mode.value) {
    case 'block': return BLOCK[block(e)]
    case 'val': return valence(e) ? VAL[valence(e) - 1] : '#555a8a'
    case 'shells': return hsl((e.shells.length - 1) / 6, 200, 320)
    case 'mass': return hsl(Math.min(1, e.mass / 294), 190, 0)
    case 'radio': return e.radioactive ? '#ff6b81' : '#5be39b'
    default: return CAT_COLOR[e.cat]
  }
}
const dimmed = e => mode.value === 'val' && !valence(e)
function pickEl (e) { sel.value = e.Z; sfx('pop') }
useReport('PeriodicSim', () => ({ sel: sel.value }))
function reset () { sel.value = 11; mode.value = 'cat' }
const time = ref(0); let raf = 0
const rot = (i, k, c) => (2 * Math.PI * k) / c + time.value / (i + 1)
function loop (tt) { time.value = tt / 1000; raf = requestAnimationFrame(loop) }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.bohr { width: 180px; height: 180px; flex: none; }
.nuc { font-size: 10px; font-weight: 800; fill: #141731; }
.big { font-family: 'Philosopher', serif; font-size: 2.6rem; font-weight: 700; line-height: 1; }
.nm { font-size: 1.3rem; font-weight: 800; }
.ptable-wrap { overflow-x: auto; padding: 4px 2px; }
.ptable { display: grid; grid-template-columns: repeat(18, minmax(32px, 1fr)) 16px; grid-template-rows: 16px repeat(7, auto) 10px repeat(2, auto); gap: 3px; min-width: 640px; }
.gh, .ph { font-size: 9px; color: var(--ink-soft); text-align: center; align-self: end; }
.ph { align-self: center; }
.pt { position: relative; aspect-ratio: 1 / 1.05; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0; border-radius: 5px; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--c) 60%, transparent); background: color-mix(in srgb, var(--c) 22%, transparent); color: #e6e9ff; font: inherit;
  transition: transform .15s, background .25s, border-color .25s; animation: popIn .35s var(--ease-spring) both; }
.pt:hover { transform: scale(1.12); z-index: 2; background: color-mix(in srgb, var(--c) 42%, transparent); }
.pt.on { background: var(--c); color: #141731; transform: scale(1.2); z-index: 3; box-shadow: 0 0 0 2px #fff, 0 0 14px var(--c); }
.pt.dim { opacity: .35; }
.pz { font-size: 8px; line-height: 1; opacity: .8; }
.ps { font-size: 13px; font-weight: 800; line-height: 1.1; }
.pv { position: absolute; right: 2px; bottom: 1px; font-size: 8px; font-weight: 800; }
.ph2 { cursor: default; font-size: 8px; font-weight: 700; color: var(--c); }
.ph2:hover { transform: none; }
.legend { font-size: .8rem; color: var(--ink-soft); }
.lg { display: inline-flex; align-items: center; gap: 4px; }
.sw { width: 11px; height: 11px; border-radius: 3px; display: inline-block; }
.grad { display: inline-block; width: 160px; height: 10px; border-radius: 5px; }
.grad.mass { background: linear-gradient(90deg, hsl(190, 75%, 62%), hsl(95, 75%, 62%), hsl(0, 75%, 62%)); }
.grad.shells { background: linear-gradient(90deg, hsl(200, 75%, 62%), hsl(260, 75%, 62%), hsl(320, 75%, 62%)); }
@media (max-width: 600px) { .bohr { width: 120px; height: 120px; } }
</style>
