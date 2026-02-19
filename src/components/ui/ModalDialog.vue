<script setup lang="ts">
defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()
</script>

<template>
  <teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="emit('close')" />
      <div class="relative w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl h-full overflow-auto">
        <div class="mb-3 flex items-center justify-between">
          <div class="text-base font-semibold text-slate-900">
            <slot name="title">{{ title }}</slot>
          </div>
          <button class="rounded-md p-1 text-slate-500 hover:bg-slate-100" @click="emit('close')">
            ✕
          </button>
        </div>
        <slot />
      </div>
    </div>
  </teleport>
</template>
