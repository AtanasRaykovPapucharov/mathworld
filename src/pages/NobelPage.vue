<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-gold">{{ $t('nobel.kicker') }}</div>
      <h2>{{ $t('nobel.title') }}</h2>
      <p class="text-soft" style="max-width:760px">{{ $t('nobel.subtitle') }}</p>

      <!-- числа -->
      <div class="stats row q-gutter-sm q-mb-md">
        <div v-for="s in STATS" :key="s.k" class="stat glass" :style="{ '--c': s.c }">
          <div class="n">{{ s.n }}</div><div class="l">{{ $t('nobel.stats.' + s.k) }}</div>
        </div>
      </div>

      <div class="row items-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="filter" unelevated rounded no-caps dense toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="filters"
          :options="FILTERS.map(f => ({ value: f, label: $t('nobel.filters.' + f) }))" />
        <q-input v-live="v => (q = v)" v-model="q" dense outlined rounded clearable :placeholder="$t('nobel.search')" class="search">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <q-toggle v-model="newest" dense color="primary" :label="$t('nobel.newest')" />
        <q-space />
        <div class="readout">{{ $t('nobel.count', { n: list.length }) }}</div>
      </div>

      <div v-if="!groups.length" class="text-soft q-pa-lg">{{ $t('nobel.none') }}</div>
      <section v-for="g in groups" :key="g.d" class="q-mb-lg">
        <div class="era">{{ $t('nobel.decade', { n: g.d }) }}</div>
        <div class="grid">
          <button v-for="r in g.items" :key="keyOf(r)" type="button" class="card" :class="r[1]" @click="open(r)">
            <div class="row no-wrap items-center q-gutter-sm">
              <CoinPortrait v-if="photoSrc(r)" v-bind="coinOf(r)" :size="56" :alt="nameOf(r)" />
              <ScientistPortrait v-else-if="r[9]" :s="sciOf(r[9])" :size="52" :locked="!play.sciUnlocked(r[9])" />
              <div v-else class="medal"><span>{{ initials(r[2]) }}</span></div>
              <div class="col" style="min-width:0">
                <div class="yr"><span class="chip">{{ $t('nobel.fields.' + r[1]) }}</span> {{ r[0] }}<q-icon v-if="r[7]" name="female" class="q-ml-xs" size="14px" /><q-icon v-if="twice.has(r[2])" name="workspace_premium" class="q-ml-xs text-gold" size="14px" /></div>
                <div class="nm">{{ nameOf(r) }}</div>
              </div>
            </div>
            <div class="mot">{{ mot(r[8]) }}</div>
          </button>
        </div>
      </section>
      <p class="text-faint q-mt-lg" style="font-size:.82rem">{{ $t('nobel.note') }}</p>

      <q-dialog v-model="dialog">
        <div v-if="cur" class="detail" :class="cur[1]">
          <q-btn flat round dense icon="close" class="close" v-close-popup />
          <div class="row no-wrap items-center q-gutter-md">
            <ScientistPortrait v-if="!photoSrc(cur) && cur[9]" :s="sciOf(cur[9])" :size="104" :locked="!play.sciUnlocked(cur[9])" />
            <div v-else-if="!photoSrc(cur)" class="medal big"><span>{{ initials(cur[2]) }}</span></div>
            <CoinPortrait v-else v-bind="coinOf(cur)" :size="128" :top="coinTop(cur)" :bottom="`${cur[0]} · ${$t('nobel.fields.' + cur[1])}`" :alt="nameOf(cur)" class="coin-big" />
            <div class="col">
              <div class="text-overline" :class="cur[1] === 'p' ? 'text-info' : 'text-orange-4'">{{ $t('nobel.nobelBadge', { f: $t('nobel.fields.' + cur[1]), y: cur[0] }) }}</div>
              <div class="text-h6 text-weight-bold" style="line-height:1.2">{{ nameOf(cur) }}</div>
              <div v-if="cur[9]" class="text-faint" style="font-size:.85rem">{{ cur[2] }}</div>
              <div class="text-soft q-mt-xs" style="font-size:.9rem">
                {{ cur[3] ? (cur[4] ? `${cur[3]} – ${cur[4]}` : $t('nobel.born', { y: cur[3] })) : '' }}
                <span v-if="cur[5]"> · {{ $t('nobel.fromCountry', { c: $t('nobel.countries.' + cur[5]) }) }}</span>
              </div>
              <div class="q-mt-xs">
                <q-badge rounded color="amber-8" text-color="dark" class="q-mr-xs">{{ cur[6] === '1/1' ? $t('nobel.shareFull') : $t('nobel.share', { s: cur[6] }) }}</q-badge>
                <q-badge v-if="twice.has(cur[2])" rounded color="primary" text-color="dark"><q-icon name="workspace_premium" class="q-mr-xs" />{{ $t('nobel.twiceBadge') }}</q-badge>
              </div>
            </div>
          </div>
          <div v-if="photoOf(cur[2])" class="credit q-mt-xs">
            {{ $t('nobel.photoCredit', { c: photoOf(cur[2]).credit, l: photoOf(cur[2]).license }) }} <a v-if="photoOf(cur[2]).source" :href="photoOf(cur[2]).source" target="_blank" rel="noopener">{{ $t('nobel.photoSource') }}</a>
          </div>
          <div class="box q-mt-md">
            <div class="text-overline text-gold">{{ $t('nobel.motivation') }}</div>
            <p class="q-mb-none">{{ mot(cur[8]) }}</p>
          </div>
          <div v-if="locale !== 'en'" class="official q-mt-sm">
            <div class="text-overline text-faint">{{ $t('nobel.official') }}</div>
            <p class="q-mb-none">“{{ MOTIVATION.en[cur[8]] }}”</p>
          </div>
          <div v-if="mates(cur).length" class="q-mt-md">
            <div class="text-overline text-soft">{{ $t('nobel.together') }}</div>
            <div class="row q-gutter-xs">
              <q-btn v-for="m in mates(cur)" :key="keyOf(m)" dense outline rounded no-caps size="sm" color="grey-4" :label="nameOf(m)" @click="cur = m" />
            </div>
          </div>
          <div v-if="cur[9]" class="q-mt-md">
            <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="school" :label="$t('nobel.inGallery')" :to="{ name: 'scientists', query: { id: cur[9] } }" />
          </div>
        </div>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup>
