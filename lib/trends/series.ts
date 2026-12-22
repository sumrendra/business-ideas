// Google Trends returns weekly points for 1 to 5 year ranges, so a point's
// position has to be converted using the length of the range, never as "one
// point = one month".

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_MS = 30 * 24 * 60 * 60 * 1000

/** "Mon YYYY" for each of `n` evenly spaced points ending at `endTs`. */
export function pointLabels(n: number, months: number, endTs: number): string[] {
  const step = n > 1 ? (months * MONTH_MS) / (n - 1) : 0
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(endTs - (n - 1 - i) * step)
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
  })
}

const avg = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0)

/**
 * Average of the latest quarter against the same quarter a year earlier.
 * For a 1-year range the earliest quarter is the closest available match.
 */
export function yearChange(values: number[], years: number): number | null {
  const perYear = Math.round(values.length / years)
  const quarter = Math.max(1, Math.round(perYear / 4))
  if (values.length < quarter * 2) return null
  const end = Math.max(quarter, values.length - perYear)
  const before = avg(values.slice(end - quarter, end))
  if (before <= 0) return null
  return Math.round(((avg(values.slice(-quarter)) - before) / before) * 100)
}

/** Indexes of `count` evenly spaced axis labels, first and last included. */
export function axisTicks(n: number, count = 5): number[] {
  if (n <= count) return Array.from({ length: n }, (_, i) => i)
  return Array.from({ length: count }, (_, k) => Math.round((k * (n - 1)) / (count - 1)))
}
