<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent">{{ $t('films.kicker') }}</div>
      <h2>{{ $t('films.title') }}</h2>
      <p class="text-soft" style="max-width:760px">{{ $t('films.subtitle') }}</p>

      <div class="row items-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="filter" unelevated rounded no-caps dense toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="filters"
          :options="FILTERS.map(x => ({ value: x, label: $t('films.filters.' + x) }))" />
        <q-input v-live="v => (q = v)" v-model="q" dense outlined rounded clearable :placeholder="$t('films.search')" class="search">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <q-space />
        <div class="readout">{{ $t('films.count', { n: list.length }) }}</div>
      </div>

      <div v-if="!list.length" class="text-soft q-pa-lg">{{ $t('films.none') }}</div>
      <section v-for="sec in sections" :key="sec.k" class="q-mb-xl">
        <div class="era">{{ $t('films.sections.' + sec.k) }}</div>
        <p v-if="sec.k === 'khalili'" class="text-soft q-mt-none" style="max-width:760px">{{ $t('films.khaliliAbout') }}</p>
        <div class="grid">
          <article v-for="fm in sec.items" :key="fm.id" class="film glass">
            <!-- преглед: стилизиран „кадър“ с бутон за пускане (води към търсене в YouTube) -->
            <a :href="links(fm).youtube" target="_blank" rel="noopener" class="poster" :style="posterStyle(fm)" :aria-label="$t('films.watch') + ': ' + fm.title">
              <q-icon :name="ICON[fm.fields[0]]" class="glyph" />
              <span class="ptitle">{{ fm.title }}</span>
              <span class="pby">{{ fm.by }} · {{ fm.year }}</span>
              <span class="play"><q-icon name="play_arrow" size="30px" /></span>
              <span class="kind">{{ $t('films.kinds.' + fm.kind) }}<template v-if="fm.eps"> · {{ $t('films.eps', { n: fm.eps }) }}</template></span>
            </a>
            <div class="body">
              <div class="t">{{ bgTitle(fm) || fm.title }}</div>
              <div v-if="bgTitle(fm)" class="ot">{{ fm.title }}</div>
              <div class="meta">
                {{ fm.year }}<template v-if="fm.ch"> · {{ fm.ch }}</template> · {{ fm.by }}
                <q-badge rounded class="q-ml-xs" text-color="dark" :color="age(fm) === 16 ? 'red-3' : age(fm) === 12 ? 'orange-4' : 'positive'" :label="$t('films.age.' + age(fm))" />
              </div>
              <p class="d">{{ $t('films.d.' + fm.id) }}</p>
              <div class="chips">
                <span v-for="fl in fm.fields" :key="fl" class="fchip" :style="{ '--c': COLORS[fl] }">{{ $t('films.filters.' + fl) }}</span>
                <router-link v-for="s in (fm.sci || []).map(sciOf).filter(Boolean)" :key="s.id" :to="{ name: 'scientists', query: { id: s.id } }" class="sci">
                  <ScientistPortrait :s="s" :size="22" :locked="!play.sciUnlocked(s.id)" /> {{ $t(`sci.people.${s.id}.name`) }}
                </router-link>
                <router-link v-for="c in (fm.chapters || []).map(chOf).filter(Boolean)" :key="c.id" :to="{ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }" class="chap">
                  <q-icon name="play_circle" size="14px" /> {{ $t(`chapters.${c.id}.title`) }}
                </router-link>
              </div>
              <div class="row q-gutter-xs q-mt-sm">
                <q-btn unelevated rounded dense no-caps size="sm" color="red-6" icon="smart_display" class="q-px-sm" :label="$t('films.watch')" :href="links(fm).youtube" target="_blank" />
                <q-btn outline rounded dense no-caps size="sm" color="grey-4" icon="menu_book" class="q-px-sm" :label="$t('films.wiki')" :href="links(fm).wiki" target="_blank" />
                <q-btn outline rounded dense no-caps size="sm" color="amber" icon="movie" class="q-px-sm" :label="$t('films.imdb')" :href="links(fm).imdb" target="_blank" />
              </div>
            </div>
          </article>
        </div>
      </section>
      <p class="text-faint" style="font-size:.82rem">{{ $t('films.note') }}</p>
    </div>
  </q-page>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { FILMS, AL_KHALILI, links } from 'src/data/films'
import { SCIENTISTS } from 'src/data/scientists'
import { ALL_CHAPTERS } from 'src/data/worlds'
import { usePlay } from 'stores/play'
import ScientistPortrait from 'components/play/ScientistPortrait.vue'

