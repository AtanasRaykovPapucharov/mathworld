<template>
  <SimFrame :title="$t('sims.annih.title')" :hint="$t('sims.annih.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <template v-if="mode === 'pet'">
        <!-- пръстен от детектори -->
        <circle cx="380" cy="210" r="190" fill="none" stroke="#3a3f73" stroke-width="16" />
        <rect v-for="(d, i) in dets" :key="i" :x="380 + 190 * Math.cos(d.a) - 6" :y="210 + 190 * Math.sin(d.a) - 6" width="12" height="12" rx="2"
          :transform="`rotate(${(d.a * 180) / Math.PI}, ${380 + 190 * Math.cos(d.a)}, ${210 + 190 * Math.sin(d.a)})`" :fill="d.on > 0 ? '#f5c451' : '#555a8a'" :opacity="d.on > 0 ? 0.4 + d.on : 1" />
        <ellipse cx="380" cy="210" rx="120" ry="140" fill="#ff8ab3" fill-opacity=".08" stroke="#ff8ab3" stroke-opacity=".3" />
        <circle v-if="showTumor" :cx="TX" :cy="TY" r="14" fill="none" stroke="#5be39b" stroke-dasharray="3 3" />
        <line v-for="(l, i) in lines" :key="'l' + i" :x1="l[0]" :y1="l[1]" :x2="l[2]" :y2="l[3]" stroke="#f5c451" stroke-opacity=".12" stroke-width="1.2" />
      </template>
      <template v-else>
        <line x1="20" y1="210" x2="740" y2="210" stroke="#a9a6d6" stroke-opacity=".15" stroke-dasharray="4 6" />
      </template>
      <!-- частици -->
      <g v-for="(p, i) in parts" :key="'p' + i">
        <template v-if="p.kind === 'e' || p.kind === 'p'">
          <circle :cx="p.x" :cy="p.y" r="9" :fill="p.kind === 'e' ? '#62b6ff' : '#ff6b81'" stroke="#fff" stroke-width="1.5" />
          <text :x="p.x" :y="p.y + 4" text-anchor="middle" class="em">{{ p.kind === 'e' ? '−' : '+' }}</text>
        </template>
        <path v-else-if="p.kind === 'g'" :d="wig" :transform="`translate(${p.x}, ${p.y}) rotate(${(p.a * 180) / Math.PI})`" fill="none" stroke="#f5c451" stroke-width="3" />
        <circle v-else :cx="p.x" :cy="p.y" :r="8 + (1 - p.life) * 50" fill="#fff" :opacity="p.life * 0.8" />
      </g>
      <text v-if="mode === 'collide'" x="380" y="390" text-anchor="middle" class="lbl">e⁻ + e⁺ → γ + γ &nbsp; (2 × {{ nf(Eph) }} MeV)</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.annih.collide'), value: 'collide' }, { label: $t('sims.annih.pet'), value: 'pet' }]" @update:model-value="clear" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">E = mc² → 2 · {{ nf(0.511) }} MeV {{ mode === 'collide' && Ek > 0 ? '+ ' + nf(2 * Ek) + ' MeV' : '' }}</div>
        <div v-if="mode === 'pet'" class="readout">{{ $t('sims.annih.events') }}: <b class="q-ml-xs text-gold">{{ lines.length }}</b></div>
      </div>
      <div class="sim-controls">
        <template v-if="mode === 'collide'">
          <div class="ctl"><div class="ctl-label">Eₖ (e⁻, e⁺) <b>{{ nf(Ek) }} MeV</b></div><q-slider v-model="Ek" :min="0" :max="2" :step="0.1" color="warning" /></div>
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="merge" :label="$t('sims.annih.go')" @click="collide" />
        </template>
        <template v-else>
          <q-toggle v-model="running" color="warning" :label="$t('sims.annih.scan')" />
          <q-toggle v-model="showTumor" color="positive" :label="$t('sims.annih.tumor')" />
          <q-btn outline rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.dslit.clear')" @click="clear" />
        </template>
        <div class="text-soft">{{ mode === 'pet' ? $t('sims.annih.notePet') : $t('sims.annih.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const mode = ref('collide'); const Ek = ref(0); const running = ref(true); const showTumor = ref(false)
const Eph = computed(() => 0.511 + Ek.value)
const TX = 430; const TY = 170 // „туморът“ — място с повишено натрупване на радиофармацевтика
const dets = ref(Array.from({ length: 64 }, (_, i) => ({ a: (i / 64) * Math.PI * 2, on: 0 })))
const parts = ref([]); const lines = ref([])
const wig = (() => { let d = 'M-16 0'; for (let x = -16; x <= 16; x += 1.5) d += ` L${x} ${(Math.sin(x / 1.6) * 5).toFixed(1)}`; return d })()
function burst (x, y, ang) {
  parts.value.push({ kind: 'f', x, y, a: ang, life: 1 })
  for (const a of [ang, ang + Math.PI]) parts.value.push({ kind: 'g', x, y, a, v: 380 })
}
function collide () {
  const v = 60 + Ek.value * 80
  parts.value.push({ kind: 'e', x: 60, y: 210, vx: v }, { kind: 'p', x: 700, y: 210, vx: -v })
}
function hitDet (x, y) {
  let a = Math.atan2(y - 210, x - 380); if (a < 0) a += Math.PI * 2
  const d = dets.value[Math.round((a / (Math.PI * 2)) * 64) % 64]; d.on = 1
  return [380 + 190 * Math.cos(a), 210 + 190 * Math.sin(a)]
}
let raf = 0; let last = 0; let acc = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  if (mode.value === 'pet' && running.value) {
    acc += dt * 6
    while (acc > 1) {
      acc -= 1
      // 70% от разпаданията идват от тумора, останалите — от цялото тяло
      const tum = Math.random() < 0.7; const r = Math.sqrt(Math.random()); const th = Math.random() * 6.283
      const x = tum ? TX + r * 12 * Math.cos(th) : 380 + r * 110 * Math.cos(th); const y = tum ? TY + r * 12 * Math.sin(th) : 210 + r * 130 * Math.sin(th)
      burst(x, y, Math.random() * Math.PI)
    }
  }
  const keep = []
  for (const p of parts.value) {
    if (p.kind === 'f') { p.life -= dt * 2; if (p.life > 0) keep.push(p); continue }
    if (p.kind === 'g') {
      p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt
      if (mode.value === 'pet') {
        if (Math.hypot(p.x - 380, p.y - 210) >= 184) { hitDet(p.x, p.y); continue }
      } else if (p.x < -30 || p.x > 790 || p.y < -30 || p.y > 450) continue
      keep.push(p); continue
    }
    p.x += p.vx * dt; keep.push(p)
  }
  // сблъсък e⁻ + e⁺
  const e = keep.find(p => p.kind === 'e'); const q = keep.find(p => p.kind === 'p')
  if (e && q && q.x - e.x < 16) {
    const x = (e.x + q.x) / 2; keep.splice(keep.indexOf(e), 1); keep.splice(keep.indexOf(q), 1)
    parts.value = keep; burst(x, 210, Math.random() * Math.PI); sfx('zap')
  } else parts.value = keep
  // линии на отговор (PET): двата фотона от едно разпадане удрят детектори едновременно
  if (mode.value === 'pet') {
    const fl = parts.value.filter(p => p.kind === 'f')
    for (const f of fl) if (!f.done) {
      f.done = true; const ux = Math.cos(f.a); const uy = Math.sin(f.a)
      // пресечни точки на правата с пръстена (r = 190)
      const bx = f.x - 380; const by = f.y - 210; const b = bx * ux + by * uy; const c = bx * bx + by * by - 190 * 190; const D = Math.sqrt(b * b - c)
      const t1 = -b - D; const t2 = -b + D
      lines.value = [...lines.value.slice(-400), [f.x + ux * t1, f.y + uy * t1, f.x + ux * t2, f.y + uy * t2]]
    }
  }
  for (const d of dets.value) d.on = Math.max(0, d.on - dt * 3)
  raf = requestAnimationFrame(loop)
}
function clear () { parts.value = []; lines.value = [] }
function reset () { mode.value = 'collide'; Ek.value = 0; running.value = true; showTumor.value = false; clear() }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 16px; font-weight: 800; fill: #f5c451; } .em { font-size: 12px; font-weight: 900; fill: #fff; pointer-events: none; }</style>
