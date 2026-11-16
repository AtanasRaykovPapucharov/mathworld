<template>
  <q-page v-if="world">
    <div class="page-wrap">
      <div class="row items-center q-mb-md no-wrap">
        <q-btn flat round icon="arrow_back" :to="{ name: 'atlas' }" class="q-mr-sm"><q-tooltip>{{ $t('nav.atlas') }}</q-tooltip></q-btn>
        <div>
          <div class="text-overline" :style="{ color: world.color }">{{ $t('world.kicker') }}</div>
          <h2>{{ $t(`worlds.${world.id}.name`) }}</h2>
        </div>
      </div>
      <p class="text-soft q-mb-md" style="max-width:720px">{{ $t(`worlds.${world.id}.desc`) }}</p>
      <CuriosityCard class="q-mb-lg" :kicker="$t('curious.worldKicker')" :text="$t(`curious.worlds.${world.id}`)" :color="world.color" icon="history_edu" />

      <!-- Карта на света -->
      <div class="world-map glass" :style="{ '--wc': world.color, '--wg': world.glow, aspectRatio: `1000 / ${H}` }">
        <svg :viewBox="`0 0 1000 ${H}`" preserveAspectRatio="none" class="scene" aria-hidden="true">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#151a45" /><stop offset="1" :stop-color="world.color" stop-opacity=".18" />
            </linearGradient>
          </defs>
          <rect width="1000" :height="H" fill="url(#sky)" />
          <g class="glyphs">
            <text v-for="(g, i) in glyphs" :key="i" :x="(i * 173) % 940 + 30" :y="((i * 97) % 100) / 100 * (H - 120) + 60" :font-size="26 + (i % 3) * 10"
              :fill="world.glow" :style="{ animationDelay: i * 0.7 + 's' }">{{ g }}</text>
          </g>
          <path v-for="h in hills" :key="h.seed" :d="h.d" :fill="world.color" :opacity="h.o" />
          <!-- пътека -->
          <path :d="trail" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="6" stroke-dasharray="1 16" stroke-linecap="round" />
          <path :d="trail" fill="none" :stroke="world.glow" stroke-width="5" stroke-linecap="round" class="trail-done"
            :style="{ strokeDasharray: trailLen, strokeDashoffset: trailLen * (1 - doneRatio) }" ref="trailEl" />
        </svg>

        <button v-for="(c, i) in world.chapters" :key="c.id" class="node" :class="[state(i), { peek: state(i) === 'locked' && canPeek }]" :style="{ left: c.node.x + '%', top: c.node.y + '%', animationDelay: Math.min(i, 14) * 0.08 + 's' }"
          :disabled="state(i) === 'locked' && !canPeek" @click="go(c, i)">
          <span class="disc"><q-icon :name="state(i) === 'locked' ? 'lock' : c.icon" size="30px" /></span>
          <span class="grade">{{ $t('ui.grade', { n: c.grade }) }}</span>
          <span class="label">{{ i + 1 }}. {{ $t(`chapters.${c.id}.title`) }}</span>
          <span v-if="progress.done[c.id]" class="stars">
            <q-icon v-for="s in 3" :key="s" name="star" size="14px" :color="s <= progress.done[c.id].stars ? 'primary' : 'grey-8'" />
          </span>
        </button>
      </div>

      <!-- Списък с глави -->
      <div class="row q-col-gutter-md q-mt-md">
        <div v-for="(c, i) in world.chapters" :key="c.id" class="col-12 col-md-6">
          <div class="glass chapter-card q-pa-md row no-wrap items-center" :class="[state(i), { peek: state(i) === 'locked' && canPeek }]" @click="go(c, i)">
            <div class="num font-title">{{ i + 1 }}</div>
            <div class="col q-ml-md">
              <div class="text-weight-bold">{{ $t(`chapters.${c.id}.title`) }} <span v-if="foggy(c)" class="fog-badge q-ml-xs"><q-icon name="cloud" /> {{ $t('play.fog') }}</span></div>
              <div class="text-soft" style="font-size:.92rem"><q-badge outline :style="{ color: world.color }" class="q-mr-xs">{{ $t('ui.grade', { n: c.grade }) }}</q-badge> {{ $t(`chapters.${c.id}.idea.title`) }} · <span class="text-gold">{{ $t(`chapters.${c.id}.idea.formula`) }}</span></div>
            </div>
            <q-icon v-if="state(i) === 'locked' && canPeek" name="satellite_alt" size="24px" color="light-blue-2" class="q-mr-sm"><q-tooltip>{{ $t('shop.peek') }}</q-tooltip></q-icon>
            <q-icon :name="state(i) === 'done' ? 'diamond' : state(i) === 'locked' ? 'lock' : 'play_circle'" size="28px"
              :style="{ color: state(i) === 'locked' ? '#555a8a' : world.color }" />
          </div>
        </div>
      </div>
      <!-- бос в края на света -->
      <div class="boss-card glass q-pa-lg q-mt-lg row no-wrap items-center" :class="{ locked: !bossOpen }" :style="{ '--wc': world.color }" @click="bossOpen && router.push({ name: 'boss', params: { worldId: world.id } })">
        <q-icon :name="play.bosses[world.id] ? 'emoji_events' : bossOpen ? 'whatshot' : 'lock'" size="44px" :style="{ color: bossOpen ? world.color : '#555a8a' }" />
        <div class="col q-ml-md">
          <div class="text-overline" :style="{ color: world.color }">{{ $t('play.boss.kicker') }}</div>
          <div class="font-title" style="font-size:1.4rem">{{ $t(`play.boss.names.${world.id}`) }}</div>
          <div class="text-soft">{{ play.bosses[world.id] ? $t('play.boss.beaten') : bossOpen ? $t('play.boss.ready') : $t('play.boss.locked') }}</div>
        </div>
        <q-icon v-if="bossOpen" name="arrow_forward" size="28px" :style="{ color: world.color }" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { getWorld } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'
