<template>
  <!-- „Запиши в дневника“: съхранява текущото измерване (или опит вкъщи) с бележка -->
  <q-btn v-bind="$attrs" :outline="!flat" :flat="flat" rounded no-caps :dense="dense" color="gold" icon="edit_note" :label="label || $t('nb.save')" @click.stop="openIt" />
  <q-dialog v-model="shown">
    <q-card class="nb-card">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <q-icon name="menu_book" color="gold" size="22px" class="q-mr-sm" />
        <div class="text-h6 text-weight-bold col">{{ $t('nb.title') }}</div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>
      <q-card-section>
        <div class="text-overline text-accent">{{ srcLabel }}</div>
        <table v-if="snap" class="nb-table">
          <tr v-for="(v, k) in snap" :key="k"><td>{{ fieldLabel(k) }}</td><td><b>{{ fmt(v) }}</b></td></tr>
        </table>
        <div v-else-if="kind === 'sensor'" class="text-faint q-mb-sm">{{ $t('nb.noData') }}</div>
        <q-input v-model="note" outlined autogrow :label="$t('nb.note')" class="q-mt-md" maxlength="400" counter />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat rounded no-caps color="grey-5" :label="$t('ui.cancel')" v-close-popup />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="save" :label="$t('nb.saveBtn')" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Notify } from 'quasar'
import { useNotebook } from 'stores/notebook'
import { useSettings } from 'stores/settings'
import { nbField, nbFmt, nbSrcLabel } from 'src/composables/notebook'

defineOptions({ inheritAttrs: false })
// reading: функция, която връща текущото измерване (обект с числа) или null
const props = defineProps({ kind: { type: String, default: 'sensor' }, src: { type: String, required: true }, reading: { type: Function, default: null }, label: String, flat: Boolean, dense: Boolean })
const { t, te } = useI18n(); const nb = useNotebook(); const settings = useSettings()
const shown = ref(false); const note = ref(''); const snap = ref(null)
const srcLabel = computed(() => nbSrcLabel(t, te, props.kind, props.src))
const fieldLabel = k => nbField(t, te, k)
const fmt = v => nbFmt(v)
function openIt () { snap.value = props.reading ? props.reading() : null; note.value = ''; shown.value = true }
function save () {
  const bonus = nb.add({ kind: props.kind, src: props.src, data: snap.value, note: note.value.trim() })
  shown.value = false
  if (!settings.lesson) Notify.create({ message: bonus ? t('nb.savedBonus', { n: bonus }) : t('nb.saved'), icon: 'menu_book', color: 'dark', textColor: 'white', timeout: 2200, actions: [{ label: t('nb.open'), color: 'gold', handler: () => { location.hash = '#/notebook' } }] })
}
</script>

<style scoped>
.nb-card { width: min(440px, 94vw); background: #1b1f48; }
.nb-table { width: 100%; border-collapse: collapse; }
.nb-table td { padding: 4px 6px; border-bottom: 1px solid var(--line); }
.nb-table td:last-child { text-align: right; font-variant-numeric: tabular-nums; }
</style>
