<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent">{{ $t('sci.nav') }}</div>
      <h2>{{ $t('sci.title') }}</h2>
      <p class="text-soft" style="max-width:720px">{{ $t('sci.subtitle') }}</p>

      <div class="row items-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="filter" unelevated rounded no-caps dense toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="filters"
          :options="FILTERS.map(f => ({ value: f, label: $t('sci.filters.' + f) }))" />
        <q-input v-live="v => (q = v)" v-model="q" dense outlined rounded clearable :placeholder="$t('sci.search')" class="search">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <q-space />
        <div class="readout"><q-icon name="workspace_premium" color="amber" class="q-mr-xs" />{{ $t('sci.unlocked', { n: unlockedCount, m: SCIENTISTS.length }) }}
          <q-tooltip v-if="$q.screen.gt.xs">{{ $t('sci.unlockHint') }}</q-tooltip>
        </div>
      </div>
      <p class="lt-sm text-faint q-mt-sm q-mb-none" style="font-size:.85rem">{{ $t('sci.unlockHint') }}</p>

      <div v-if="!groups.length" class="text-soft q-pa-lg">{{ $t('sci.none') }}</div>
      <section v-for="g in groups" :key="g.key" class="q-mb-lg">
        <div class="era">{{ g.label }}</div>
        <div class="grid">
          <button v-for="s in g.items" :key="s.id" type="button" class="card" :class="{ locked: !isUnlocked(s) }" @click="open(s)">
            <ScientistPortrait :s="s" :size="84" :alt="$t(`sci.people.${s.id}.name`)" :locked="!isUnlocked(s)" />
            <div class="name">{{ $t(`sci.people.${s.id}.name`) }}</div>
            <div class="years">{{ years(s) }}</div>
            <div class="known">{{ $t(`sci.people.${s.id}.known`) }}</div>
            <div class="chips">
              <span v-for="fl in s.fields" :key="fl" class="dot" :style="{ background: FIELD_COLOR[fl] }"><q-tooltip>{{ $t('sci.fields.' + fl) }}</q-tooltip></span>
              <span v-if="s.bg" class="bgflag"><i /><i /><i /></span>
            </div>
            <q-icon v-if="!isUnlocked(s)" name="lock" class="medal lockic" />
          </button>
        </div>
      </section>

      <q-dialog v-model="dialog">
        <div v-if="cur" class="detail" :class="{ gold: isUnlocked(cur), locked: !isUnlocked(cur) }">
          <q-btn flat round dense icon="close" class="close" v-close-popup />
          <div class="row no-wrap items-center q-gutter-md">
            <ScientistPortrait :s="cur" :size="132" :alt="$t(`sci.people.${cur.id}.name`)" :locked="!isUnlocked(cur)" />
            <div class="col">
              <div class="text-h6 text-weight-bold" style="line-height:1.2">{{ $t(`sci.people.${cur.id}.name`) }}</div>
              <div class="text-soft">{{ years(cur) }}</div>
              <div class="q-mt-xs">
                <q-badge v-for="fl in cur.fields" :key="fl" rounded class="q-mr-xs" :style="{ background: FIELD_COLOR[fl], color: '#141731' }">{{ $t('sci.fields.' + fl) }}</q-badge>
              </div>
              <div class="text-accent q-mt-xs" style="font-size:.95rem">{{ $t(`sci.people.${cur.id}.known`) }}</div>
              <router-link v-for="nb in (NOBEL_BY_SCI[cur.id] || [])" :key="nb.cat + nb.year" :to="{ name: 'nobel' }" class="nobel-badge q-mt-xs q-mr-xs" @click="dialog = false">
                <q-icon name="military_tech" class="q-mr-xs" />{{ $t('nobel.nobelBadge', { f: $t('nobel.fields.' + nb.cat), y: nb.year }) }}
              </router-link>
            </div>
          </div>
          <!-- заключен учен: как се отключва -->
          <div v-if="!isUnlocked(cur)" class="howto q-mt-md">
            <div class="text-overline text-soft"><q-icon name="lock" class="q-mr-xs" />{{ $t('sci.lockedTitle') }}</div>
            <p class="q-mb-sm">{{ $t('sci.lockedText') }}</p>
            <div class="row q-gutter-xs">
              <q-btn v-for="c in related(cur)" :key="c.id" dense unelevated no-caps rounded size="sm" color="primary" text-color="dark" icon="play_arrow"
                :label="$t(`chapters.${c.id}.title`)" :to="{ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }" @click="dialog = false" />
            </div>
            <p class="text-faint q-mt-sm q-mb-none" style="font-size:.85rem"><q-icon name="redeem" class="q-mr-xs" />{{ $t('sci.lockedOther') }}</p>
            <div class="row items-center q-mt-sm">
              <span class="text-faint q-mr-sm" style="font-size:.85rem">{{ $t('buy.orBuy') }}</span>
              <q-btn unelevated rounded no-caps size="sm" icon="diamond" :color="profile.diamonds >= SCIENTIST_PRICE ? 'accent' : 'grey-8'" :text-color="profile.diamonds >= SCIENTIST_PRICE ? 'dark' : 'grey-5'"
                :label="`${$t('buy.unlockFor')} · ${SCIENTIST_PRICE}`" @click="buyScientist(cur.id)" />
            </div>
          </div>
          <template v-else>
          <div class="emblem">{{ emblem(cur) }}</div>
          <div class="ess">
            <div class="text-overline text-gold">{{ $t('sci.essence') }}</div>
            <p class="q-mb-none">{{ $t(`sci.people.${cur.id}.essence`) }}</p>
          </div>
          <div v-if="eventOf(cur)" class="q-mt-md">
            <q-btn dense unelevated no-caps rounded size="sm" color="grey-9" icon="travel_explore" :label="`${$t('map.onMap')}: ${$t(`map.ev.${eventOf(cur).id}.t`)}`"
              :to="{ name: 'map', query: { ev: eventOf(cur).id } }" @click="dialog = false" />
          </div>
          <div v-if="related(cur).length" class="q-mt-md">
            <div class="text-overline text-soft">{{ $t('sci.related') }}</div>
            <div class="row q-gutter-xs">
              <q-btn v-for="c in related(cur)" :key="c.id" dense unelevated no-caps rounded size="sm" :color="progress.isDone(c.id) ? 'amber-8' : 'grey-9'"
                :icon="progress.isDone(c.id) ? 'check' : 'play_arrow'" :label="$t(`chapters.${c.id}.title`)"
                :to="{ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }" @click="dialog = false" />
            </div>
          </div>
          </template>
          <div class="note">{{ $t('sci.portraitNote') }}</div>
        </div>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { EVENTS } from 'src/data/events'
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { SCIENTISTS, FIELD_COLOR, fmtYear } from 'src/data/scientists'
import { ALL_CHAPTERS } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { usePlay } from 'stores/play'
import { NOBEL_BY_SCI } from 'src/data/nobel'
import { useProfile } from 'stores/profile'
import { usePurchase } from 'src/composables/purchase'
import ScientistPortrait from 'components/play/ScientistPortrait.vue'
import { sfx } from 'src/composables/sound'

