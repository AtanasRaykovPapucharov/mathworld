<template>
  <SimFrame :title="$t('sims.koch.title')" :hint="$t('sims.koch.hint')" @reset="n = 0">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <path :d="path" fill="#62b6ff" fill-opacity=".14" stroke="#9fd3ff" stroke-width="1.6" stroke-linejoin="round" />
      <!-- обиколката расте, лицето почти не -->
      <g transform="translate(560 60)">
        <text x="0" y="0" class="lbl" style="fill:#ffe7a3">{{ $t('sims.koch.perimeter') }}</text>
        <rect v-for="k in 7" :key="k" :x="(k - 1) * 18" :y="300 - Math.min(280, 3 * (4 / 3) ** (k - 1) * 16)" width="14" :height="Math.min(280, 3 * (4 / 3) ** (k - 1) * 16)" rx="3" :fill="k - 1 === n ? '#ffe7a3' : '#3b3f78'" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.koch.segments') }}: <b>3 · 4<sup>{{ n }}</sup> = {{ (3 * 4 ** n).toLocaleString() }}</b></div>
        <div class="readout">{{ $t('sims.koch.perimeter') }}: <b>3 · (4/3)<sup>{{ n }}</sup> ≈ {{ (3 * (4 / 3) ** n).toFixed(2) }}</b></div>
        <div class="readout">{{ $t('sims.koch.area') }}: <b>≈ {{ area.toFixed(3) }}</b> → 1,6</div>
        <div class="readout">{{ $t('sims.koch.dim') }}: <b>log 4 / log 3 ≈ 1,26</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.koch.step') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="0" :max="6" markers color="primary" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Снежинката на Кох: всяка отсечка се заменя с 4 отсечки, всяка 1/3 от старата.
const n = ref(0)
const path = computed(() => {
  const s = 330; const cx = 270; const cy = 228
  const h = (s * Math.sqrt(3)) / 2
  let pts = [[cx - s / 2, cy + h / 3], [cx, cy - (2 * h) / 3], [cx + s / 2, cy + h / 3]]
  pts.push(pts[0])
  for (let k = 0; k < n.value; k++) {
    const next = []
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i]; const [x5, y5] = pts[i + 1]
      const dx = (x5 - x1) / 3; const dy = (y5 - y1) / 3
      const x2 = x1 + dx; const y2 = y1 + dy; const x4 = x1 + 2 * dx; const y4 = y1 + 2 * dy
      // връх навън: завъртаме средната трета на 60°
      const x3 = x2 + dx * Math.cos(-Math.PI / 3) - dy * Math.sin(-Math.PI / 3)
      const y3 = y2 + dx * Math.sin(-Math.PI / 3) + dy * Math.cos(-Math.PI / 3)
      next.push([x1, y1], [x2, y2], [x3, y3], [x4, y4])
    }
    next.push(pts[pts.length - 1]); pts = next
  }
  return 'M' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z'
})
// лице спрямо началния триъгълник: 1 + 3/9 · Σ (4/9)^k
const area = computed(() => { let a = 1; for (let k = 0; k < n.value; k++) a += (3 * 4 ** k) / 9 ** (k + 1); return a })
useReport('KochSim', () => ({ n: n.value }))
</script>
