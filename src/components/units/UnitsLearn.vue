<template>
  <div>
    <h3 class="q-mb-xs">{{ $t('un.learn.title') }}</h3>
    <p class="text-soft">{{ $t('un.learn.intro') }}</p>

    <!-- кутиите -->
    <div class="boxes glass q-pa-md q-mb-md">
      <div class="row items-end no-wrap" style="gap: 8px">
        <div v-for="(n, i) in boxCounts" :key="i" class="bx column items-center">
          <div class="bar" :style="{ height: 8 + (n / maxBox) * 70 + 'px', background: BOX_COLORS[i] }" />
          <b>{{ n }}</b>
          <span class="text-faint small">{{ i === 0 ? $t('un.learn.newShort') : $t('un.learn.box', { n: i - 1 }) }}</span>
        </div>
      </div>
      <div class="row q-gutter-sm q-mt-sm text-soft small">
        <span>{{ $t('un.learn.due', { n: dueIds.length }) }}</span><span>·</span>
        <span>{{ $t('un.stats.learned', { n: units.learnedCount, m: ALL.length }) }}</span>
      </div>
    </div>

    <!-- урок -->
    <div v-if="!session" class="text-center q-my-lg">
      <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="style" size="lg" :label="$t('un.learn.start', { n: SIZE })" @click="start" />
    </div>

    <div v-else-if="!finished" class="glass card q-pa-lg">
      <q-linear-progress :value="idx / session.length" color="primary" track-color="grey-9" rounded class="q-mb-md" />
      <div class="text-faint small q-mb-xs">{{ idx + 1 }} / {{ session.length }}</div>
      <div class="cq q-mb-md">{{ cur.q }}</div>
      <div class="opts">
        <button v-for="(o, i) in cur.opts" :key="i" type="button" class="opt" :class="optClass(i)" :disabled="picked !== null" @click="pick(i)">
          <span class="formula">{{ o }}</span>
        </button>
      </div>
      <div v-if="picked !== null" class="q-mt-md row items-center q-gutter-sm">
        <div class="col">
          <b :class="picked === cur.ok ? 'text-positive' : 'text-negative'">{{ picked === cur.ok ? $t('un.learn.right') : $t('un.learn.wrong', { a: cur.opts[cur.ok] }) }}</b>
          <div v-if="cur.ex" class="text-soft small q-mt-xs">{{ cur.ex }}</div>
        </div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward" :label="$t('un.learn.next')" @click="next" />
      </div>
    </div>

    <div v-else class="glass card q-pa-lg text-center">
      <q-icon name="emoji_events" size="48px" color="primary" />
      <div class="cq q-my-sm">{{ $t('un.learn.done', { n: good, m: session.length }) }}</div>
      <div v-if="gained > 0" class="text-positive text-weight-bold">{{ $t('un.learn.reward', { d: gained }) }}</div>
      <div v-else-if="capped" class="text-soft">{{ $t('un.learn.capped') }}</div>
      <q-btn class="q-mt-md" unelevated rounded no-caps color="primary" text-color="dark" icon="style" :label="$t('un.learn.again')" @click="start" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { QUANTITIES, Q_BY_ID, NAMED, PREFIXES, sup } from 'src/data/units'
import { CARDS, USERS, SI_UNITS, FIRST_Q, EQUIV } from 'src/data/unitCards'
import { useUnitText } from 'src/composables/unitText'
import { useUnits } from 'stores/units'
import { sfx } from 'src/composables/sound'

const { t, te, uSym, uName, uFull, qName } = useUnitText()
const units = useUnits()
const SIZE = 10
const BOX_COLORS = ['#4a4f8a', '#ff8fa0', '#ffb86b', '#f5c451', '#5be39b', '#3dd6c6']
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const ALL = CARDS
const firstQ = FIRST_Q

const dueIds = computed(() => ALL.filter(c => units.isDue(c.id)).map(c => c.id))
const boxCounts = computed(() => {
  const out = [0, 0, 0, 0, 0, 0]
  for (const c of ALL) { const x = units.boxes[c.id]; out[x ? x.b + 1 : 0]++ }
  return out
})
const maxBox = computed(() => Math.max(1, ...boxCounts.value))

