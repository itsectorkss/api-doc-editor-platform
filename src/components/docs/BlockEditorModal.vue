<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { EndpointAuth, EndpointBlock, EndpointMethod, ParamRow, EndpointResponse, EndpointError } from '@/types/docs'
import ModalDialog from '@/components/ui/ModalDialog.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'

const props = defineProps<{
  open: boolean
  mode: 'create' | 'edit'
  initial?: EndpointBlock | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', block: EndpointBlock): void
}>()

type Form = EndpointBlock

const form = reactive<Form>({
  id: '',
  title: '',
  method: 'GET',
  path: '',
  auth: 'bearer',
  description: '',
  pathParams: [],
  queryParams: [],
  requestBody: undefined,
  responses: [],
  errors: [],
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    const src = props.initial
    if (src) {
      Object.assign(form, JSON.parse(JSON.stringify(src)))
    } else {
      Object.assign(form, {
        id: crypto.randomUUID(),
        title: '',
        method: 'GET',
        path: '',
        auth: 'bearer',
        description: '',
        pathParams: [],
        queryParams: [],
        requestBody: undefined,
        responses: [],
        errors: [],
      })
    }
  },
  { immediate: true }
)

const title = computed(() => (props.mode === 'create' ? 'New Endpoint Block' : 'Edit Endpoint Block'))

function addParam(target: 'pathParams' | 'queryParams') {
  ;(form[target] as ParamRow[]).push({ name: '', type: 'string', required: false, description: '', example: '' })
}
function removeParam(target: 'pathParams' | 'queryParams', idx: number) {
  ;(form[target] as ParamRow[]).splice(idx, 1)
}

function addResponse() {
  form.responses.push({ status: 200, description: '', example: '' } as EndpointResponse)
}
function removeResponse(idx: number) {
  form.responses.splice(idx, 1)
}

function addError() {
  form.errors.push({ status: 400, code: '', message: '' } as EndpointError)
}
function removeError(idx: number) {
  form.errors.splice(idx, 1)
}

function toggleRequestBody(enabled: boolean) {
  if (enabled) {
    form.requestBody = { contentType: 'application/json', schema: '', example: '' }
  } else {
    form.requestBody = undefined
  }
}

function onSave() {
  if (!form.title.trim()) return window.alert('Title is required')
  if (!form.path.trim()) return window.alert('Path is required')
  emit('save', JSON.parse(JSON.stringify(form)))
  emit('close')
}
</script>

