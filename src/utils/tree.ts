import type { DocPage } from '@/types/docs'

export type PageNode = DocPage & { children: PageNode[] }

export function buildTree(pages: DocPage[]): PageNode[] {
  const byId = new Map<string, PageNode>()
  pages.forEach((p) => byId.set(p.id, { ...p, children: [] }))

  const roots: PageNode[] = []
  byId.forEach((node) => {
    if (!node.parentId) {
      roots.push(node)
      return
    }
    const parent = byId.get(node.parentId)
    if (parent) parent.children.push(node)
    else roots.push(node)
  })

  const sortRec = (n: PageNode) => {
    n.children.sort((a, b) => a.title.localeCompare(b.title))
    n.children.forEach(sortRec)
  }
  roots.sort((a, b) => a.title.localeCompare(b.title))
  roots.forEach(sortRec)
  return roots
}
