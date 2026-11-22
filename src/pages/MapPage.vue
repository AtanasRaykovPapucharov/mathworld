<template>
  <q-page class="map-page">
    <div class="layout" :class="{ 'show-list': mobileTab === 'list' }">
      <!-- лява колона: филтри и списък -->
      <aside class="panel glass column no-wrap">
        <div class="q-pa-md q-pb-sm">
          <div class="text-overline text-accent">{{ $t('map.kicker') }}</div>
          <h2 class="ttl">{{ $t('map.title') }}</h2>
          <p class="text-soft q-mb-sm sub">{{ $t('map.subtitle') }}</p>
          <q-input v-model="q" dense outlined rounded clearable :placeholder="$t('map.search')">
            <template #prepend><q-icon name="search" /></template>
          </q-input>
          <div class="row q-gutter-xs q-mt-sm">
            <button v-for="f in FIELDS" :key="f" type="button" class="fchip" :class="{ off: !on[f] }" :style="{ '--c': FIELD_COLORS[f] }" @click="on[f] = !on[f]">
              <q-icon :name="FIELD_ICONS[f]" size="16px" /> {{ $t('map.fields.' + f) }} <b>{{ countBy(f) }}</b>
            </button>
          </div>
          <div class="q-mt-md">
            <div class="row items-center justify-between yrs">
              <span>{{ $t('map.years') }}</span>
              <b>{{ yearText(range.min) }} – {{ yearText(range.max) }}</b>
            </div>
            <div class="hist" :title="$t('map.density')" aria-hidden="true">
              <i v-for="(h, k) in hist" :key="k" :class="{ in: h.in }" :style="{ height: h.v + '%' }" />
            </div>
            <q-range v-model="range" :min="YEAR_MIN" :max="YEAR_MAX" :step="1" color="primary" :disable="playing" />
            <div class="row q-gutter-sm items-center">
              <q-btn unelevated rounded dense no-caps color="primary" text-color="dark" class="q-px-md" :icon="playing ? 'pause' : 'history'" :label="playing ? $t('map.pause') : $t('map.play')" @click="togglePlay" />
              <q-btn flat rounded dense no-caps color="grey-4" icon="restart_alt" :label="$t('map.reset')" @click="resetRange" />
              <q-space />
              <span class="text-faint" style="font-size:.8rem">{{ $t('map.shown', { n: filtered.length, m: EVENTS.length }) }}</span>
            </div>
            <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="travel_explore" class="full-width q-mt-sm" :label="$t('map.quiz.start')" @click="startQuiz" />
          </div>
        </div>
        <q-separator dark />
        <div ref="listEl" class="list col thin-scroll">
          <div v-if="!filtered.length" class="text-soft q-pa-md">{{ $t('map.none') }}</div>
          <button v-for="ev in filtered" :key="ev.id" type="button" class="item" :class="{ sel: sel && sel.id === ev.id }" :data-id="ev.id" @click="select(ev, true)">
            <span class="dot" :style="{ background: FIELD_COLORS[ev.f] }"><q-icon :name="FIELD_ICONS[ev.f]" size="14px" /></span>
            <span class="col" style="min-width:0">
              <span class="it-t ellipsis">{{ $t(`map.ev.${ev.id}.t`) }}</span>
              <span class="it-m ellipsis">{{ yearText(ev.y) }} · {{ $t(`map.ev.${ev.id}.p`) }}</span>
            </span>
          </button>
        </div>
      </aside>

      <!-- картата -->
      <section class="mapwrap">
        <div ref="mapEl" class="lmap" />
        <div v-if="playing || range.max < YEAR_MAX" class="year-badge">{{ yearText(range.max) }}</div>
        <div class="map-tools column q-gutter-xs">
          <q-btn round dense color="dark" text-color="white" icon="zoom_out_map" @click="fitAll"><q-tooltip>{{ $t('map.fit') }}</q-tooltip></q-btn>
          <q-btn round dense color="dark" text-color="white" icon="casino" :disable="quiz.on || !filtered.length" @click="randomEvent"><q-tooltip>{{ $t('map.random') }}</q-tooltip></q-btn>
          <q-btn round dense color="accent" text-color="dark" icon="travel_explore" :disable="quiz.on" @click="startQuiz"><q-tooltip>{{ $t('map.quiz.name') }}</q-tooltip></q-btn>
          <q-btn round dense :color="tiles !== 'offline' ? 'primary' : 'dark'" :text-color="tiles !== 'offline' ? 'dark' : 'white'" icon="layers">
            <q-tooltip>{{ $t('map.layers') }}</q-tooltip>
            <q-menu anchor="bottom right" self="top right" class="bg-dark">
              <q-list dense style="min-width: 240px">
                <q-item-label header class="text-gold">{{ $t('map.layers') }}</q-item-label>
                <q-item v-for="st in STYLES" :key="st" v-close-popup clickable @click="tiles = st">
                  <q-item-section avatar><q-icon :name="tiles === st ? 'radio_button_checked' : 'radio_button_unchecked'" :color="tiles === st ? 'primary' : 'grey-6'" /></q-item-section>
                  <q-item-section>{{ $t('map.styles.' + st) }}</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
        <!-- карта на събитието -->
        <transition name="fade-up">
          <div v-if="sel && !quiz.on" class="detail glass" :style="{ '--c': FIELD_COLORS[sel.f] }">
            <q-btn flat round dense icon="close" class="close" @click="sel = null" />
            <div class="row items-center q-gutter-sm no-wrap">
              <span class="dot big" :style="{ background: FIELD_COLORS[sel.f] }"><q-icon :name="FIELD_ICONS[sel.f]" size="20px" /></span>
              <div class="col">
                <div class="text-overline" :style="{ color: FIELD_COLORS[sel.f] }">{{ $t('map.fields.' + sel.f) }} · {{ yearText(sel.y) }}</div>
                <div class="d-t">{{ $t(`map.ev.${sel.id}.t`) }}</div>
                <div class="text-faint" style="font-size:.85rem"><q-icon name="place" /> {{ $t(`map.ev.${sel.id}.p`) }}</div>
              </div>
            </div>
            <p class="q-mt-sm q-mb-sm">{{ $t(`map.ev.${sel.id}.d`) }}</p>
            <div class="row items-center q-gutter-sm">
              <q-btn flat round dense icon="chevron_left" :disable="selIdx <= 0" @click="stepSel(-1)"><q-tooltip>{{ $t('map.prev') }}</q-tooltip></q-btn>
              <q-btn flat round dense icon="chevron_right" :disable="selIdx < 0 || selIdx >= filtered.length - 1" @click="stepSel(1)"><q-tooltip>{{ $t('map.next') }}</q-tooltip></q-btn>
              <router-link v-if="selSci" :to="{ name: 'scientists', query: { id: selSci.id } }" class="sci-chip">
                <ScientistPortrait :s="selSci" :size="30" :locked="!play.sciUnlocked(selSci.id)" />
                <span>{{ $t(`sci.people.${selSci.id}.name`) }}<span v-if="!play.sciUnlocked(selSci.id)" class="text-faint"> · {{ $t('map.locked') }}</span></span>
              </router-link>
              <q-btn v-if="selChapter" unelevated rounded dense no-caps color="primary" text-color="dark" icon="play_arrow" class="q-px-sm"
                :label="$t(`chapters.${selChapter.id}.title`)" :to="{ name: 'chapter', params: { worldId: selChapter.worldId, chapterId: selChapter.id } }" />
            </div>
          </div>
        </transition>
        <!-- игра „Къде се е случило?“ -->
        <div v-if="quiz.on" ref="quizEl" class="detail quizcard glass" :style="{ '--c': quiz.done ? '#f5c451' : FIELD_COLORS[quiz.ev.f] }">
          <q-btn flat round dense icon="close" class="close" @click="exitQuiz"><q-tooltip>{{ $t('map.quiz.exit') }}</q-tooltip></q-btn>
          <template v-if="!quiz.done">
            <div class="text-overline" :style="{ color: FIELD_COLORS[quiz.ev.f] }">{{ $t('map.quiz.round', { n: quiz.round + 1, m: ROUNDS }) }} · {{ $t('map.fields.' + quiz.ev.f) }} · {{ yearText(quiz.ev.y) }}</div>
            <div class="d-t">{{ $t(`map.ev.${quiz.ev.id}.t`) }}</div>
            <p class="q-mt-xs q-mb-sm">{{ hidePlace($t(`map.ev.${quiz.ev.id}.d`)) }}</p>
            <div v-if="quiz.dist === null" class="hintline"><q-icon name="touch_app" class="q-mr-xs" />{{ $t('map.quiz.click') }}</div>
            <div v-else>
              <div class="res-place"><q-icon name="place" color="primary" /><b>{{ $t(`map.ev.${quiz.ev.id}.p`) }}</b> <span class="text-soft">· {{ $t('map.quiz.km', { d: nfInt(quiz.dist) }) }}</span></div>
              <div class="row items-center justify-between no-wrap q-mt-xs">
              <div class="pts">{{ $t('map.quiz.pts', { n: quiz.last }) }}</div>
              <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward" :label="quiz.round + 1 < ROUNDS ? $t('map.quiz.next') : $t('map.quiz.finish')" @click="nextQuiz" />
              </div>
            </div>
            <div class="qbar q-mt-sm"><i v-for="k in ROUNDS" :key="k" :class="{ done: k - 1 < quiz.round || (k - 1 === quiz.round && quiz.dist !== null) }" /></div>
          </template>
          <template v-else>
            <div class="text-overline text-gold">{{ $t('map.quiz.name') }}</div>
            <div class="d-t">{{ quiz.total >= 400 ? $t('map.quiz.great') : quiz.total >= 250 ? $t('map.quiz.good') : $t('map.quiz.ok') }}</div>
            <p class="q-mt-xs q-mb-xs">{{ $t('map.quiz.total', { n: quiz.total, m: ROUNDS * 100 }) }} · <span class="text-gold">{{ $t('map.quiz.reward', { n: quiz.reward }) }}</span></p>
            <div class="text-faint q-mb-sm" style="font-size:.85rem">{{ $t('map.quiz.best', { n: play.arcade.geo || 0 }) }}</div>
            <div class="row q-gutter-sm">
              <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="replay" :label="$t('map.quiz.again')" @click="startQuiz" />
              <q-btn outline rounded no-caps color="grey-4" icon="map" :label="$t('map.quiz.exit')" @click="exitQuiz" />
            </div>
          </template>
        </div>
      </section>
    </div>
    <!-- превключвател на телефон -->
    <div v-if="!quiz.on" class="mobile-tabs lt-md">
      <q-btn-toggle v-model="mobileTab" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ value: 'map', label: $t('map.mapTab'), icon: 'map' }, { value: 'list', label: $t('map.list'), icon: 'list' }]" />
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useUnlocks } from 'src/composables/unlocks'
import { loadLeaflet } from 'src/composables/leaflet'
import { useI18n } from 'vue-i18n'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import { EVENTS, FIELDS, FIELD_COLORS, FIELD_ICONS, YEAR_MIN, YEAR_MAX } from 'src/data/events'
import { SCIENTISTS } from 'src/data/scientists'
import { ALL_CHAPTERS } from 'src/data/worlds'
import { usePlay } from 'stores/play'
import ScientistPortrait from 'components/play/ScientistPortrait.vue'
import { sfx } from 'src/composables/sound'

