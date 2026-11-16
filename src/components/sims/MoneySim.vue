<template>
  <SimFrame :title="$t('sims.money.title')" :hint="$t('sims.money.hint')" @reset="newToy">
    <svg viewBox="0 0 640 330" class="sim-svg">
      <!-- играчката с цена -->
      <g transform="translate(40 30)">
        <rect width="200" height="120" rx="16" fill="#1b1f42" stroke="rgba(255,255,255,.2)" />
        <text x="100" y="50" text-anchor="middle" class="toy">{{ $t('sims.money.toys.' + toy) }}</text>
        <text x="100" y="96" text-anchor="middle" class="price">{{ eur(price) }}</text>
      </g>
      <!-- касичката с платеното -->
      <g transform="translate(270 30)">
        <rect width="340" height="270" rx="18" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.18)" stroke-dasharray="6 6" />
        <text x="170" y="-8" text-anchor="middle" class="lbl">{{ $t('sims.money.tray') }}</text>
        <g v-for="(c, i) in paid" :key="i" class="coin" :style="{ transform: `translate(${30 + (i % 6) * 52}px, ${40 + Math.floor(i / 6) * 58}px)` }" @click="remove(i)">
          <template v-if="c >= 500"><rect x="-26" y="-17" width="52" height="34" rx="5" fill="#9ccc65" stroke="#141731" /><text y="6" text-anchor="middle" class="cv">{{ c / 100 }}</text></template>
          <template v-else>
            <circle r="22" :fill="c >= 100 ? '#f5c451' : c >= 10 ? '#ffd27a' : '#d08c5a'" stroke="#141731" stroke-width="2" />
            <circle v-if="c >= 100" r="13" fill="#c0c0c8" />
            <text y="5" text-anchor="middle" class="cv">{{ c >= 100 ? c / 100 + '€' : c + 'c' }}</text>
          </template>
        </g>
      </g>
      <g transform="translate(40 190)">
        <text x="0" y="0" class="k">{{ $t('sims.money.paid') }}</text><text x="200" y="0" text-anchor="end" class="v" :style="{ fill: total === price ? '#5be39b' : '#fff' }">{{ eur(total) }}</text>
        <text x="0" y="40" class="k">{{ total >= price ? $t('sims.money.change') : $t('sims.money.missing') }}</text>
        <text x="200" y="40" text-anchor="end" class="v" :style="{ fill: total >= price ? '#3dd6c6' : '#ff8a65' }">{{ eur(Math.abs(total - price)) }}</text>
        <text v-if="total === price" x="100" y="90" text-anchor="middle" class="ok">{{ $t('sims.money.exact') }} ({{ paid.length }})</text>
      </g>
    </svg>
    <template #controls>
      <div class="row q-gutter-sm justify-center q-mb-sm">
        <q-btn v-for="c in COINS" :key="c" unelevated rounded no-caps :color="c >= 500 ? 'light-green-5' : c >= 100 ? 'amber' : 'orange-3'" text-color="dark"
          :label="c >= 100 ? c / 100 + ' €' : c + ' c'" :disable="paid.length >= 24" @click="add(c)" />
      </div>
      <div class="row q-gutter-sm justify-center">
        <q-btn outline rounded no-caps color="grey-4" icon="undo" :label="$t('sims.money.empty')" @click="paid = []" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="toys" :label="$t('sims.money.newToy')" @click="newToy" />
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

// всичко е в центове: 1 € = 100 цента
const COINS = [10, 20, 50, 100, 200, 500]
const TOYS = [['ball', 350], ['kite', 780], ['car', 1240], ['book', 590], ['yoyo', 230], ['puzzle', 960], ['robot', 1870]]
const { locale } = useI18n()
const ti = ref(0)
const toy = computed(() => TOYS[ti.value][0]); const price = computed(() => TOYS[ti.value][1])
const paid = ref([])
const total = computed(() => paid.value.reduce((s, c) => s + c, 0))
const eur = c => new Intl.NumberFormat(locale.value === 'en' ? 'en-IE' : 'bg-BG', { style: 'currency', currency: 'EUR' }).format(c / 100)
function add (c) { paid.value = [...paid.value, c]; sfx(c >= 500 ? 'whoosh' : 'pop') }
function remove (i) { paid.value = paid.value.filter((_, k) => k !== i); sfx('click') }
function newToy () { ti.value = (ti.value + 1 + Math.floor(Math.random() * (TOYS.length - 1))) % TOYS.length; paid.value = []; sfx('ding') }
useReport('MoneySim', () => ({ total: total.value, price: price.value, n: paid.value.length }))
</script>

<style scoped>
.toy { fill: #fff; font-size: 22px; font-weight: 800; }
.price { fill: #ffe7a3; font-size: 30px; font-weight: 900; }
.lbl { fill: var(--ink-soft); font-size: 14px; }
.coin { cursor: pointer; transition: transform .3s var(--ease-spring, ease); }
.cv { fill: #141731; font-size: 13px; font-weight: 900; }
.k { fill: var(--ink-soft); font-size: 17px; }
.v { font-size: 22px; font-weight: 900; }
.ok { fill: #5be39b; font-size: 18px; font-weight: 800; }
</style>
