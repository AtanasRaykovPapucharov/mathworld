<template>
  <q-page>
    <div class="page-wrap">
      <div class="row items-start no-wrap q-mb-lg q-gutter-x-md">
        <div class="col">
          <div class="text-overline text-accent">{{ $t('lab.kicker') }}</div>
          <h2>{{ $t('lab.title') }}</h2>
          <p class="text-soft q-mt-sm q-mb-none" style="max-width:680px">{{ $t('lab.intro') }}</p>
        </div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="apps" class="pick-btn" :label="$q.screen.gt.xs ? $t('lab.pick') : undefined" :aria-label="$t('lab.pick')" @click="openPicker">
          <q-tooltip v-if="!$q.screen.gt.xs">{{ $t('lab.pick') }}</q-tooltip>
        </q-btn>
      </div>

      <!-- текущата симулация -->
      <div class="cur row items-center no-wrap q-mb-md" :style="{ '--wc': worldOf(current).color }">
        <q-icon :name="current.icon" size="26px" class="q-mr-sm" :style="{ color: worldOf(current).color }" />
        <div class="col ellipsis">
          <div class="text-overline" :style="{ color: worldOf(current).color }">{{ $t(`worlds.${current.worldId}.name`) }} · {{ $t('ui.grade', { n: current.grade }) }}</div>
          <div class="text-h6 text-weight-bold ellipsis">{{ $t(`chapters.${current.id}.idea.title`) }}</div>
        </div>
      </div>

      <transition name="fade" mode="out-in">
        <div :key="current.id" class="row q-col-gutter-lg">
          <div class="col-12 col-lg-8">
            <SimHost :is="SIMS[current.sim]" :name="current.sim" />
          </div>
          <div class="col-12 col-lg-4">
          <MissionPanel :sim="current.sim" class="q-mb-md" />
          <KeyIdea :derive="current.id" :title="$t(`chapters.${current.id}.idea.title`)" :text="$t(`chapters.${current.id}.idea.text`)" :formula="$t(`chapters.${current.id}.idea.formula`)" :essence="$te(`essence.chapters.${current.id}`) ? $t(`essence.chapters.${current.id}`) : ''" :chem="current.worldId === 'chemistry'" />
          </div>
        </div>
      </transition>
    </div>

    <!-- изборът на симулация е в диалог, отворен от бутона горе вдясно -->
    <q-dialog v-model="picker" :position="$q.screen.lt.sm ? 'bottom' : 'right'" :maximized="$q.screen.lt.sm" @show="onShow">
      <q-card class="picker">
        <q-card-section class="row items-center no-wrap q-pb-sm">
          <q-icon name="science" color="accent" size="24px" class="q-mr-sm" />
          <div class="text-h6 text-weight-bold col">{{ $t('lab.pick') }}</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-input v-live="v => (q = v)" ref="inp" v-model="q" outlined dense clearable autofocus type="search" enterkeyhint="search" :placeholder="$t('lab.search')" @keyup.enter="pickFirst">
            <template #prepend><q-icon name="search" /></template>
          </q-input>
        </q-card-section>
        <div ref="listEl" class="plist thin-scroll">
          <div v-for="w in filtered" :key="w.id" class="q-mb-md">
            <div class="text-overline q-px-md" :style="{ color: w.color }">{{ $t(`worlds.${w.id}.name`) }}</div>
            <q-list dense>
              <q-item v-for="c in w.list" :key="c.id" :data-id="c.id" clickable v-ripple :active="current.id === c.id" active-class="active-sim" @click="select(c)">
                <q-item-section avatar><q-icon :name="c.icon" :style="{ color: w.color }" /></q-item-section>
                <q-item-section>{{ $t(`chapters.${c.id}.idea.title`) }}</q-item-section>
                <q-item-section side class="text-faint" style="font-size:.75rem">{{ c.grade }}</q-item-section>
              </q-item>
            </q-list>
          </div>
          <div v-if="!filtered.length" class="text-faint q-pa-md">{{ $t('lab.none') }}</div>
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import { SIMS } from 'src/data/sims'
import { SIM_TITLES } from 'src/data/simTitles'
import SimHost from 'components/ui/SimHost.vue'
import KeyIdea from 'components/ui/KeyIdea.vue'
import MissionPanel from 'components/play/MissionPanel.vue'