// въпрос за карта: q, opts (4), ok (индекс на верния), ex (обяснение)
function build (id) {
  const [kind, key] = id.split(':')
  let q = ''; let right = ''; let wrong = []; let ex = ''
  if (kind === 'pre') {
    const p = PREFIXES.find(x => x.p === key)
    q = t('un.learn.q.pre', { n: t('un.pre.' + p.n), p: p.p }); right = '10' + sup(p.e)
    wrong = shuffle(PREFIXES.filter(x => x.p !== key && Math.abs(x.e - p.e) <= 9)).slice(0, 3).map(x => '10' + sup(x.e))
    ex = `1 ${p.p}m = 10${sup(p.e)} m`
  } else if (kind === 'unit') {
    const x = Q_BY_ID[key]
    q = t('un.learn.q.unit', { q: qName(key) }); right = uFull(x.si)
    wrong = shuffle(SI_UNITS.filter(u => u !== x.si && !(USERS[u] || []).includes(key) && !(EQUIV[x.si] || []).includes(u))).slice(0, 3).map(uFull)
    ex = te('un.n.' + key) ? t('un.n.' + key) : ''
  } else if (kind === 'named') {
    q = t('un.learn.q.named', { s: uSym(key) }); right = `1 ${NAMED[key]}`
    wrong = shuffle(Object.keys(NAMED).filter(u => u !== key && NAMED[u] !== NAMED[key])).slice(0, 3).map(u => `1 ${NAMED[u]}`)
    ex = `${uName(key)}: 1 ${uSym(key)} = 1 ${NAMED[key]}`
  } else if (kind === 'base') {
    const b = Q_BY_ID[firstQ[key]].b
    q = t('un.learn.q.base', { s: `1 ${uSym(key)}` }); right = b
    wrong = shuffle([...new Set(QUANTITIES.map(x => x.b))].filter(x => x !== b && x !== '-' && x !== '1' && !x.includes('='))).slice(0, 3)
    ex = `1 ${uSym(key)} = 1 ${NAMED[key]} = 1 ${b}`
  } else if (kind === 'qty') {
    const users = USERS[key]
    q = t('un.learn.q.qty', { u: uName(key), s: uSym(key) }); right = qName(users[0])
    wrong = shuffle(QUANTITIES.filter(x => !users.includes(x.id))).slice(0, 3).map(x => qName(x.id))
    ex = users.length > 1 ? users.map(qName).join(', ') : ''
  }
  const opts = shuffle([right, ...wrong])
  return { id, q, opts, ok: opts.indexOf(right), ex }
}

const session = ref(null); const idx = ref(0); const picked = ref(null); const good = ref(0); const gained = ref(0); const capped = ref(false)
const finished = computed(() => session.value && idx.value >= session.value.length)
const cur = computed(() => session.value?.[idx.value])
function start () {
  const due = ALL.filter(c => units.isDue(c.id)).sort((a, b) => (units.boxes[a.id].b - units.boxes[b.id].b) || a.pr - b.pr).map(c => c.id)
  const fresh = ALL.filter(c => !units.boxes[c.id]).map(c => c.id)
  // нови карти: от първите по ред, но малко разбъркани
  const pickFresh = shuffle(fresh.slice(0, 16)).slice(0, SIZE)
  const ids = [...due.slice(0, 6), ...pickFresh].slice(0, SIZE)
  if (ids.length < SIZE) ids.push(...shuffle(ALL.map(c => c.id).filter(i => !ids.includes(i))).slice(0, SIZE - ids.length))
  session.value = shuffle(ids).map(build); idx.value = 0; picked.value = null; good.value = 0; gained.value = 0; capped.value = false
}
function pick (i) {
  picked.value = i
  const ok = i === cur.value.ok
  units.answer(cur.value.id, ok)
  if (ok) { good.value++; sfx('success') } else sfx('error')
}
function next () {
  picked.value = null; idx.value++
  if (finished.value) {
    const d = Math.round(good.value / 2)
    gained.value = units.reward(d, good.value * 4)
    capped.value = d > 0 && gained.value === 0
    if (good.value >= SIZE - 1) sfx('win')
  }
}
function optClass (i) {
  if (picked.value === null) return ''
  if (i === cur.value.ok) return 'good'
  return i === picked.value ? 'bad' : 'dim'
}
</script>

<style scoped>
.small { font-size: .85rem; }
.bx { min-width: 0; flex: 1; text-align: center; }
.bar { width: 100%; max-width: 46px; border-radius: 8px 8px 3px 3px; transition: height .4s; }
.card { max-width: 760px; margin: 0 auto; }
.cq { font-size: 1.25rem; font-weight: 800; line-height: 1.35; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
@media (max-width: 599px) { .opts { grid-template-columns: 1fr; } }
.opt { text-align: left; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--line); background: rgba(255,255,255,.04); color: var(--ink); font: inherit; font-size: 1.02rem; cursor: pointer; transition: background .15s, border-color .15s; }
.opt:hover:not(:disabled) { border-color: var(--q-primary); background: rgba(245,196,81,.08); }
.opt:disabled { cursor: default; }
.opt.good { border-color: #5be39b; background: rgba(91,227,155,.14); }
.opt.bad { border-color: #ff8fa0; background: rgba(255,143,160,.14); }
.opt.dim { opacity: .5; }
</style>