import { blobPath } from 'src/composables/svg'
import CuriosityCard from 'components/ui/CuriosityCard.vue'

const props = defineProps({ worldId: String })
const router = useRouter()
const progress = useProgress()
const world = computed(() => getWorld(props.worldId))
if (!world.value || world.value.locked) router.replace({ name: 'atlas' })

const GLYPHS = {
  numbers: ['1', '½', '7', '0', '⅓', '13', '−2', '9', '%'],
  algebra: ['x', '=', 'y', '+', 'k', '²', '(a+b)', 'b', 'f(x)'],
  geometry: ['△', '○', 'π', '∠', '90°', '□', 'a²', '⊥', 'r'],
  chance: ['⚄', '%', '½', '⚂', 'P', '∑', '⚀', 'n!', '≈'],
  physics: ['g', 'F', 'm·a', 'v', 'E', 'Ω', 'λ', 'N', 'J'],
  advanced: ['∫', 'dx', 'ħ', 'ψ', 'i', 'e', 'γ', '∞', 'det'],
  chemistry: ['H₂O', 'pH', 'Na⁺', 'O₂', 'mol', 'Cl⁻', 'CO₂', 'e⁻', '⚗']
}
const glyphs = computed(() => GLYPHS[props.worldId] || [])
const rows = computed(() => Math.ceil(world.value.chapters.length / 4))
const H = computed(() => Math.max(420, rows.value * 200))
const hills = computed(() => [
  { seed: 2, o: 0.22, d: blobPath(180, H.value + 40, 330, 2, 8, 0.2, 0.55) },
  { seed: 5, o: 0.16, d: blobPath(620, H.value + 80, 420, 5, 8, 0.2, 0.5) },
  { seed: 8, o: 0.28, d: blobPath(950, H.value + 60, 260, 8, 8, 0.2, 0.6) }
])

const pts = computed(() => world.value.chapters.map(c => [c.node.x * 10, (c.node.y / 100) * H.value]))
const trail = computed(() => {
  const p = pts.value
  if (p.length < 2) return ''
  let d = `M${p[0][0]},${p[0][1]}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i]; const p1 = p[i]; const p2 = p[i + 1]; const p3 = p[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1} ${c2} ${p2}`
  }
  return d
})
const trailEl = ref(null)
const trailLen = ref(2000)
onMounted(async () => { await nextTick(); if (trailEl.value) trailLen.value = trailEl.value.getTotalLength() })

// Колко от пътеката е „осветена“ (до последната завършена глава)
const doneRatio = computed(() => {
  const ch = world.value.chapters
  let last = -1
  ch.forEach((c, i) => { if (progress.isDone(c.id)) last = i })
  return ch.length > 1 && last >= 0 ? Math.min(1, (last + 1) / (ch.length - 1)) : 0
})

