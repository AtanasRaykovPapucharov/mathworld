<template>
  <SimFrame :title="$t('sims.periodic.title')" :hint="$t('sims.periodic.hint')" @reset="sel = 11">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <text v-for="g in 8" :key="'g' + g" :x="X(g) + 31" y="30" text-anchor="middle" class="hdr">{{ ROMAN[g - 1] }}A</text>
      <text v-for="pp in 4" :key="'p' + pp" x="10" :y="Y(pp) + 34" class="hdr">{{ pp }}</text>
      <g v-for="e in ELEMENTS" :key="e.Z" class="tile" :class="{ on: sel === e.Z }" @click="sel = e.Z" :style="{ animationDelay: e.Z * 25 + 'ms' }">
        <rect :x="X(e.group)" :y="Y(e.period)" width="62" height="54" rx="8" :fill="fill(e)" :fill-opacity="sel === e.Z ? 1 : 0.75" :stroke="sel === e.Z ? '#fff' : 'rgba(0,0,0,.3)'" :stroke-width="sel === e.Z ? 3 : 1" />
        <text :x="X(e.group) + 6" :y="Y(e.period) + 14" class="tz">{{ e.Z }}</text>
        <text :x="X(e.group) + 31" :y="Y(e.period) + 38" text-anchor="middle" class="ts">{{ e.sym }}</text>
      </g>
      <!-- модел на Бор -->
      <g transform="translate(680, 150)">
        <circle v-for="(c, i) in sh" :key="'r' + i" :r="18 + i * 17" fill="none" stroke="#a9a6d6" stroke-opacity=".35" />
        <circle r="11" fill="#ff6b81" /><text y="4" text-anchor="middle" class="nuc">+{{ cur.Z }}</text>
        <g v-for="(c, i) in sh" :key="'s' + i">
          <circle v-for="k in c" :key="k" :cx="(18 + i * 17) * Math.cos(rot(i, k, c))" :cy="(18 + i * 17) * Math.sin(rot(i, k, c))" r="4" :fill="i === sh.length - 1 ? '#ffb86b' : '#62b6ff'" />
        </g>
      </g>
      <g transform="translate(20, 310)">
        <text class="info" y="0"><tspan class="big">{{ cur.sym }}</tspan> · {{ cur[locale === 'en' ? 'en' : 'bg'] }} · Z = {{ cur.Z }} · Ar ≈ {{ nf(cur.mass) }}</text>
        <text class="info2" y="28">{{ $t('sims.periodic.period', { p: cur.period, s: sh.length }) }}</text>
        <text class="info2" y="52">{{ $t('sims.periodic.group', { g: cur.group, v: sh[sh.length - 1] }) }} · {{ $t('sims.periodic.kind.' + cur.kind) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
          :options="[{ label: $t('sims.periodic.byKind'), value: 'kind' }, { label: $t('sims.periodic.byValence'), value: 'val' }]" />
        <div class="row q-gutter-sm items-center text-soft" style="font-size:.85rem">
          <template v-if="mode === 'kind'"><span v-for="k in ['m', 'n', 's', 'g']" :key="k"><span class="sw" :style="{ background: KIND[k] }" /> {{ $t('sims.periodic.kind.' + k) }}</span></template>
          <template v-else>{{ $t('sims.periodic.valNote') }}</template>
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { ELEMENTS, shells } from 'src/data/elements'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const KIND = { m: '#9d8cff', n: '#5be39b', s: '#ffd23d', g: '#62b6ff' }
const VAL = ['#ff6b81', '#ff9f6b', '#ffd23d', '#c8e86b', '#5be39b', '#3dd6c6', '#62b6ff', '#9d8cff']
const X = g => 30 + (g - 1) * 70
const Y = p => 40 + (p - 1) * 62
const sel = ref(11); const mode = ref('kind')
const cur = computed(() => ELEMENTS.find(e => e.Z === sel.value))
const sh = computed(() => shells(cur.value.Z))
const fill = e => (mode.value === 'kind' ? KIND[e.kind] : VAL[e.group - 1])
const time = ref(0); let raf = 0
const rot = (i, k, c) => (2 * Math.PI * k) / c + time.value / (i + 1)
function loop (t) { time.value = t / 1000; raf = requestAnimationFrame(loop) }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.tile { cursor: pointer; animation: popIn .4s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; transition: transform .2s; }
.tile:hover { transform: scale(1.06); }
.tz { font-size: 11px; font-weight: 800; fill: #141731; }
.ts { font-family: 'Philosopher', serif; font-size: 24px; font-weight: 700; fill: #141731; }
.hdr { font-size: 12px; font-weight: 800; fill: #a9a6d6; }
.nuc { font-size: 9px; font-weight: 800; fill: #fff; }
.info { font-size: 17px; font-weight: 800; }
.big { font-family: 'Philosopher', serif; font-size: 24px; fill: #ffe0bf; }
.info2 { font-size: 14px; fill: #a9a6d6; }
.sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; vertical-align: middle; }
</style>