const { t, te, locale } = useI18n(); const route = useRoute(); const router = useRouter()
const ALL = PLAYABLE_WORLDS.flatMap(w => w.chapters.map(c => ({ ...c, worldId: w.id })))
const LAST = 'atlas.lab.last'
const worldOf = c => PLAYABLE_WORLDS.find(w => w.id === c.worldId) || PLAYABLE_WORLDS[0]
// ?sim=<глава> (от картата на света, мисии и т.н.); иначе последната отворена; иначе първата
function initial () {
  let last = ''; try { last = localStorage.getItem(LAST) || '' } catch {}
  return ALL.find(c => c.id === route.query.sim) || ALL.find(c => c.id === last) || ALL.find(c => c.id === 'goldberg') || ALL[0]
}
const current = ref(initial())
watch(current, c => { try { localStorage.setItem(LAST, c.id) } catch {} }, { immediate: true })
watch(() => route.query.sim, id => { const c = ALL.find(x => x.id === id); if (c) current.value = c })

const picker = ref(false); const q = ref(''); const listEl = ref(null)
// без главни букви и ударения, „ё“ = „е“; търси по всички думи (в произволен ред)
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/ё/g, 'е').replace(/[₀-₉]/g, d => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(d)])
const tt = k => (te(k) ? t(k) : '')
// текстът, в който се търси: заглавието на идеята, на главата и на симулацията, формулата, светът, класът
const hay = computed(() => {
  void locale.value
  return Object.fromEntries(ALL.map(c => [c.id, norm([
    tt(`chapters.${c.id}.idea.title`), tt(`chapters.${c.id}.title`), SIM_TITLES[c.sim] ? tt(SIM_TITLES[c.sim]) : '',
    tt(`chapters.${c.id}.idea.formula`), tt(`chapters.${c.id}.sim`), tt(`worlds.${c.worldId}.name`), c.id, c.sim.replace(/Sim$/, ''), String(c.grade)
  ].join(' '))]))
})
const filtered = computed(() => {
  const words = norm(q.value).split(/\s+/).filter(Boolean)
  return PLAYABLE_WORLDS.map(w => ({ ...w, list: ALL.filter(c => c.worldId === w.id).filter(c => !words.length || words.every(x => hay.value[c.id].includes(x))) })).filter(w => w.list.length)
})
const inp = ref(null)
function onShow () { if (!q.value) scrollToCurrent() }
watch(q, () => { if (listEl.value) listEl.value.scrollTop = 0 })
function pickFirst () { const f = filtered.value[0]?.list[0]; if (f) select(f) }
function openPicker () { q.value = ''; picker.value = true }
async function scrollToCurrent () {
  await nextTick()
  const el = listEl.value?.querySelector(`[data-id="${current.value.id}"]`)
  if (el) listEl.value.scrollTop = el.offsetTop - listEl.value.clientHeight / 3
}
function select (c) {
  current.value = c; picker.value = false
  if (route.query.sim) router.replace({ query: {} })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.pick-btn { flex: none; margin-top: 18px; }
.cur { padding: 10px 14px; border-radius: 16px; background: rgba(255,255,255,.03); border: 1px solid var(--line); border-left: 4px solid var(--wc); }
.picker { width: 380px; max-width: 100vw; height: 100%; max-height: 100vh; display: flex; flex-direction: column; background: #161a3e; }
@media (max-width: 599px) { .picker { width: 100vw; height: 100vh; height: 100dvh; } }
.plist { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding-bottom: 12px; }
.active-sim { background: rgba(245,196,81,.12); color: var(--gold-hi); }
</style>
