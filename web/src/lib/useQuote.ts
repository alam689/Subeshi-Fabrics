import { useEffect, useState } from 'react'
import type { CartLine, Quote, Zone } from '@sf/shared'
import { api } from '../api'

/** Price the bag on the backend whenever the lines, zone or coupon change. */
export function useQuote(lines: CartLine[], zone: Zone, coupon: string) {
  const [quote, setQuote] = useState<Quote>()
  const key = JSON.stringify([lines, zone, coupon])
  useEffect(() => {
    let live = true
    api.quote(lines, zone, coupon).then((q) => live && setQuote(q))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return quote
}