const { t, locale } = useI18n()
const unl = useUnlocks(); const router = useRouter(); const $q = useQuasar()
const route = useRoute()
const play = usePlay()
const mapEl = ref(null); const listEl = ref(null); const quizEl = ref(null)
const q = ref('')
const on = reactive(Object.fromEntries(FIELDS.map(f => [f, true])))
const range = ref({ min: YEAR_MIN, max: YEAR_MAX })
const sel = ref(null)
// изглед: вградена карта (без интернет) или плочки от OpenStreetMap (без ключ) тъмни или светли
const STYLES = ['dark', 'light', 'offline']
const tiles = ref(STYLES.includes(localStorage.getItem('atlas.map.style')) ? localStorage.getItem('atlas.map.style') : 'dark')
let autoFallback = false // временното минаване на вградената карта (без интернет) не се запомня
watch(tiles, v => { if (autoFallback) { autoFallback = false; return } try { localStorage.setItem('atlas.map.style', v) } catch (e) { /* ignore */ } })
const playing = ref(false)
const mobileTab = ref('map')

const yearText = y => (y < 0 ? `${-y} ${t('map.bc')}` : String(y))
const norm = s => String(s || '').toLocaleLowerCase()
const SORTED = [...EVENTS].sort((a, b) => a.y - b.y)
const matches = ev => {
  const n = norm(q.value).trim()
  if (!n) return true
  const sci = ev.sci ? t(`sci.people.${ev.sci}.name`) : ''
  return [t(`map.ev.${ev.id}.t`), t(`map.ev.${ev.id}.p`), t(`map.ev.${ev.id}.d`), sci, String(ev.y)].some(x => norm(x).includes(n))
}
const filtered = computed(() => { void locale.value; return SORTED.filter(ev => on[ev.f] && ev.y >= range.value.min && ev.y <= range.value.max && matches(ev)) })
const countBy = f => SORTED.filter(ev => ev.f === f && ev.y >= range.value.min && ev.y <= range.value.max && matches(ev)).length
const selSci = computed(() => sel.value?.sci && SCIENTISTS.find(s => s.id === sel.value.sci))
const selChapter = computed(() => sel.value?.ch && ALL_CHAPTERS.find(c => c.id === sel.value.ch))

