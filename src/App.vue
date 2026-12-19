<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

// Махаме началния екран за зареждане (от index.html), щом първата страница е готова
const router = useRouter()
onMounted(() => {
  router.isReady().finally(() => {
    const el = document.getElementById('atlas-splash')
    if (!el) return
    requestAnimationFrame(() => {
      el.classList.add('gone')
      setTimeout(() => el.remove(), 450)
    })
  })
})
</script>
