import { defineStore } from 'pinia'
import type { DocPage, DocPageContent, EndpointBlock, SearchHit } from '@/types/docs'
import { docsApi } from '@/api/docsApi'
import { buildTree, type PageNode } from '@/utils/tree'

type Loadable<T> = { data: T; loading: boolean; error: string }

function nowIso() {
  return new Date().toISOString()
}

export const useDocsStore = defineStore('docs', {
  state: () => ({
    pages: [] as DocPage[],
    pagesLoaded: false,
    pagesLoading: false,
    pagesError: '',
    activePageId: '' as string,

    contentByPageId: {} as Record<string, Loadable<DocPageContent>>,
    // local edits (unsaved)
    draftTitleById: {} as Record<string, string>,
    draftMarkdownById: {} as Record<string, string>,
    draftBlocksById: {} as Record<string, EndpointBlock[]>,

    searchLoading: false,
    searchError: '',
    searchHits: [] as SearchHit[],
  }),
  getters: {
    tree(state): PageNode[] {
      return buildTree(state.pages)
    },
    firstPageId(state): string | null {
      return state.pages.length ? state.pages[0].id : null
    },
    activePage(state): DocPage | null {
      return state.pages.find((p) => p.id === state.activePageId) ?? null
    },
    activeContent(state): DocPageContent | null {
      const l = state.contentByPageId[state.activePageId]
      return l?.data ?? null
    },
    activeDraft(state): { title: string; markdown: string; blocks: EndpointBlock[] } | null {
      const pageId = state.activePageId
      const page = state.pages.find((p) => p.id === pageId)
      const content = state.contentByPageId[pageId]?.data
      if (!page || !content) return null
      return {
        title: state.draftTitleById[pageId] ?? page.title,
        markdown: state.draftMarkdownById[pageId] ?? content.markdown,
        blocks: state.draftBlocksById[pageId] ?? content.blocks,
      }
    },
    isDirty(state): boolean {
      const id = state.activePageId
      const page = state.pages.find((p) => p.id === id)
      const content = state.contentByPageId[id]?.data
      if (!page || !content) return false
      const t = state.draftTitleById[id]
      const m = state.draftMarkdownById[id]
      const b = state.draftBlocksById[id]
      return (
        (typeof t === 'string' && t !== page.title) ||
        (typeof m === 'string' && m !== content.markdown) ||
        (typeof b !== 'undefined' && JSON.stringify(b) !== JSON.stringify(content.blocks))
      )
    },
  },
  actions: {
    async loadPages() {
      this.pagesLoading = true
      this.pagesError = ''
      try {
        this.pages = await docsApi.getPages()
        this.pagesLoaded = true
      } catch (e: any) {
        this.pagesError = e?.message ?? 'Failed to load pages'
      } finally {
        this.pagesLoading = false
      }
    },

    setActivePage(id: string) {
      this.activePageId = id
    },

    async loadContent(pageId: string) {
      if (!this.contentByPageId[pageId]) {
        this.contentByPageId[pageId] = { data: { pageId, markdown: '', blocks: [] }, loading: false, error: '' }
      }
      const slot = this.contentByPageId[pageId]
      if (slot.loading) return
      slot.loading = true
      slot.error = ''
      try {
        slot.data = await docsApi.getContent(pageId)
      } catch (e: any) {
        slot.error = e?.message ?? 'Failed to load content'
      } finally {
        slot.loading = false
      }
    },

    setDraftTitle(pageId: string, title: string) {
      this.draftTitleById[pageId] = title
    },
    setDraftMarkdown(pageId: string, markdown: string) {
      this.draftMarkdownById[pageId] = markdown
    },
    setDraftBlocks(pageId: string, blocks: EndpointBlock[]) {
      this.draftBlocksById[pageId] = blocks
    },

    resetDraft(pageId: string) {
      delete this.draftTitleById[pageId]
      delete this.draftMarkdownById[pageId]
      delete this.draftBlocksById[pageId]
    },

    async saveDraft(pageId: string) {
      const page = this.pages.find((p) => p.id === pageId)
      const contentSlot = this.contentByPageId[pageId]
      if (!page || !contentSlot) return

      const title = this.draftTitleById[pageId] ?? page.title
      const markdown = this.draftMarkdownById[pageId] ?? contentSlot.data.markdown
      const blocks = this.draftBlocksById[pageId] ?? contentSlot.data.blocks

      // optimistic local update
      page.title = title
      page.status = 'draft'
      page.updatedAt = nowIso()

      const saved = await docsApi.saveContent(pageId, { pageId, markdown, blocks })
      contentSlot.data = saved
      this.resetDraft(pageId)
      // update page list (title + timestamps already updated)
    },

    async publish(pageId: string) {
      await docsApi.publish(pageId)
      // refresh pages list to get updated status/version
      await this.loadPages()
      // refresh content just in case
      await this.loadContent(pageId)
      this.resetDraft(pageId)
    },

    async search(q: string) {
      const qq = q.trim()
      if (!qq) {
        this.searchHits = []
        return
      }
      this.searchLoading = true
      this.searchError = ''
      try {
        this.searchHits = await docsApi.search(qq)
      } catch (e: any) {
        this.searchError = e?.message ?? 'Search failed'
      } finally {
        this.searchLoading = false
      }
    },

    async createPage(parentId: string | null, title: string) {
      const created = await docsApi.createPage({ parentId, title })
      this.pages.push(created)
      this.pagesLoaded = true
      return created
    },
  },
})
