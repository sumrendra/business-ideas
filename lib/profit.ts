/** The sums behind the profit calculator on idea pages. Amounts are rupees a month. */

export type ProfitInput = {
  setup: number | null
  rent: number | null
  bills: number | null
} & (
  | { kind: 'sales'; sales: number | null; marginPercent: number | null }
  | { kind: 'units'; price: number | null; units: number | null; unitCost: number | null }
)

export interface ProfitResult {
  sales: number
  /** What sales leave after materials and other direct costs. */
  afterDirect: number
  /** Null until both rent and bills are filled in. */
  fixed: number | null
  profit: number | null
  /** Sales that exactly cover fixed costs. Null when no level of sales can. */
  salesToCover: number | null
  unitsToCover: number | null
  monthsToRecover: number | null
}

export function profit(i: ProfitInput): ProfitResult | null {
  let sales: number
  let afterDirect: number
  if (i.kind === 'sales') {
    if (i.sales === null || i.marginPercent === null) return null
    sales = i.sales
    afterDirect = (sales * i.marginPercent) / 100
  } else {
    if (i.price === null || i.units === null || i.unitCost === null) return null
    sales = i.price * i.units
    afterDirect = (i.price - i.unitCost) * i.units
  }

  const fixed = i.rent === null || i.bills === null ? null : i.rent + i.bills
  const profit = fixed === null ? null : afterDirect - fixed

  let salesToCover: number | null = null
  let unitsToCover: number | null = null
  if (fixed !== null) {
    if (i.kind === 'units') {
      const perUnit = i.price! - i.unitCost!
      if (perUnit > 0) {
        unitsToCover = Math.ceil(fixed / perUnit)
        salesToCover = unitsToCover * i.price!
      }
    } else if (i.marginPercent! > 0) {
      salesToCover = (fixed * 100) / i.marginPercent!
    }
  }

  const monthsToRecover = profit !== null && profit > 0 && i.setup !== null ? Math.ceil(i.setup / profit) : null
  return { sales, afterDirect, fixed, profit, salesToCover, unitsToCover, monthsToRecover }
}
