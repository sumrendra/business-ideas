/** Reading and showing rupee amounts written the way our idea data has them. */

export interface Range {
  low: number
  high: number
}

const UNIT: Record<string, number> = { k: 1e3, l: 1e5, lakh: 1e5, lakhs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 }

/** "₹10K–60K", "₹10 Lakh–₹30 Lakh (tools)", "₹60L–1.5Cr" or "₹20,000–₹60,000" as numbers. */
export function parseRupees(text?: string): Range | null {
  if (!text) return null
  const main = text.split(/[(;]/)[0].replace(/,/g, '')
  const found = [...main.matchAll(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|l|k)?(?![a-z])/gi)]
    .slice(0, 2)
    .map((m) => ({ n: Number(m[1]), unit: m[2]?.toLowerCase() }))
  if (!found.length) return null
  const last = found[found.length - 1]
  // "₹1–8L": the first number takes the unit of the second.
  const value = (f: { n: number; unit?: string }) => f.n * (UNIT[f.unit ?? (f.n < 1000 ? last.unit ?? '' : '')] ?? 1)
  const low = value(found[0])
  const high = value(last)
  return high >= low && low > 0 ? { low, high } : null
}

/** "55–70%" or "38%" as numbers. */
export function parsePercent(text?: string): Range | null {
  const m = text?.match(/(\d+(?:\.\d+)?)\s*%?\s*(?:[–-]\s*(\d+(?:\.\d+)?))?\s*%/)
  if (!m) return null
  const low = Number(m[1])
  const high = Number(m[2] ?? m[1])
  return low > 0 && high >= low && high <= 100 ? { low, high } : null
}

/**
 * A sensible starting point inside a range, to two significant figures. Our ranges
 * often span ten times (₹5L–50L), where the plain average would sit near the top.
 */
export function middle({ low, high }: Range): number {
  const mid = Math.sqrt(low * high)
  const step = 10 ** (Math.floor(Math.log10(mid)) - 1)
  return Math.round(mid / step) * step
}

const trim = (n: number) => String(Number(n.toFixed(n < 10 ? 2 : 1)))

/** ₹45,000, ₹2.5 lakh, ₹1.2 crore. The space never breaks across lines. */
export function rupees(n: number): string {
  const sign = n < 0 ? '-' : ''
  const v = Math.abs(n)
  if (v >= 1e7) return `${sign}₹${trim(v / 1e7)}\u00a0crore`
  if (v >= 1e5) return `${sign}₹${trim(v / 1e5)}\u00a0lakh`
  return `${sign}₹${Math.round(v).toLocaleString('en-IN')}`
}

export function rupeeRange({ low, high }: Range): string {
  return low === high ? rupees(low) : `${rupees(low)} to ${rupees(high)}`
}
