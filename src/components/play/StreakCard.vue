<template>
  <div class="glass card q-pa-md row items-center streak">
    <div class="flame" :class="{ cold: !play.streakAlive }">🔥</div>
    <div class="col q-ml-md">
      <div class="text-overline text-orange-4">{{ $t('play.daily.streak') }}</div>
      <div class="text-weight-bold" style="font-size:1.1rem">{{ $t('play.daily.days', { n: play.streakAlive ? play.streak.count : 0 }) }}</div>
      <div class="text-faint">{{ $t('play.daily.chestIn', { n: 7 - ((play.streakAlive ? play.streak.count : 0) % 7) }) }}</div>
    </div>
    <div class="column items-end lvl">
      <div class="text-weight-bold text-gold">{{ $t('play.titles.' + play.title) }}</div>
      <div class="text-faint" style="font-size:.85rem">{{ $t('play.level', { n: play.level }) }}</div>
      <q-linear-progress rounded size="8px" :value="play.levelProgress" color="primary" track-color="grey-9" style="width: 120px" class="q-mt-xs" />
    </div>
  </div>
</template>

<script setup>
import { usePlay } from 'stores/play'
const play = usePlay()
</script>

<style scoped>
.card { height: 100%; cursor: default; }
.streak { flex-wrap: nowrap; }
/* телефон: нивото слиза на нов ред под серията */
@media (max-width: 599px) {
  .streak { flex-wrap: wrap; }
  .lvl { width: 100%; align-items: flex-start; margin-top: 10px; padding-left: 0; }
  .lvl .q-linear-progress { width: 100% !important; }
}
.flame { font-size: 2.4rem; animation: fl 1.2s ease-in-out infinite alternate; }
.flame.cold { filter: grayscale(1); opacity: .5; animation: none; }
@keyframes fl { from { transform: scale(1) rotate(-5deg); } to { transform: scale(1.12) rotate(5deg); } }
</style>
