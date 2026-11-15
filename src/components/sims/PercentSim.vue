<template>
  <SimFrame :title="$t('sims.percent.title')" :hint="$t('sims.percent.hint')" @reset="reset">
    <svg viewBox="0 0 720 420" class="sim-svg">
      <g transform="translate(24, 20)">
        <rect v-for="i in 100" :key="i" :x="((i - 1) % 10) * 31" :y="Math.floor((i - 1) / 10) * 31" width="28" height="28" rx="5"
          class="cell" :fill="i <= p ? '#ff8fa0' : 'rgba(255,255,255,.05)'" :style="{ transitionDelay: ((i - 1) % 10) * 18 + 'ms' }" />
      </g>
      <g transform="translate(380, 40)">
        <text y="40" class="big" style="fill:#ff8fa0">{{ p }}%</text>
        <text y="92" class="mid">= {{ p }}/100</text>
        <text y="140" class="mid">= {{ simple }}</text>
        <text y="188" class="mid" style="fill:#f5c451">= {{ nf(p / 100) }}</text>
      </g>
      <g transform="translate(24, 352)">
        <text y="-8" class="lbl2">{{ p }}% {{ $t('sims.percent.of') }} {{ N }} = <tspan style="fill:#5be39b">{{ nf((p * N) / 100) }}</tspan></text>
        <rect y="4" width="672" height="30" rx="15" fill="rgba(255,255,255,.06)" />
        <rect y="4" :width="(672 * p) / 100" height="30" rx="15" fill="#5be39b" class="bar" />
        <text v-for="k in [0, 25, 50, 75, 100]" :key="k" :x="6.72 * k" y="54" text-anchor="middle" class="tick">{{ k }}%</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.percent.percent') }} <b style="color:#ff8fa0">{{ p }}%</b></div><q-slider v-model="p" :min="0" :max="100" color="pink-3" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.percent.whole') }} <b style="color:#5be39b">{{ N }}</b></div><q-slider v-model="N" :min="10" :max="500" :step="10" color="positive" /></div>
        <q-btn-group rounded outline>
          <q-btn v-for="v in [10, 25, 50, 75]" :key="v" outline color="grey-4" :label="v + '%'" @click="p = v" />
        </q-btn-group>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const { locale } = useI18n()
const nf = x => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(x)
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const p = ref(25); const N = ref(200)
const simple = computed(() => { if (p.value === 0) return '0'; const g = gcd(p.value, 100); return `${p.value / g}/${100 / g}` })
function reset () { p.value = 25; N.value = 200 }
</script>

<style scoped>
.cell { transition: fill .3s; }
.bar { transition: width .4s var(--ease-out); }
.big { font-family: 'Philosopher', serif; font-size: 58px; font-weight: 700; }
.mid { font-family: 'Philosopher', serif; font-size: 34px; }
.lbl2 { font-size: 18px; font-weight: 800; }
.tick { font-size: 12px; fill: #6f6ca3; }
</style>