<template>
  <ModalDialog :open="open" @close="emit('close')">
    <template #title>{{ title }}</template>

    <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div>
        <div class="text-xs font-semibold text-slate-600">Title</div>
        <BaseInput v-model="form.title" placeholder="Get user" />
      </div>

      <div>
        <div class="text-xs font-semibold text-slate-600">Method</div>
        <select
          v-model="form.method"
          class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <div class="text-xs font-semibold text-slate-600">Path</div>
        <BaseInput v-model="form.path" placeholder="/api/v1/users/{id}" />
      </div>

      <div>
        <div class="text-xs font-semibold text-slate-600">Auth</div>
        <select
          v-model="form.auth"
          class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="none">none</option>
          <option value="bearer">bearer</option>
          <option value="apiKey">apiKey</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <div class="text-xs font-semibold text-slate-600">Description</div>
        <BaseTextarea v-model="form.description" rows="3" placeholder="What this endpoint does..." />
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <div class="flex items-center justify-between">
          <div class="text-xs font-semibold text-slate-600">Path params</div>
          <BaseButton variant="secondary" size="sm" @click="addParam('pathParams')">+ Add</BaseButton>
        </div>

        <div v-for="(p, i) in form.pathParams" :key="i" class="mt-2 rounded-lg border border-slate-200 p-2">
          <div class="flex gap-2">
            <BaseInput v-model="p.name" placeholder="id" />
            <BaseInput v-model="p.type" placeholder="string" />
          </div>
          <div class="mt-2 flex items-center gap-2">
            <label class="flex items-center gap-2 text-xs text-slate-700">
              <input v-model="p.required" type="checkbox" />
              required
            </label>
            <BaseButton variant="ghost" size="sm" @click="removeParam('pathParams', i)">Remove</BaseButton>
          </div>
          <div class="mt-2 grid grid-cols-1 gap-2">
            <BaseInput v-model="p.description" placeholder="description" />
            <BaseInput v-model="p.example" placeholder="example" />
          </div>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between">
          <div class="text-xs font-semibold text-slate-600">Query params</div>
          <BaseButton variant="secondary" size="sm" @click="addParam('queryParams')">+ Add</BaseButton>
        </div>

        <div v-for="(p, i) in form.queryParams" :key="i" class="mt-2 rounded-lg border border-slate-200 p-2">
          <div class="flex gap-2">
            <BaseInput v-model="p.name" placeholder="limit" />
            <BaseInput v-model="p.type" placeholder="number" />
          </div>
          <div class="mt-2 flex items-center gap-2">
            <label class="flex items-center gap-2 text-xs text-slate-700">
              <input v-model="p.required" type="checkbox" />
              required
            </label>
            <BaseButton variant="ghost" size="sm" @click="removeParam('queryParams', i)">Remove</BaseButton>
          </div>
          <div class="mt-2 grid grid-cols-1 gap-2">
            <BaseInput v-model="p.description" placeholder="description" />
            <BaseInput v-model="p.example" placeholder="example" />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4 rounded-lg border border-slate-200 p-3">
      <div class="flex items-center justify-between">
        <div class="text-xs font-semibold text-slate-600">Request body</div>
        <label class="flex items-center gap-2 text-xs text-slate-700">
          <input type="checkbox" :checked="Boolean(form.requestBody)" @change="toggleRequestBody(($event.target as HTMLInputElement).checked)" />
          enabled
        </label>
      </div>

      <div v-if="form.requestBody" class="mt-2 grid grid-cols-1 gap-2">
        <div class="text-xs text-slate-500">Content-Type: application/json</div>
        <BaseTextarea v-model="form.requestBody.schema" rows="4" placeholder="Schema (free-form)" />
        <BaseTextarea v-model="form.requestBody.example" rows="4" placeholder="Example JSON" />
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <div class="rounded-lg border border-slate-200 p-3">
        <div class="flex items-center justify-between">
          <div class="text-xs font-semibold text-slate-600">Responses</div>
          <BaseButton variant="secondary" size="sm" @click="addResponse">+ Add</BaseButton>
        </div>

        <div v-for="(r, i) in form.responses" :key="i" class="mt-2 rounded-lg border border-slate-200 p-2">
          <div class="flex gap-2">
            <BaseInput v-model="(r.status as any)" type="number" />
            <BaseInput v-model="r.description" placeholder="description" />
          </div>
          <div class="mt-2">
            <BaseTextarea v-model="r.example" rows="4" placeholder="Example JSON (optional)" />
          </div>
          <BaseButton class="mt-2" variant="ghost" size="sm" @click="removeResponse(i)">Remove</BaseButton>
        </div>
      </div>

      <div class="rounded-lg border border-slate-200 p-3">
        <div class="flex items-center justify-between">
          <div class="text-xs font-semibold text-slate-600">Errors</div>
          <BaseButton variant="secondary" size="sm" @click="addError">+ Add</BaseButton>
        </div>

        <div v-for="(e, i) in form.errors" :key="i" class="mt-2 rounded-lg border border-slate-200 p-2">
          <div class="flex gap-2">
            <BaseInput v-model="(e.status as any)" type="number" />
            <BaseInput v-model="e.code" placeholder="CODE" />
          </div>
          <div class="mt-2 flex gap-2">
            <BaseInput v-model="e.message" placeholder="Message" />
            <BaseButton variant="ghost" size="sm" @click="removeError(i)">Remove</BaseButton>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-5 flex justify-end gap-2">
      <BaseButton variant="secondary" @click="emit('close')">Cancel</BaseButton>
      <BaseButton @click="onSave">Save</BaseButton>
    </div>
  </ModalDialog>
</template>
