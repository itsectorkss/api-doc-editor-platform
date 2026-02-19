<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import DocWorkspace from '@/components/docs/DocWorkspace.vue'
import { useDocsStore } from '@/stores/docs'

const route = useRoute()
const router = useRouter()
const docs = useDocsStore()

async function ensureLoaded(pageId: string | null) {
  if (!docs.pagesLoaded) await docs.loadPages()

  const id = pageId || docs.firstPageId
  if (!id) return
  docs.setActivePage(id)
  await docs.loadContent(id)
  if (!pageId) router.replace({ name: 'doc', params: { pageId: id } })
}

onMounted(() => {
  ensureLoaded(route.params.pageId ? String(route.params.pageId) : null)
})

watch(
  () => route.params.pageId,
  (v) => {
    ensureLoaded(v ? String(v) : null)
  }
)
</script>

<template>
  <AppShell>
    <DocWorkspace />
  </AppShell>
</template>
