<template>
  <!-- Нула — светещото същество-водач. -->
  <svg class="nula" :class="[mood, { still }]" :width="size" :height="size" viewBox="-50 -50 100 100" role="img" :aria-label="$t('app.nula')">
    <defs>
      <radialGradient :id="gid" cx="40%" cy="35%" r="70%">
        <stop offset="0" stop-color="#fffdf0" />
        <stop offset=".45" :stop-color="color" />
        <stop offset="1" :stop-color="color" stop-opacity=".15" />
      </radialGradient>
    </defs>
    <circle r="46" :fill="color" opacity=".12" class="aura" />
    <circle r="30" :fill="`url(#${gid})`" />
    <g class="eyes">
      <ellipse cx="-9" cy="-3" rx="3.4" ry="4.6" fill="#141731" />
      <ellipse cx="9" cy="-3" rx="3.4" ry="4.6" fill="#141731" />
    </g>
    <path v-if="mood === 'happy'" d="M-8 8 Q0 16 8 8" stroke="#141731" stroke-width="2.6" fill="none" stroke-linecap="round" />
    <path v-else-if="mood === 'worried'" d="M-6 12 Q0 7 6 12" stroke="#141731" stroke-width="2.6" fill="none" stroke-linecap="round" />
    <circle v-else cx="0" cy="10" r="3" fill="#141731" />
  </svg>
</template>

<script setup>
const props = defineProps({
  size: { type: Number, default: 64 },
  mood: { type: String, default: 'calm' },
  color: { type: String, default: '#f5c451' },
  still: Boolean
})
const gid = 'nula-' + Math.random().toString(36).slice(2, 8)
void props
</script>

<style scoped>
.nula { overflow: visible; animation: floaty 3.6s ease-in-out infinite; filter: drop-shadow(0 0 14px rgba(245,196,81,.55)); }
.nula.still { animation: none; }
.aura { animation: aura 2.8s ease-in-out infinite; transform-origin: center; }
.eyes { animation: blink 5s infinite; transform-origin: 0 -3px; }
.happy { animation: floaty 1.6s ease-in-out infinite; }
@keyframes aura { 0%,100% { transform: scale(1); opacity: .12 } 50% { transform: scale(1.12); opacity: .2 } }
@keyframes blink { 0%, 94%, 100% { transform: scaleY(1) } 96% { transform: scaleY(.1) } }
</style>
