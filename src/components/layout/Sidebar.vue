<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDocsStore } from '@/stores/docs'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SidebarTree from '@/components/docs/SidebarTree.vue'
import { debounce } from '@/utils/debounce'
import { useRouter, useRoute } from 'vue-router'

const docs = useDocsStore()
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const q = ref('')
const debounced = debounce((val: string) => docs.search(val), 300)
watch(q, (v) => debounced(v))

const canCreate = computed(() => auth.isAdmin)

async function onNewPage() {
  const title = window.prompt('New page title')
  if (!title) return
  const parentId = docs.activePage?.parentId ?? null
  try {
    const created = await docs.createPage(parentId, title)
    await docs.loadContent(created.id)
    router.push({ name: 'doc', params: { pageId: created.id } })
  } catch (e: any) {
    window.alert(e?.message ?? 'Failed to create')
  }
}

const showSearchResults = computed(() => q.value.trim().length > 0)

function goTo(id: string) {
  router.push({ name: 'doc', params: { pageId: id } })
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="border-b border-slate-200 p-3">
      <div class="mb-2 flex items-center justify-between">
        <div class="text-sm font-semibold">Docs</div>
        <div class="text-xs text-slate-500">role: {{ auth.role }}</div>
      </div>

      <BaseInput v-model="q" placeholder="Search pages..." />
      <div class="mt-2 flex gap-2">
        <BaseButton variant="secondary" size="sm" @click="router.push({ name: 'doc', params: { pageId: docs.firstPageId } })">
          Home
        </BaseButton>
        <BaseButton v-if="canCreate" size="sm" @click="onNewPage">+ New page</BaseButton>
      </div>

      <div v-if="docs.searchError" class="mt-2 text-xs text-red-600">
        {{ docs.searchError }}
      </div>

      <div v-if="showSearchResults" class="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2">
        <div class="mb-1 text-xs font-semibold text-slate-600">Results</div>
        <div v-if="docs.searchLoading" class="text-xs text-slate-500">Searching…</div>
        <div v-else-if="docs.searchHits.length === 0" class="text-xs text-slate-500">No matches</div>
        <button
          v-for="h in docs.searchHits"
          :key="h.id"
          class="block w-full rounded-md px-2 py-1 text-left text-sm hover:bg-white"
          @click="goTo(h.id)"
        >
          <div class="font-medium">{{ h.title }}</div>
          <div class="text-xs text-slate-500">{{ h.slug }}</div>
        </button>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-auto p-3">
      <div v-if="docs.pagesLoading" class="text-sm text-slate-500">Loading…</div>
      <div v-else-if="docs.pagesError" class="text-sm text-red-600">{{ docs.pagesError }}</div>
      <SidebarTree v-else :nodes="docs.tree" :active-id="String(route.params.pageId ?? docs.activePageId)" />
    </div>

    <div class="border-t border-slate-200 p-3">
      <BaseButton variant="ghost" class="w-full" @click="auth.logout(); router.push({ name: 'login' })">
        Logout
      </BaseButton>
    </div>
  </div>
</template>
