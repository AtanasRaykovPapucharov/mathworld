<template>
  <SimFrame :title="$t('sims.freq.title')" :hint="$t('sims.freq.hint')" @reset="reset">
    <div class="out q-mb-sm"><div class="text-faint small">{{ $t('sims.freq.intercepted') }}</div><div class="mono">{{ cipher.slice(0, 220) }}…</div></div>
    <svg viewBox="0 0 700 250" class="sim-svg">
      <text x="10" y="18" class="lbl small">{{ $t('sims.freq.chart') }}</text>
      <g v-for="(ch, i) in ABC" :key="ch">
        <rect :x="bx(i)" :y="200 - fC[i] * H" :width="bw * 0.55" :height="fC[i] * H" fill="#62b6ff" :class="{ top: i === topCipher }" />
        <rect v-if="compare" :x="bx(i) + bw * 0.5" :y="200 - fR[(i - k + N * 4) % N] * H" :width="bw * 0.4" :height="fR[(i - k + N * 4) % N] * H" fill="#f5c451" fill-opacity=".8" />
        <text :x="bx(i) + bw / 2" y="216" text-anchor="middle" class="lbl tiny">{{ ch }}</text>
        <text v-if="compare" :x="bx(i) + bw / 2" y="232" text-anchor="middle" class="lbl tiny" style="fill:#f5c451">{{ ABC[(i - k + N * 4) % N] }}</text>
      </g>
      <g transform="translate(560 20)" class="lbl tiny">
        <rect width="12" height="12" fill="#62b6ff" /><text x="18" y="10">{{ $t('sims.freq.inCipher') }}</text>
        <rect v-if="compare" y="18" width="12" height="12" fill="#f5c451" /><text v-if="compare" x="18" y="28">{{ $t('sims.freq.inLang') }}</text>
      </g>
    </svg>
    <div class="out q-mt-sm" :class="{ ok: cracked }"><div class="text-faint small">{{ $t('sims.freq.decoded', { k }) }}</div><div class="mono">{{ decoded.slice(0, 220) }}…</div></div>
    <div v-if="cracked" class="text-positive text-weight-bold q-mt-sm">🔓 {{ $t('sims.freq.cracked', { n: tries }) }}</div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.freq.shift') }} <b>{{ k }}</b></div><q-slider v-model="k" :min="0" :max="N - 1" color="amber" /></div>
        <q-toggle v-model="compare" color="amber" :label="$t('sims.freq.compare')" />
        <div class="readout">{{ $t('sims.freq.most', { a: ABC[topCipher] || '-', b: ABC[topRef] || '-' }) }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Честотен анализ (ал-Кинди, IX век): в дълъг текст някои букви се срещат много по-често от други.
// Шифърът на Цезар само „премества“ стълбчетата, ако подравниш най-високите, намираш ключа.
// Очакваните честоти се смятат от друг, по-дълъг текст на същия език (sims.freq.ref).
const { t } = useI18n()
const ABC = computed(() => [...t('sims.caesar.abc')]); const N = computed(() => ABC.value.length)
const key = ref(3 + Math.floor(Math.random() * 10))
const k = ref(0); const compare = ref(false); const tries = ref(0); const cracked = ref(false); const compared = ref(false)
function shift (text, s) {
  const A = ABC.value; const n = A.length
  return [...text.toUpperCase()].map(ch => { const i = A.indexOf(ch); return i < 0 ? ch : A[(((i + s) % n) + n) % n] }).join('')
}
function freqs (text) {
  const A = ABC.value; const c = A.map(() => 0); let total = 0
  for (const ch of text.toUpperCase()) { const i = A.indexOf(ch); if (i >= 0) { c[i]++; total++ } }
  return c.map(x => (total ? x / total : 0))
}
const cipher = computed(() => shift(t('sims.freq.secret'), key.value))
const decoded = computed(() => shift(cipher.value, -k.value))
const fC = computed(() => freqs(cipher.value))
const fR = computed(() => freqs(t('sims.freq.ref')))
const H = computed(() => 170 / Math.max(...fC.value, ...fR.value, 0.01))
const bw = computed(() => 680 / N.value); const bx = i => 10 + i * bw.value
const argmax = a => a.reduce((m, v, i) => (v > a[m] ? i : m), 0)
const topCipher = computed(() => argmax(fC.value)); const topRef = computed(() => argmax(fR.value))
watch(k, v => { if (!cracked.value) { tries.value++; if (v === key.value) { cracked.value = true; sfx('success') } } })
watch(compare, v => { if (v) compared.value = true })
function reset () { key.value = 3 + Math.floor(Math.random() * 10); k.value = 0; cracked.value = false; tries.value = 0; compare.value = false }
useReport('FreqSim', () => ({ cracked: cracked.value, fast: cracked.value && tries.value <= 3, compared: compared.value }))
</script>

<style scoped>
.out { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.05); border: 1px solid var(--line); }
.out.ok { border-color: #7fe0a8; background: rgba(127,224,168,.1); }
.mono { font-family: monospace; font-size: 1rem; letter-spacing: 1px; word-break: break-word; }
.small { font-size: 12px; }
.tiny { font-size: 10px; }
.top { fill: #9fd2ff; }
</style>
