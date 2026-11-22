<template>
  <q-page>
    <div class="page-wrap" style="max-width: 980px">
      <div class="text-overline text-gold">{{ $t('nb.kicker') }}</div>
      <h2>{{ $t('nb.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width: 680px">{{ $t('nb.intro') }}</p>

      <LockedPanel v-if="!un.isOpen('page', 'notebook')" :item="un.unlockOf('page', 'notebook')" />
      <template v-else>
      <div class="glass q-pa-md row items-center q-col-gutter-md q-mb-lg">
        <div class="col-12 col-sm">
          <div class="text-weight-bold">{{ $t('nb.count', { n: nb.entries.length }) }}</div>
          <q-linear-progress :value="(nb.entries.length % NOTE_EVERY) / NOTE_EVERY" color="gold" track-color="grey-9" rounded size="8px" class="q-mt-xs" />
          <div class="text-faint q-mt-xs" style="font-size:.85rem">{{ $t('nb.nextReward', { n: NOTE_EVERY - (nb.entries.length % NOTE_EVERY) }) }}</div>
        </div>
        <div class="col-12 col-sm-auto row q-gutter-sm">
          <q-btn outline rounded no-caps color="grey-4" icon="sensors" :label="$t('sens.nav')" :to="{ name: 'sensors' }" />
          <q-btn outline rounded no-caps color="grey-4" icon="home_work" :label="$t('home.nav')" :to="{ name: 'experiments' }" />
          <q-btn v-if="nb.entries.length" flat rounded no-caps color="grey-4" icon="download" :label="$t('nb.csv')" @click="csv" />
          <q-btn v-if="nb.entries.length" flat round color="grey-5" icon="print" @click="print"><q-tooltip>{{ $t('teach.print') }}</q-tooltip></q-btn>
        </div>
      </div>

      <div v-if="!nb.entries.length" class="glass q-pa-xl text-center">
        <q-icon name="edit_note" size="48px" color="gold" />
        <p class="text-soft q-mt-md">{{ $t('nb.empty') }}</p>
      </div>
      <template v-else>
        <div class="row q-gutter-xs q-mb-md">
          <q-chip clickable :outline="filter !== ''" color="primary" :text-color="filter === '' ? 'dark' : 'primary'" @click="filter = ''">{{ $t('home.filterAll') }} · {{ nb.entries.length }}</q-chip>
          <q-chip v-for="s in sources" :key="s.key" clickable :outline="filter !== s.key" color="accent" :text-color="filter === s.key ? 'dark' : 'accent'" @click="filter = s.key">{{ s.label }} · {{ s.n }}</q-chip>
        </div>

        <!-- графика за махалото: T² срещу L е права през началото, наклонът е 4π²/g -->
        <div v-if="pendPts.length >= 2 && (filter === '' || filter === 'sensor:pend')" class="glass q-pa-md q-mb-lg">
          <div class="text-overline text-accent">{{ $t('nb.pendPlot') }}</div>
          <svg viewBox="0 0 520 260" class="s-graph plot">
            <line x1="50" y1="220" x2="500" y2="220" stroke="#3b3f78" /><line x1="50" y1="20" x2="50" y2="220" stroke="#3b3f78" />
            <text x="500" y="244" text-anchor="end" class="tiny">L, m</text><text x="56" y="30" class="tiny">T², s²</text>
            <text v-for="tk in xTicks" :key="'x' + tk" :x="px(tk)" y="236" text-anchor="middle" class="tiny">{{ fmt(tk) }}</text>
            <text v-for="tk in yTicks" :key="'y' + tk" x="44" :y="py(tk) + 4" text-anchor="end" class="tiny">{{ fmt(tk) }}</text>
            <line :x1="px(0)" :y1="py(0)" :x2="px(xMax)" :y2="py(fitK * xMax)" stroke="#ffd76a" stroke-dasharray="6 5" stroke-width="2" />
            <circle v-for="(p, i) in pendPts" :key="i" :cx="px(p.x)" :cy="py(p.y)" r="6" fill="#3dd6c6" />
          </svg>
          <div class="text-soft q-mt-sm">{{ $t('nb.pendFit', { k: fmt(fitK), g: fmt(4 * Math.PI ** 2 / fitK) }) }}</div>
        </div>

        <div class="column q-gutter-md">
          <div v-for="e in shown" :key="e.id" class="glass q-pa-md entry">
            <div class="row items-center no-wrap q-mb-xs">
              <q-icon :name="e.kind === 'sensor' ? 'sensors' : 'home_work'" color="accent" class="q-mr-sm" />
              <b class="col ellipsis">{{ srcLabel(e) }}</b>
              <span class="text-faint q-mr-sm" style="font-size:.8rem">{{ when(e.at) }}</span>
              <q-btn flat round dense size="sm" icon="delete_outline" color="grey-6" @click="del(e)"><q-tooltip>{{ $t('nb.del') }}</q-tooltip></q-btn>
            </div>
            <div v-if="e.data" class="row q-gutter-xs q-mb-xs">
              <span v-for="(v, k) in e.data" :key="k" class="kv">{{ field(k) }}: <b>{{ fmt(v) }}</b></span>
            </div>
            <q-input :model-value="e.note" dense borderless autogrow :placeholder="$t('nb.notePh')" input-class="note-in" debounce="500" @update:model-value="v => nb.update(e.id, v)" />
          </div>
        </div>
      </template>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useNotebook, NOTE_EVERY } from 'stores/notebook'
import LockedPanel from 'components/ui/LockedPanel.vue'
import { useUnlocks } from 'src/composables/unlocks'
const un = useUnlocks()
import { nbField, nbFmt, nbSrcLabel } from 'src/composables/notebook'

const { t, te, locale } = useI18n(); const $q = useQuasar(); const nb = useNotebook()
const filter = ref('')
const key = e => `${e.kind}:${e.src}`
const srcLabel = e => nbSrcLabel(t, te, e.kind, e.src)
const field = k => nbField(t, te, k)
const fmt = v => nbFmt(v)
const sources = computed(() => { const m = new Map(); for (const e of nb.entries) { const k = key(e); m.set(k, { key: k, label: srcLabel(e), n: (m.get(k)?.n || 0) + 1 }) } return [...m.values()] })
const shown = computed(() => (filter.value ? nb.entries.filter(e => key(e) === filter.value) : nb.entries))
const when = at => new Date(at).toLocaleString(locale.value === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const pendPts = computed(() => nb.entries.filter(e => e.src === 'pend' && e.data && e.data.L && e.data.T2).map(e => ({ x: e.data.L, y: e.data.T2 })))
// права през началото с най-малки квадрати: k = Σxy / Σx²
const fitK = computed(() => { let a = 0; let b = 0; for (const p of pendPts.value) { a += p.x * p.y; b += p.x * p.x } return b ? a / b : 4 })
const xMax = computed(() => Math.max(0.5, ...pendPts.value.map(p => p.x)) * 1.1)
const yMax = computed(() => Math.max(fitK.value * xMax.value, ...pendPts.value.map(p => p.y)) * 1.05)
const px = x => 50 + x / xMax.value * 450
const py = y => 220 - y / yMax.value * 200
const ticks = m => { const st = m > 4 ? 1 : m > 2 ? 0.5 : m > 1 ? 0.25 : 0.1; const out = []; for (let v = st; v < m; v += st) out.push(Math.round(v * 100) / 100); return out }
const xTicks = computed(() => ticks(xMax.value)); const yTicks = computed(() => ticks(yMax.value))

function del (e) {
  $q.dialog({ title: t('nb.del'), message: t('nb.delConfirm'), cancel: { flat: true, label: t('ui.cancel') }, ok: { color: 'negative', label: t('ui.yes') }, dark: true }).onOk(() => nb.remove(e.id))
}
function csv () {
  const fields = [...new Set(nb.entries.flatMap(e => Object.keys(e.data || {})))]
  const esc = s => `"${String(s ?? '').replace(/"/g, '""')}"`
  const rows = [[t('nb.colDate'), t('nb.colSrc'), ...fields.map(field), t('nb.note')].map(esc).join(',')]
  for (const e of nb.entries) rows.push([new Date(e.at).toISOString(), srcLabel(e), ...fields.map(f => e.data?.[f] ?? ''), e.note].map(esc).join(','))
  const blob = new Blob(['﻿' + rows.join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'atlas-notebook.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function print () { window.print() }
</script>

<style scoped src="components/sensors/sensor.css"></style>
<style scoped>
.plot { max-width: 620px; }
.tiny { font-size: 11px; fill: #c9cbe6; font-weight: 700; }
.kv { padding: 2px 10px; border-radius: 999px; background: rgba(61,214,198,.1); border: 1px solid rgba(61,214,198,.25); font-size: .85rem; font-variant-numeric: tabular-nums; }
:deep(.note-in) { color: var(--ink-soft); font-style: italic; }
@media print { .entry { break-inside: avoid; } }
</style>
