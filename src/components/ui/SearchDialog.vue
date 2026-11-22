<template>
  <q-dialog v-model="open" position="top" @show="focus">
    <q-card class="search-card glass">
      <q-card-section class="q-pb-sm">
        <q-input v-live="v => (q = v)" ref="inp" v-model="q" dark outlined rounded clearable autofocus color="primary" debounce="120" :placeholder="$t('search.placeholder')" @keyup.enter="go(flat[0])">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <div class="text-faint q-mt-xs q-ml-sm" style="font-size:.8rem">{{ q ? $t('search.count', { n: total }) : $t('search.tip') }}</div>
        <div v-if="q && groups.length > 1" class="row q-gutter-xs q-mt-xs">
          <q-chip v-for="g in groups" :key="g.kind" dense clickable :outline="only !== g.kind" color="primary" :text-color="only === g.kind ? 'dark' : 'primary'" :icon="KINDS[g.kind].icon" @click="only = only === g.kind ? '' : g.kind">
            {{ $t('search.kind.' + g.kind) }} · {{ g.items.length }}
          </q-chip>
        </div>
      </q-card-section>
      <q-list class="results" dark>
        <template v-for="g in shownGroups" :key="g.kind">
          <q-item-label header class="grp"><q-icon :name="KINDS[g.kind].icon" class="q-mr-xs" />{{ $t('search.kind.' + g.kind) }}</q-item-label>
          <q-item v-for="r in g.items.slice(0, only ? 60 : LIMIT[g.kind] || 6)" :key="r.key" clickable v-ripple @click="go(r)">
            <q-item-section avatar><q-icon :name="r.icon" :style="{ color: r.color }" /></q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold"><span v-html="mark(r.title)" /></q-item-label>
              <q-item-label v-if="r.sub" caption class="text-soft sub"><span v-html="mark(r.sub)" /></q-item-label>
              <q-item-label v-if="r.meta" caption class="text-faint">{{ r.meta }}</q-item-label>
            </q-item-section>
            <q-item-section v-if="r.lock !== undefined" side>
              <q-icon :name="r.lock" :style="{ color: r.color }" />
            </q-item-section>
          </q-item>
          <q-item v-if="!only && g.items.length > (LIMIT[g.kind] || 6)" clickable dense class="more" @click="only = g.kind">
            <q-item-section class="text-primary">{{ $t('search.more', { n: g.items.length - (LIMIT[g.kind] || 6) }) }}</q-item-section>
          </q-item>
        </template>
        <q-item v-if="q && !total"><q-item-section class="text-soft">{{ $t('search.none') }}</q-item-section></q-item>
      </q-list>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { ref, computed, watch, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ALL_CHAPTERS, PLAYABLE_WORLDS, getWorld } from 'src/data/worlds'
import { SERIES } from 'src/data/series'
import { QUANTITIES, UNITS } from 'src/data/units'
import { useProgress } from 'stores/progress'

// Търсене из целия Атлас: страници, глави, опити вкъщи, сензори, учени, Нобелови лауреати, елементи, филми, игри.
// Големите списъци (лауреати, елементи, филми, учени) се зареждат чак при първото отваряне.
const open = defineModel({ type: Boolean, default: false })
const { t, te, tm, rt, locale } = useI18n()
const router = useRouter()
const progress = useProgress()
const q = ref(''); const inp = ref(null); const only = ref('')
const KINDS = {
  page: { icon: 'web' }, chapter: { icon: 'auto_stories' }, home: { icon: 'home_work' }, sensor: { icon: 'sensors' },
  game: { icon: 'sports_esports' }, scientist: { icon: 'school' }, nobel: { icon: 'military_tech' }, element: { icon: 'science' }, film: { icon: 'movie' }, series: { icon: 'auto_stories' }, unit: { icon: 'straighten' }
}
const ORDER = Object.keys(KINDS)
const LIMIT = { chapter: 8, home: 6, nobel: 6, element: 5 }
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
  .replace(/[₀-₉]/g, d => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(d)]).replace(/[²³]/g, d => (d === '²' ? '2' : '3')).replace(/ё/g, 'е')
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const tt = (k, d = '') => (te(k) ? t(k) : d)

