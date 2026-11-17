<template>
  <SimFrame :title="$t('sims.perc.title')" :hint="$t('sims.perc.hint')" @reset="reset">
    <div class="row q-col-gutter-md items-center">
      <div class="col-12 col-md-7">
        <svg viewBox="0 0 400 400" class="sim-svg no-pan plane" @pointerdown="addPoint">
          <rect width="400" height="400" fill="#0d1233" />
          <!-- оцветени полуравнини: къде невронът казва 1 и къде 0 -->
          <polygon :points="regionPts(1)" fill="#7fe0a8" fill-opacity=".1" />
          <polygon :points="regionPts(0)" fill="#ff6b81" fill-opacity=".08" />
          <line x1="200" y1="0" x2="200" y2="400" stroke="#2a2e5c" /><line x1="0" y1="200" x2="400" y2="200" stroke="#2a2e5c" />
          <line v-if="line" :x1="line[0]" :y1="line[1]" :x2="line[2]" :y2="line[3]" stroke="#ffe7a3" stroke-width="3" />
          <g v-for="(pt, i) in pts" :key="i">
            <circle :cx="SX(pt.x)" :cy="SY(pt.y)" r="11" :fill="pt.c ? '#7fe0a8' : '#ff6b81'" :stroke="out(pt) === pt.c ? '#fff' : '#ffb86b'" :stroke-width="out(pt) === pt.c ? 1.5 : 4" />
            <text :x="SX(pt.x)" :y="SY(pt.y) + 4" text-anchor="middle" class="pv">{{ pt.c }}</text>
          </g>
          <circle v-if="lastPick !== null && pts[lastPick]" :cx="SX(pts[lastPick].x)" :cy="SY(pts[lastPick].y)" r="18" fill="none" stroke="#ffe7a3" stroke-dasharray="4 3" />
          <text x="8" y="18" class="lbl tiny">x₂</text><text x="390" y="214" text-anchor="end" class="lbl tiny">x₁</text>
        </svg>
      </div>
      <div class="col-12 col-md-5">
        <!-- самият неврон -->
        <svg viewBox="0 0 260 170" class="sim-svg">
          <text x="10" y="52" class="lbl">x₁</text><text x="10" y="122" class="lbl">x₂</text><text x="96" y="160" class="lbl small">b = {{ f(b) }}</text>
          <line x1="34" y1="48" x2="128" y2="84" stroke="#62b6ff" :stroke-width="1 + Math.min(8, Math.abs(w1) * 3)" />
          <line x1="34" y1="118" x2="128" y2="88" stroke="#62b6ff" :stroke-width="1 + Math.min(8, Math.abs(w2) * 3)" />
          <text x="60" y="56" class="lbl tiny">w₁ = {{ f(w1) }}</text><text x="60" y="122" class="lbl tiny">w₂ = {{ f(w2) }}</text>
          <circle cx="150" cy="86" r="24" fill="#3b3f78" stroke="#ffe7a3" stroke-width="2" /><text x="150" y="92" text-anchor="middle" class="lbl">Σ</text>
          <line x1="174" y1="86" x2="220" y2="86" stroke="#ffe7a3" stroke-width="2" marker-end="url(#pc-ar)" />
          <text x="226" y="92" class="lbl">0/1</text>
          <defs><marker id="pc-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ffe7a3" /></marker></defs>
        </svg>
        <div class="readout q-mt-sm">{{ $t('sims.perc.acc') }}: <b>{{ correct }}/{{ pts.length }}</b></div>
        <div class="text-faint small q-mt-sm">{{ note }}</div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="preset" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
          :options="['and', 'or', 'xor', 'own'].map(k => ({ label: $t(`sims.perc.p.${k}`), value: k }))" @update:model-value="loadPreset" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="school" :label="$t('sims.perc.step')" @click="learnStep" />
        <q-btn outline rounded no-caps color="primary" icon="fast_forward" :label="$t('sims.perc.train')" @click="train" />
        <q-btn flat rounded no-caps color="grey-4" icon="restart_alt" :label="$t('sims.perc.forget')" @click="w1 = 0.2; w2 = -0.3; b = 0.1; epochs = 0" />
        <q-toggle v-if="preset === 'own'" v-model="addClass" :true-value="1" :false-value="0" color="positive" :label="$t('sims.perc.addAs', { c: addClass })" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Перцептрон (Розенблат, 1958): изход = 1, ако w₁x₁ + w₂x₂ + b > 0. Правило за учене: при грешка
