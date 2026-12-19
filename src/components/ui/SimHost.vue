<template>
  <!-- Обвивка на симулация: помни плъзгачите, превключвателите и изборите, докато я няма, и ги връща при следващото отваряне -->
  <div ref="hostEl" class="sim-host">
    <transition name="fade">
      <div v-if="restored" class="restored row items-center no-wrap">
        <q-icon name="history" size="16px" class="q-mr-xs" />
        <span class="col ellipsis">{{ $t('simState.restored') }}</span>
        <q-btn flat dense rounded no-caps size="sm" color="accent" icon="restart_alt" :label="$t('simState.reset')" @click="resetState" />
      </div>
    </transition>
    <component :is="is" v-if="mode === '2d'" :key="'2d' + gen" ref="inner" />
    <component :is="comp3d" v-else :key="'3d' + gen" ref="inner" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, provide, defineAsyncComponent, watch, h } from 'vue'
import { SIMS3D } from 'src/data/sims3d'
import { registerSimHost } from 'src/composables/simClock'
import LoadingBlock from 'components/ui/LoadingBlock.vue'
import { i18n } from 'boot/i18n'

// Не пипаме кода на 160-те симулации: обхождаме дървото на компонентите и четем v-model стойностите
// на контролите на Quasar. При връщане ги задаваме чрез същото събитие update:modelValue, което използва v-model.
const props = defineProps({ is: { type: [Object, Function], required: true }, name: { type: String, required: true } })
const KEY = 'atlas.sims.v1'
const CONTROLS = new Set(['QSlider', 'QRange', 'QToggle', 'QCheckbox', 'QRadio', 'QBtnToggle', 'QOptionGroup', 'QSelect', 'QKnob'])
const inner = ref(null); const gen = ref(0); const restored = ref(false)
// 2D ↔ 3D: бутонът е в SimFrame (inject 'sim3d'); 3D вариантът се зарежда едва при нужда
const mode = ref('2d')
// 3D сцената (three.js) е по-голяма – докато се зарежда, показваме въртящ се знак вместо празно място
const Loading3D = { render: () => h(LoadingBlock, { text: i18n.global.t('loading.scene3d') }) }
const comp3d = computed(() => (SIMS3D[props.name]
  ? defineAsyncComponent({ loader: SIMS3D[props.name], loadingComponent: Loading3D, delay: 120, timeout: 30000 })
  : null))
const key = () => props.name + (mode.value === '3d' ? '·3D' : '')
provide('sim3d', { has: computed(() => !!SIMS3D[props.name]), mode, toggle: () => { save(); mode.value = mode.value === '2d' ? '3d' : '2d' } })
watch(() => props.name, () => { mode.value = '2d' })
watch(mode, () => { ready = false; clearInterval(poll); restore() })
let timer = 0; let poll = 0; let hideT = 0; let ready = false

function controls () {
  const out = []; const root = inner.value?.$; if (!root) return out
  const walk = v => {
    if (!v || typeof v !== 'object') return
    if (v.component) { const c = v.component; const n = c.type?.name; if (CONTROLS.has(n) || (n === 'QInput' && c.props.type === 'number')) out.push(c); walk(c.subTree); return }
    if (Array.isArray(v.children)) for (const ch of v.children) walk(ch)
    if (v.suspense) walk(v.suspense.activeBranch)
  }
  walk(root.subTree)
  return out
}
const plain = v => v === null || ['number', 'string', 'boolean'].includes(typeof v) || (Array.isArray(v) && v.every(x => ['number', 'string', 'boolean'].includes(typeof x))) || (typeof v === 'object' && Object.values(v).every(x => typeof x === 'number'))
function readAll () { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
function save () {
  if (!ready) return
  const list = controls(); if (!list.length) return
  const vals = list.map(c => [c.type.name, plain(c.props.modelValue) ? c.props.modelValue : undefined])
  const all = readAll(); all[key()] = { v: vals, at: Date.now() }
  // пазим най-много 40 симулации, най-старите отпадат
  const keys = Object.keys(all).sort((a, b) => all[b].at - all[a].at); for (const k of keys.slice(40)) delete all[k]
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch {}
}
function applySaved (vals) {
  let changed = 0
  controls().forEach((c, i) => {
    const s = vals[i]; if (!s || s[0] !== c.type.name || s[1] === undefined) return
    if (JSON.stringify(c.props.modelValue) !== JSON.stringify(s[1])) { c.emit('update:modelValue', s[1]); changed++ }
  })
  return changed
}
async function restore () {
  const saved = readAll()[key()]
  let tries = 0
  poll = setInterval(async () => {
    tries++
    const list = controls()
    if (!list.length && tries < 25) return
    clearInterval(poll); ready = true
    if (!saved) return
    let n = applySaved(saved.v); await nextTick(); n += applySaved(saved.v)
    if (n) { restored.value = true; hideT = setTimeout(() => { restored.value = false }, 9000) }
  }, 160)
}
function resetState () {
  const all = readAll(); delete all[key()]; try { localStorage.setItem(KEY, JSON.stringify(all)) } catch {}
  ready = false; restored.value = false; gen.value++
  setTimeout(() => { ready = true }, 600)
}
// анимацията на симулацията спира, докато тя е извън екрана (телефон: по-малко батерия, по-гладко превъртане)
const hostEl = ref(null)
let clock = null; let io = null
onMounted(() => {
  clock = registerSimHost()
  if (typeof IntersectionObserver !== 'undefined' && hostEl.value) {
    io = new IntersectionObserver(es => clock?.set(es.some(e => e.isIntersecting)), { rootMargin: '120px 0px' })
    io.observe(hostEl.value)
  }
})
onBeforeUnmount(() => { io?.disconnect(); clock?.dispose(); clock = null })
onMounted(() => { restore(); timer = setInterval(save, 4000); window.addEventListener('pagehide', save) })
onBeforeUnmount(() => { save(); clearInterval(timer); clearInterval(poll); clearTimeout(hideT); window.removeEventListener('pagehide', save) })
</script>

<style scoped>
.restored { margin-bottom: 8px; padding: 4px 6px 4px 12px; border-radius: 999px; background: rgba(61,214,198,.1); border: 1px solid rgba(61,214,198,.3); color: #bff4ec; font-size: .85rem; max-width: 520px; }
</style>
