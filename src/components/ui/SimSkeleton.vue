<template>
  <section class="sim-skel glass" role="status" aria-live="polite">
    <div class="row items-center q-pa-md">
      <q-skeleton type="circle" size="22px" dark class="q-mr-sm" />
      <q-skeleton type="text" width="40%" dark />
    </div>
    <div class="stage row flex-center">
      <div class="column items-center">
        <q-spinner-orbit size="48px" color="primary" />
        <div class="text-soft q-mt-sm">{{ $t('ux.loading') }}</div>
      </div>
    </div>
    <div class="row q-gutter-sm q-pa-md justify-center">
      <q-skeleton type="QBtn" dark width="90px" /><q-skeleton type="QBtn" dark width="90px" /><q-skeleton type="QBtn" dark width="90px" />
    </div>
  </section>
</template>

<style scoped>
.sim-skel { overflow: hidden; }
.stage { margin: 0 12px; min-height: 280px; border-radius: 14px; background: rgba(255,255,255,.025); }
</style>
