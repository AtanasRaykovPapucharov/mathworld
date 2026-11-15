<template>
  <q-dialog v-model="open" position="top" @show="focus">
    <q-card class="search-card glass">
      <q-card-section class="q-pb-sm">
        <q-input ref="inp" v-model="q" dark outlined rounded clearable autofocus color="primary" :placeholder="$t('search.placeholder')" @keyup.enter="go(results[0])">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <div class="text-faint q-mt-xs q-ml-sm" style="font-size:.8rem">{{ q ? $t('search.count', { n: results.length }) : $t('search.tip') }}</div>
      </q-card-section>
      <q-list class="results" separator dark>
        <q-item v-for="r in results" :key="r.id" clickable v-ripple @click="go(r)">
          <q-item-section avatar><q-icon :name="r.icon" :style="{ color: r.color }" /></q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold"><span v-html="mark(r.title)" /></q-item-label>
            <q-item-label caption class="text-soft"><span v-html="mark(r.idea)" /> · <span class="text-gold" v-html="mark(r.formula)" /></q-item-label>
            <q-item-label caption class="text-faint">{{ r.world }} · {{ $t('ui.grade', { n: r.grade }) }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-icon :name="progress.isDone(r.id) ? 'diamond' : progress.isUnlocked(r.worldId, r.index) ? 'arrow_forward' : 'lock'" :style="{ color: r.color }" />
          </q-item-section>
        </q-item>
        <q-item v-if="q && !results.length"><q-item-section class="text-soft">{{ $t('search.none') }}</q-item-section></q-item>
      </q-list>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { useProgress } from 'stores/progress'

const open = defineModel({ type: Boolean, default: false })
const { t, tm, rt, locale } = useI18n()
const router = useRouter()
const progress = useProgress()
const q = ref(''); const inp = ref(null)
const norm = s => String(s || '').toLowerCase().replace(/[₀-₉]/g, d => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(d)]).replace(/[²³]/g, d => (d === '²' ? '2' : '3'))
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Индекс по текущия език: заглавие, ключова идея, формула, симулация, история, свят
const index = computed(() => {
  void locale.value
  return ALL_CHAPTERS.map(c => {
    const k = `chapters.${c.id}`; const w = getWorld(c.worldId)
    const story = (tm(`${k}.story`) || []).map(p => rt(p)).join(' ')
    const r = { ...c, color: w.color, world: t(`worlds.${c.worldId}.name`), title: t(`${k}.title`), idea: t(`${k}.idea.title`), formula: t(`${k}.idea.formula`), text: t(`${k}.idea.text`), sim: t(`${k}.sim`), story }
    r.hay = norm([r.title, r.idea, r.formula, r.text, r.sim, r.story, r.world, c.id].join(' '))
    r.head = norm([r.title, r.idea, r.formula].join(' '))
    return r
  })
})
const words = computed(() => norm(q.value).split(/\s+/).filter(Boolean))
const results = computed(() => {
  if (!words.value.length) return []
  return index.value
    .filter(r => words.value.every(w => r.hay.includes(w)))
    .map(r => ({ ...r, score: words.value.reduce((s, w) => s + (r.head.includes(w) ? 3 : 1), 0) }))
    .sort((a, b) => b.score - a.score || a.grade - b.grade)
    .slice(0, 30)
})
function mark (s) {
  let out = esc(s)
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
  if (progress.isUnlocked(r.worldId, r.index)) router.push({ name: 'chapter', params: { worldId: r.worldId, chapterId: r.id } })
  else router.push({ name: 'world', params: { worldId: r.worldId } })
}
function focus () { setTimeout(() => inp.value && inp.value.focus(), 50) }
function onKey (e) {
  const tag = (e.target.tagName || '').toLowerCase()
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && tag !== 'input' && tag !== 'textarea')) { e.preventDefault(); open.value = true }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.search-card { width: min(680px, 94vw); margin-top: 64px; background: rgba(20, 23, 49, .97); }
.results { max-height: 62vh; overflow-y: auto; }
:deep(mark) { background: rgba(245,196,81,.35); color: inherit; border-radius: 3px; padding: 0 1px; }
</style>
