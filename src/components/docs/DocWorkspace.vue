<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDocsStore } from '@/stores/docs'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import TabsBar from '@/components/ui/TabsBar.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import ToastMarkdownEditor from './ToastMarkdownEditor.vue'
import MarkdownPreview from './MarkdownPreview.vue'
import EndpointBlockCard from './EndpointBlockCard.vue'
import BlocksManager from './BlocksManager.vue'
import { exportPageToMarkdown } from '@/utils/exportMd'
import { downloadText } from '@/utils/download'

const docs = useDocsStore()
const auth = useAuthStore()
const ui = useUiStore()

const tab = ref<'edit' | 'preview' | 'blocks'>('edit')

const draft = computed(() => docs.activeDraft)
const page = computed(() => docs.activePage)
const contentSlot = computed(() => docs.contentByPageId[docs.activePageId])
const loading = computed(() => contentSlot.value?.loading ?? false)
const error = computed(() => contentSlot.value?.error ?? '')

watch(
  () => docs.activePageId,
  () => {
    tab.value = 'edit'
  }
)

const canEdit = computed(() => auth.canEdit)
const canPublish = computed(() => auth.canPublish)
const screenshotMode = computed(() => ui.screenshotMode)

function onSave() {
  if (!docs.activePageId) return
  docs.saveDraft(docs.activePageId).catch((e: any) => window.alert(e?.message ?? 'Save failed'))
}
function onPublish() {
  if (!docs.activePageId) return
  if (!confirm('Publish this page?')) return
  docs.publish(docs.activePageId).catch((e: any) => window.alert(e?.message ?? 'Publish failed'))
}
function onExport() {
  if (!page.value || !draft.value) return
  const md = exportPageToMarkdown(page.value, { pageId: page.value.id, markdown: draft.value.markdown, blocks: draft.value.blocks })
  downloadText(`${page.value.slug || page.value.id}.md`, md)
}

const statusBadgeClass = computed(() =>
  page.value?.status === 'published'
    ? 'bg-emerald-100 text-emerald-700'
    : 'bg-amber-100 text-amber-700'
)
</script>

<template>
  <div class="h-full">
    <div class="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-6 py-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <div class="text-lg font-semibold">{{ page?.title ?? 'Loading…' }}</div>
            <span v-if="page" class="rounded-full px-2 py-0.5 text-xs" :class="statusBadgeClass">
              {{ page.status }} v{{ page.version }}
            </span>
            <span v-if="docs.isDirty" class="rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">
              Unsaved
            </span>
          </div>
          <div v-if="page" class="mt-1 text-xs text-slate-500">Updated: {{ page.updatedAt }}</div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <BaseButton variant="secondary" @click="ui.toggleScreenshotMode()">
            {{ screenshotMode ? 'Exit Screenshot' : 'Screenshot mode' }}
          </BaseButton>
          <BaseButton variant="secondary" @click="onExport" :disabled="!page">Export .md</BaseButton>
          <BaseButton v-if="canEdit" variant="secondary" @click="onSave" :disabled="!docs.isDirty || loading">
            Save draft
          </BaseButton>
          <BaseButton v-if="canPublish" @click="onPublish" :disabled="loading">Publish</BaseButton>
        </div>
      </div>

      <div class="mt-3">
        <TabsBar
          v-model="tab"
          :tabs="[
            { key: 'edit', label: 'Edit' },
            { key: 'preview', label: 'Preview' },
            { key: 'blocks', label: 'API Blocks' }
          ]"
        />
      </div>
    </div>

    <div class="h-[calc(100%-0px)] px-6 py-5">
      <div v-if="loading" class="text-sm text-slate-500">Loading content…</div>
      <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {{ error }}
      </div>

      <template v-else-if="draft && page">
        <div v-if="tab === 'edit'" class="space-y-3">
          <div class="rounded-lg border border-slate-200 bg-white p-4">
            <div class="text-xs font-semibold text-slate-600">Title</div>
            <BaseInput
              :disabled="!canEdit"
              :modelValue="draft.title"
              @update:modelValue="docs.setDraftTitle(page.id, $event)"
            />
          </div>

          <div>
            <ToastMarkdownEditor
              :readOnly="!canEdit"
              :modelValue="draft.markdown"
              @update:modelValue="docs.setDraftMarkdown(page.id, $event)"
            />
          </div>
        </div>

        <div v-else-if="tab === 'blocks'">
          <BlocksManager
            :readOnly="!canEdit"
            :blocks="draft.blocks"
            @update="docs.setDraftBlocks(page.id, $event)"
          />
        </div>

        <div v-else class="space-y-4">
          <MarkdownPreview :markdown="draft.markdown" />

          <div class="space-y-3">
            <div class="text-sm font-semibold text-slate-700">Endpoints</div>
            <div v-if="draft.blocks.length === 0" class="text-sm text-slate-500">No endpoint blocks.</div>
            <EndpointBlockCard v-for="b in draft.blocks" :key="b.id" :block="b" />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