// w ← w + η·(желано − получено)·x. Справя се с AND и OR, но не и с XOR, там една права не стига
// (затова днешните мрежи имат много слоеве неврони).
const { t, locale } = useI18n()
const ETA = 0.25
const f = v => { const s = (Math.round(v * 100) / 100).toFixed(2); return locale.value === 'en' ? s : s.replace('.', ',') }
const PRESETS = {
  and: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]],
  or: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]],
  xor: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]],
  own: []
}
const preset = ref('and'); const pts = ref([]); const w1 = ref(0.2); const w2 = ref(-0.3); const b = ref(0.1); const epochs = ref(0); const lastPick = ref(null); const addClass = ref(1)
const note = ref('')
const learned = ref({ and: false, or: false, xor: false, own: false })
// координати: x, y ∈ [−0,5; 1,5]
const SX = x => 200 + (x - 0.5) * 200; const SY = y => 200 - (y - 0.5) * 200
const IX = px => (px - 200) / 200 + 0.5; const IY = py => (200 - py) / 200 + 0.5
const out = pt => (w1.value * pt.x + w2.value * pt.y + b.value > 0 ? 1 : 0)
const correct = computed(() => pts.value.filter(p => out(p) === p.c).length)
// граничната права w₁x + w₂y + b = 0 в рамките на полето
const line = computed(() => {
  const P = []; const xs = [IX(0), IX(400)]; const ys = [IY(400), IY(0)]
  if (Math.abs(w2.value) > 1e-6) for (const x of xs) { const y = -(w1.value * x + b.value) / w2.value; if (y >= ys[0] && y <= ys[1]) P.push([SX(x), SY(y)]) }
  if (Math.abs(w1.value) > 1e-6) for (const y of ys) { const x = -(w2.value * y + b.value) / w1.value; if (x >= xs[0] && x <= xs[1]) P.push([SX(x), SY(y)]) }
  return P.length >= 2 ? [P[0][0], P[0][1], P[1][0], P[1][1]] : null
})
// полуравнините, като многоъгълник от решетка точки (просто, но достатъчно)
function regionPts (cls) {
  const corners = [[0, 0], [400, 0], [400, 400], [0, 400]]; const poly = []
  const val = (px, py) => w1.value * IX(px) + w2.value * IY(py) + b.value
  for (let k = 0; k < 4; k++) {
    const A = corners[k]; const B = corners[(k + 1) % 4]; const va = val(...A); const vb = val(...B)
    if ((va > 0 ? 1 : 0) === cls) poly.push(A)
    if ((va > 0) !== (vb > 0)) { const s = va / (va - vb); poly.push([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s]) }
  }
  return poly.map(p => p.join(',')).join(' ')
}
function loadPreset () { pts.value = PRESETS[preset.value].map(([x, y, c]) => ({ x, y, c })); epochs.value = 0; note.value = ''; lastPick.value = null }
function addPoint (e) {
  if (preset.value !== 'own') return
  const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * 400; const py = ((e.clientY - r.top) / r.height) * 400
  pts.value = [...pts.value, { x: IX(px), y: IY(py), c: addClass.value }]; sfx('pop')
}
// една стъпка: първата сгрешена точка мести правата към себе си
function learnStep () {
  const i = pts.value.findIndex(p => out(p) !== p.c); lastPick.value = i >= 0 ? i : null
  if (i < 0) { note.value = t('sims.perc.allOk'); return true }
  const p = pts.value[i]; const err = p.c - out(p)
  w1.value += ETA * err * p.x; w2.value += ETA * err * p.y; b.value += ETA * err
  sfx('tick'); return false
}
function train () {
  for (let ep = 0; ep < 200; ep++) {
    epochs.value++
    let changed = false
    for (const p of pts.value) { const err = p.c - out(p); if (err) { changed = true; w1.value += ETA * err * p.x; w2.value += ETA * err * p.y; b.value += ETA * err } }
    if (!changed) break
  }
  const ok = correct.value === pts.value.length && pts.value.length > 0
  note.value = ok ? t('sims.perc.learned', { n: epochs.value }) : preset.value === 'xor' ? t('sims.perc.xorFail') : t('sims.perc.notYet')
  if (preset.value === 'xor') learned.value.xor = true
  if (ok) { learned.value[preset.value] = preset.value !== 'own' || pts.value.length >= 6 ? true : learned.value[preset.value]; sfx('success') } else sfx('error')
}
function reset () { preset.value = 'and'; loadPreset(); w1.value = 0.2; w2.value = -0.3; b.value = 0.1 }
loadPreset()
useReport('PerceptronSim', () => ({ ...learned.value }))
</script>

<style scoped>
.plane { max-width: 420px; margin: 0 auto; border-radius: 12px; cursor: crosshair; }
.pv { font-size: 11px; font-weight: 800; fill: #141731; pointer-events: none; }
.tiny { font-size: 10px; }
.small { font-size: .88rem; }
</style>
