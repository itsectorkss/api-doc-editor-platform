<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const email = ref('admin@example.com')
const password = ref('demo')

async function onSubmit() {
  try {
    await auth.login(email.value, password.value)
    router.push({ name: 'docsIndex' })
  } catch {
    // error already set
  }
}
</script>

<template>
  <div class="flex min-h-full items-center justify-center bg-slate-50 p-6">
    <div class="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="text-xl font-semibold">Login</div>
      <div class="mt-1 text-sm text-slate-600">Use one of demo users below.</div>

      <form class="mt-5 space-y-3" @submit.prevent="onSubmit">
        <div>
          <div class="text-xs font-semibold text-slate-600">Email</div>
          <BaseInput v-model="email" placeholder="admin@example.com" />
        </div>

        <div>
          <div class="text-xs font-semibold text-slate-600">Password</div>
          <BaseInput v-model="password" type="password" placeholder="any" />
        </div>

        <div v-if="auth.error" class="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {{ auth.error }}
        </div>

        <BaseButton class="w-full" :disabled="auth.loading" type="submit">
          {{ auth.loading ? 'Signing in…' : 'Sign in' }}
        </BaseButton>
      </form>

      <div class="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
        <div class="font-semibold">Demo users</div>
        <ul class="mt-2 list-disc space-y-1 pl-5">
          <li><span class="font-semibold">viewer@example.com</span> — viewer (read only)</li>
          <li><span class="font-semibold">editor@example.com</span> — editor (save drafts)</li>
          <li><span class="font-semibold">admin@example.com</span> — admin (publish + new pages)</li>
        </ul>
        <div class="mt-2 text-slate-500">Password: any non-empty value</div>
      </div>
    </div>
  </div>
</template>
