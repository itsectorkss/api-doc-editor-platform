<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EndpointBlock } from '@/types/docs'
import { buildCurl } from '@/utils/curl'

const props = defineProps<{ block: EndpointBlock }>()

const curl = computed(() => buildCurl(props.block))
const copied = ref(false)

async function copyCurl() {
  try {
    await navigator.clipboard.writeText(curl.value)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 900)
  } catch {
    // fallback
    const ta = document.createElement('textarea')
    ta.value = curl.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 900)
  }
}
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex flex-wrap items-center gap-2">
      <span
        class="rounded-md px-2 py-1 text-xs font-semibold"
        :class="{
          'bg-emerald-100 text-emerald-700': block.method === 'GET',
          'bg-blue-100 text-blue-700': block.method === 'POST',
          'bg-amber-100 text-amber-800': block.method === 'PUT' || block.method === 'PATCH',
          'bg-red-100 text-red-700': block.method === 'DELETE'
        }"
      >
        {{ block.method }}
      </span>
      <code class="rounded bg-slate-100 px-2 py-1 text-xs">{{ block.path }}</code>
      <span class="text-xs text-slate-500">auth: {{ block.auth }}</span>
    </div>

    <div class="mt-2 text-sm font-semibold">{{ block.title }}</div>
    <div v-if="block.description" class="mt-1 text-sm text-slate-700">{{ block.description }}</div>

    <div v-if="block.pathParams.length || block.queryParams.length" class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
      <div v-if="block.pathParams.length">
        <div class="text-xs font-semibold text-slate-600">Path params</div>
        <table class="mt-1 w-full text-xs">
          <thead class="text-slate-500">
            <tr>
              <th class="py-1 text-left">name</th>
              <th class="py-1 text-left">type</th>
              <th class="py-1 text-left">req</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in block.pathParams" :key="p.name" class="border-t border-slate-100">
              <td class="py-1">{{ p.name }}</td>
              <td class="py-1">{{ p.type }}</td>
              <td class="py-1">{{ p.required ? 'yes' : 'no' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="block.queryParams.length">
        <div class="text-xs font-semibold text-slate-600">Query params</div>
        <table class="mt-1 w-full text-xs">
          <thead class="text-slate-500">
            <tr>
              <th class="py-1 text-left">name</th>
              <th class="py-1 text-left">type</th>
              <th class="py-1 text-left">req</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in block.queryParams" :key="p.name" class="border-t border-slate-100">
              <td class="py-1">{{ p.name }}</td>
              <td class="py-1">{{ p.type }}</td>
              <td class="py-1">{{ p.required ? 'yes' : 'no' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="block.requestBody" class="mt-3">
      <div class="text-xs font-semibold text-slate-600">Request body</div>
      <div class="mt-1 text-xs text-slate-500">Content-Type: {{ block.requestBody.contentType }}</div>
      <pre v-if="block.requestBody.example" class="mt-2 rounded-lg bg-slate-900 p-3 text-xs text-white"><code>{{ block.requestBody.example }}</code></pre>
    </div>

    <div class="mt-3">
      <div class="flex items-center justify-between">
        <div class="text-xs font-semibold text-slate-600">cURL</div>
        <button
          type="button"
          class="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
          @click="copyCurl"
        >
          {{ copied ? 'Copied' : 'Copy' }}
        </button>
      </div>
      <pre class="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-white"><code>{{ curl }}</code></pre>
      <div class="mt-1 text-[11px] text-slate-500">
        Tip: required query params are included in the example; optional params are omitted.
      </div>
    </div>

    <div v-if="block.responses.length" class="mt-3">
      <div class="text-xs font-semibold text-slate-600">Responses</div>
      <div v-for="r in block.responses" :key="r.status" class="mt-2 rounded-lg border border-slate-200 p-3">
        <div class="text-xs font-semibold">{{ r.status }} <span class="font-normal text-slate-600">{{ r.description }}</span></div>
        <pre v-if="r.example" class="mt-2 rounded bg-slate-900 p-3 text-xs text-white"><code>{{ r.example }}</code></pre>
      </div>
    </div>

    <div v-if="block.errors.length" class="mt-3">
      <div class="text-xs font-semibold text-slate-600">Errors</div>
      <ul class="mt-1 list-disc pl-5 text-xs text-slate-700">
        <li v-for="e in block.errors" :key="String(e.status) + (e.code ?? '')">
          <span class="font-semibold">{{ e.status }}</span>
          <span v-if="e.code" class="ml-1 rounded bg-slate-100 px-1">{{ e.code }}</span>
          <span class="ml-1">{{ e.message }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
