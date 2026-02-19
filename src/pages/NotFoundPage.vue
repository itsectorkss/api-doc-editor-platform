<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="flex min-h-full items-center justify-center bg-slate-50 p-6">
    <div class="rounded-xl border border-slate-200 bg-white p-6">
      <div class="text-xl font-semibold">404</div>
      <div class="mt-1 text-sm text-slate-600">Page not found.</div>
      <div class="mt-4">
        <BaseButton @click="router.push({ name: 'docsIndex' })">Go to docs</BaseButton>
      </div>
    </div>
  </div>
</template>
