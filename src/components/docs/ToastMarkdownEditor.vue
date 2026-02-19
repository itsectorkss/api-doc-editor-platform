<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Editor from '@toast-ui/editor'

const props = defineProps<{
  modelValue: string
  readOnly?: boolean
  height?: string
}>()

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const hostEl = ref<HTMLDivElement | null>(null)
let editor: Editor | null = null

onMounted(() => {
  if (!hostEl.value) return
  editor = new Editor({
    el: hostEl.value,
    height: props.height ?? '520px',
    initialEditType: 'markdown',
    previewStyle: 'tab',
    usageStatistics: false,
    initialValue: props.modelValue ?? '',
    autofocus: false,
  })
  editor.on('change', () => {
    emit('update:modelValue', editor?.getMarkdown() ?? '')
  })
  if (props.readOnly) editor.setReadOnly(true)
})

watch(
  () => props.modelValue,
  (v) => {
    if (!editor) return
    // prevent cursor jump on our own change events
    const current = editor.getMarkdown()
    if (current !== v) editor.setMarkdown(v ?? '', false)
  }
)

watch(
  () => props.readOnly,
  (ro) => {
    if (!editor) return
    editor.setReadOnly(Boolean(ro))
  }
)

onBeforeUnmount(() => {
  editor?.destroy()
  editor = null
})
</script>

<template>
  <div class="rounded-lg border border-slate-200 bg-white">
    <div ref="hostEl" />
  </div>
</template>