const PAGES = [
  ['cover', 'home', 'nav.home'], ['atlas', 'map', 'nav.atlas'], ['path', 'route', 'nav.path'], ['finale', 'auto_awesome', 'fin.nav'],
  ['lab', 'science', 'nav.lab'], ['sensors', 'sensors', 'sens.nav'], ['experiments', 'home_work', 'home.nav'], ['notebook', 'edit_note', 'nb.nav'], ['units', 'straighten', 'un.nav'],
  ['arcade', 'sports_esports', 'play.arcade.title'], ['quick', 'timer', 'quick.title'], ['album', 'collections_bookmark', 'play.album.title'], ['scientists', 'school', 'sci.nav'],
  ['nobel', 'military_tech', 'nobel.nav'], ['map', 'travel_explore', 'map.nav'], ['films', 'movie', 'films.nav'], ['series', 'auto_stories', 'series.title'],
  ['shop', 'storefront', 'nav.shop'], ['profile', 'person', 'nav.profile'], ['report', 'summarize', 'rep.nav'], ['teachers', 'cast_for_education', 'teach.nav']
]
const SENSOR_TABS = ['motion', 'sound', 'compass', 'level', 'gyro', 'light', 'gps', 'tone', 'pend', 'sky']
const GAMES = [['quick', 'quick.name', 'quick.desc', 'timer'], ['conquest', 'cq.name', 'cq.desc', 'flag'], ['pairs', 'cq.pairs.name', 'cq.pairs.desc', 'style'], ['geo', 'map.quiz.name', 'map.quiz.desc', 'travel_explore'], ['est', 'play.arcade.est.name', 'play.arcade.est.desc', 'visibility'], ['blitz', 'play.arcade.blitz.name', 'play.arcade.blitz.desc', 'bolt'], ['duel', 'play.arcade.duel.name', 'play.arcade.duel.desc', 'people']]

// големите данни
const big = shallowRef(null); let loading = null
function loadBig () {
  if (big.value || loading) return loading
  loading = Promise.all([import('src/data/nobel'), import('src/data/periodic'), import('src/data/films'), import('src/data/scientists')])
    .then(([n, p, f, s]) => { big.value = { LAUREATES: n.LAUREATES, MOTIVATION: n.MOTIVATION, keyOf: n.keyOf, PERIODIC: p.PERIODIC, FILMS: f.FILMS, SCIENTISTS: s.SCIENTISTS } })
  return loading
}
watch(open, v => { if (v) loadBig() })

const index = computed(() => {
  void locale.value
  const out = []
  const add = (kind, o) => { o.kind = kind; o.icon ||= KINDS[kind].icon; o.color ||= '#c9cbe6'; o.hay = norm([o.title, o.sub, o.extra].join(' ')); o.head = norm(o.title); out.push(o) }
  for (const [name, icon, label] of PAGES) add('page', { key: 'p' + name, title: tt(label, name), icon, color: '#f5c451', to: { name } })
  // глави
  for (const c of ALL_CHAPTERS) {
    const k = `chapters.${c.id}`; const w = getWorld(c.worldId)
    const story = (tm(`${k}.story`) || []).map(p => rt(p)).join(' ')
    add('chapter', {
      key: 'c' + c.id, title: t(`${k}.title`), sub: `${t(`${k}.idea.title`)} · ${t(`${k}.idea.formula`)}`, meta: `${t(`worlds.${c.worldId}.name`)} · ${t('ui.grade', { n: c.grade })}`,
      extra: [t(`${k}.idea.text`), t(`${k}.sim`), story, tt(`essence.chapters.${c.id}`), c.id].join(' '), icon: c.icon, color: w.color, chapter: c,
      lock: progress.isDone(c.id) ? 'diamond' : progress.isUnlocked(c.worldId, c.index) ? 'arrow_forward' : 'lock'
    })
  }
  // мерни единици
  for (const x of QUANTITIES) {
    const us = [x.si, ...x.u].filter(u => UNITS[u])
    add('unit', { key: 'u' + x.id, title: t('un.q.' + x.id), sub: `${UNITS[x.si].s} · ${t('un.u.' + x.si)}`, meta: x.sym, extra: us.map(u => `${UNITS[u].s} ${UNITS[u].s.replace(/[·/]/g, '')} ${t('un.u.' + u)}`).join(' '), color: '#3dd6c6', to: { name: 'units', query: { tab: 'ref', q: x.id } } })
  }
  // опити вкъщи
  const items = tm('home.items') || {}
  for (const id of Object.keys(items)) {
    const it = items[id]; const ch = it.ch ? rt(it.ch) : id; const c = ALL_CHAPTERS.find(x => x.id === ch); const w = c && getWorld(c.worldId)
    add('home', { key: 'h' + id, title: rt(it.t), sub: rt(it.d), extra: it.need ? rt(it.need) : '', meta: c ? `${t(`chapters.${c.id}.title`)}${w ? ' · ' + t(`worlds.${w.id}.name`) : ''}` : '', color: w?.color, to: { name: 'experiments', query: c ? { ch } : {} } })
  }
  // сензори и опитите към тях
  for (const tab of SENSOR_TABS) {
    const exps = (tm(`sens.exp.${tab}`) || []).map(e => ({ t: rt(e.t), d: rt(e.d) }))
    add('sensor', { key: 's' + tab, title: `${t('sens.nav')}: ${tt('sens.' + tab, tab)}`, sub: exps.map(e => e.t).join(' · '), extra: exps.map(e => e.d).join(' '), color: '#3dd6c6', to: { name: 'sensors', query: { tab } } })
  }
  // игри в Аркадата
  for (const [id, n, d, icon] of GAMES) add('game', { key: 'g' + id, title: tt(n, id), sub: tt(d), icon, color: '#ff6b81', to: id === 'quick' ? { name: 'quick' } : id === 'geo' ? { name: 'map', query: { quiz: '1' } } : { name: 'arcade' } })
  // поредицата
  for (const b of SERIES) add('series', { key: 'r' + b.id, title: t(`series.items.${b.id}.title`), sub: t(`series.items.${b.id}.tagline`), extra: t(`series.items.${b.id}.desc`), color: b.color, href: b.url })
  const B = big.value
  if (B) {
    const L = locale.value === 'en'
    for (const s of B.SCIENTISTS) {
      const k = `sci.people.${s.id}`
      add('scientist', { key: 'sc' + s.id, title: tt(`${k}.name`, s.id), sub: tt(`${k}.known`), extra: tt(`${k}.essence`), meta: s.born < 0 ? `${-s.born} ${t('sci.bc') || ''}` : String(s.born), to: { name: 'scientists', query: { id: s.id } } })
    }
    const seen = new Set()
    for (const r of B.LAUREATES) {
      const name = r[9] ? tt(`sci.people.${r[9]}.name`, r[2]) : r[2]
      const gk = B.keyOf(r); const mot = (L ? B.MOTIVATION.en[gk] : B.MOTIVATION.bg[gk] || B.MOTIVATION.en[gk]) || ''
      const key = 'n' + gk + r[2]; if (seen.has(key)) continue; seen.add(key)
      add('nobel', { key, title: name, sub: mot, extra: r[2], meta: `${r[0]} · ${t('nobel.fields.' + r[1])}`, color: r[1] === 'p' ? '#62b6ff' : '#ffb86b', to: { name: 'nobel', query: { q: r[2].replace(/,.*$/, '') } } })
    }
    for (const e of B.PERIODIC) add('element', { key: 'e' + e.Z, title: `${L ? e.en : e.bg} (${e.sym})`, sub: `Z = ${e.Z}`, extra: `${e.bg} ${e.en} ${e.sym}`, color: '#7fe0a8', to: { name: 'album', query: { z: e.Z } } })
    for (const f of B.FILMS) {
      const bgT = !L && te(`films.bgTitle.${f.id}`) ? t(`films.bgTitle.${f.id}`) : ''
      add('film', { key: 'f' + f.id, title: bgT || f.title, sub: bgT ? f.title : '', extra: [f.by, f.year].join(' '), meta: String(f.year), color: '#b49cff', to: { name: 'films', query: { q: f.title } } })
    }
  }
  return out
})
const words = computed(() => norm(q.value).split(/\s+/).filter(Boolean))
const matched = computed(() => {
  if (!words.value.length) return []
  return index.value.filter(r => words.value.every(w => r.hay.includes(w)))
    .map(r => ({ ...r, score: words.value.reduce((s, w) => s + (r.head.startsWith(w) ? 6 : r.head.includes(w) ? 4 : 1), 0) }))
    .sort((a, b) => b.score - a.score)
})
const groups = computed(() => ORDER.map(kind => ({ kind, items: matched.value.filter(r => r.kind === kind) })).filter(g => g.items.length)
  .sort((a, b) => b.items[0].score - a.items[0].score || ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)))