// ── Leaflet ──
let L = null; let map = null; let cluster = null; let tileLayer = null; let land = null
const markers = new Map()
function iconFor (ev, active) {
  return L.divIcon({
    className: 'ev-icon',
    html: `<span class="ev-pin${active ? ' on' : ''}" style="--c:${FIELD_COLORS[ev.f]}"><i class="material-icons">${FIELD_ICONS[ev.f]}</i></span>`,
    iconSize: [30, 30], iconAnchor: [15, 15]
  })
}
// иконата на групата: брой и пръстен с цветовете на науките вътре
function clusterIcon (c) {
  const kids = c.getAllChildMarkers(); const n = kids.length
  const by = {}; kids.forEach(m => { by[m.options.field] = (by[m.options.field] || 0) + 1 })
  let acc = 0
  const stops = FIELDS.filter(f => by[f]).map(f => { const a = acc; acc += by[f] / n * 100; return `${FIELD_COLORS[f]} ${a}% ${acc}%` }).join(',')
  const size = n < 5 ? 36 : n < 15 ? 44 : 54
  return L.divIcon({ className: 'ev-cluster', html: `<span style="background:conic-gradient(${stops});width:${size}px;height:${size}px"><b>${n}</b></span>`, iconSize: [size, size] })
}
let alive = true
async function initMap () {
  L = await loadLeaflet()
  if (!alive || !mapEl.value) return
  markers.clear(); prevMarker = null
  map = L.map(mapEl.value, { worldCopyJump: true, minZoom: 2, maxZoom: 12, zoomControl: true, attributionControl: true }).setView([35, 15], 2)
  map.attributionControl.setPrefix('Leaflet')
  // континентите са вградени (работят и без интернет)
  const [{ feature }, topo] = await Promise.all([import('topojson-client'), import('world-atlas/countries-110m.json')])
  if (!alive || !map) return
  const geo = feature(topo.default || topo, (topo.default || topo).objects.countries)
  // полигони, които пресичат 180-ия меридиан (Чукотка, Фиджи), иначе се чертаят като ивици през цялата карта
  const fixRing = ring => { for (let i = 1; i < ring.length; i++) if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) return ring.map(([x, y]) => [x < 0 ? x + 360 : x, y]); return ring }
  geo.features.forEach(f => {
    const g = f.geometry; if (!g || f.id === '010') return // Антарктида обикаля полюса и е наред
    if (g.type === 'Polygon') g.coordinates = g.coordinates.map(fixRing)
    else if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map(pl => pl.map(fixRing))
  })
  land = L.geoJSON(geo, { style: landStyle, interactive: false, attribution: 'Natural Earth' }).addTo(map)
  setTiles()
  cluster = L.markerClusterGroup({ iconCreateFunction: clusterIcon, showCoverageOnHover: false, maxClusterRadius: 46, spiderfyOnMaxZoom: true })
  EVENTS.forEach(ev => {
    const m = L.marker([ev.lat, ev.lng], { icon: iconFor(ev, false), field: ev.f, riseOnHover: true })
    m.on('click', () => select(ev, false))
    m.bindTooltip(() => `${yearText(ev.y)} · ${t(`map.ev.${ev.id}.t`)}`, { direction: 'top', offset: [0, -14], className: 'ev-tip' })
    markers.set(ev.id, m)
  })
  map.addLayer(cluster)
  quizLayer = L.layerGroup().addTo(map)
  map.on('click', onMapClick)
  refresh()
  fitAll()
  // дълбоки връзки: /map?ev=<id> отваря събитие, /map?quiz=1 пуска играта
  const ev = EVENTS.find(x => x.id === route.query.ev)
  if (ev) nextTick(() => select(ev, true))
  else if (route.query.quiz) startQuiz()
}
const landStyle = () => ({ color: 'rgba(245,196,81,.28)', weight: 0.7, fillColor: '#232857', fillOpacity: tiles.value !== 'offline' ? 0.0 : 0.9 })
function setTiles () {
  if (!map) return
  if (tileLayer) { map.removeLayer(tileLayer); tileLayer = null }
  if (tiles.value !== 'offline') {
    // стандартните плочки на OpenStreetMap, не искат ключ; тъмният вид е CSS филтър върху тях
    tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, className: tiles.value === 'dark' ? 'osm-dark' : 'osm-light',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)
    tileLayer.bringToBack()
    // без интернет плочките не идват, тогава автоматично минаваме на вградената карта
    let loaded = false; let fails = 0
    tileLayer.on('tileload', () => { loaded = true })
    tileLayer.on('tileerror', () => { fails++; if (!loaded && fails >= 4 && tiles.value !== 'offline') { autoFallback = true; tiles.value = 'offline' } })
  }
  land?.setStyle(landStyle())
}
watch(tiles, setTiles)
function refresh () {
  if (!cluster) return
  cluster.clearLayers()
  cluster.addLayers(filtered.value.map(ev => markers.get(ev.id)))
}
watch(filtered, refresh)
watch(locale, () => markers.forEach(m => m.getTooltip()?.update?.()))
function fitAll () {
  if (!map || !filtered.value.length) return
  map.fitBounds(L.latLngBounds(filtered.value.map(ev => [ev.lat, ev.lng])), { padding: [40, 40], maxZoom: 5 })
}
const selIdx = computed(() => (sel.value ? filtered.value.findIndex(e => e.id === sel.value.id) : -1))
function stepSel (d) { const e = filtered.value[selIdx.value + d]; if (e) select(e, true) }
function randomEvent () { const list = filtered.value; if (list.length) select(list[Math.floor(Math.random() * list.length)], true) }
function onKey (e) {
  if (quiz.on || !sel.value || /input|textarea/i.test(e.target?.tagName || '')) return
  if (e.key === 'ArrowRight') stepSel(1)
  else if (e.key === 'ArrowLeft') stepSel(-1)
  else if (e.key === 'Escape') sel.value = null
}
// плътност на откритията по години (без филтъра за години, за да се вижда къде е избраният отрязък)
const BINS = 48
const hist = computed(() => {
  void locale.value
  const c = Array(BINS).fill(0); const w = (YEAR_MAX - YEAR_MIN) / BINS
  SORTED.forEach(ev => { if (on[ev.f] && matches(ev)) c[Math.min(BINS - 1, Math.floor((ev.y - YEAR_MIN) / w))]++ })
  const mx = Math.max(1, ...c)
  return c.map((v, k) => ({ v: v ? 12 + (v / mx) * 88 : 0, in: YEAR_MIN + (k + 1) * w > range.value.min && YEAR_MIN + k * w <= range.value.max }))
})

