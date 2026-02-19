<script setup lang="ts">
import Sidebar from './Sidebar.vue'
import { useUiStore } from '@/stores/ui'
import { computed, watchEffect } from 'vue'

const ui = useUiStore()
const screenshot = computed(() => ui.screenshotMode)

watchEffect(() => {
  const cls = 'screenshot-mode'
  if (screenshot.value) document.documentElement.classList.add(cls)
  else document.documentElement.classList.remove(cls)
})
</script>

<template>
  <div class="h-full w-full bg-slate-50 text-slate-900">
    <div class="flex h-full">
      <aside v-if="!screenshot" class="w-80 shrink-0 border-r border-slate-200 bg-white">
        <Sidebar />
      </aside>
      <main
        class="min-w-0 flex-1"
        :class="screenshot ? 'mx-auto max-w-5xl bg-slate-50 px-4 py-6' : ''"
      >
        <slot />
      </main>
    </div>
  </div>
</template>
