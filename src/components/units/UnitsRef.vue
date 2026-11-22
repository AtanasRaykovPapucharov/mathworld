<template>
  <div>
    <!-- основните единици -->
    <section class="q-mb-lg">
      <h3 class="q-mb-xs">{{ $t('un.ref.baseTitle') }}</h3>
      <p class="text-soft q-mb-sm">{{ $t('un.ref.baseNote') }}</p>
      <div class="row q-col-gutter-sm">
        <div v-for="b in BASE_UNITS" :key="b.u" class="col-6 col-sm-4 col-md-3">
          <button class="bcard glass column" type="button" @click="focusQ(b.q)">
            <span class="bsym">{{ uSym(b.u) }}</span>
            <span class="bname">{{ uName(b.u) }}</span>
            <span class="text-soft small">{{ qName(b.q) }}</span>
            <span class="bdef formula">{{ b.def }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- представки -->
    <section class="q-mb-lg">
      <h3 class="q-mb-xs">{{ $t('un.ref.prefTitle') }}</h3>
      <p class="text-soft q-mb-sm">{{ $t('un.ref.prefNote') }}</p>
      <div class="prefs">
        <div v-for="p in PREFIXES" :key="p.p" class="pref" :class="{ school: SCHOOL_PREFIXES.includes(p.p) }">
          <b class="pp">{{ p.p }}</b>
          <span class="pn">{{ $t('un.pre.' + p.n) }}</span>
          <span class="pe formula">10{{ sup(p.e) }}</span>
        </div>
      </div>
    </section>

    <!-- търсене и групи -->
    <section>
      <q-input v-live="v => (q = v)" v-model="q" dense outlined dark clearable color="primary" :placeholder="$t('un.ref.search')" class="q-mb-sm">
        <template #prepend><q-icon name="search" /></template>
      </q-input>
      <div class="row q-gutter-xs q-mb-md">
        <q-chip v-for="g in ['all', ...GROUPS]" :key="g" clickable dense :outline="group !== g" color="primary" :text-color="group === g ? 'dark' : 'primary'" @click="group = g">
          {{ $t('un.groups.' + g) }}
        </q-chip>
      </div>
      <div v-if="!shown.length" class="text-soft q-pa-md">{{ $t('un.ref.none') }}</div>
      <div class="row q-col-gutter-md">
        <div v-for="x in shown" :key="x.id" :id="'uq-' + x.id" class="col-12 col-sm-6 col-lg-4">
          <article class="qcard glass" :class="{ hit: x.id === focus }">
            <header class="row items-baseline no-wrap q-mb-xs">
              <h4 class="col">{{ qName(x.id) }}</h4>
              <span class="qsym" :title="$t('un.ref.symbol')">{{ x.sym }}</span>
            </header>
            <div class="line"><span class="k">{{ $t('un.ref.si') }}</span>
              <span v-if="x.si === 'one'">{{ $t('un.ref.dimless') }} (1)</span>
              <span v-else><b class="usym">{{ uSym(x.si) }}</b> {{ uName(x.si) }}<span v-if="x.si === 'dB'" class="text-faint"> · {{ $t('un.ref.notSI') }}</span></span>
            </div>
            <div v-if="NAMED[x.si]" class="line"><span class="k">{{ $t('un.ref.viaNamed') }}</span><span class="formula">1 {{ uSym(x.si) }} = 1 {{ NAMED[x.si] }}</span></div>
            <div v-if="x.b !== '-' && x.b !== uSym(x.si) && x.b !== '1'" class="line"><span class="k">{{ $t('un.ref.viaBase') }}</span><span class="formula">{{ x.b }}</span></div>
            <div class="q-mt-xs">
              <div class="k q-mb-xs">{{ $t('un.ref.other') }}</div>
              <div v-if="x.u.length" class="others">
                <span v-for="u in x.u" :key="u" class="oth" :title="uName(u)">{{ rel(x, u) }}</span>
              </div>
              <div v-else class="text-faint small">{{ $t('un.ref.noOther') }}</div>
            </div>
            <p v-if="te('un.n.' + x.id)" class="note q-mt-sm q-mb-none">{{ $t('un.n.' + x.id) }}</p>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { BASE_UNITS, PREFIXES, SCHOOL_PREFIXES, QUANTITIES, GROUPS, NAMED, UNITS, sup } from 'src/data/units'
import { useUnitText } from 'src/composables/unitText'

const props = defineProps({ focus: { type: String, default: '' } })
const { te, uSym, uName, qName, num, sep } = useUnitText()
const q = ref(''); const group = ref('all')
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[²³]/g, d => (d === '²' ? '2' : '3'))
const hay = x => norm([qName(x.id), x.sym, uName(x.si), uSym(x.si), ...x.u.flatMap(u => [uName(u), uSym(u)])].join(' '))
const shown = computed(() => {
  const s = norm(q.value)
  return QUANTITIES.filter(x => (group.value === 'all' || x.g === group.value) && (!s || hay(x).includes(s)))
})
// „1 km = 1000 m“; при температурата: формулите
function rel (x, u) {
  if (UNITS[u].k === 'C') return `t (°C) = T (K) − 273${sep()}15`
  if (UNITS[u].k === 'F') return `t (°F) = 1${sep()}8 · t (°C) + 32`
  const f = UNITS[u].f / (UNITS[x.si].f || 1)
  return `1 ${uSym(u)} = ${num(f, 6)} ${uSym(x.si)}`
}
function focusQ (id) { q.value = ''; group.value = 'all'; scrollTo(id) }
function scrollTo (id) { nextTick(() => document.getElementById('uq-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })) }
watch(() => props.focus, v => { if (v) { q.value = ''; group.value = 'all'; scrollTo(v) } })
onMounted(() => { if (props.focus) setTimeout(() => scrollTo(props.focus), 300) })
</script>

<style scoped>
.bcard { width: 100%; height: 100%; text-align: left; padding: 10px 12px; color: var(--ink); border: 1px solid var(--line); cursor: pointer; font: inherit; gap: 2px; }
.bcard:hover { border-color: var(--q-primary); }
.bsym { font-size: 1.6rem; font-weight: 900; color: var(--q-primary); line-height: 1.1; }
.bname { font-weight: 800; }
.bdef { font-size: .78rem; color: var(--ink-soft); margin-top: 4px; }
.small { font-size: .85rem; }
.prefs { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 6px; }
.pref { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 8px; padding: 6px 10px; border-radius: 10px; background: rgba(255,255,255,.04); opacity: .65; }
.pref.school { opacity: 1; background: rgba(245,196,81,.1); }
.pref.school .pp { color: var(--q-primary); }
.pp { grid-row: span 2; font-size: 1.3rem; align-self: center; min-width: 1.4em; }
.pn { font-size: .85rem; }
.pe { font-size: .85rem; color: var(--ink-soft); }
.qcard { padding: 12px 14px; height: 100%; border-left: 3px solid var(--q-accent); transition: box-shadow .3s; }
.qcard.hit { box-shadow: 0 0 0 2px var(--q-primary); }
h4 { margin: 0; font-size: 1.08rem; line-height: 1.25; }
.qsym { font-style: italic; font-family: 'Times New Roman', serif; font-size: 1.2rem; color: var(--q-primary); padding-left: 8px; white-space: nowrap; }
.line { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; margin: 2px 0; }
.k { font-size: .78rem; color: var(--ink-soft); text-transform: uppercase; letter-spacing: .04em; min-width: 7.5em; }
.usym { color: var(--q-accent); margin-right: 4px; }
.others { display: flex; flex-wrap: wrap; gap: 4px; }
.oth { font-size: .85rem; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,.06); white-space: nowrap; }
.note { font-size: .88rem; color: var(--ink-soft); border-top: 1px dashed var(--line); padding-top: 6px; }
</style>