import { vLive } from 'src/composables/liveInput'
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { LAUREATES, MOTIVATION, keyOf } from 'src/data/nobel'
import { SCIENTISTS } from 'src/data/scientists'
import { usePlay } from 'stores/play'
import CoinPortrait from 'components/play/CoinPortrait.vue'
import ScientistPortrait from 'components/play/ScientistPortrait.vue'
import { photoOf } from 'src/data/nobelPhotos'
import { PHOTOS } from 'src/data/scientists'
import { sfx } from 'src/composables/sound'

const { t, locale } = useI18n()
const play = usePlay()
const FILTERS = ['all', 'p', 'c', 'women', 'twice', 'gallery']
const route = useRoute()
const filter = ref('all'); const q = ref(String(route.query.q || '')); const newest = ref(true)
watch(() => route.query.q, v => { if (v) q.value = String(v) })
const cur = ref(null); const dialog = ref(false)

const sciOf = id => SCIENTISTS.find(s => s.id === id)
const nameOf = r => (r[9] ? t(`sci.people.${r[9]}.name`) : r[2])
const mot = gk => (locale.value === 'en' ? MOTIVATION.en[gk] : MOTIVATION.bg[gk] || MOTIVATION.en[gk])
// двукратни лауреати (по физика и химия): Мария Кюри, Джон Бардийн, Фредерик Сангър, Бари Шарплес
const twice = new Set(Object.entries(LAUREATES.reduce((m, r) => { m[r[2]] = (m[r[2]] || 0) + 1; return m }, {})).filter(([, n]) => n > 1).map(([k]) => k))
const people = new Set(LAUREATES.map(r => r[2]))
const STATS = [
  { k: 'total', n: people.size, c: '#f5c451' },
  { k: 'p', n: LAUREATES.filter(r => r[1] === 'p').length, c: '#62b6ff' },
  { k: 'c', n: LAUREATES.filter(r => r[1] === 'c').length, c: '#ffb86b' },
  { k: 'women', n: new Set(LAUREATES.filter(r => r[7]).map(r => r[2])).size, c: '#ff8fa0' },
  { k: 'twice', n: twice.size, c: '#9d8cff' }
]
const mates = r => LAUREATES.filter(x => x[0] === r[0] && x[1] === r[1] && x[2] !== r[2])

