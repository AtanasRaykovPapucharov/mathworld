<template>
  <SimFrame :title="$t('sims.rsa.title')" :hint="$t('sims.rsa.hint')" @reset="reset">
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-5">
        <div class="glass q-pa-md keys">
          <div class="row items-center no-wrap q-mb-sm"><span class="big">🔓</span><div class="q-ml-sm"><div class="text-overline text-accent">{{ $t('sims.rsa.public') }}</div><b class="mono">n = {{ n }}, e = {{ e }}</b></div></div>
          <div class="row items-center no-wrap"><span class="big">🔑</span><div class="q-ml-sm"><div class="text-overline text-gold">{{ $t('sims.rsa.private') }}</div><b class="mono">d = {{ d }}</b></div></div>
          <div class="steps q-mt-md">
            <div>n = p · q = {{ p }} · {{ q }} = <b>{{ n }}</b></div>
            <div>φ = (p − 1)(q − 1) = {{ p - 1 }} · {{ q - 1 }} = <b>{{ phi }}</b></div>
            <div>e · d ≡ 1 (mod φ): {{ e }} · {{ d }} = {{ e * d }} = {{ Math.floor((e * d) / phi) }} · {{ phi }} + 1</div>
          </div>
          <div class="text-faint small q-mt-sm">{{ $t('sims.rsa.eve', { n, k: eveSteps }) }}</div>
        </div>
      </div>
      <div class="col-12 col-md-7">
        <q-input v-model="msg" outlined dark dense color="primary" :label="$t('sims.rsa.message')" maxlength="10" />
        <div v-if="tooSmall" class="warn q-mt-sm">{{ $t('sims.rsa.small', { m: ABC.length }) }}</div>
        <div class="table q-mt-sm">
          <div class="tr th"><div>{{ $t('sims.rsa.letter') }}</div><div>m</div><div>c = mᵉ mod n</div><div>cᵈ mod n</div><div /></div>
          <div v-for="(r, i) in rows" :key="i" class="tr">
            <div class="mono">{{ r.ch }}</div><div>{{ r.m }}</div><div class="mono enc">{{ r.c }}</div><div>{{ r.back }}</div><div>{{ r.ch2 }}</div>
          </div>
        </div>
        <div class="text-faint small q-mt-sm">{{ $t('sims.rsa.sent', { c: rows.map(r => r.c).join(' ') }) }}</div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">p <b>{{ p }}</b></div><q-btn-toggle v-model="p" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" :options="PRIMES.filter(x => x !== q).map(x => ({ label: String(x), value: x }))" /></div>
        <div class="ctl"><div class="ctl-label">q <b>{{ q }}</b></div><q-btn-toggle v-model="q" dense rounded unelevated no-caps toggle-color="teal" toggle-text-color="dark" color="grey-10" text-color="grey-4" :options="PRIMES.filter(x => x !== p).map(x => ({ label: String(x), value: x }))" /></div>
        <div class="ctl"><div class="ctl-label">e <b>{{ e }}</b></div><q-btn-toggle v-model="e" dense rounded unelevated no-caps toggle-color="amber" toggle-text-color="dark" color="grey-10" text-color="grey-4" :options="eChoices.map(x => ({ label: String(x), value: x }))" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// RSA с малки числа: публичният ключ (n, e) заключва, частният d отключва. Всеки може да заключи,
// само притежателят на d може да отключи. Ева знае n, но за да намери d, трябва да разложи n = p·q
// с числа от стотици цифри това е непосилно дори за най-бързите компютри.
const { t } = useI18n()
const PRIMES = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]
const ABC = computed(() => [...t('sims.caesar.abc')])
const p = ref(5); const q = ref(11); const e = ref(3); const msg = ref(t('sims.rsa.default'))
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const n = computed(() => p.value * q.value); const phi = computed(() => (p.value - 1) * (q.value - 1))
const eChoices = computed(() => { const out = []; for (let x = 3; x < phi.value && out.length < 6; x += 2) if (gcd(x, phi.value) === 1) out.push(x); return out })
watch(eChoices, c => { if (!c.includes(e.value)) e.value = c[0] })
const d = computed(() => { for (let x = 1; x < phi.value; x++) if ((e.value * x) % phi.value === 1) return x; return 0 })
const powmod = (b, k, m) => { let r = 1n; let x = BigInt(b) % BigInt(m); let K = BigInt(k); const M = BigInt(m); while (K > 0n) { if (K & 1n) r = (r * x) % M; x = (x * x) % M; K >>= 1n } return Number(r) }
const tooSmall = computed(() => n.value <= ABC.value.length)
const rows = computed(() => [...msg.value.toUpperCase()].filter(ch => ABC.value.includes(ch)).slice(0, 10).map(ch => {
  const m = ABC.value.indexOf(ch) + 1; const c = powmod(m, e.value, n.value); const back = powmod(c, d.value, n.value)
  return { ch, m, c, back, ch2: ABC.value[back - 1] || '?' }
}))
// Ева пробва делители 2, 3, 5… до √n
const eveSteps = computed(() => { let k = 0; for (let x = 2; x * x <= n.value; x++) { k++; if (n.value % x === 0) break } return k })
const seen = ref({ enc: false, big: false, ownE: false })
watch(msg, () => { if (rows.value.length >= 3 && !tooSmall.value) seen.value.enc = true })
watch(n, v => { if (v >= 300) seen.value.big = true })
watch(e, (v, o) => { if (o && v !== eChoices.value[0]) seen.value.ownE = true })
function reset () { p.value = 5; q.value = 11; msg.value = t('sims.rsa.default') }
useReport('RSASim', () => ({ ...seen.value }))
</script>

<style scoped>
.big { font-size: 1.8rem; }
.mono { font-family: monospace; font-size: 1.05rem; }
.steps { font-size: .92rem; line-height: 1.8; padding: 8px 12px; border-radius: 10px; background: rgba(255,255,255,.04); }
.small { font-size: .85rem; }
.warn { padding: 6px 10px; border-radius: 8px; background: rgba(255,184,107,.12); color: #ffd3a0; font-size: .9rem; }
.table { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.tr { display: grid; grid-template-columns: .6fr .6fr 1.3fr 1fr .6fr; gap: 6px; padding: 5px 10px; border-top: 1px solid var(--line); align-items: center; }
.tr.th { border-top: 0; background: rgba(255,255,255,.05); font-size: .8rem; color: var(--ink-faint, #8b8fb8); }
.enc { color: #ffb86b; font-weight: 800; }
</style>