const { t, te, locale } = useI18n()
const progress = useProgress()
const FILTERS = ['all', 'math', 'phys', 'chem', 'bg', 'mine']
const filter = ref('all')
const q = ref('')
const cur = ref(null)
const dialog = ref(false)

const BY_ID = Object.fromEntries(ALL_CHAPTERS.map(c => [c.id, c]))
const related = s => s.chapters.map(id => BY_ID[id]).filter(Boolean)
const eventOf = s => EVENTS.find(e => e.sci === s.id)
const play = usePlay()
const profile = useProfile()
const { buyScientist, SCIENTIST_PRICE } = usePurchase()
const isUnlocked = s => play.sciUnlocked(s.id)
const unlockedCount = computed(() => play.sciCount)
const years = s => (s.died ? `${fmtYear(s.born, t('sci.bc'))} – ${fmtYear(s.died, t('sci.bc'))}` : `${t('sci.bornIn')} ${fmtYear(s.born, t('sci.bc'))}`)
const emblem = s => te(`sci.people.${s.id}.emblem`) ? t(`sci.people.${s.id}.emblem`) : s.emblem
const norm = x => String(x || '').toLocaleLowerCase()

const list = computed(() => {
  void locale.value
  const needle = norm(q.value).trim()
  return SCIENTISTS.filter(s => {
    if (filter.value === 'bg' && !s.bg) return false
    if (filter.value === 'mine' && !isUnlocked(s)) return false
    if (['math', 'phys', 'chem'].includes(filter.value) && !s.fields.includes(filter.value)) return false
    if (!needle) return true
    return [t(`sci.people.${s.id}.name`), t(`sci.people.${s.id}.known`), s.emblem].some(x => norm(x).includes(needle))
  }).sort((a, b) => a.born - b.born)
})

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']
function eraOf (born) {
  if (born < 500) return { key: 'ancient', label: t('sci.ancient') }
  const c = Math.floor((born - 1) / 100) + 1
  if (c < 15) return { key: 'medieval', label: t('sci.medieval') }
  return { key: 'c' + c, label: t('sci.century', { n: ROMAN[c] }) }
}
const groups = computed(() => {
  const out = []
  for (const s of list.value) {
    const e = eraOf(s.born)
    let g = out[out.length - 1]
    if (!g || g.key !== e.key) { g = { ...e, items: [] }; out.push(g) }
    g.items.push(s)
  }
  return out
})

