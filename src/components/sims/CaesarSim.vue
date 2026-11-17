<template>
  <SimFrame :title="$t('sims.caesar.title')" :hint="$t('sims.caesar.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.caesar.enc'), value: 'enc', icon: 'lock' }, { label: $t('sims.caesar.crack'), value: 'crack', icon: 'lock_open' }]" />
    </div>
    <div class="row items-center q-col-gutter-md">
      <div class="col-12 col-md-5">
        <!-- шифърният диск: отвън, обикновените букви, отвътре, шифрираните -->
        <svg viewBox="-160 -160 320 320" class="sim-svg no-pan wheel" @pointerdown="grab" @pointermove="drag" @pointerup="dragging = false" @pointercancel="dragging = false">
          <circle r="150" fill="#1b1e40" stroke="#4a4f8a" stroke-width="2" />
          <circle r="112" :fill="mode === 'crack' && cracked ? '#1f4a3a' : '#262a55'" stroke="#f5c451" stroke-width="2" />
          <text v-for="(ch, i) in ABC" :key="'o' + i" :transform="`rotate(${(i * 360) / N}) translate(0 -128)`" text-anchor="middle" dominant-baseline="central" class="outer">{{ ch }}</text>
          <g :transform="`rotate(${-(k * 360) / N})`">
            <text v-for="(ch, i) in ABC" :key="'i' + i" :transform="`rotate(${(i * 360) / N}) translate(0 -92)`" text-anchor="middle" dominant-baseline="central" class="inner">{{ ch }}</text>
          </g>
          <path d="M0 -150 L-7 -160 L7 -160 Z" fill="#ff6b81" />
          <text y="6" text-anchor="middle" class="key">{{ $t('sims.caesar.keyIs', { k }) }}</text>
        </svg>
      </div>
      <div class="col-12 col-md-7">
        <template v-if="mode === 'enc'">
          <q-input v-model="plain" outlined dark autogrow color="primary" :label="$t('sims.caesar.plain')" maxlength="140" />
          <div class="out q-mt-md"><div class="text-faint small">{{ $t('sims.caesar.cipher') }}</div><div class="mono">{{ encoded }}</div></div>
          <div class="text-faint q-mt-sm small">{{ $t('sims.caesar.pair', { a: ABC[0], b: ABC[k % N] }) }}</div>
        </template>
        <template v-else>
          <div class="out"><div class="text-faint small">{{ $t('sims.caesar.intercepted') }}</div><div class="mono">{{ secretCipher }}</div></div>
          <div class="out q-mt-md" :class="{ ok: cracked }"><div class="text-faint small">{{ $t('sims.caesar.tryKey', { k }) }}</div><div class="mono">{{ tryDecode }}</div></div>
          <div v-if="cracked" class="text-positive text-weight-bold q-mt-sm">🔓 {{ $t('sims.caesar.cracked', { n: tries }) }}</div>
        </template>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.caesar.key') }} <b>{{ k }}</b></div><q-slider v-model="k" :min="0" :max="N - 1" color="amber" /></div>
        <div class="readout">{{ $t('sims.caesar.keys', { n: N }) }}</div>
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

// Шифърът на Цезар: всяка буква се измества с k позиции напред по азбуката (след последната, пак от началото).
// Ключовете са само толкова, колкото са буквите, затова се разбива, като пробваш всички.
const { t } = useI18n()
const ABC = computed(() => [...t('sims.caesar.abc')]); const N = computed(() => ABC.value.length)
const SECRET_KEY = 7
const mode = ref('enc'); const k = ref(3); const plain = ref(t('sims.caesar.msg'))
const tries = ref(0); const cracked = ref(false); const ownText = ref(false); const bigKey = ref(false)
function shift (text, s) {
  const A = ABC.value; const n = A.length
  return [...text].map(ch => {
    const up = ch.toUpperCase(); const i = A.indexOf(up)
    if (i < 0) return ch
    const out = A[(((i + s) % n) + n) % n]
    return ch === up ? out : out.toLowerCase()
  }).join('')
}
const encoded = computed(() => shift(plain.value, k.value))
const secretCipher = computed(() => shift(t('sims.caesar.secret'), SECRET_KEY))
const tryDecode = computed(() => shift(secretCipher.value, -k.value))
watch(k, v => {
  if (mode.value === 'crack' && !cracked.value) { tries.value++; if (v === SECRET_KEY) { cracked.value = true; sfx('success') } }
  if (mode.value === 'enc' && v >= 3) bigKey.value = true
})
watch(mode, () => { tries.value = 0; if (mode.value === 'crack') k.value = 0 })
watch(plain, () => { ownText.value = true })
// въртене на вътрешния диск с пръст
const dragging = ref(false); let startA = 0; let startK = 0
const ang = e => { const r = e.currentTarget.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) }
function grab (e) { dragging.value = true; e.currentTarget.setPointerCapture?.(e.pointerId); startA = ang(e); startK = k.value }
function drag (e) { if (!dragging.value) return; const d = ((startA - ang(e)) * N.value) / (2 * Math.PI); k.value = ((Math.round(startK + d) % N.value) + N.value) % N.value }
function reset () { mode.value = 'enc'; k.value = 3; plain.value = t('sims.caesar.msg'); cracked.value = false; tries.value = 0 }
useReport('CaesarSim', () => ({ key3: bigKey.value, cracked: cracked.value, own: ownText.value }))
</script>

<style scoped>
.wheel { max-width: 340px; margin: 0 auto; }
.outer { font-size: 15px; font-weight: 700; fill: #e9e6ff; }
.inner { font-size: 14px; font-weight: 800; fill: #ffe7a3; }
.key { font-size: 15px; fill: #e9e6ff; font-weight: 700; }
.out { padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,.05); border: 1px solid var(--line); }
.out.ok { border-color: #7fe0a8; background: rgba(127,224,168,.1); }
.mono { font-family: monospace; font-size: 1.15rem; letter-spacing: 1px; word-break: break-word; }
.small { font-size: .85rem; }
</style>
