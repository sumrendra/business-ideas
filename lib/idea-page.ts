import type { Idea } from '@/lib/sanity/types'
import type { SectorKey } from '@/lib/incentives'
import { SCHEMES, type Scheme } from '@/lib/scheme-list'
import { middle, parsePercent, parseRupees, rupeeRange, rupees, type Range } from '@/lib/money'

type Kind = 'making' | 'farming' | 'tech' | 'other'

const INDUSTRY: Record<string, { kind: Kind; incentives: SectorKey[] }> = {
  manufacturing:              { kind: 'making',  incentives: ['manufacturing'] },
  food:                       { kind: 'making',  incentives: ['food', 'manufacturing'] },
  agritech:                   { kind: 'farming', incentives: ['agriculture'] },
  SaaS:                       { kind: 'tech',    incentives: ['technology'] },
  EdTech:                     { kind: 'tech',    incentives: ['technology'] },
  FinTech:                    { kind: 'tech',    incentives: ['technology'] },
  'AI / ML':                  { kind: 'tech',    incentives: ['technology'] },
  'Climate / Sustainability': { kind: 'other',   incentives: ['energy'] },
}
const OTHER = { kind: 'other' as Kind, incentives: ['services'] as SectorKey[] }

/** Sectors to look for in the state incentives list. Schemes open to all sectors always count. */
export function incentiveSectors(industry?: string): SectorKey[] {
  return (INDUSTRY[industry ?? ''] ?? OTHER).incentives
}

/** The cost breakup added up, or the older single estimate. */
export function setupRange(idea: Idea): Range | null {
  if (idea.cost_breakup?.length) {
    return idea.cost_breakup.reduce((t, c) => ({ low: t.low + c.low, high: t.high + c.high }), { low: 0, high: 0 })
  }
  return parseRupees(idea.setup_cost_range)
}

/** "₹10 lakh to ₹30 lakh", or the original words when they can't be read as figures. */
export function rupeeText(text?: string): string | null {
  if (!text) return null
  const range = parseRupees(text)
  if (!range) return text
  return range.low === range.high && /\d[^(]*\+/.test(text) ? `${rupees(range.low)} or more` : rupeeRange(range)
}

/** What an older estimate says it covers: "₹10L (tools, vehicle)" gives "tools, vehicle". */
export function setupNote(text?: string): string | null {
  return text?.match(/\(([^)]+)\)/)?.[1].replace(/\s*\+\s*/g, ', ') ?? null
}

export interface CalculatorStart {
  setup: number | null
  rent: number | null
  bills: number | null
  units?: { name: string; price: number; perMonth: number; cost: number }
  sales: number | null
  marginPercent: number | null
}

export function calculatorStart(idea: Idea): CalculatorStart {
  const setup = setupRange(idea)
  const sales = parseRupees(idea.monthly_revenue_range)
  const margin = parsePercent(idea.gross_margin)
  const c = idea.calculator
  const units = c?.unit && c.price != null && c.units_per_month != null && c.unit_cost != null
    ? { name: c.unit, price: c.price, perMonth: c.units_per_month, cost: c.unit_cost }
    : undefined
  return {
    setup: setup && middle(setup),
    rent: c?.rent ?? null,
    bills: c?.bills ?? null,
    units,
    sales: sales && middle(sales),
    marginPercent: margin && Math.round((margin.low + margin.high) / 2),
  }
}

export interface FundingFit {
  scheme: Scheme
  fit: string
}

const LAKH = 1e5

/** Central schemes worth checking for this idea, going by its setup cost and sector. */
export function fundingFor(idea: Idea): FundingFit[] {
  const cost = setupRange(idea)
  if (!cost) return []
  const { kind } = INDUSTRY[idea.industry] ?? OTHER
  const fits: FundingFit[] = []
  const add = (name: string, fit: string) => {
    const scheme = SCHEMES.find((s) => s.name === name)
    if (scheme) fits.push({ scheme, fit })
  }

  if (cost.low <= 10 * LAKH) {
    add('PM MUDRA Yojana', cost.high <= 10 * LAKH
      ? 'The limit for a first loan, ₹10 lakh, is above our setup estimate.'
      : 'A first loan stops at ₹10 lakh, so it suits a small start.')
  }
  if (cost.high > 10 * LAKH) {
    if (cost.low <= 100 * LAKH) add('Stand-Up India', 'Only for women, SC and ST founders.')
    add('CGTMSE', 'Not a loan. It lets a bank lend to you without property as security.')
  }
  if (idea.industry === 'food') add('PMFME (Food Processing)', 'Only for units that process food.')
  if (kind === 'tech') add('Startup India Recognition & Tax Holiday', 'Not a loan. It helps if your product is new or can grow large.')
  if (kind !== 'tech' && cost.low <= (kind === 'making' ? 50 : 20) * LAKH) {
    add('PMEGP', 'Do not plan around this one yet.')
  }
  return fits
}

const OFFICIAL: [RegExp, string][] = [
  [/\bGST\b/i, 'https://www.gst.gov.in'],
  [/udyam/i, 'https://udyamregistration.gov.in'],
  [/fssai/i, 'https://foscos.fssai.gov.in'],
  [/\bBIS\b/, 'https://www.bis.gov.in'],
]

/** The portal's address when our note starts with one, else the known portal for that licence. */
export function licenceLink(name: string, portal?: string): string | null {
  const host = portal?.match(/^((?:[a-z0-9-]+\.)+(?:in|org|com|co))\b/i)?.[1]
  if (host) return `https://${host}`
  return OFFICIAL.find(([re]) => re.test(name))?.[1] ?? null
}

/** Older ideas store these as bare numbers. Only rupee amounts are clear without a unit. */
export function moneyFigure(value?: string | number): string | null {
  if (value == null || value === '') return null
  return typeof value === 'number' ? rupees(value) : value
}

/** Some notes credit surveys or investor decks without linking to them. Those are not shown. */
export function saleNote(context?: string): string | null {
  return context && !/^(based on|benchmarks? from)\b/i.test(context) ? context : null
}
