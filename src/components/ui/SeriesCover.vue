<template>
  <!-- Емблема на книга от поредицата (оригинални рисунки). Ако в src/data/series.js има logo, показва него. -->
  <img v-if="book.logo" :src="book.logo" alt="" class="cover-img">
  <svg v-else viewBox="0 0 120 120" class="cover-svg" aria-hidden="true">
    <!-- Китариста: китара под звездите -->
    <template v-if="book.id === 'kitarista'">
      <defs>
        <radialGradient id="sk-k" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2b2f6e" /><stop offset="1" stop-color="#11143a" /></radialGradient>
        <linearGradient id="wd-k" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffc48a" /><stop offset="1" stop-color="#d9762f" /></linearGradient>
      </defs>
      <rect width="120" height="120" rx="18" fill="url(#sk-k)" />
      <g fill="#fff6d5">
        <circle cx="18" cy="20" r="1.6" /><circle cx="40" cy="12" r="1" /><circle cx="98" cy="18" r="1.8" /><circle cx="84" cy="34" r="1" />
        <circle cx="24" cy="48" r="1" /><circle cx="104" cy="58" r="1.2" /><path d="M70 14 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" class="twinkle" />
      </g>
      <g transform="rotate(-28 60 70)">
        <rect x="56" y="14" width="8" height="52" rx="2" fill="#6b3f1f" />
        <rect x="54" y="8" width="12" height="12" rx="3" fill="#4a2a14" />
        <circle cx="60" cy="74" r="16" fill="url(#wd-k)" /><circle cx="60" cy="94" r="20" fill="url(#wd-k)" />
        <circle cx="60" cy="82" r="6" fill="#3a1f0d" /><rect x="52" y="98" width="16" height="4" rx="1.5" fill="#4a2a14" />
        <g stroke="#fff3df" stroke-width=".6" opacity=".85"><line x1="58" y1="10" x2="58" y2="100" /><line x1="60" y1="10" x2="60" y2="100" /><line x1="62" y1="10" x2="62" y2="100" /></g>
      </g>
    </template>
    <!-- Четири сутринта: будилник в 4:00 и първата светлина над хоризонта -->
    <template v-else-if="book.id === '04am'">
      <defs>
        <linearGradient id="sk-a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f1113" /><stop offset=".62" stop-color="#1c2740" /><stop offset="1" stop-color="#5b4a63" /></linearGradient>
        <radialGradient id="dawn-a" cx="50%" cy="100%" r="60%"><stop offset="0" stop-color="#ffb36b" stop-opacity=".75" /><stop offset="1" stop-color="#ffb36b" stop-opacity="0" /></radialGradient>
      </defs>
      <rect width="120" height="120" rx="18" fill="url(#sk-a)" />
      <rect width="120" height="120" rx="18" fill="url(#dawn-a)" />
      <g fill="#dfe8ff"><circle cx="16" cy="18" r="1.2" /><circle cx="102" cy="14" r="1.5" /><circle cx="92" cy="40" r="1" /><circle cx="22" cy="44" r="1" /></g>
      <path d="M0,98 L18,90 L30,94 L46,86 L62,92 L80,84 L98,92 L120,88 V120 H0 Z" fill="#0b0d10" />
      <g transform="translate(60 56)">
        <circle cx="-17" cy="-26" r="7" fill="#8fb8ff" /><circle cx="17" cy="-26" r="7" fill="#8fb8ff" />
        <circle r="28" fill="#141a26" stroke="#8fb8ff" stroke-width="4" />
        <g stroke="#8fb8ff" stroke-width="2" stroke-linecap="round"><line y1="-22" y2="-18" /><line x1="22" x2="18" /><line y1="22" y2="18" /><line x1="-22" x2="-18" /></g>
        <line x1="0" y1="0" x2="0" y2="-18" stroke="#e8f0ff" stroke-width="3" stroke-linecap="round" />
        <line x1="0" y1="0" x2="10.4" y2="6" stroke="#ffb36b" stroke-width="4" stroke-linecap="round" />
        <circle r="3" fill="#ffb36b" />
        <line x1="-16" y1="22" x2="-21" y2="30" stroke="#8fb8ff" stroke-width="4" stroke-linecap="round" /><line x1="16" y1="22" x2="21" y2="30" stroke="#8fb8ff" stroke-width="4" stroke-linecap="round" />
      </g>
    </template>
    <!-- Тефтерът: тефтер с монета и растяща графика -->
    <template v-else-if="book.id === 'tefter'">
      <defs>
        <radialGradient id="sk-t" cx="40%" cy="30%" r="85%"><stop offset="0" stop-color="#1f4a3a" /><stop offset="1" stop-color="#0d1f1a" /></radialGradient>
        <linearGradient id="cv-t" x1="0" x2="1"><stop offset="0" stop-color="#7a4a26" /><stop offset="1" stop-color="#a8683a" /></linearGradient>
        <radialGradient id="coin-t" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff0b8" /><stop offset=".55" stop-color="#e6b54a" /><stop offset="1" stop-color="#a87920" /></radialGradient>
      </defs>
      <rect width="120" height="120" rx="18" fill="url(#sk-t)" />
      <g transform="rotate(-8 56 62)">
        <rect x="26" y="24" width="60" height="78" rx="6" fill="url(#cv-t)" />
        <rect x="32" y="24" width="54" height="78" rx="4" fill="#f6ecd6" />
        <g stroke="#cdbb94" stroke-width="1"><line x1="38" y1="40" x2="80" y2="40" /><line x1="38" y1="50" x2="80" y2="50" /><line x1="38" y1="60" x2="80" y2="60" /><line x1="38" y1="70" x2="80" y2="70" /><line x1="38" y1="80" x2="80" y2="80" /><line x1="38" y1="90" x2="80" y2="90" /></g>
        <polyline points="38,86 50,74 58,80 70,58 80,50" fill="none" stroke="#2f9e6b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M80,50 l-7,1 l5,5 z" fill="#2f9e6b" />
        <rect x="24" y="60" width="6" height="16" rx="2" fill="#4a2a14" />
      </g>
      <g transform="translate(88 88)">
        <circle r="17" fill="url(#coin-t)" stroke="#8a6416" stroke-width="1.5" />
        <circle r="12.5" fill="none" stroke="#a87920" stroke-width="1" />
        <text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#7a5410" font-family="Georgia, serif">€</text>
      </g>
    </template>
  </svg>
</template>

<script setup>
defineProps({ book: { type: Object, required: true } })
</script>

<style scoped>
.cover-svg, .cover-img { width: 100%; height: 100%; display: block; border-radius: 18px; object-fit: cover; }
.twinkle { animation: tw 2.4s ease-in-out infinite; transform-origin: 70px 21px; }
@keyframes tw { 50% { opacity: .35; transform: scale(.7); } }
</style>
