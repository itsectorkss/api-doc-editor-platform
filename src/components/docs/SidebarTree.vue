<script setup lang="ts">
import type { PageNode } from '@/utils/tree'
import { useRouter } from 'vue-router'

defineProps<{ nodes: PageNode[]; activeId: string }>()

const router = useRouter()

function goTo(id: string) {
  router.push({ name: 'doc', params: { pageId: id } })
}
</script>

<template>
  <ul class="space-y-1">
    <li v-for="n in nodes" :key="n.id">
      <button
        class="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-100"
        :class="activeId === n.id ? 'bg-slate-900 text-white hover:bg-slate-900' : 'text-slate-800'"
        @click="goTo(n.id)"
      >
        <span class="truncate">{{ n.title }}</span>
        <span
          class="ml-2 rounded-full px-2 py-0.5 text-[10px]"
          :class="n.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
        >
          {{ n.status }}
        </span>
      </button>

      <div v-if="n.children.length" class="ml-3 border-l border-slate-200 pl-2">
        <SidebarTree :nodes="n.children" :active-id="activeId" />
      </div>
    </li>
  </ul>
</template>