function state (i) {
  const c = world.value.chapters[i]
  if (progress.isDone(c.id)) return 'done'
  return progress.isUnlocked(world.value.id, i) ? 'open' : 'locked'
}
// телескоп от Магазина: заключените глави могат да се разгледат в Лабораторията (без изпитание и кристал)
const profile = useProfile()
const canPeek = computed(() => profile.has('telescope'))
const play = usePlay()
const foggy = c => { const d = progress.done[c.id]; return d && d.at && Date.now() - d.at > 7 * 86400000 }
const bossOpen = computed(() => progress.freeMode || world.value.chapters.every(c => progress.isDone(c.id)))
function go (c, i) {
  if (state(i) === 'locked') { if (canPeek.value) router.push({ name: 'lab', query: { sim: c.id } }); return }
  router.push({ name: 'chapter', params: { worldId: world.value.id, chapterId: c.id } })
}
</script>

<style scoped>
.world-map { position: relative; overflow: hidden; padding: 0; }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; }
.glyphs text { font-family: 'Philosopher', serif; opacity: .12; animation: bob 7s ease-in-out infinite alternate; }
.trail-done { transition: stroke-dashoffset 1.6s var(--ease-out); filter: drop-shadow(0 0 6px var(--wg)); }
.node { position: absolute; translate: -50% -50%; background: none; border: 0; color: var(--ink); cursor: pointer;
  display: flex; flex-direction: column; align-items: center; gap: 6px; animation: popIn .6s var(--ease-spring) both; font: inherit; }
.node .disc { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; transition: transform .35s var(--ease-spring), box-shadow .3s;
  background: radial-gradient(circle at 35% 30%, #fff8, transparent 60%), var(--wc); color: #141731; box-shadow: 0 8px 20px rgba(0,0,0,.4); }
.node:hover .disc { transform: scale(1.12) translateY(-3px); }
.node.open .disc { animation: ring 2s infinite; }
.node.done .disc { background: radial-gradient(circle at 35% 30%, #fff, var(--wg) 50%, var(--wc)); box-shadow: 0 0 24px var(--wg); }
.node.locked { cursor: not-allowed; }
.node.locked .disc { background: #2a2e5c; color: #6f6ca3; box-shadow: none; }
.node .label { font-weight: 800; font-size: .85rem; max-width: 180px; text-align: center; line-height: 1.25; padding: 2px 10px; border-radius: 999px; background: rgba(11,13,34,.75); border: 1px solid rgba(255,255,255,.1); }
.node .stars { margin-top: -4px; }
.node .grade { font-size: .7rem; font-weight: 800; letter-spacing: .06em; color: var(--wg); margin-bottom: -4px; }
.chapter-card { cursor: pointer; transition: transform .3s var(--ease-spring), border-color .3s; }
.chapter-card:hover { transform: translateY(-3px); border-color: rgba(245,196,81,.4); }
.chapter-card.locked { opacity: .5; cursor: not-allowed; }
.boss-card { cursor: pointer; border: 1px solid color-mix(in srgb, var(--wc) 45%, transparent); background: radial-gradient(500px 120px at 0% 50%, color-mix(in srgb, var(--wc) 16%, transparent), transparent); transition: transform .2s; }
.boss-card:hover { transform: translateY(-2px); }
.boss-card.locked { cursor: not-allowed; opacity: .6; }
.chapter-card.fog { box-shadow: inset 0 0 0 1px rgba(169,166,214,.4); }
.fog-badge { font-size: .75rem; color: #a9a6d6; }
.chapter-card.locked.peek, .node.locked.peek { cursor: zoom-in; opacity: .8; }
.num { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; font-size: 1.3rem; background: rgba(255,255,255,.06); }
@keyframes ring { 0% { box-shadow: 0 0 0 0 var(--wc) } 70% { box-shadow: 0 0 0 18px transparent } 100% { box-shadow: 0 0 0 0 transparent } }
@keyframes bob { from { transform: translateY(0) } to { transform: translateY(-16px) } }
@media (max-width: 640px) {
  .node .disc { width: 50px; height: 50px; }
  .node .label, .node .grade { display: none; }
}
</style>
