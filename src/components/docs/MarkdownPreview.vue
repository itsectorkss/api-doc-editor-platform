<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'

const props = defineProps<{ markdown: string }>()

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
})

const html = computed(() => md.render(props.markdown ?? ''))
</script>

<template>
  <div class="prose prose-slate max-w-none rounded-lg border border-slate-200 bg-white p-4">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-html="html" />
  </div>
</template>

<style scoped>
/* small "prose" replacement if tailwind typography isn't installed */
.prose :deep(h1) { font-size: 1.5rem; font-weight: 700; margin: 1rem 0; }
.prose :deep(h2) { font-size: 1.25rem; font-weight: 700; margin: 1rem 0; }
.prose :deep(p) { margin: 0.5rem 0; }
.prose :deep(ul) { padding-left: 1.25rem; list-style: disc; }
.prose :deep(code) { background: #f1f5f9; padding: 0.1rem 0.25rem; border-radius: 0.25rem; }
.prose :deep(pre) { background: #0b1220; color: white; padding: 0.75rem; border-radius: 0.5rem; overflow:auto; }
</style>
