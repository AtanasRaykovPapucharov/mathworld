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
            <q-range v-model="range" :min="YEAR_MIN" :max="YEAR_MAX" :step="1" color="primary" :disable="playing" />
            <div class="row q-gutter-sm items-center">
              <q-btn unelevated rounded dense no-caps color="primary" text-color="dark" class="q-px-md" :icon="playing ? 'pause' : 'history'" :label="playing ? $t('map.pause') : $t('map.play')" @click="togglePlay" />
              <q-btn flat rounded dense no-caps color="grey-4" icon="restart_alt" :label="$t('map.reset')" @click="resetRange" />
              <q-space />
              <span class="text-faint" style="font-size:.8rem">{{ $t('map.shown', { n: filtered.length, m: EVENTS.length }) }}</span>
            </div>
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
          <div v-if="sel" class="detail glass" :style="{ '--c': FIELD_COLORS[sel.f] }">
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
              <router-link v-if="selSci" :to="{ name: 'scientists', query: { id: selSci.id } }" class="sci-chip">
                <ScientistPortrait :s="selSci" :size="30" :locked="!play.sciUnlocked(selSci.id)" />
                <span>{{ $t(`sci.people.${selSci.id}.name`) }}<span v-if="!play.sciUnlocked(selSci.id)" class="text-faint"> · {{ $t('map.locked') }}</span></span>
              </router-link>
              <q-btn v-if="selChapter" unelevated rounded dense no-caps color="primary" text-color="dark" icon="play_arrow" class="q-px-sm"
                :label="$t(`chapters.${selChapter.id}.title`)" :to="{ name: 'chapter', params: { worldId: selChapter.worldId, chapterId: selChapter.id } }" />
            </div>
          </div>
        </transition>
      </section>
    </div>
    <!-- превключвател на телефон -->
    <div class="mobile-tabs lt-md">
      <q-btn-toggle v-model="mobileTab" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ value: 'map', label: $t('map.mapTab'), icon: 'map' }, { value: 'list', label: $t('map.list'), icon: 'list' }]" />
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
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
const play = usePlay()
const mapEl = ref(null); const listEl = ref(null)
const q = ref('')
const on = reactive({ math: true, phys: true, chem: true, astro: true })
const range = ref({ min: YEAR_MIN, max: YEAR_MAX })
const sel = ref(null)
// изглед: вградена карта (без интернет) или плочки от OpenStreetMap (без ключ) — тъмни или светли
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
async function initMap () {
  const LNS = await import('leaflet')
  L = { ...LNS } // markercluster разширява глобалния обект L
  window.L = L
  await import('leaflet.markercluster')
  map = L.map(mapEl.value, { worldCopyJump: true, minZoom: 2, maxZoom: 12, zoomControl: true, attributionControl: true }).setView([35, 15], 2)
  map.attributionControl.setPrefix('Leaflet')
  // континентите са вградени (работят и без интернет)
  const [{ feature }, topo] = await Promise.all([import('topojson-client'), import('world-atlas/countries-110m.json')])
  const geo = feature(topo.default || topo, (topo.default || topo).objects.countries)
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
  refresh()
  fitAll()
}
const landStyle = () => ({ color: 'rgba(245,196,81,.28)', weight: 0.7, fillColor: '#232857', fillOpacity: tiles.value !== 'offline' ? 0.0 : 0.9 })
function setTiles () {
  if (!map) return
  if (tileLayer) { map.removeLayer(tileLayer); tileLayer = null }
  if (tiles.value !== 'offline') {
    // стандартните плочки на OpenStreetMap — не искат ключ; тъмният вид е CSS филтър върху тях
    tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, className: tiles.value === 'dark' ? 'osm-dark' : 'osm-light',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)
    tileLayer.bringToBack()
    // без интернет плочките не идват — тогава автоматично минаваме на вградената карта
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

onMounted(initMap)
onBeforeUnmount(() => { cancelAnimationFrame(raf); map?.remove(); map = null })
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
/* Leaflet рисува извън компонента — затова тези стилове са глобални */
.ev-icon { background: none; border: 0; }
.ev-pin { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--c); color: #141731; border: 2px solid #141731; box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 45%, transparent), 0 4px 10px rgba(0,0,0,.5); transition: transform .2s; }
.ev-pin .material-icons { font-size: 17px; }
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