function open (s) { cur.value = s; dialog.value = true; sfx('click') }
const route = useRoute()
onMounted(() => { const s = SCIENTISTS.find(x => x.id === route.query.id); if (s) { cur.value = s; dialog.value = true } })
</script>

<style scoped>
.filters :deep(.q-btn) { padding: 2px 12px; }
.search { width: 220px; }
.era { font-family: var(--font-display, inherit); font-weight: 700; color: var(--ink-soft); letter-spacing: .06em; text-transform: uppercase; font-size: .85rem; margin: 8px 0 10px; display: flex; align-items: center; gap: 10px; }
.era::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 14px 10px 12px; border-radius: 18px; border: 1px solid var(--line); background: linear-gradient(180deg, #1b1f42, #141731); color: inherit; cursor: pointer; text-align: center; transition: transform .15s, box-shadow .15s, border-color .15s; font: inherit; }
.card:hover { transform: translateY(-3px); border-color: rgba(255,255,255,.25); box-shadow: 0 8px 22px rgba(0,0,0,.35); }
.card.locked { background: rgba(255,255,255,.02); border-style: dashed; }
.card.locked .name, .card.locked .known, .card.locked .years { color: var(--ink-faint); }
.card.locked .chips { filter: grayscale(1); opacity: .5; }
.lockic { color: var(--ink-faint) !important; }
.nobel-badge { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: 999px; font-size: .8rem; font-weight: 800; color: #4a3208; background: linear-gradient(135deg, #ffe7a3, #d9a441); text-decoration: none; }
.howto { padding: 10px 14px; border-radius: 14px; background: rgba(255,255,255,.04); border-left: 3px solid var(--ink-faint); }
.name { font-weight: 700; line-height: 1.2; margin-top: 4px; font-size: .95rem; }
.years { font-size: .78rem; color: var(--ink-soft); }
.known { font-size: .8rem; color: var(--ink-soft); line-height: 1.25; }
.chips { display: flex; gap: 5px; align-items: center; margin-top: 2px; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bgflag { display: inline-flex; flex-direction: column; width: 15px; height: 10px; border-radius: 2px; overflow: hidden; }
.bgflag i { flex: 1; } .bgflag i:nth-child(1) { background: #fff; } .bgflag i:nth-child(2) { background: #00966e; } .bgflag i:nth-child(3) { background: #d62612; }
.medal { position: absolute; top: 8px; right: 8px; color: #f5c451; font-size: 20px; }
.detail { position: relative; width: 460px; max-width: 94vw; background: #141731; border: 1px solid var(--line); border-radius: 22px; padding: 22px; }
.detail.gold { border-color: #f5c451; }
.detail.locked { border-style: dashed; }
.close { position: absolute; top: 8px; right: 8px; }
.emblem { margin: 16px 0 10px; text-align: center; font-size: 1.45rem; font-weight: 700; color: #f5c451; font-family: 'Cambria Math', 'STIX Two Math', serif; padding: 8px; border-radius: 12px; background: rgba(245,196,81,.07); overflow-wrap: anywhere; }
.ess { border-left: 3px solid #f5c451; padding: 4px 0 4px 12px; }
.ess p { line-height: 1.55; }
.note { margin-top: 14px; font-size: .72rem; color: var(--ink-soft); opacity: .7; text-align: right; }
</style>
