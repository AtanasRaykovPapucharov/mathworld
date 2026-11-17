<template>
  <SimFrame :title="$t('sims.similarity.title')" :hint="$t('sims.similarity.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <defs>
        <radialGradient id="sun"><stop offset="0" stop-color="#fff6d5" /><stop offset=".5" stop-color="#f5c451" /><stop offset="1" stop-color="#f5c451" stop-opacity="0" /></radialGradient>
      </defs>
      <circle :cx="sun.x" :cy="sun.y" r="44" fill="url(#sun)" />
      <!-- лъчи -->
      <line :x1="apex.x - dir.x * 600" :y1="apex.y - dir.y * 600" :x2="tipP" :y2="G" stroke="#f5c451" stroke-opacity=".5" stroke-dasharray="6 6" />
      <line :x1="stick.x - dir.x * 600" :y1="G - h * U - dir.y * 600" :x2="tipS" :y2="G" stroke="#f5c451" stroke-opacity=".5" stroke-dasharray="6 6" />
      <!-- сенки -->
      <polygon :points="`${apex.x},${apex.y} ${apex.x},${G} ${tipP},${G}`" fill="#9d8cff" fill-opacity=".25" stroke="#9d8cff" stroke-dasharray="4 4" />
      <polygon :points="`${stick.x},${G - h * U} ${stick.x},${G} ${tipS},${G}`" fill="#3dd6c6" fill-opacity=".3" stroke="#3dd6c6" stroke-dasharray="4 4" />
      <line x1="0" :y1="G" x2="760" :y2="G" stroke="#a9a6d6" stroke-width="2" />
      <line :x1="PX0" :y1="G + 1" :x2="tipP" :y2="G + 1" stroke="#141731" stroke-opacity=".7" stroke-width="7" />
      <line :x1="stick.x" :y1="G + 1" :x2="tipS" :y2="G + 1" stroke="#141731" stroke-opacity=".7" stroke-width="5" />
      <!-- пирамида и пръчка -->
      <polygon :points="`${PX0 - BASE / 2},${G} ${PX0 + BASE / 2},${G} ${apex.x},${apex.y}`" fill="#e8c77a" stroke="#141731" stroke-width="2" />
      <polygon :points="`${PX0},${G} ${PX0 + BASE / 2},${G} ${apex.x},${apex.y}`" fill="#c9a659" />
      <rect :x="stick.x - 3" :y="G - h * U" width="6" :height="h * U" fill="#fff" />
      <text :x="apex.x + 8" :y="(apex.y + G) / 2" class="lbl txt-halo" style="fill:#d4ccff">H = ?</text>
      <text :x="stick.x - 10" :y="G - h * U - 8" text-anchor="end" class="lbl" style="fill:#3dd6c6">h = {{ nf(h) }} m</text>
      <text :x="(PX0 + tipP) / 2" :y="G + 26" text-anchor="middle" class="lbl" style="fill:#d4ccff">S = {{ nf(S) }} m</text>
      <text :x="(stick.x + tipS) / 2" :y="G + 26" text-anchor="middle" class="lbl" style="fill:#3dd6c6">s = {{ nf(s) }} m</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.25rem;white-space:normal;text-align:center">
          H / S = h / s &nbsp;⇒&nbsp; H = h · S / s = {{ nf(h) }} · {{ nf(S) }} / {{ nf(s) }} = <span class="text-positive">{{ nf((h * S) / s) }} m</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.similarity.sun') }} <b>{{ alpha }}°</b></div><q-slider v-model="alpha" :min="30" :max="70" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.similarity.stick') }} <b style="color:#3dd6c6">{{ nf(h) }} m</b></div><q-slider v-model="h" :min="1" :max="4" :step="0.5" markers color="accent" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const U = 20; const G = 330; const PX0 = 200; const BASE = 220; const HP = 9
const alpha = ref(40); const h = ref(2)
const rad = computed(() => (alpha.value * Math.PI) / 180)
const dir = computed(() => ({ x: Math.cos(rad.value), y: Math.sin(rad.value) }))
const apex = computed(() => ({ x: PX0, y: G - HP * U }))
const stick = { x: 560 }
const S = computed(() => HP / Math.tan(rad.value))
const s = computed(() => h.value / Math.tan(rad.value))
const tipP = computed(() => PX0 + S.value * U)
const tipS = computed(() => stick.x + s.value * U)
const sun = computed(() => ({ x: apex.value.x - dir.value.x * 140, y: apex.value.y - dir.value.y * 140 }))
function reset () { alpha.value = 40; h.value = 2 }
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; }</style>