// ── игра „Къде се е случило?“ ──
const ROUNDS = 5
let quizLayer = null
const quiz = reactive({ on: false, done: false, round: 0, pool: [], ev: null, dist: null, last: 0, total: 0, reward: 0 })
const nfInt = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG').format(Math.round(v))
// мястото не се издава в описанието
const hidePlace = d => { const p = t(`map.ev.${quiz.ev.id}.p`).split(',')[0].trim(); return p.length > 2 ? d.split(p).join('…') : d }
function haversine (a, b) {
  const R = 6371; const r = x => (x * Math.PI) / 180
  const dLat = r(b.lat - a.lat); const dLng = r(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}
function startQuiz () {
  if (!map) return
  // мини-играта „Къде се е случило?“ се отключва от Магазина или с кристали
  if (!unl.isOpen('game', 'geo')) { $q.notify({ message: t('shop.unlock.locked'), icon: 'lock', color: 'dark', actions: [{ label: t('nav.shop'), color: 'primary', handler: () => router.push({ name: 'shop' }) }] }); return }
  playing.value = false; sel.value = null; mobileTab.value = 'map'
  if (prevMarker) { prevMarker.m.setIcon(iconFor(prevMarker.ev, false)); prevMarker = null }
  const pool = [...EVENTS].sort(() => Math.random() - 0.5).slice(0, ROUNDS)
  Object.assign(quiz, { on: true, done: false, round: 0, pool, ev: pool[0], dist: null, last: 0, total: 0, reward: 0 })
  if (map.hasLayer(cluster)) map.removeLayer(cluster)
  quizLayer.clearLayers()
  map.flyTo([30, 15], 2, { duration: 0.6 })
  mapEl.value?.classList.add('quiz-cursor')
  sfx('whoosh')
}
function onMapClick (e) {
  if (!quiz.on || quiz.done || quiz.dist !== null) return
  const g = e.latlng.wrap(); const ev = quiz.ev
  const d = haversine({ lat: g.lat, lng: g.lng }, { lat: ev.lat, lng: ev.lng })
  quiz.dist = d; quiz.last = Math.round(100 * Math.exp(-d / 2500)); quiz.total += quiz.last
  sfx(quiz.last >= 70 ? 'success' : quiz.last >= 30 ? 'ding' : 'error')
  const guess = L.marker([g.lat, g.lng], { icon: L.divIcon({ className: 'ev-icon', html: '<span class="ev-guess">?</span>', iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false })
  const real = L.marker([ev.lat, ev.lng], { icon: iconFor(ev, true), interactive: false })
  const line = L.polyline([[g.lat, g.lng], [ev.lat, ev.lng]], { color: '#ffe7a3', weight: 2, dashArray: '6 8', interactive: false })
  quizLayer.addLayer(line); quizLayer.addLayer(guess); quizLayer.addLayer(real)
  // картата на играта стои отдолу: двете точки се показват над нея
  nextTick(() => {
    const h = (quizEl.value?.offsetHeight || 160) + 30
    map.flyToBounds(L.latLngBounds([[g.lat, g.lng], [ev.lat, ev.lng]]), { paddingTopLeft: [50, 60], paddingBottomRight: [60, h], maxZoom: 6, duration: 0.7 })
  })
}
function nextQuiz () {
  if (quiz.round + 1 >= ROUNDS) {
    quiz.done = true; quiz.reward = Math.round(quiz.total / 25)
    play.arcadeScore('geo', quiz.total, quiz.reward); sfx('win')
    return
  }
  quiz.round++; quiz.ev = quiz.pool[quiz.round]; quiz.dist = null
  quizLayer.clearLayers(); map.flyTo([30, 15], 2, { duration: 0.6 })
}
function exitQuiz () {
  quiz.on = false; quizLayer?.clearLayers()
  mapEl.value?.classList.remove('quiz-cursor')
  if (map && !map.hasLayer(cluster)) map.addLayer(cluster)
  fitAll()
}

let prevMarker = null
function select (ev, fly) {
  sel.value = ev; sfx('pop')
  if (prevMarker) prevMarker.m.setIcon(iconFor(prevMarker.ev, false))
  const m = markers.get(ev.id)
  if (m && L) {
    m.setIcon(iconFor(ev, true)); prevMarker = { m, ev }
    if (fly) cluster.zoomToShowLayer(m, () => map.panTo(m.getLatLng()))
  }
  if (fly) mobileTab.value = 'map'
  nextTick(() => listEl.value?.querySelector(`[data-id="${ev.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
}
// ── пътуване във времето: годините вървят и събитията изникват едно след друго ──
let raf = 0; let last = 0; let yearF = YEAR_MIN
function step (now) {
  if (!playing.value) return
  const dt = Math.min(60, now - (last || now)); last = now
  // по-бавно в последните векове, където събитията са гъсти (години за милисекунда)
  const speed = yearF < 1500 ? 0.35 : yearF < 1800 ? 0.045 : 0.022
  yearF = Math.min(YEAR_MAX, yearF + dt * speed)
  const ny = Math.floor(yearF)
  if (ny !== range.value.max) range.value = { min: range.value.min, max: ny }
  if (yearF >= YEAR_MAX) { playing.value = false; return }
  raf = requestAnimationFrame(step)
}
function togglePlay () {
  if (playing.value) { playing.value = false; return }
  sel.value = null
  range.value = { min: YEAR_MIN, max: range.value.max >= YEAR_MAX ? YEAR_MIN : range.value.max }
  yearF = range.value.max
  playing.value = true; last = 0; raf = requestAnimationFrame(step); sfx('whoosh')
}
function resetRange () { playing.value = false; range.value = { min: YEAR_MIN, max: YEAR_MAX } }
watch(mobileTab, v => { if (v === 'map') nextTick(() => map?.invalidateSize()) })

onMounted(() => { initMap(); window.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); map?.remove(); map = null; cluster = null; quizLayer = null; markers.clear() })
</script>

<style scoped>
.map-page { position: relative; }
.layout { display: flex; gap: 14px; padding: 14px; height: calc(100vh - 86px); min-height: 520px; }
.panel { width: 360px; flex: none; overflow: hidden; }
.ttl { font-size: 1.6rem; }
.sub { font-size: .88rem; line-height: 1.4; }
.fchip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--ink); font: inherit; font-size: .8rem; font-weight: 800; cursor: pointer; transition: opacity .2s; }
.fchip .q-icon { color: var(--c); }
.fchip b { color: var(--c); }
.fchip.off { opacity: .35; filter: grayscale(.6); }
.yrs { font-size: .85rem; color: var(--ink-soft); }
.yrs b { color: var(--gold-hi); }
.hist { display: flex; align-items: flex-end; gap: 1px; height: 26px; margin: 6px 6px -4px; }
.hist i { flex: 1; min-height: 0; border-radius: 2px 2px 0 0; background: rgba(169,166,214,.28); transition: background .2s; }
.hist i.in { background: color-mix(in srgb, var(--gold) 75%, transparent); }
.hintline { display: inline-flex; align-items: center; padding: 6px 12px; border-radius: 999px; background: rgba(245,196,81,.12); color: var(--gold-hi); font-weight: 700; font-size: .9rem; animation: breathe 1.6s ease-in-out infinite; }
@keyframes breathe { 50% { background: rgba(245,196,81,.24); } }
.res-place { font-size: .92rem; line-height: 1.35; }
.quizcard p { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.pts { font-weight: 900; font-size: 1.15rem; color: var(--gold-hi); }
.qbar { display: flex; gap: 4px; }
.qbar i { flex: 1; height: 5px; border-radius: 3px; background: rgba(255,255,255,.12); }
.qbar i.done { background: var(--c); }
.lmap.quiz-cursor { cursor: crosshair; }
.lmap.quiz-cursor :deep(.leaflet-grab) { cursor: crosshair; }
.list { overflow-y: auto; padding: 6px; }
.item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 7px 8px; border: 0; border-radius: 12px; background: none; color: inherit; font: inherit; cursor: pointer; transition: background .15s; }
.item:hover { background: rgba(255,255,255,.05); }
.item.sel { background: rgba(245,196,81,.12); box-shadow: inset 3px 0 0 var(--gold); }
.it-t { display: block; font-weight: 800; font-size: .9rem; line-height: 1.25; }
.it-m { display: block; font-size: .78rem; color: var(--ink-faint); }
.dot { width: 26px; height: 26px; border-radius: 50%; display: inline-grid; place-items: center; color: #141731; flex: none; }
.dot.big { width: 38px; height: 38px; }
.mapwrap { position: relative; flex: 1; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line); }
.lmap { position: absolute; inset: 0; background: #0d1233; }
.year-badge { position: absolute; top: 14px; left: 50%; translate: -50% 0; z-index: 500; padding: 6px 20px; border-radius: 999px; background: rgba(11,13,34,.85); border: 1px solid var(--gold); color: var(--gold-hi); font-family: 'Philosopher', serif; font-size: 1.5rem; font-weight: 700; pointer-events: none; }
.map-tools { position: absolute; top: 12px; right: 12px; z-index: 500; }
.detail { position: absolute; left: 14px; bottom: 14px; z-index: 600; width: 400px; max-width: calc(100% - 28px); padding: 14px 16px; border-top: 3px solid var(--c); background: rgba(20,23,49,.94); }
.detail .close { position: absolute; top: 6px; right: 6px; }
.d-t { font-weight: 800; font-size: 1.08rem; line-height: 1.25; padding-right: 26px; }
.detail p { font-size: .93rem; line-height: 1.5; }
.sci-chip { display: inline-flex; align-items: center; gap: 8px; padding: 3px 12px 3px 3px; border-radius: 999px; border: 1px solid var(--line); color: inherit; text-decoration: none; font-size: .88rem; font-weight: 700; }
.sci-chip:hover { border-color: var(--gold); }
.mobile-tabs { position: fixed; left: 0; right: 0; bottom: 74px; z-index: 1200; display: flex; justify-content: center; pointer-events: none; }
.mobile-tabs > * { pointer-events: auto; }
.mobile-tabs :deep(.q-btn-toggle) { max-width: none; overflow: visible; box-shadow: 0 6px 20px rgba(0,0,0,.45); }
@media (max-width: 1023px) {
  .layout { padding: 8px; height: calc(100vh - 150px); }
  .panel { position: absolute; inset: 8px; width: auto; z-index: 1100; display: none; background: #141731; }
  .layout.show-list .panel { display: flex; }
  .detail { width: auto; right: 14px; }
}
</style>

<style>
/* Leaflet рисува извън компонента, затова тези стилове са глобални */
.ev-icon { background: none; border: 0; }
.ev-pin { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--c); color: #141731; border: 2px solid #141731; box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 45%, transparent), 0 4px 10px rgba(0,0,0,.5); transition: transform .2s; }
.ev-pin .material-icons { font-size: 17px; }
.ev-guess { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: #fff; color: #141731; font-weight: 900; font-family: 'Nunito', sans-serif; border: 2px solid #141731; box-shadow: 0 0 0 3px rgba(255,255,255,.35); }
.ev-pin:hover, .ev-pin.on { transform: scale(1.25); }
.ev-pin.on { box-shadow: 0 0 0 4px #fff, 0 0 18px var(--c); }
.ev-cluster { background: none; border: 0; }
.ev-cluster span { display: grid; place-items: center; border-radius: 50%; padding: 4px; box-shadow: 0 4px 14px rgba(0,0,0,.5); }
.ev-cluster b { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: #141731; color: #fff; font-family: 'Nunito', sans-serif; font-size: 14px; }
.ev-tip { background: rgba(11,13,34,.92); color: #e9e6ff; border: 1px solid rgba(245,196,81,.35); border-radius: 8px; font-family: 'Nunito', sans-serif; font-weight: 700; box-shadow: none; }
.ev-tip::before { border-top-color: rgba(11,13,34,.92) !important; }
.osm-dark { filter: invert(1) hue-rotate(185deg) brightness(.82) contrast(.92) saturate(.55); }
.leaflet-container { font-family: 'Nunito', sans-serif; background: #0d1233; }
.leaflet-control-zoom a { background: #141731 !important; color: #e9e6ff !important; border-color: rgba(245,196,81,.2) !important; }
.leaflet-control-attribution { background: rgba(11,13,34,.75) !important; color: #a9a6d6 !important; }
.leaflet-control-attribution a { color: #ffe7a3 !important; }
</style>
