/**
 * Calls an API server instead of running the business logic in the browser. Each method of
 * customerApi/adminApi becomes POST <base>/<scope>/<method> with the arguments as a JSON array,
 * so pages keep calling the same functions. Not used until the backend exists (VITE_API_URL).
 */
import { ApiError } from './types'

const TOKEN_KEY = { customer: 'sf.token.customer', admin: 'sf.token.admin' } as const

function header(name: string, value: string | null) {
  return value ? { [name]: value } : {}
}

function keepToken(res: Response, scope: keyof typeof TOKEN_KEY) {
  const v = res.headers.get(`X-Set-${scope === 'customer' ? 'Customer' : 'Admin'}-Token`)
  if (v === null) return
  if (v) localStorage.setItem(TOKEN_KEY[scope], v)
  else localStorage.removeItem(TOKEN_KEY[scope])
}

export function remoteApi<T extends object>(base: string, scope: 'customer' | 'admin'): T {
  return new Proxy({} as T, {
    get(_, method) {
      if (typeof method !== 'string' || method === 'then') return undefined
      return async (...args: unknown[]) => {
        let res: Response
        try {
          res = await fetch(`${base}/${scope}/${method}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...header('X-Customer-Token', localStorage.getItem(TOKEN_KEY.customer)),
              ...header('X-Admin-Token', localStorage.getItem(TOKEN_KEY.admin)),
            },
            body: JSON.stringify(args),
          })
        } catch {
          throw new ApiError('OFFLINE', 'Cannot reach the server. Check that the API is running.')
        }
        keepToken(res, 'customer')
        keepToken(res, 'admin')
        const body = (await res.json().catch(() => null)) as { result?: unknown; error?: { code: string; message: string } } | null
        if (!res.ok || !body) throw new ApiError(body?.error?.code ?? 'SERVER', body?.error?.message ?? `Server error (${res.status}).`)
        return body.result
      }
    },
  })
}
