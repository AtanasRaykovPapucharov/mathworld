<template>
  <section class="glass q-pa-xl column items-center text-center">
    <q-icon name="cloud_off" size="44px" color="grey-6" />
    <p class="text-soft q-mt-md">{{ $t('ux.failed') }}</p>
    <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="refresh" :label="$t('ux.retry')" @click="reload" />
  </section>
</template>

<script setup>
// при грешка в мрежата (напр. нова версия на сайта) — презареждаме страницата
const reload = () => window.location.reload()
</script>
