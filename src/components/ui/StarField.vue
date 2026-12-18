<template>
  <div class="starfield" aria-hidden="true">
    <span v-for="s in stars" :key="s.id" class="star"
      :style="{ left: s.x + '%', top: s.y + '%', width: s.size + 'px', height: s.size + 'px', animationDelay: s.delay + 's', animationDuration: s.dur + 's' }" />
    <div class="nebula n1" /><div class="nebula n2" />
  </div>
</template>

<script setup>
let seed = 42
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const stars = Array.from({ length: 90 }, (_, id) => ({
  id, x: rnd() * 100, y: rnd() * 100, size: 1 + rnd() * 2.2, delay: rnd() * 6, dur: 3 + rnd() * 5
}))
</script>

<style scoped>
.starfield { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  background: radial-gradient(1200px 700px at 70% -10%, #23275a 0%, transparent 60%),
              radial-gradient(900px 600px at -10% 110%, #2a1a4d 0%, transparent 60%),
              linear-gradient(180deg, #0e1027, #0b0d22 60%, #090a1c); }
.star { position: absolute; border-radius: 50%; background: #fff; box-shadow: 0 0 6px #fff; animation: twinkle 4s infinite ease-in-out; }
.nebula { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .22; }
.n1 { width: 520px; height: 520px; background: #7c6cf2; top: 10%; right: -160px; animation: drift 26s infinite alternate ease-in-out; }
.n2 { width: 420px; height: 420px; background: #3dd6c6; bottom: -120px; left: 10%; opacity: .12; animation: drift 32s infinite alternate-reverse ease-in-out; }
@keyframes drift { from { transform: translate(0, 0) } to { transform: translate(-60px, 40px) } }
/* телефон: по-малко звезди и без движещи се мъглявини (размитите петна се прерисуват всеки кадър) */
.starfield { contain: strict; }
@media (max-width: 1023px), (pointer: coarse) {
  .star:nth-child(n + 41) { display: none; }
  .star { box-shadow: none; }
  .nebula { animation: none; filter: blur(50px); }
}
</style>
