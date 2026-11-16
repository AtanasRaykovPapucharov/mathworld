<template>
  <div class="einfo" :style="{ '--c': CAT_COLOR[el.cat] }">
    <q-btn flat round dense icon="close" class="close" v-close-popup />
    <!-- заглавие -->
    <div class="row no-wrap items-center q-gutter-md head">
      <ElementCard :z="el.Z" :count="count" style="width: 118px; flex: none" />
      <div class="col">
        <div class="text-h5 text-weight-bold" style="line-height:1.1">{{ name }}</div>
        <div class="text-soft q-mt-xs">{{ other }} · Z = {{ el.Z }}</div>
        <q-badge rounded class="q-mt-sm cat" :style="{ background: CAT_COLOR[el.cat] }">{{ $t('sims.atom.cats.' + el.cat) }}</q-badge>
        <div class="text-faint q-mt-xs" style="font-size:.85rem">{{ $t('play.album.have', { n: count }) }}</div>
      </div>
      <!-- модел на Бор -->
      <svg viewBox="-60 -60 120 120" class="bohr gt-xs" aria-hidden="true">
        <circle v-for="(_, i) in el.shells" :key="'o' + i" :r="R(i)" fill="none" stroke="rgba(255,255,255,.18)" />
        <g class="spin">
          <template v-for="(cnt, i) in el.shells" :key="'s' + i">
            <circle v-for="k in cnt" :key="k" :cx="R(i) * Math.cos((2 * Math.PI * k) / cnt + i)" :cy="R(i) * Math.sin((2 * Math.PI * k) / cnt + i)" r="2" fill="#62b6ff" />
          </template>
        </g>
        <circle r="9" :fill="CAT_COLOR[el.cat]" />
        <text y="3.5" text-anchor="middle" class="nuc">{{ el.sym }}</text>
      </svg>
    </div>

    <!-- свойства -->
    <div class="text-overline text-soft q-mt-md">{{ $t('el.props') }}</div>
    <div class="facts">
      <div v-for="f in facts" :key="f.k" class="fact"><div class="k">{{ f.k }}</div><div class="v">{{ f.v }}</div></div>
    </div>

    <div class="box q-mt-md">
      <div class="text-overline" :style="{ color: CAT_COLOR[el.cat] }">{{ $t('el.behaviour') }}</div>
      <p class="q-mb-none">{{ $t('el.catText.' + el.cat) }}</p>
    </div>
    <div v-if="$te('el.facts.' + el.sym)" class="box gold q-mt-sm">
      <div class="text-overline text-gold"><q-icon name="lightbulb" class="q-mr-xs" />{{ $t('el.fact') }}</div>
      <p class="q-mb-none">{{ $t('el.facts.' + el.sym) }}</p>
    </div>
    <div class="box q-mt-sm">
      <div class="text-overline text-soft"><q-icon name="grid_on" class="q-mr-xs" />{{ $t('el.where') }}</div>
      <p class="q-mb-none">{{ $t('el.whereText', { p: el.period, g: el.row > 7 ? $t('el.whereF') : $t('el.whereGroup', { g: el.col }) }) }}</p>
    </div>

    <div class="row items-center q-mt-md">
      <q-btn flat round dense icon="chevron_left" :disable="!prev" @click="$emit('go', prev)"><q-tooltip>{{ $t('el.prev') }}</q-tooltip></q-btn>
      <q-btn flat round dense icon="chevron_right" :disable="!next" @click="$emit('go', next)"><q-tooltip>{{ $t('el.next') }}</q-tooltip></q-btn>
      <q-space />
      <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="science" :label="$t('el.assemble')" :to="{ name: 'lab', query: { sim: 'atom', z: el.Z } }" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PERIODIC, CAT_COLOR } from 'src/data/periodic'
import ElementCard from './ElementCard.vue'

const props = defineProps({ z: { type: Number, required: true }, count: { type: Number, default: 1 }, owned: { type: Array, default: () => [] } })
defineEmits(['go'])
const { t, locale } = useI18n()
const el = computed(() => PERIODIC[props.z - 1])
const name = computed(() => el.value[locale.value === 'en' ? 'en' : 'bg'])
const other = computed(() => el.value[locale.value === 'en' ? 'bg' : 'en'])
const R = i => 14 + i * 7

const GAS = new Set(['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn'])
const LIQUID = new Set(['Br', 'Hg'])
const METAL_CATS = new Set(['alkali', 'alkaline', 'transition', 'post', 'lanthanide', 'actinide'])
const state = e => (e.Z >= 100 ? 'unknown' : GAS.has(e.sym) ? 'gas' : LIQUID.has(e.sym) ? 'liquid' : 'solid')
const kind = e => (e.cat === 'metalloid' ? 'metalloid' : METAL_CATS.has(e.cat) ? 'metal' : 'nonmetal')
const block = e => (e.row > 7 ? 'f' : e.col <= 2 || e.Z === 2 ? 's' : e.col >= 13 ? 'p' : 'd')
const synthetic = e => e.Z === 43 || e.Z === 61 || e.Z >= 95
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)

const facts = computed(() => {
  const e = el.value
  return [
    { k: t('el.group'), v: e.row > 7 ? t('el.fblock') : e.col },
    { k: t('el.period'), v: e.period },
    { k: t('el.block'), v: block(e) },
    { k: t('el.kind'), v: t('el.kinds.' + kind(e)) },
    { k: t('el.state'), v: t('el.states.' + state(e)) },
    { k: t('el.mass'), v: nf(e.mass) },
    { k: t('el.particles'), v: `${e.Z} ${t('el.p')} · ${e.n} ${t('el.n')} · ${e.Z} ${t('el.e')}` },
    { k: t('el.shells'), v: e.shells.join(', ') },
    { k: t('el.valence'), v: e.shells[e.shells.length - 1] },
    { k: t('el.radioactive'), v: e.radioactive ? t('el.yes') : t('el.no') },
    ...(synthetic(e) ? [{ k: t('el.synthetic'), v: t('el.yes') }] : [])
  ]
})
// листане само между спечелените карти
const idx = computed(() => props.owned.indexOf(props.z))
const prev = computed(() => (idx.value > 0 ? props.owned[idx.value - 1] : null))
const next = computed(() => (idx.value >= 0 && idx.value < props.owned.length - 1 ? props.owned[idx.value + 1] : null))
</script>

<style scoped>
.einfo { position: relative; width: 560px; max-width: 95vw; max-height: 90vh; overflow-y: auto; background: #141731; border: 1px solid var(--line); border-top: 4px solid var(--c); border-radius: 22px; padding: 20px; }
.close { position: absolute; top: 8px; right: 8px; z-index: 2; }
.cat { color: #141731; font-weight: 800; }
.bohr { width: 120px; height: 120px; flex: none; }
.bohr .spin { animation: spin 30s linear infinite; transform-origin: 0 0; }
.nuc { font-size: 8px; font-weight: 900; fill: #141731; }
.facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 6px; }
.fact { padding: 6px 10px; border-radius: 10px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.06); }
.fact .k { font-size: .7rem; color: var(--ink-faint); text-transform: uppercase; letter-spacing: .05em; }
.fact .v { font-weight: 800; }
.box { padding: 10px 14px; border-radius: 14px; background: rgba(255,255,255,.03); border-left: 3px solid var(--c); }
.box.gold { border-left-color: var(--gold); background: rgba(245,196,81,.06); }
.box p { line-height: 1.5; }
@keyframes spin { to { transform: rotate(360deg) } }
</style>
