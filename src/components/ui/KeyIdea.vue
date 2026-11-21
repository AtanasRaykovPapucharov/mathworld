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
    <!-- „Как се стига до формулата“: стъпките се появяват една по една -->
    <template v-if="steps.length">
      <q-btn v-if="shown === 0" flat rounded no-caps color="accent" icon="stairs" class="q-mt-md" :label="$t('deriveUi.btn')" @click="shown = 1" />
      <div v-else class="derive q-mt-md">
        <div class="text-overline text-accent row items-center no-wrap">
          <q-icon name="stairs" class="q-mr-xs" /><span class="col">{{ $t('deriveUi.title') }}</span>
          <q-btn flat dense round size="sm" icon="close" color="grey-5" @click="shown = 0"><q-tooltip>{{ $t('deriveUi.hide') }}</q-tooltip></q-btn>
        </div>
        <TransitionGroup name="dstep" tag="ol" class="dsteps">
          <li v-for="(s, i) in steps.slice(0, shown)" :key="i">
            <p class="q-mb-xs">{{ s.t }}</p>
            <div class="dform"><MathFormula :text="s.f" /></div>
          </li>
        </TransitionGroup>
        <div class="row q-gutter-sm q-mt-sm">
          <q-btn v-if="shown < steps.length" unelevated rounded no-caps dense color="accent" text-color="dark" icon-right="arrow_downward" class="q-px-md" :label="$t('deriveUi.next', { n: shown + 1, m: steps.length })" @click="shown++" />
          <template v-else>
            <span class="text-positive text-weight-bold row items-center"><q-icon name="check_circle" class="q-mr-xs" />{{ $t('deriveUi.done') }}</span>
            <q-btn flat rounded no-caps dense color="grey-5" icon="replay" :label="$t('deriveUi.again')" @click="shown = 1" />
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import SpeakButton from './SpeakButton.vue'
import MathFormula from './MathFormula.vue'
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
const props = defineProps({ title: String, text: String, formula: String, why: String, essence: String, chem: Boolean, derive: String })
const { tm, rt } = useI18n()
const steps = computed(() => { if (!props.derive) return []; const a = tm(`derive.${props.derive}`); return Array.isArray(a) ? a.map(s => ({ t: rt(s.t), f: rt(s.f) })) : [] })
const shown = ref(0)
watch(() => props.derive, () => { shown.value = 0 })
</script>

<style scoped>
.formula-box { display: block; text-align: center; padding: 14px 16px; border-radius: 12px; background: rgba(245,196,81,.07); border: 1px dashed rgba(245,196,81,.35); overflow-x: auto; }
.formula-box .kf { display: inline-block; max-width: 100%; }
.formula-box .kf.multi { display: inline-flex; justify-content: center; }
.formula-box .kf { color: var(--gold-hi, #ffe7a3); font-size: 1.25rem; }
.essence { padding: 12px 14px; border-radius: 12px; background: linear-gradient(135deg, rgba(91,227,155,.12), rgba(98,182,255,.08)); border: 1px solid rgba(91,227,155,.35); }
.essence-t { display: flex; align-items: center; font-weight: 800; color: #5be39b; font-size: .82rem; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 4px; }
.essence p { color: var(--ink); line-height: 1.55; font-size: 1rem; }
.derive { padding: 12px 14px; border-radius: 12px; background: rgba(61,214,198,.07); border: 1px solid rgba(61,214,198,.3); }
.dsteps { margin: 0; padding-left: 1.4em; }
.dsteps li { margin-bottom: 10px; }
.dsteps li::marker { color: var(--teal); font-weight: 800; }
.dsteps p { color: var(--ink-soft); }
.dform { overflow-x: auto; color: var(--ink); font-size: 1.08rem; }
.dstep-enter-active { transition: opacity .45s var(--ease-out), transform .45s var(--ease-out); }
.dstep-enter-from { opacity: 0; transform: translateY(-8px); }
.why { font-size: .95rem; color: var(--ink-soft); border-left: 3px solid var(--violet); padding-left: 12px; }
</style>
