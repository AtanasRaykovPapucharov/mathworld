<template>
  <q-page>
    <div class="page-wrap">
      <div class="q-mb-lg">
        <div class="text-overline text-gold">{{ $t('path.kicker') }}</div>
        <h2>{{ $t('path.title') }}</h2>
        <p class="text-soft q-mt-sm" style="max-width:700px">{{ $t('path.intro') }}</p>
      </div>
      <div class="timeline">
        <section v-for="g in grades" :key="g.grade" class="grade-row">
          <div class="grade-dot font-title" :class="{ glock: profile.gradeLimit !== null && g.grade > profile.gradeLimit }">{{ g.grade }}<small>{{ $t('path.gradeShort') }}</small>
            <q-icon v-if="profile.gradeLimit !== null && g.grade > profile.gradeLimit" name="lock" size="14px" class="gd-lock" /></div>
          <div class="row q-col-gutter-sm col">
            <div v-for="c in g.items" :key="c.id" class="col-12 col-sm-6 col-md-4">
              <router-link :to="{ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }" class="item glass row no-wrap items-center"
                :class="{ done: progress.isDone(c.id), locked: !progress.isUnlocked(c.worldId, c.index) }" :style="{ '--wc': color(c.worldId) }"
                @click.prevent="open(c)">
                <q-icon :name="progress.isDone(c.id) ? 'diamond' : c.icon" size="26px" class="q-mr-sm ic" />
                <div class="col">
                  <div class="t">{{ $t(`chapters.${c.id}.idea.title`) }}</div>
                  <div class="w">{{ $t(`worlds.${c.worldId}.name`) }} · {{ $t(`chapters.${c.id}.title`) }}</div>
                </div>
                <q-icon v-if="!progress.isUnlocked(c.worldId, c.index)" name="lock" color="grey-7" />
              </router-link>
            </div>
          </div>
        </section>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { useProfile } from 'stores/profile'

const progress = useProgress()
const profile = useProfile()
const router = useRouter()
const $q = useQuasar()
const { t } = useI18n()
const color = id => getWorld(id).color
const grades = computed(() => {
  const m = new Map()
  ALL_CHAPTERS.forEach(c => { if (!m.has(c.grade)) m.set(c.grade, []); m.get(c.grade).push(c) })
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([grade, items]) => ({ grade, items }))
})
function open (c) {
  if (progress.isGradeLocked(c.worldId, c.index)) {
    $q.notify({ message: t('glock.msg', { n: c.grade, lim: profile.gradeLimit }), caption: t('glock.title'), color: 'dark', icon: 'lock', timeout: 4500,
      actions: [{ label: t('glock.toProfile'), color: 'primary', noCaps: true, handler: () => router.push({ name: 'profile', hash: '#grade' }) }] })
    return
  }
  if (!progress.isUnlocked(c.worldId, c.index)) { $q.notify({ message: t('path.locked'), color: 'dark', icon: 'lock' }); return }
  router.push({ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } })
}
</script>

<style scoped>
.timeline { position: relative; }
.timeline::before { content: ''; position: absolute; left: 27px; top: 10px; bottom: 10px; width: 2px; background: linear-gradient(var(--gold), var(--sky)); opacity: .3; }
.grade-row { display: flex; gap: 18px; margin-bottom: 22px; }
.grade-dot { flex: 0 0 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; line-height: 1; font-size: 1.4rem;
  background: var(--bg-2); border: 2px solid rgba(245,196,81,.5); color: var(--gold-hi); position: relative; z-index: 1; }
.grade-dot small { display: block; font-size: .6rem; font-family: 'Nunito'; margin-top: -10px; color: var(--ink-soft); }
.item { padding: 10px 14px; text-decoration: none; color: var(--ink); transition: transform .25s var(--ease-spring), border-color .25s; height: 100%; }
.item:hover { transform: translateY(-2px); border-color: var(--wc); }
.item .ic { color: var(--wc); }
.item.locked { opacity: .5; }
.item.done { border-color: color-mix(in srgb, var(--wc) 50%, transparent); }
.t { font-weight: 800; font-size: .95rem; }
.w { font-size: .78rem; color: var(--ink-faint); }
.grade-dot { position: relative; }
.grade-dot.glock { opacity: .55; }
.gd-lock { position: absolute; right: -2px; bottom: -2px; color: #ffb86b; background: var(--bg-0); border-radius: 50%; padding: 2px; }
</style>
