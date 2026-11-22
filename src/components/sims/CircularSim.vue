<template>
  <SimFrame :title="$t('sims.circular.title')" :hint="$t('sims.circular.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <circle :cx="CX" :cy="CY" :r="r * PX" fill="none" stroke="#a9a6d6" stroke-dasharray="4 6" stroke-opacity=".5" />
      <circle :cx="CX" :cy="CY" r="6" fill="#fff" />
      <line v-if="!free" :x1="CX" :y1="CY" :x2="P.x" :y2="P.y" stroke="#a9a6d6" stroke-width="2" />
      <polyline v-if="trail.length > 1" :points="trail.join(' ')" fill="none" stroke="#f5c451" stroke-opacity=".5" stroke-width="2" />
      <line v-if="vec" :x1="P.x" :y1="P.y" :x2="P.x + V.x * 16" :y2="P.y + V.y * 16" stroke="#5be39b" stroke-width="4" marker-end="url(#cm-v)" />
      <line v-if="vec && !free" :x1="P.x" :y1="P.y" :x2="P.x + A.x * 9" :y2="P.y + A.y * 9" stroke="#ff6b81" stroke-width="4" marker-end="url(#cm-a)" />
      <circle :cx="P.x" :cy="P.y" r="13" fill="#62b6ff" stroke="#fff" stroke-width="2" />
      <defs>
        <marker id="cm-v" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#5be39b" /></marker>
        <marker id="cm-a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ff6b81" /></marker>
      </defs>
      <text x="20" y="30" class="lbl" style="fill:#5be39b">v ({{ $t('sims.circular.tangent') }})</text>
      <text x="20" y="52" class="lbl" style="fill:#ff6b81">a ({{ $t('sims.circular.toCenter') }})</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.1rem">a = v² / r = {{ v }}² / {{ r }} = {{ nf((v * v) / r) }} m/s²</div>
        <div class="readout formula" style="font-size:1.05rem">T = 2πr / v = {{ nf((2 * Math.PI * r) / v) }} s</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span><i class="sym">r</i></span> <b>{{ r }} m</b></div><q-slider v-model="r" :min="1" :max="4" :step="0.5" markers color="primary" @update:model-value="restart" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">v</i></span> <b>{{ v }} m/s</b></div><q-slider v-model="v" :min="1" :max="6" markers color="positive" @update:model-value="restart" /></div>
        <q-btn unelevated rounded no-caps color="negative" icon="content_cut" :label="$t('sims.circular.cut')" :disable="free" @click="cut" />
        <q-btn outline rounded no-caps color="grey-4" icon="replay" :label="$t('sims.circular.again')" @click="restart" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
const vec = useVectors()

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const CX = 380; const CY = 210; const PX = 45
const r = ref(3); const v = ref(3); const free = ref(false)
const P = reactive({ x: CX + 135, y: CY }); const V = reactive({ x: 0, y: -3 }); const A = reactive({ x: 0, y: 0 })
const trail = ref([]); let phi = 0; let raf = 0; let last = 0
function loop (now) {
  const dt = Math.min(0.04, (now - (last || now)) / 1000); last = now
  if (!free.value) {
    const w = v.value / r.value; phi -= w * dt
    P.x = CX + r.value * PX * Math.cos(phi); P.y = CY + r.value * PX * Math.sin(phi)
    V.x = v.value * Math.sin(phi); V.y = -v.value * Math.cos(phi)
    const a = (v.value * v.value) / r.value; A.x = -Math.cos(phi) * a; A.y = -Math.sin(phi) * a
    trail.value = []
  } else {
    P.x += V.x * PX * dt; P.y += V.y * PX * dt
    trail.value = [...trail.value.slice(-200), `${P.x.toFixed(1)},${P.y.toFixed(1)}`]
    if (P.x < -50 || P.x > 810 || P.y < -50 || P.y > 470) restart()
  }
  raf = requestAnimationFrame(loop)
}
function cut () { free.value = true; sfx('zap') }
function restart () { free.value = false; phi = 0; trail.value = [] }
function reset () { r.value = 3; v.value = 3; restart() }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 14px; font-weight: 800; }</style>