const shownGroups = computed(() => (only.value ? groups.value.filter(g => g.kind === only.value) : groups.value))
const flat = computed(() => shownGroups.value.flatMap(g => g.items))
const total = computed(() => matched.value.length)
watch(q, () => { only.value = '' })

function mark (s) {
  let out = esc(s || '')
  for (const w of words.value) {
    if (w.length < 2) continue
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    out = out.replace(re, m => `<mark>${m}</mark>`)
  }
  return out
}
function go (r) {
  if (!r) return
  open.value = false
  if (r.href) { window.open(r.href, '_blank', 'noopener'); return }
  if (r.chapter) {
    const c = r.chapter
    if (progress.isUnlocked(c.worldId, c.index)) router.push({ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } })
    else router.push({ name: 'world', params: { worldId: c.worldId } })
    return
  }
  router.push(r.to)
}
function focus () { loadBig(); setTimeout(() => inp.value && inp.value.focus(), 50) }
function onKey (e) {
  const tag = (e.target.tagName || '').toLowerCase()
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && tag !== 'input' && tag !== 'textarea')) { e.preventDefault(); open.value = true }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
void PLAYABLE_WORLDS
</script>

<style scoped>
.search-card { width: min(720px, 94vw); margin-top: 64px; background: rgba(20, 23, 49, .97); }
.results { max-height: 64vh; overflow-y: auto; padding-bottom: 6px; }
.grp { color: var(--gold-hi); font-weight: 800; letter-spacing: .04em; padding-top: 10px; padding-bottom: 4px; }
.sub { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.more { min-height: 32px; }
:deep(mark) { background: rgba(245,196,81,.35); color: inherit; border-radius: 3px; padding: 0 1px; }
</style>
