<template>
  <SimFrame :title="$t('sims.area.title')" :hint="mode === 'para' ? $t('sims.area.hintPara') : $t('sims.area.hintTri')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.area.para'), value: 'para' }, { label: $t('sims.area.tri'), value: 'tri' }]" @update:model-value="moved = false" />
    </div>
    <svg viewBox="0 0 720 400" class="sim-svg">
      <g stroke="rgba(255,255,255,.08)">
        <line v-for="i in 18" :key="'x' + i" :x1="X(i - 1)" :x2="X(i - 1)" :y1="Y(0)" :y2="Y(8)" />
        <line v-for="i in 9" :key="'y' + i" :y1="Y(i - 1)" :y2="Y(i - 1)" :x1="X(0)" :x2="X(17)" />
      </g>
      <template v-if="mode === 'para'">
        <polygon :points="P([[s, 0], [b, 0], [b + s, h], [s, h]])" fill="#3dd6c6" fill-opacity=".75" stroke="#fff" stroke-width="2" />
        <polygon :points="P([[0, 0], [s, 0], [s, h]])" fill="#f5c451" fill-opacity=".85" stroke="#fff" stroke-width="2" class="piece" :style="{ transform: moved ? `translateX(${b * U}px)` : 'none' }" />
        <line :x1="X(s)" :x2="X(s)" :y1="Y(0)" :y2="Y(h)" stroke="#fff" stroke-dasharray="6 5" />
        <path :d="`M${X(s) + 12},${Y(0)} V${Y(0) - 12} H${X(s)}`" fill="none" stroke="#fff" stroke-width="1.5" />
      </template>
      <template v-else>
        <polygon :points="P([[0, 0], [b, 0], [s, h]])" fill="#f5c451" fill-opacity=".85" stroke="#fff" stroke-width="2" />
        <polygon :points="P([[0, 0], [b, 0], [s, h]])" fill="#9d8cff" fill-opacity=".7" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" class="piece"
          :style="{ transformOrigin: `${X((b + s) / 2)}px ${Y(h / 2)}px`, transform: moved ? 'rotate(180deg)' : 'rotate(0deg)', opacity: moved ? 1 : 0 }" />
        <line :x1="X(s)" :x2="X(s)" :y1="Y(0)" :y2="Y(h)" stroke="#fff" stroke-dasharray="6 5" />
      </template>
      <text :x="X(b / 2)" :y="Y(0) + 26" text-anchor="middle" class="dim">b = {{ b }}</text>
      <text :x="X(s) - 8" :y="Y(h / 2) + 6" text-anchor="end" class="dim txt-halo" style="fill:#ffe7a3">h = {{ h }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.35rem">
          <template v-if="mode === 'para'">S = b · h = {{ b }} · {{ h }} = <span class="text-positive">{{ b * h }}</span></template>
          <template v-else>S = b · h / 2 = {{ b }} · {{ h }} / 2 = <span class="text-positive">{{ nf((b * h) / 2) }}</span></template>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">b <b>{{ b }}</b></div><q-slider v-model="b" :min="2" :max="8" markers color="primary" @update:model-value="s = Math.min(s, b)" /></div>
        <div class="ctl"><div class="ctl-label">h <b>{{ h }}</b></div><q-slider v-model="h" :min="1" :max="7" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.area.shear') }} <b>{{ s }}</b></div><q-slider v-model="s" :min="0" :max="b" markers color="accent" /></div>
        <q-btn unelevated rounded color="secondary" no-caps :icon="moved ? 'undo' : (mode === 'para' ? 'content_cut' : 'rotate_right')" :label="moved ? $t('sims.area.back') : (mode === 'para' ? $t('sims.area.cut') : $t('sims.area.copy'))" @click="moved = !moved" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const U = 36
const X = x => 60 + x * U
const Y = y => 340 - y * U
const P = pts => pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')
const mode = ref('para'); const b = ref(6); const h = ref(4); const s = ref(3); const moved = ref(false)
function reset () { mode.value = 'para'; b.value = 6; h.value = 4; s.value = 3; moved.value = false }
</script>

<style scoped>
.piece { transition: transform 1s var(--ease-spring), opacity .4s; transform-box: view-box; }
.dim { font-family: 'Philosopher', serif; font-size: 20px; font-weight: 700; fill: #fff; }
</style>
