import { createSeedDb, type Db } from './seed'

const STORAGE_KEY = 'api-doc-editor.db.v1'

function safeParse(json: string | null): Db | null {
  if (!json) return null
  try {
    return JSON.parse(json) as Db
  } catch {
    return null
  }
}

function persistDb(next: Db) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

function loadDb(): Db {
  // MSW runs in the browser, so localStorage is available.
  // Still guard it to avoid runtime issues in non-browser contexts.
  try {
    const fromStorage = safeParse(window.localStorage.getItem(STORAGE_KEY))
    if (fromStorage?.pages?.length && fromStorage?.contentById) return fromStorage
  } catch {
    // ignore
  }
  const seed = createSeedDb()
  persistDb(seed)
  return seed
}

let db: Db = loadDb()

export function getDb() {
  return db
}

export function setDb(next: Db) {
  db = next
  persistDb(db)
}

export function resetDb() {
  db = createSeedDb()
  persistDb(db)
}

export function clearPersistedDb() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
