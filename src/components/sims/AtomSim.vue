<template>
  <SimFrame :title="$t('sims.atom.title')" :hint="$t('sims.atom.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <circle v-for="(r, i) in RADII.slice(0, Math.max(1, sh.length))" :key="'o' + i" :cx="CX" :cy="CY" :r="r" fill="none" stroke="#a9a6d6" stroke-opacity=".3" stroke-dasharray="3 5" />
      <!-- ядро -->
      <g>
        <circle v-for="(nu, i) in nucleus" :key="'n' + i" :cx="CX + nu.x" :cy="CY + nu.y" r="7" :fill="nu.p ? '#ff6b81' : '#a9a6d6'" stroke="#141731" stroke-width="1" class="nuc" />
      </g>
      <!-- електрони -->
      <g v-for="(cnt, s) in sh" :key="'s' + s">
        <circle v-for="k in cnt" :key="k" :cx="CX + RADII[s] * Math.cos(ang(s, k, cnt))" :cy="CY + RADII[s] * Math.sin(ang(s, k, cnt))" r="6" fill="#62b6ff" style="filter: drop-shadow(0 0 4px #62b6ff)" />
      </g>
      <!-- карта на елемента -->
      <g transform="translate(540, 70)">
        <rect width="190" height="210" rx="16" :fill="el ? 'rgba(255,184,107,.12)' : 'rgba(255,255,255,.04)'" :stroke="el ? '#ffb86b' : '#6f6ca3'" stroke-width="2" />
        <text x="14" y="30" class="z">{{ p }}</text>
        <text x="176" y="30" text-anchor="end" class="a">A = {{ p + n }}</text>
        <text x="95" y="112" text-anchor="middle" class="sym">{{ el ? el.sym : '?' }}<tspan v-if="charge" class="chg" dy="-30">{{ chargeStr }}</tspan></text>
        <text x="95" y="146" text-anchor="middle" class="nm">{{ el ? el[locale === 'en' ? 'en' : 'bg'] : '—' }}</text>
        <text x="95" y="176" text-anchor="middle" class="sm">{{ charge === 0 ? $t('sims.atom.neutral') : $t('sims.atom.ion') }}</text>
        <text x="95" y="198" text-anchor="middle" class="sm">{{ el && n === el.n ? $t('sims.atom.common') : el ? $t('sims.atom.isotope') : '' }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row q-gutter-md justify-center">
        <div v-for="c in CTRL" :key="c.k" class="part column items-center">
          <div class="row items-center no-wrap q-gutter-xs">
            <q-btn round dense flat icon="remove" :disable="vals[c.k] <= 0" @click="vals[c.k]--" />
            <span class="cnt" :style="{ color: c.color }">{{ vals[c.k] }}</span>
            <q-btn round dense flat icon="add" :disable="vals[c.k] >= c.max" @click="vals[c.k]++" />
          </div>
          <div class="text-soft" style="font-size:.85rem"><span class="dot" :style="{ background: c.color }" /> {{ $t('sims.atom.' + c.k) }}</div>
        </div>
        <q-btn flat rounded color="warning" no-caps icon="auto_fix_high" :label="$t('sims.atom.neutralize')" @click="vals.e = vals.p" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { reactive, computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { ELEMENTS, shells } from 'src/data/elements'

const { locale } = useI18n()
const CX = 250; const CY = 210; const RADII = [62, 104, 146, 186]
const CTRL = [{ k: 'p', color: '#ff6b81', max: 20 }, { k: 'n', color: '#a9a6d6', max: 24 }, { k: 'e', color: '#62b6ff', max: 20 }]
const vals = reactive({ p: 6, n: 6, e: 6 })
const p = computed(() => vals.p); const n = computed(() => vals.n)
const el = computed(() => ELEMENTS.find(x => x.Z === vals.p))
const charge = computed(() => vals.p - vals.e)
const chargeStr = computed(() => (Math.abs(charge.value) === 1 ? '' : Math.abs(charge.value)) + (charge.value > 0 ? '+' : '−'))
const sh = computed(() => shells(vals.e))
const nucleus = computed(() => {
  const total = vals.p + vals.n
  return Array.from({ length: total }, (_, k) => {
    const r = 5.2 * Math.sqrt(k + 0.5); const a = k * 2.39996
    return { x: r * Math.cos(a), y: r * Math.sin(a), p: Math.floor(((k + 1) * vals.p) / total) > Math.floor((k * vals.p) / total) }
  })
})
const time = ref(0); let raf = 0
const ang = (s, k, cnt) => (2 * Math.PI * k) / cnt + time.value * (0.9 / (s + 1))
function loop (t) { time.value = t / 1000; raf = requestAnimationFrame(loop) }
function reset () { vals.p = 6; vals.n = 6; vals.e = 6 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.nuc { animation: popIn .35s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
.z { font-size: 20px; font-weight: 800; fill: #ff8fa0; }
.a { font-size: 15px; font-weight: 800; fill: #a9a6d6; }
.sym { font-family: 'Philosopher', serif; font-size: 64px; font-weight: 700; fill: #ffe0bf; }
.chg { font-size: 26px; fill: #ffb86b; }
.nm { font-size: 18px; font-weight: 800; }
.sm { font-size: 13px; fill: #a9a6d6; }
.cnt { font-size: 1.6rem; font-weight: 800; min-width: 36px; text-align: center; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.part { padding: 6px 14px; border-radius: 14px; background: rgba(255,255,255,.04); }
</style>
