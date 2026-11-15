<template>
  <div class="reward column items-center text-center">
    <div class="crystal-wrap">
      <span v-for="i in 12" :key="i" class="spark" :style="{ '--a': i * 30 + 'deg', '--c': color }" />
      <svg width="120" height="140" viewBox="-60 -70 120 140" class="crystal">
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff" />
            <stop offset=".4" :stop-color="glow" />
            <stop offset="1" :stop-color="color" />
          </linearGradient>
        </defs>
        <polygon points="0,-62 40,-18 26,58 -26,58 -40,-18" fill="url(#cg)" />
        <polygon points="0,-62 14,-18 0,58 -14,-18" fill="#fff" opacity=".35" />
        <polyline points="-40,-18 40,-18" stroke="#fff" stroke-opacity=".6" fill="none" />
      </svg>
    </div>
    <div class="row q-gutter-xs q-mt-md">
      <q-icon v-for="i in 3" :key="i" name="star" size="38px" :color="i <= stars ? 'primary' : 'grey-8'" class="star" :style="{ animationDelay: 0.5 + i * 0.18 + 's' }" />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { sfx } from 'src/composables/sound'
onMounted(() => sfx('crystal'))
defineProps({ color: { type: String, default: '#f5c451' }, glow: { type: String, default: '#ffe7a3' }, stars: { type: Number, default: 3 } })
</script>

<style scoped>
.crystal-wrap { position: relative; width: 160px; height: 160px; display: grid; place-items: center; }
.crystal { animation: rise 1s var(--ease-spring) both, floaty 3s 1s ease-in-out infinite; filter: drop-shadow(0 0 24px rgba(255,255,255,.35)); }
.spark { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; border-radius: 50%; background: var(--c);
  box-shadow: 0 0 10px var(--c); animation: burst 1.1s .3s var(--ease-out) both; }
.star { animation: popIn .5s var(--ease-spring) both; }
@keyframes rise { from { transform: translateY(40px) scale(.3); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes burst { from { transform: rotate(var(--a)) translateX(0); opacity: 1 } to { transform: rotate(var(--a)) translateX(90px); opacity: 0 } }
</style>
