<template>
  <SimFrame :title="$t('sims.matrix.title')" :hint="$t('sims.matrix.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <defs>
        <clipPath id="mx-clip"><rect width="760" height="420" /></clipPath>
        <marker v-for="(c, k) in { i: '#ff6b81', j: '#5be39b' }" :id="'mx-' + k" :key="k" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="c" /></marker>
      </defs>
      <g clip-path="url(#mx-clip)">
        <g stroke="#a9a6d6" stroke-opacity=".12"><line v-for="k in 21" :key="'v' + k" :x1="X(k - 11, 0)" y1="0" :x2="X(k - 11, 0)" y2="420" /><line v-for="k in 11" :key="'h' + k" x1="0" :y1="210 - (k - 6) * S" x2="760" :y2="210 - (k - 6) * S" /></g>
        <!-- трансформирана мрежа -->
        <g stroke="#9d8cff" stroke-opacity=".45">
          <line v-for="k in 21" :key="'tv' + k" v-bind="seg(k - 11, -12, k - 11, 12)" />
          <line v-for="k in 21" :key="'th' + k" v-bind="seg(-12, k - 11, 12, k - 11)" />
        </g>
        <polygon :points="[[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => P(u, v).join(',')).join(' ')" :fill="det >= 0 ? '#f5c451' : '#ff6b81'" fill-opacity=".3" stroke="#f5c451" stroke-width="2" />
        <!-- оригиналният единичен квадрат -->
        <rect :x="380" :y="210 - S" :width="S" :height="S" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 4" />
        <line x1="380" y1="210" :x2="P(1, 0)[0]" :y2="P(1, 0)[1]" stroke="#ff6b81" stroke-width="4" marker-end="url(#mx-i)" />
        <line x1="380" y1="210" :x2="P(0, 1)[0]" :y2="P(0, 1)[1]" stroke="#5be39b" stroke-width="4" marker-end="url(#mx-j)" />
      </g>
      <text :x="P(1, 0)[0] + 8" :y="P(1, 0)[1] + 18" class="lbl" style="fill:#ff6b81">î′</text>
      <text :x="P(0, 1)[0] + 8" :y="P(0, 1)[1] - 8" class="lbl" style="fill:#5be39b">ĵ′</text>
    </svg>
    <template #controls>
      <div class="row justify-center items-center q-gutter-md q-mb-md">
        <div class="matrix formula"><span class="br">(</span><div class="cells"><span style="color:#ff6b81">{{ nf(m.a) }}</span><span style="color:#5be39b">{{ nf(m.b) }}</span><span style="color:#ff6b81">{{ nf(m.c) }}</span><span style="color:#5be39b">{{ nf(m.d) }}</span></div><span class="br">)</span></div>
        <div class="readout formula" style="font-size:1.05rem">det = ad − bc = <b class="q-ml-xs" :class="det < 0 ? 'text-negative' : 'text-gold'">{{ nf(det) }}</b></div>
        <div class="text-soft" style="max-width:300px">{{ det === 0 ? $t('sims.matrix.zero') : det < 0 ? $t('sims.matrix.neg') : $t('sims.matrix.pos') }}</div>
      </div>
      <div class="row justify-center q-gutter-xs q-mb-md">
        <q-btn v-for="p in presets" :key="p.k" dense outline rounded no-caps color="info" class="q-px-sm" :label="$t('sims.matrix.' + p.k)" @click="go(p.m)" />
      </div>
      <div class="sim-controls">
        <div v-for="k in ['a', 'b', 'c', 'd']" :key="k" class="ctl"><div class="ctl-label"><i class="sym">{{ k }}</i> <b>{{ nf(m[k]) }}</b></div><q-slider v-model="m[k]" :min="-2" :max="2" :step="0.1" :color="k === 'a' || k === 'c' ? 'negative' : 'positive'" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v) < 0.005 ? 0 : v)
const S = 50
const m = reactive({ a: 1, b: 1, c: 0, d: 1 })
const P = (u, v) => [380 + (m.a * u + m.b * v) * S, 210 - (m.c * u + m.d * v) * S]
const X = (u) => 380 + u * S
const seg = (u1, v1, u2, v2) => { const [x1, y1] = P(u1, v1); const [x2, y2] = P(u2, v2); return { x1, y1, x2, y2 } }
const det = computed(() => Math.round((m.a * m.d - m.b * m.c) * 100) / 100)
const presets = [
  { k: 'identity', m: [1, 0, 0, 1] }, { k: 'rotate', m: [0, -1, 1, 0] }, { k: 'shear', m: [1, 1, 0, 1] },
  { k: 'scale', m: [2, 0, 0, 0.5] }, { k: 'reflect', m: [-1, 0, 0, 1] }, { k: 'project', m: [1, 0.5, 0.5, 0.25] }
]
async function go (t) {
  const s = [m.a, m.b, m.c, m.d]; sfx('whoosh')
  await animate(700, k => { ['a', 'b', 'c', 'd'].forEach((key, i) => { m[key] = Math.round((s[i] + (t[i] - s[i]) * k) * 100) / 100 }) })
}
function reset () { Object.assign(m, { a: 1, b: 1, c: 0, d: 1 }) }
</script>

<style scoped>
.lbl { font-size: 18px; font-weight: 800; }
.matrix { display: flex; align-items: center; font-size: 1.2rem; }
.matrix .br { font-size: 3.4rem; font-weight: 200; color: var(--ink-soft); line-height: 1; }
.matrix .cells { display: grid; grid-template-columns: repeat(2, 56px); gap: 2px 6px; text-align: center; font-weight: 800; }
</style>