const { t, te, locale } = useI18n()
const play = usePlay()
const FILTERS = ['all', 'khalili', 'math', 'phys', 'chem', 'astro', 'film']
const COLORS = { math: '#f5c451', phys: '#62b6ff', chem: '#ffb86b', astro: '#9d8cff' }
const ICON = { math: 'functions', phys: 'bolt', chem: 'science', astro: 'auto_awesome' }
const route = useRoute()
const filter = ref('all'); const q = ref(String(route.query.q || ''))
watch(() => route.query.q, v => { if (v) q.value = String(v) })

const sciOf = id => SCIENTISTS.find(s => s.id === id)
const BY_CH = Object.fromEntries(ALL_CHAPTERS.map(c => [c.id, c]))
const chOf = id => BY_CH[id]
const age = fm => fm.age || 'all'
const bgTitle = fm => (locale.value !== 'en' && te(`films.bgTitle.${fm.id}`) ? t(`films.bgTitle.${fm.id}`) : '')
// „кадърът“ е оригинална рисунка: градиент по темата и голям знак, без чужди плакати
function posterStyle (fm) {
  const a = COLORS[fm.fields[0]]; const b = COLORS[fm.fields[1] || fm.fields[0]]
  const h = [...fm.id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 360
  return { background: `radial-gradient(120% 90% at ${20 + (h % 60)}% 10%, ${a}55, transparent 60%), linear-gradient(${h}deg, #141731, ${b}33 60%, #0b0d22)` }
}
const norm = s => String(s || '').toLocaleLowerCase()
const list = computed(() => {
  void locale.value
  const n = norm(q.value).trim()
  return FILMS.filter(fm => {
    if (filter.value === 'khalili' && fm.by !== AL_KHALILI) return false
    if (filter.value === 'film' && fm.kind !== 'film') return false
    if (['math', 'phys', 'chem', 'astro'].includes(filter.value) && !fm.fields.includes(filter.value)) return false
    if (!n) return true
    const sci = (fm.sci || []).map(id => t(`sci.people.${id}.name`)).join(' ')
    return [fm.title, bgTitle(fm), fm.by, String(fm.year), t('films.d.' + fm.id), sci].some(x => norm(x).includes(n))
  })
})
const sections = computed(() => [
  { k: 'khalili', items: list.value.filter(fm => fm.by === AL_KHALILI) },
  { k: 'docs', items: list.value.filter(fm => fm.by !== AL_KHALILI && fm.kind !== 'film') },
  { k: 'films', items: list.value.filter(fm => fm.kind === 'film') }
].filter(s => s.items.length))
</script>

<style scoped>
.filters :deep(.q-btn) { padding: 2px 12px; }
.search { width: 260px; }
.era { font-family: 'Philosopher', serif; font-weight: 700; color: var(--gold-hi); font-size: 1.25rem; margin: 8px 0 10px; display: flex; align-items: center; gap: 10px; }
.era::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.film { overflow: hidden; display: flex; flex-direction: column; }
.poster { position: relative; display: block; aspect-ratio: 16 / 9; color: #fff; text-decoration: none; overflow: hidden; border-bottom: 1px solid var(--line); }
.glyph { position: absolute; right: -10px; bottom: -18px; font-size: 130px; opacity: .14; }
.ptitle { position: absolute; left: 14px; right: 14px; top: 14px; font-family: 'Philosopher', serif; font-weight: 700; font-size: 1.3rem; line-height: 1.15; text-shadow: 0 2px 10px rgba(0,0,0,.6); }
.pby { position: absolute; left: 14px; bottom: 12px; font-size: .78rem; color: #e9e6ff; opacity: .85; }
.kind { position: absolute; right: 10px; top: 10px; display: none; }
.play { position: absolute; left: 50%; top: 56%; translate: -50% -50%; width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: rgba(11,13,34,.55); border: 2px solid rgba(255,255,255,.7); transition: transform .2s, background .2s; }
.poster:hover .play { transform: scale(1.12); background: #e53935; border-color: #e53935; }
.body { padding: 12px 14px 14px; display: flex; flex-direction: column; flex: 1; }
.t { font-weight: 800; line-height: 1.2; }
.ot { font-size: .8rem; color: var(--ink-faint); font-style: italic; }
.meta { font-size: .8rem; color: var(--ink-soft); margin-top: 2px; }
.d { font-size: .88rem; line-height: 1.45; margin: 8px 0 6px; color: var(--ink-soft); flex: 1; }
.chips { display: flex; flex-wrap: wrap; gap: 5px; }
.fchip { font-size: .72rem; font-weight: 800; padding: 1px 8px; border-radius: 999px; color: var(--c); border: 1px solid var(--c); }
.sci, .chap { display: inline-flex; align-items: center; gap: 4px; font-size: .74rem; padding: 1px 8px 1px 2px; border-radius: 999px; border: 1px solid var(--line); color: inherit; text-decoration: none; }
.chap { padding-left: 6px; color: var(--gold-hi); }
.sci:hover, .chap:hover { border-color: var(--gold); }
</style>