const norm = s => String(s || '').toLocaleLowerCase()
const list = computed(() => {
  void locale.value
  const n = norm(q.value).trim()
  const out = LAUREATES.filter(r => {
    if (filter.value === 'p' || filter.value === 'c') { if (r[1] !== filter.value) return false }
    if (filter.value === 'women' && !r[7]) return false
    if (filter.value === 'twice' && !twice.has(r[2])) return false
    if (filter.value === 'gallery' && !r[9]) return false
    if (!n) return true
    return [r[2], nameOf(r), String(r[0]), r[5] ? t('nobel.countries.' + r[5]) : '', MOTIVATION.en[r[8]], MOTIVATION.bg[r[8]]].some(x => norm(x).includes(n))
  })
  return newest.value ? [...out].reverse() : out
})
const groups = computed(() => {
  const out = []
  for (const r of list.value) {
    const d = Math.floor(r[0] / 10) * 10
    let g = out[out.length - 1]
    if (!g || g.d !== d) { g = { d, items: [] }; out.push(g) }
    g.items.push(r)
  }
  return out
})
const SKIP = new Set(['van', 'von', 'de', 'der', 'du', 'la', 'le', "'t", 'née', 'jr.', 'sr.'])
function initials (name) {
  const w = name.replace(/,.*$/, '').split(/\s+/).filter(x => x && !SKIP.has(x.toLowerCase()) && /^\p{L}/u.test(x))
  return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase()
}
// истинска снимка (src/data/nobelPhotos.js или снимка на учен от Галерията): тогава портретът е монета.
// Без снимка: както преди, портрет от Галерията или медал с инициали.
function photoSrc (r) {
  const ph = photoOf(r[2])
  return ph ? `nobel/${ph.file}` : r[9] && PHOTOS.includes(r[9]) ? `scientists/${r[9]}.jpg` : ''
}
function coinOf (r) { return { photo: photoSrc(r), metal: r[1] === 'p' ? 'gold' : 'bronze', locked: !!r[9] && !play.sciUnlocked(r[9]) } }
// надпис по ръба: латинското име, съкратено, ако е дълго
function coinTop (r) {
  const n = r[2].replace(/,.*$/, '').replace(/^Sir /, '').toUpperCase()
  if (n.length <= 20) return n
  const w = n.split(/\s+/); const last = w.pop()
  return (w.map(x => x[0] + '.').join(' ') + ' ' + last).slice(0, 22)
}
function open (r) { cur.value = r; dialog.value = true; sfx('click') }
</script>

<style scoped>
.stats { margin-left: 0; }
.stat { padding: 8px 16px; min-width: 110px; border-color: color-mix(in srgb, var(--c) 40%, transparent); }
.stat .n { font-family: 'Philosopher', serif; font-size: 1.7rem; font-weight: 700; color: var(--c); line-height: 1.1; }
.stat .l { font-size: .8rem; color: var(--ink-soft); }
.filters :deep(.q-btn) { padding: 2px 12px; }
.search { width: 260px; }
.era { font-family: 'Philosopher', serif; font-weight: 700; color: var(--gold-hi); font-size: 1.15rem; margin: 8px 0 10px; display: flex; align-items: center; gap: 10px; }
.era::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.card { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 16px; border: 1px solid var(--line); background: linear-gradient(180deg, #1b1f42, #141731); color: inherit; font: inherit; text-align: left; cursor: pointer; transition: transform .15s, border-color .15s; border-left: 3px solid var(--cc); }
.card.p { --cc: #62b6ff; } .card.c { --cc: #ffb86b; }
.card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,.25); border-left-color: var(--cc); }
.yr { font-size: .78rem; color: var(--ink-soft); font-weight: 800; display: flex; align-items: center; }
.chip { color: var(--cc); text-transform: uppercase; letter-spacing: .06em; margin-right: 6px; }
.nm { font-weight: 800; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.mot { font-size: .82rem; color: var(--ink-soft); line-height: 1.35; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.medal { width: 52px; height: 52px; flex: none; border-radius: 50%; display: grid; place-items: center; padding: 3px;
  background: conic-gradient(from 30deg, #b8862b, #ffe7a3, #c99a3c, #fff3c4, #b8862b); box-shadow: 0 3px 10px rgba(0,0,0,.4); }
.medal span { width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 35% 30%, #ffe9a8, #d9a441 60%, #a8741f); color: #4a3208; font-family: 'Philosopher', serif; font-weight: 700; font-size: 1.15rem; box-shadow: inset 0 0 0 2px rgba(74,50,8,.35); }
.medal.big { width: 104px; height: 104px; padding: 5px; }
.medal.big span { font-size: 2.2rem; }
.coin-big { margin: -6px 0; }
.credit { font-size: .75rem; color: var(--ink-faint); }
.credit a { color: var(--gold-hi); }
.detail { position: relative; width: 560px; max-width: 95vw; background: #141731; border: 1px solid var(--line); border-top: 4px solid var(--cc); border-radius: 22px; padding: 20px; }
.detail.p { --cc: #62b6ff; } .detail.c { --cc: #ffb86b; }
.close { position: absolute; top: 8px; right: 8px; }
.box { padding: 10px 14px; border-radius: 14px; background: rgba(245,196,81,.06); border-left: 3px solid var(--gold); }
.box p { line-height: 1.5; }
.official { padding: 6px 14px; font-size: .85rem; color: var(--ink-soft); font-style: italic; }
</style>
