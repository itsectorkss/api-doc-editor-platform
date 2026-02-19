<script setup lang="ts">
defineProps<{
  modelValue: string
  tabs: Array<{ key: string; label: string }>
}>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>

<template>
  <div class="inline-flex rounded-lg border border-slate-200 bg-white p-1">
    <button
      v-for="t in tabs"
      :key="t.key"
      class="rounded-md px-3 py-1.5 text-sm transition"
      :class="modelValue === t.key ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'"
      @click="emit('update:modelValue', t.key)"
    >
      {{ t.label }}
    </button>
  </div>
</template>
