/**
 * Where the browser-only demo keeps its state: the database is one localStorage document and
 * sessions are localStorage keys. A future API server will not use this; it will have its own
 * tables and run the shared rules from rules.ts.
 */
import type { Db } from './db'
import { ApiError } from './types'

export interface DbStore {
  load(): Db | null
  save(db: Db): void
  reset(): void
}

export interface SessionStore {
  get(key: string): string | null
  set(key: string, value: string): void
  remove(key: string): void
}

const DB_KEY = 'sf.mockdb.v1'

const browserDb: DbStore = {
  load() {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as Db
    } catch {
      return null
    }
  },
  save(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch (e) {
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        throw new ApiError('STORAGE_FULL', 'Browser storage is full.')
      }
      throw e
    }
  },
  reset() {
    localStorage.removeItem(DB_KEY)
  },
}

const browserSessions: SessionStore = {
  get: (k) => localStorage.getItem(k),
  set: (k, v) => localStorage.setItem(k, v),
  remove: (k) => localStorage.removeItem(k),
}

export const runtime = {
  db: browserDb,
  sessions: browserSessions,
  /** Simulated network delay for the in-browser demo. */
  latency: true,
}

export function configureRuntime(opts: Partial<typeof runtime>) {
  Object.assign(runtime, opts)
}
