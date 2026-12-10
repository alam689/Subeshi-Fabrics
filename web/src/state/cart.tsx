import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MAX_UNITS_PER_LINE, type CartLine, type Zone } from '@sf/shared'

interface Cart {
  lines: CartLine[]
  /** Number of lines (yard lengths count as one line). */
  count: number
  coupon: string
  zone: Zone
  setCoupon: (c: string) => void
  setZone: (z: Zone) => void
  add: (line: Omit<CartLine, 'key'>) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

const Ctx = createContext<Cart | null>(null)
const KEY = 'sf.cart.v1'

interface State {
  lines: CartLine[]
  coupon: string
  zone: Zone
}

function read(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '') as State
    return { lines: s.lines ?? [], coupon: s.coupon ?? '', zone: s.zone ?? 'dhaka' }
  } catch {
    return { lines: [], coupon: '', zone: 'dhaka' }
  }
}

const clampQty = (q: number) => Math.min(MAX_UNITS_PER_LINE, Math.round(q * 2) / 2)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(read)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const add = useCallback((line: Omit<CartLine, 'key'>) => {
    // A stitched line carries its own measurements, so it never merges with another line.
    const key = line.stitch ? `${line.variantId}:s:${Date.now().toString(36)}` : line.variantId
    setState((s) => {
      const found = !line.stitch && s.lines.find((l) => l.key === key)
      const lines = found
        ? s.lines.map((l) => (l.key === key ? { ...l, qty: clampQty(l.qty + line.qty) } : l))
        : [...s.lines, { ...line, key, qty: clampQty(line.qty) }]
      return { ...s, lines }
    })
  }, [])

  const setQty = useCallback((key: string, qty: number) => {
    setState((s) => ({
      ...s,
      lines: qty <= 0 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, qty: clampQty(qty) } : l)),
    }))
  }, [])

  const value = useMemo<Cart>(
    () => ({
      lines: state.lines,
      count: state.lines.length,
      coupon: state.coupon,
      zone: state.zone,
      setCoupon: (coupon) => setState((s) => ({ ...s, coupon })),
      setZone: (zone) => setState((s) => ({ ...s, zone })),
      add,
      setQty,
      remove: (key) => setQty(key, 0),
      clear: () => setState((s) => ({ ...s, lines: [], coupon: '' })),
    }),
    [state, add, setQty],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): Cart {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCart outside CartProvider')
  return v
}
