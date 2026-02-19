<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EndpointBlock } from '@/types/docs'
import BaseButton from '@/components/ui/BaseButton.vue'
import BlockEditorModal from './BlockEditorModal.vue'
import OpenApiImport from './OpenApiImport.vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{
  blocks: EndpointBlock[]
  readOnly?: boolean
}>()

const emit = defineEmits<{ (e: 'update', blocks: EndpointBlock[]): void }>()

const auth = useAuthStore()
const canEdit = computed(() => auth.canEdit && !props.readOnly)

const modalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const modalInitial = ref<EndpointBlock | null>(null)

const openApiOpen = ref(false)

function openCreate() {
  modalMode.value = 'create'
  modalInitial.value = null
  modalOpen.value = true
}
function openEdit(b: EndpointBlock) {
  modalMode.value = 'edit'
  modalInitial.value = b
  modalOpen.value = true
}
function onSave(b: EndpointBlock) {
  const idx = props.blocks.findIndex((x) => x.id === b.id)
  const next = [...props.blocks]
  if (idx >= 0) next[idx] = b
  else next.push(b)
  emit('update', next)
}
function remove(id: string) {
  if (!confirm('Delete this block?')) return
  emit('update', props.blocks.filter((b) => b.id !== id))
}
function addImported(b: EndpointBlock) {
  emit('update', [...props.blocks, b])
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="text-sm font-semibold">Endpoint blocks</div>
      <div class="flex gap-2">
        <BaseButton v-if="canEdit" variant="secondary" @click="openApiOpen = true">Import OpenAPI</BaseButton>
        <BaseButton v-if="canEdit" @click="openCreate">+ Add block</BaseButton>
      </div>
    </div>

    <div v-if="blocks.length === 0" class="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
      No blocks yet. Add one to document an endpoint.
    </div>

    <div class="grid grid-cols-1 gap-3">
      <div v-for="b in blocks" :key="b.id" class="rounded-xl border border-slate-200 bg-white p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="rounded bg-slate-100 px-2 py-1 text-xs font-semibold">{{ b.method }}</span>
              <code class="truncate rounded bg-slate-50 px-2 py-1 text-xs">{{ b.path }}</code>
            </div>
            <div class="mt-1 text-sm font-semibold">{{ b.title }}</div>
            <div class="text-xs text-slate-600">{{ b.description }}</div>
          </div>

          <div v-if="canEdit" class="flex gap-2">
            <BaseButton variant="secondary" size="sm" @click="openEdit(b)">Edit</BaseButton>
            <BaseButton variant="danger" size="sm" @click="remove(b.id)">Delete</BaseButton>
          </div>
        </div>
      </div>
    </div>

    <BlockEditorModal
      :open="modalOpen"
      :mode="modalMode"
      :initial="modalInitial"
      @close="modalOpen = false"
      @save="onSave"
    />

    <OpenApiImport :open="openApiOpen" @close="openApiOpen = false" @import="addImported" />
  </div>
</template>
