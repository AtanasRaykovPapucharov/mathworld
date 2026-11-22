<template>
  <div>
    <h3 class="q-mb-xs">{{ $t('un.tasks.title') }}</h3>
    <p class="text-soft">{{ $t('un.tasks.intro') }}</p>

    <div class="levels q-mb-md">
      <button v-for="l in [1, 2, 3]" :key="l" type="button" class="lvl glass" :class="{ on: lvl === l }" @click="setLevel(l)">
        <b>{{ l }}. {{ $t('un.tasks.levels.' + l) }}</b>
        <span class="text-soft small">{{ $t('un.tasks.levelDesc.' + l) }}</span>
      </button>
    </div>

    <div class="row q-gutter-sm q-mb-sm">
      <q-chip dense icon="local_fire_department" color="deep-orange-4" text-color="dark">{{ $t('un.tasks.streak', { n: streak }) }}</q-chip>
      <q-chip dense icon="emoji_events" outline color="primary">{{ $t('un.tasks.best', { n: units.best }) }}</q-chip>
      <q-chip dense icon="task_alt" outline color="positive">{{ $t('un.stats.solved', { n: units.solved }) }}</q-chip>
    </div>

    <div v-if="task" class="glass card q-pa-lg">
      <div class="text-overline text-accent">{{ qName(task.q) }}</div>
      <!-- превръщане -->
      <template v-if="task.kind === 'conv'">
        <div class="tq q-mb-sm">{{ $t('un.tasks.convert', { v: num(task.v, 6), from: uSym(task.from), to: uSym(task.to) }) }}</div>
        <div v-if="task.round" class="text-soft small q-mb-sm">{{ $t('un.tasks.round') }}</div>
        <div class="row items-center q-gutter-sm no-wrap">
          <div class="formula given">{{ num(task.v, 6) }} {{ uSym(task.from) }} =</div>
          <q-input ref="inp" v-model="answer" outlined dark dense color="primary" class="col ans" inputmode="decimal" :placeholder="$t('un.tasks.answer')" :readonly="state === 'ok'" @keyup.enter="check">
            <template #append><span class="suffix">{{ uSym(task.to) }}</span></template>
          </q-input>
        </div>
      </template>
      <!-- сравнение -->
      <template v-else>
        <div class="tq q-mb-sm">{{ $t('un.tasks.compare') }}</div>
        <div class="cmp">
          <button v-for="(o, i) in cmpOpts" :key="i" type="button" class="opt" :class="cmpClass(i)" :disabled="state === 'ok'" @click="pickCmp(i)"><span class="formula">{{ o }}</span></button>
        </div>
      </template>

      <div class="row items-center q-gutter-sm q-mt-md">
        <q-btn v-if="task.kind === 'conv' && state !== 'ok'" unelevated rounded no-caps color="primary" text-color="dark" icon="check" :label="$t('un.tasks.check')" @click="check" />
        <q-btn v-if="state !== 'ok'" flat rounded no-caps color="info" icon="lightbulb" :label="$t('un.tasks.hint')" @click="showHint = true" />
        <q-btn v-if="state !== 'ok' && tries >= 2" flat rounded no-caps color="grey-4" icon="visibility" :label="$t('un.tasks.show')" @click="reveal" />
        <q-space />
        <q-btn :unelevated="state === 'ok'" :flat="state !== 'ok'" rounded no-caps :color="state === 'ok' ? 'primary' : 'grey-5'" :text-color="state === 'ok' ? 'dark' : undefined" icon-right="arrow_forward" :label="state === 'ok' ? $t('un.learn.next') : $t('un.tasks.skip')" @click="nextTask" />
      </div>
      <div v-if="msg" class="q-mt-sm text-weight-bold" :class="state === 'ok' ? 'text-positive' : 'text-negative'">{{ msg }} <span v-if="gainedNow" class="text-primary q-ml-sm">{{ $t('un.tasks.reward', { d: gainedNow }) }}</span></div>
      <div v-if="showHint && state !== 'ok'" class="hintbox q-mt-sm formula">{{ hint }}</div>
      <div v-if="state === 'ok' || revealed" class="solution q-mt-md">
        <span class="text-faint q-mr-sm">{{ $t('un.tasks.solution') }}</span><span class="formula">{{ solution }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { convert, parseNum, chainOf, sup, stepFrac } from 'src/data/units'
import { makeTask, isRight } from 'src/data/unitTasks'
import { useUnitText } from 'src/composables/unitText'
import { useUnits } from 'stores/units'
import { sfx } from 'src/composables/sound'

const { t, uSym, qName, num, sep } = useUnitText()
const units = useUnits()
const lvl = ref(Number(localStorage.getItem('atlas.units.lvl')) || 1)
const task = ref(null); const answer = ref(''); const state = ref(''); const msg = ref(''); const tries = ref(0)
const showHint = ref(false); const revealed = ref(false); const streak = ref(0); const gainedNow = ref(0); const picked = ref(null)
const inp = ref(null)

function setLevel (l) { lvl.value = l; try { localStorage.setItem('atlas.units.lvl', l) } catch (e) { /* ignore */ } nextTask() }
function nextTask () {
  task.value = makeTask(lvl.value); answer.value = ''; state.value = ''; msg.value = ''; tries.value = 0
  showHint.value = false; revealed.value = false; gainedNow.value = 0; picked.value = null
  nextTick(() => inp.value?.focus?.())
}
nextTask()

const isTemp = computed(() => task.value?.q === 'temp')
const D = () => sep()
// подсказка: колко е 1 от първата единица във втората
const hint = computed(() => {
  const x = task.value; if (!x) return ''
  if (isTemp.value) return `T (K) = t (°C) + 273${D()}15 · t (°F) = 1${D()}8 · t (°C) + 32`
  return `1 ${uSym(x.from)} = ${num(convert(1, x.from, x.to), 6)} ${uSym(x.to)}`
})
// решение: по веригата (ако е сглобена от атоми) или чрез единицата на SI
const solution = computed(() => {
  const x = task.value; if (!x) return ''
  const v = num(x.v, 6); const f = uSym(x.from); const to = uSym(x.to)
  if (x.kind === 'cmp') {
    const bIn = num(convert(x.b, x.to, x.from), 6)
    return `${num(x.b, 6)} ${to} = ${bIn} ${f}  →  ${v} ${f} ${['>', '<', '='][x.ok]} ${bIn} ${f}`
  }
  if (isTemp.value) {
    const a = num(x.ans, 6)
    if (x.from === 'C' && x.to === 'K') return `T = ${v} + 273${D()}15 = ${a} K`
    if (x.from === 'K' && x.to === 'C') return `t = ${v} − 273${D()}15 = ${a} °C`
    if (x.from === 'C' && x.to === 'F') return `t = 1${D()}8 · ${v} + 32 = ${a} °F`
    return `t = (${v} − 32) / 1${D()}8 = ${a} °C`
  }
  const res = `${num(x.exact ?? x.ans, 6)} ${to}${x.round ? ` ≈ ${num(x.ans, 3)} ${to}` : ''}`
  const ch = chainOf(x.from, x.to)
  if (ch && ch.length) {
    const parts = ch.map(c => {
      const q = stepFrac(c); const fr = `(${num(q.nuN, 6)} ${q.nuU} / ${num(q.deN, 6)} ${q.deU})`
      return Math.abs(c.e) > 1 ? fr + sup(Math.abs(c.e)) : fr
    })
    return `${v} ${f} = ${v} ${f} · ${parts.join(' · ')} = ${res}`
  }
  return `${v} ${f} = ${v} · ${num(convert(1, x.from, x.to), 6)} ${to} = ${res}`
})

function win () {
  state.value = 'ok'; msg.value = t('un.tasks.right'); sfx('success')
  if (tries.value === 0 && !revealed.value) {
    streak.value++
    gainedNow.value = units.reward(lvl.value, 4 + lvl.value * 2)
    units.taskSolved(streak.value)
  }
}
function lose () { tries.value++; streak.value = 0; state.value = 'bad'; msg.value = t('un.tasks.wrong'); sfx('error') }
function check () {
  if (state.value === 'ok') return
  const x = parseNum(answer.value)
  if (!Number.isFinite(x)) { msg.value = t('un.tasks.notNum'); state.value = 'bad'; return }
  if (isRight(x, task.value)) win(); else lose()
}
function reveal () { revealed.value = true; streak.value = 0 }

// сравнение: три бутона
const cmpOpts = computed(() => {
  const x = task.value; if (!x || x.kind !== 'cmp') return []
  return [`${num(x.v, 6)} ${uSym(x.from)}`, `${num(x.b, 6)} ${uSym(x.to)}`, t('un.tasks.equal')]
})
function pickCmp (i) { picked.value = i; if (i === task.value.ok) win(); else lose() }
function cmpClass (i) {
  if (picked.value === null) return ''
  if (state.value === 'ok' && i === task.value.ok) return 'good'
  return i === picked.value ? 'bad' : ''
}
</script>

<style scoped>
.small { font-size: .85rem; }
.levels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
@media (max-width: 599px) { .levels { grid-template-columns: 1fr; } }
.lvl { text-align: left; padding: 10px 12px; border: 1px solid var(--line); color: var(--ink); font: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }
.lvl.on { border-color: var(--q-primary); box-shadow: 0 0 0 1px var(--q-primary) inset; }
.card { max-width: 780px; }
.tq { font-size: 1.3rem; font-weight: 800; line-height: 1.35; }
.given { font-size: 1.3rem; white-space: nowrap; }
.ans :deep(input) { font-size: 1.2rem; }
.suffix { font-weight: 800; color: var(--q-accent); }
.cmp { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
@media (max-width: 599px) { .cmp { grid-template-columns: 1fr; } }
.opt { padding: 14px; border-radius: 12px; border: 1px solid var(--line); background: rgba(255,255,255,.04); color: var(--ink); font: inherit; font-size: 1.15rem; cursor: pointer; }
.opt:hover:not(:disabled) { border-color: var(--q-primary); }
.opt.good { border-color: #5be39b; background: rgba(91,227,155,.14); }
.opt.bad { border-color: #ff8fa0; background: rgba(255,143,160,.14); }
.hintbox { padding: 8px 12px; border-radius: 10px; background: rgba(98,182,255,.1); }
.solution { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); font-size: 1.05rem; }
</style>
