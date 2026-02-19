<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ModalDialog from '@/components/ui/ModalDialog.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import type { EndpointBlock } from '@/types/docs'
import { listOpenApiChoices, makeBlockFromOpenApi, type OpenApiChoice } from '@/utils/openapi'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'import', block: EndpointBlock): void
}>()

const fileName = ref('')
const rawJson = ref<any>(null)
const choices = ref<OpenApiChoice[]>([])
const selected = ref<string>('')

async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  fileName.value = f.name
  const txt = await f.text()
  try {
    rawJson.value = JSON.parse(txt)
  } catch {
    rawJson.value = null
    choices.value = []
    return window.alert('Invalid JSON')
  }
  choices.value = listOpenApiChoices(rawJson.value)
  selected.value = choices.value[0]?.id ?? ''
}

const selectedChoice = computed(() => choices.value.find((c) => c.id === selected.value) ?? null)

function onImport() {
  if (!rawJson.value || !selectedChoice.value) return
  const b = makeBlockFromOpenApi(rawJson.value, selectedChoice.value)
  if (!b) return window.alert('Could not create block from OpenAPI selection')
  emit('import', b)
  emit('close')
}
</script>

<template>
  <ModalDialog :open="open" title="Import OpenAPI JSON" @close="emit('close')">
    <div class="space-y-3">
      <div class="text-sm text-slate-700">
        Upload an OpenAPI JSON file, pick a path+method, and create an Endpoint Block.
      </div>

      <input type="file" accept="application/json" @change="onFile" />

      <div v-if="fileName" class="text-xs text-slate-500">Loaded: {{ fileName }}</div>

      <div v-if="choices.length" class="space-y-2">
        <div class="text-xs font-semibold text-slate-600">Select operation</div>
        <select v-model="selected" class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
          <option v-for="c in choices" :key="c.id" :value="c.id">
            {{ c.method }} {{ c.path }} — {{ c.summary ?? '' }}
          </option>
        </select>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <BaseButton variant="secondary" @click="emit('close')">Cancel</BaseButton>
        <BaseButton :disabled="!selectedChoice" @click="onImport">Import</BaseButton>
      </div>
    </div>
  </ModalDialog>
</template>
