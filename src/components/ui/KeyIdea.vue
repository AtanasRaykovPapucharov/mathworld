<template>
  <div class="key-idea glass q-pa-lg">
    <div class="row items-center no-wrap q-gutter-sm q-mb-sm">
      <q-icon name="lightbulb" color="primary" size="26px" />
      <div class="text-overline text-gold col">{{ $t('ui.keyIdea') }}</div>
      <SpeakButton :id="`idea-${title}`" :text="[title, essence || '', text].filter(Boolean)" />
    </div>
    <h3 class="q-mb-sm">{{ title }}</h3>
    <div v-if="essence" class="essence q-mb-md">
      <div class="essence-t"><q-icon name="star" size="18px" class="q-mr-xs" />{{ $t('essence.title') }}</div>
      <p class="q-mb-none">{{ essence }}</p>
    </div>
    <p class="text-soft q-mb-md">{{ text }}</p>
    <div class="formula-box"><MathFormula :text="formula" :chem="chem || undefined" class="kf" /></div>
    <p v-if="why" class="why q-mt-md q-mb-none"><q-icon name="psychology" class="q-mr-xs" />{{ why }}</p>
  </div>
</template>

<script setup>
import SpeakButton from './SpeakButton.vue'
import MathFormula from './MathFormula.vue'
defineProps({ title: String, text: String, formula: String, why: String, essence: String, chem: Boolean })
</script>

<style scoped>
.formula-box { display: block; text-align: center; padding: 14px 16px; border-radius: 12px; background: rgba(245,196,81,.07); border: 1px dashed rgba(245,196,81,.35); overflow-x: auto; }
.formula-box .kf { display: inline-block; max-width: 100%; color: var(--gold-hi, #ffe7a3); font-size: 1.25rem; }
.essence { padding: 12px 14px; border-radius: 12px; background: linear-gradient(135deg, rgba(91,227,155,.12), rgba(98,182,255,.08)); border: 1px solid rgba(91,227,155,.35); }
.essence-t { display: flex; align-items: center; font-weight: 800; color: #5be39b; font-size: .82rem; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 4px; }
.essence p { color: var(--ink); line-height: 1.55; font-size: 1rem; }
.why { font-size: .95rem; color: var(--ink-soft); border-left: 3px solid var(--violet); padding-left: 12px; }
</style>
