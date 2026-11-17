<template>
  <div class="daily row q-col-gutter-md q-mb-lg">
    <div class="col-12 col-md-6"><DailyMissions /></div>
    <div class="col-12 col-md-6"><StreakCard /></div>
  </div>
</template>

<script setup>
import DailyMissions from './DailyMissions.vue'
import StreakCard from './StreakCard.vue'
</script>
