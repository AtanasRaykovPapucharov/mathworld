<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent no-print">{{ $t('teach.kicker') }}</div>
      <h2>{{ $t('teach.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width:780px">{{ $t('teach.intro') }}</p>

      <div class="row items-center q-gutter-sm q-mb-md no-print">
        <q-select v-model="grade" dense outlined emit-value map-options :options="gradeOpts" style="min-width: 150px" />
        <q-btn-toggle v-model="subject" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
          :options="SUBJECTS.map(s => ({ label: $t(`teach.subj.${s}`), value: s }))" />
        <q-input v-model="query" dense outlined clearable :placeholder="$t('teach.search')" style="min-width: 200px"><template #prepend><q-icon name="search" /></template></q-input>
        <q-space />
        <q-toggle v-model="progress.freeMode" color="accent" :label="$t('teach.freeMode')"><q-tooltip v-if="$q.screen.gt.xs">{{ $t('teach.freeModeHint') }}</q-tooltip></q-toggle>
        <q-btn outline rounded no-caps color="grey-4" icon="print" :label="$t('teach.print')" @click="print" />
      </div>

      <div v-for="g in shownGrades" :key="g" class="q-mb-lg grade-block">
        <h4 class="q-mb-sm">{{ $t('teach.gradeN', { n: g }) }} <span class="text-faint" style="font-size:.9rem">· {{ byGrade[g].length }} {{ $t('teach.chapters') }}</span></h4>
        <div class="table">
          <div class="tr th">
            <div>{{ $t('teach.colChapter') }}</div><div>{{ $t('teach.colTopic') }}</div><div class="gt-sm">{{ $t('teach.colFormula') }}</div><div>{{ $t('teach.colWorld') }}</div><div class="no-print" />
          </div>
          <div v-for="c in byGrade[g]" :key="c.id" class="tr">
            <div><q-icon :name="c.icon" :style="{ color: c.color }" class="q-mr-xs" /><router-link :to="{ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }">{{ $t(`chapters.${c.id}.title`) }}</router-link></div>
            <div>{{ $t(`chapters.${c.id}.idea.title`) }}<span v-if="hasHome(c.id)" class="text-faint" :title="$t('home.kicker')"> · 🏠</span></div>
            <div class="gt-sm formula-cell"><MathFormula compact :text="$t(`chapters.${c.id}.idea.formula`)" :chem="c.worldId === 'chemistry' || undefined" /></div>
            <div><span class="wtag" :style="{ '--wc': c.color }">{{ $t(`worlds.${c.worldId}.name`) }}</span></div>
            <div class="no-print row no-wrap">
              <q-btn flat round dense size="sm" icon="science" :to="{ name: 'lab', query: { sim: c.id } }"><q-tooltip>{{ $t('teach.openLab') }}</q-tooltip></q-btn>
              <q-btn flat round dense size="sm" icon="link" @click="copyLink(c)"><q-tooltip>{{ $t('teach.copyLink') }}</q-tooltip></q-btn>
            </div>
          </div>
        </div>
      </div>
      <p v-if="!shownGrades.length" class="text-faint">{{ $t('teach.none') }}</p>
      <p class="text-faint q-mt-lg note">{{ $t('teach.note') }}</p>
    </div>
  </q-page>
</template>

<script setup>
import MathFormula from 'components/ui/MathFormula.vue'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { ALL_CHAPTERS, PLAYABLE_WORLDS } from 'src/data/worlds'
import { useProgress } from 'stores/progress'

// За учители: всички глави по класове и предмети, тема, формула, бърз линк за задаване на ученици.
const { t, te, tm, rt } = useI18n(); const $q = useQuasar(); const progress = useProgress()
// предмет по свят: математика (числа, алгебра, геометрия, данни, напреднали), физика, химия, астрономия
const SUBJ_OF = { numbers: 'math', algebra: 'math', geometry: 'math', chance: 'math', advanced: 'math', physics: 'phys', chemistry: 'chem', space: 'astro', cyber: 'cs' }
const SUBJECTS = ['all', 'math', 'phys', 'chem', 'astro', 'cs']
const grade = ref(0); const subject = ref('all'); const query = ref('')
const gradeOpts = computed(() => [{ label: t('teach.allGrades'), value: 0 }, ...Array.from({ length: 12 }, (_, i) => ({ label: t('teach.gradeN', { n: i + 1 }), value: i + 1 }))])
// глави с опит вкъщи: основният (ключ = главата) или допълнителен (x_…, с поле ch)
const homeChapters = computed(() => { const it = tm('home.items') || {}; return new Set(Object.keys(it).map(k => (it[k]?.ch ? rt(it[k].ch) : k))) })
const hasHome = id => homeChapters.value.has(id)
const rows = computed(() => {
  const q = (query.value || '').toLowerCase()
  // квантовите глави от „Напреднали“ са по-скоро физика
  const subj = c => (['photoelectric', 'compton', 'doubleslit', 'qbox', 'uncertainty', 'sterngerlach', 'meissner', 'pairprod', 'annihilation', 'michelson', 'relativity', 'led', 'divider', 'transistor', 'capacitor'].includes(c.id) ? 'phys' : SUBJ_OF[c.worldId])
  return ALL_CHAPTERS.map(c => ({ ...c, color: PLAYABLE_WORLDS.find(w => w.id === c.worldId)?.color, subj: subj(c) }))
    .filter(c => (!grade.value || c.grade === grade.value) && (subject.value === 'all' || c.subj === subject.value))
    .filter(c => !q || `${t(`chapters.${c.id}.title`)} ${t(`chapters.${c.id}.idea.title`)}`.toLowerCase().includes(q))
})
const byGrade = computed(() => { const m = {}; for (const c of rows.value) (m[c.grade] ||= []).push(c); return m })
const shownGrades = computed(() => Object.keys(byGrade.value).map(Number).sort((a, b) => a - b))
async function copyLink (c) {
  const url = `${location.origin}${location.pathname}#/world/${c.worldId}/${c.id}`
  try { await navigator.clipboard.writeText(url); $q.notify({ message: t('teach.copied'), icon: 'link', color: 'positive', textColor: 'dark' }) } catch { $q.notify({ message: url, timeout: 8000, color: 'dark' }) }
}
const print = () => window.print()
</script>

<style scoped>
.table { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.tr { display: grid; grid-template-columns: 1.3fr 1.3fr 1.4fr .8fr 72px; gap: 10px; padding: 8px 12px; align-items: center; border-top: 1px solid var(--line); font-size: .95rem; }
.tr.th { border-top: 0; background: rgba(255,255,255,.04); font-weight: 700; font-size: .82rem; text-transform: uppercase; letter-spacing: .04em; color: var(--ink-faint, #8b8fb8); }
.tr a { color: inherit; }
.formula-cell { font-family: 'Philosopher', serif; color: var(--gold-hi, #ffe7a3); overflow-wrap: anywhere; }
.wtag { padding: 2px 8px; border-radius: 999px; font-size: .8rem; background: color-mix(in srgb, var(--wc) 18%, transparent); }
.note { font-size: .85rem; }
@media (max-width: 1023px) { .tr { grid-template-columns: 1.2fr 1.2fr .8fr 64px; } }
@media (max-width: 599px) { .tr { grid-template-columns: 1fr 1fr 60px; } .tr > div:nth-child(4) { display: none; } }
</style>
