import { http } from './http'
import type { DocPage, DocPageContent, SearchHit } from '@/types/docs'

export const docsApi = {
  async getPages(): Promise<DocPage[]> {
    const { data } = await http.get<DocPage[]>('/pages')
    return data
  },
  async getContent(pageId: string): Promise<DocPageContent> {
    const { data } = await http.get<DocPageContent>(`/pages/${pageId}/content`)
    return data
  },
  async saveContent(pageId: string, content: DocPageContent): Promise<DocPageContent> {
    const { data } = await http.put<DocPageContent>(`/pages/${pageId}/content`, content)
    return data
  },
  async publish(pageId: string): Promise<{ ok: true }> {
    const { data } = await http.post<{ ok: true }>(`/pages/${pageId}/publish`)
    return data
  },
  async search(q: string): Promise<SearchHit[]> {
    const { data } = await http.get<SearchHit[]>('/search', { params: { q } })
    return data
  },
  async createPage(payload: { parentId: string | null; title: string }): Promise<DocPage> {
    const { data } = await http.post<DocPage>('/pages', payload)
    return data
  },
}
