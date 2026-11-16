<template>
  <SimFrame :title="$t('sims.pattern.title')" :hint="$t('sims.pattern.hint')" @reset="reset">
    <svg viewBox="0 0 700 300" class="sim-svg">
      <!-- камъчета в реката -->
      <path d="M0 210 Q175 180 350 210 T700 210 V300 H0 Z" fill="#1d3a6b" opacity=".6" />
      <g v-for="(v, i) in terms" :key="i" :transform="`translate(${50 + i * 85} ${200 - (i % 2) * 14})`">
        <ellipse rx="34" ry="16" :fill="i === hidden && !revealed ? '#3b3170' : '#8c8fb8'" stroke="#141731" stroke-width="2" />
        <text y="6" text-anchor="middle" class="tv">{{ i === hidden && !revealed ? '?' : v }}</text>
        <text v-if="i < terms.length - 1" x="42" y="-40" text-anchor="middle" class="step">{{ ruleShort }}</text>
      </g>
      <!-- жабката -->
      <g class="frog" :style="{ transform: `translate(${50 + frog * 85}px, ${168 - (frog % 2) * 14}px)` }">
        <ellipse rx="20" ry="14" fill="#5be39b" />
        <circle cx="-8" cy="-12" r="6" fill="#5be39b" /><circle cx="8" cy="-12" r="6" fill="#5be39b" />
        <circle cx="-8" cy="-13" r="3" fill="#141731" /><circle cx="8" cy="-13" r="3" fill="#141731" />
      </g>
      <text x="350" y="50" text-anchor="middle" class="rule">{{ $t('sims.pattern.rule') }}: {{ ruleText }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.pattern.start') }} <b>{{ start }}</b></div><q-slider v-model="start" :min="0" :max="50" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.pattern.step') }} <b>{{ ruleShort }}</b></div><q-slider v-model="step" :min="-5" :max="10" markers color="teal" /></div>
        <q-btn-toggle v-model="op" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ value: 'add', label: '+ / −' }, { value: 'mul', label: '× 2' }]" />
      </div>
      <div class="row q-gutter-sm justify-center q-mt-sm">
        <q-btn unelevated rounded no-caps color="secondary" icon="directions_run" :label="$t('sims.pattern.jump')" :disable="busy" @click="jump" />
        <q-btn outline rounded no-caps color="grey-4" icon="help_outline" :label="$t('sims.pattern.hide')" @click="hide" />
        <q-btn v-if="hidden >= 0 && !revealed" flat rounded no-caps color="primary" icon="visibility" :label="$t('sims.pattern.show')" @click="revealed = true" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { sleep } from 'src/composables/svg'
import { useReport } from 'src/composables/report'

const { t } = useI18n()
const start = ref(3); const step = ref(4); const op = ref('add')
const frog = ref(0); const busy = ref(false); const hidden = ref(-1); const revealed = ref(false)
const N = 8
const terms = computed(() => Array.from({ length: N }, (_, i) => (op.value === 'mul' ? Math.max(1, start.value) * 2 ** i : start.value + step.value * i)))
const ruleShort = computed(() => (op.value === 'mul' ? '× 2' : step.value >= 0 ? `+ ${step.value}` : `− ${-step.value}`))
const ruleText = computed(() => (op.value === 'mul' ? t('sims.pattern.double') : step.value >= 0 ? t('sims.pattern.add', { n: step.value }) : t('sims.pattern.sub', { n: -step.value })))
watch([start, step, op], () => { hidden.value = -1; frog.value = 0 })
async function jump () {
  busy.value = true
  for (let i = 0; i < N; i++) { frog.value = i; sfx('boing'); await sleep(380) }
  busy.value = false
}
function hide () { hidden.value = 2 + Math.floor(Math.random() * (N - 2)); revealed.value = false; sfx('click') }
function reset () { start.value = 3; step.value = 4; op.value = 'add'; frog.value = 0; hidden.value = -1 }
useReport('PatternSim', () => ({ start: start.value, step: step.value, op: op.value, terms: terms.value, frog: frog.value }))
</script>

<style scoped>
.tv { fill: #141731; font-size: 18px; font-weight: 900; }
.step { fill: #3dd6c6; font-size: 14px; font-weight: 800; }
.rule { fill: #ffe7a3; font-size: 22px; font-weight: 800; }
.frog { transition: transform .3s var(--ease-spring, ease); }
</style>
