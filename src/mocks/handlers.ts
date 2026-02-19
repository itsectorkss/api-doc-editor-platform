import { http, HttpResponse, delay } from 'msw'
import type { LoginRequest } from '@/types/auth'
import type { DocPageContent, SearchHit } from '@/types/docs'
import { getDb, setDb } from './db'

function requireAuth(request: Request) {
  const auth = request.headers.get('authorization') || ''
  if (!auth.startsWith('Bearer ')) return null
  const token = auth.slice('Bearer '.length).trim()
  const role = getDb().tokens[token]
  if (!role) return null
  return { token, role }
}

function json<T>(data: T, init?: ResponseInit) {
  return HttpResponse.json(data, { ...init, headers: { 'content-type': 'application/json' } })
}

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function isoNow() {
  return new Date().toISOString()
}

export const handlers = [
  // Auth
  http.post('/auth/login', async ({ request }) => {
    await delay(350)
    const body = (await request.json()) as LoginRequest
    const email = (body?.email ?? '').toLowerCase()

    if (!body?.password) {
      return json({ message: 'Password required' }, { status: 400 })
    }

    // very simple demo mapping:
    // viewer@example.com / any password -> viewer
    // editor@example.com / any password -> editor
    // admin@example.com / any password -> admin
    let role: 'viewer' | 'editor' | 'admin' = 'viewer'
    if (email.startsWith('editor')) role = 'editor'
    if (email.startsWith('admin')) role = 'admin'

    const token = `token-${role}`
    return json({ token, role })
  }),

  // Pages list
  http.get('/pages', async ({ request }) => {
    await delay(250)
    if (!requireAuth(request)) return json({ message: 'Unauthorized' }, { status: 401 })
    const { pages } = getDb()
    return json(pages)
  }),

  // Create page (admin only)
  http.post('/pages', async ({ request }) => {
    await delay(250)
    const auth = requireAuth(request)
    if (!auth) return json({ message: 'Unauthorized' }, { status: 401 })
    if (auth.role !== 'admin') return json({ message: 'Forbidden' }, { status: 403 })

    const body = (await request.json()) as { parentId: string | null; title: string }
    if (!body?.title?.trim()) return json({ message: 'Title required' }, { status: 400 })

    const db = getDb()
    const id = crypto.randomUUID()
    const slug = slugify(body.title)
    const page = {
      id,
      parentId: body.parentId ?? null,
      title: body.title.trim(),
      slug,
      status: 'draft' as const,
      version: 1,
      updatedAt: isoNow(),
    }
    db.pages.push(page)
    db.contentById[id] = { pageId: id, markdown: `# ${page.title}\n\nNew page...`, blocks: [] }
    setDb(db)
    return json(page, { status: 201 })
  }),

  // Get content
  http.get('/pages/:id/content', async ({ request, params }) => {
    await delay(250)
    if (!requireAuth(request)) return json({ message: 'Unauthorized' }, { status: 401 })
    const id = String(params.id)
    const db = getDb()
    const c = db.contentById[id]
    if (!c) return json({ message: 'Not found' }, { status: 404 })
    return json(c)
  }),

  // Save draft (editor/admin)
  http.put('/pages/:id/content', async ({ request, params }) => {
    await delay(350)
    const auth = requireAuth(request)
    if (!auth) return json({ message: 'Unauthorized' }, { status: 401 })
    if (auth.role === 'viewer') return json({ message: 'Forbidden' }, { status: 403 })

    const id = String(params.id)
    const db = getDb()
    const page = db.pages.find((p) => p.id === id)
    if (!page) return json({ message: 'Not found' }, { status: 404 })

    const body = (await request.json()) as DocPageContent
    if (!body || body.pageId !== id) return json({ message: 'Bad payload' }, { status: 400 })

    db.contentById[id] = { ...body, blocks: body.blocks ?? [] }
    page.status = 'draft'
    page.updatedAt = isoNow()
    setDb(db)
    return json(db.contentById[id])
  }),

  // Publish (admin only)
  http.post('/pages/:id/publish', async ({ request, params }) => {
    await delay(350)
    const auth = requireAuth(request)
    if (!auth) return json({ message: 'Unauthorized' }, { status: 401 })
    if (auth.role !== 'admin') return json({ message: 'Forbidden' }, { status: 403 })

    const id = String(params.id)
    const db = getDb()
    const page = db.pages.find((p) => p.id === id)
    if (!page) return json({ message: 'Not found' }, { status: 404 })

    page.status = 'published'
    page.version += 1
    page.updatedAt = isoNow()
    setDb(db)
    return json({ ok: true as const })
  }),

  // Search
  http.get('/search', async ({ request }) => {
    await delay(250)
    if (!requireAuth(request)) return json({ message: 'Unauthorized' }, { status: 401 })

    const url = new URL(request.url)
    const q = (url.searchParams.get('q') ?? '').toLowerCase().trim()
    const db = getDb()
    if (!q) return json([] satisfies SearchHit[])
    const hits: SearchHit[] = db.pages
      .filter((p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q))
      .slice(0, 20)
      .map((p) => ({ id: p.id, title: p.title, slug: p.slug }))
    return json(hits)
  }),
]
