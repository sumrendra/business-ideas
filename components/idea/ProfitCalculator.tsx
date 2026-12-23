'use client'

import { useId, useState } from 'react'
import type { CalculatorStart } from '@/lib/idea-page'
import { profit } from '@/lib/profit'
import { rupees } from '@/lib/money'

type Field = 'setup' | 'sales' | 'margin' | 'price' | 'units' | 'cost' | 'rent' | 'bills'

const show = (n: number | null | undefined) => (n == null ? '' : n.toLocaleString('en-IN', { maximumFractionDigits: 2 }))

/** null when empty, NaN when it isn't a usable number. */
function read(text: string): number | null {
  const t = text.replace(/[,\s₹]/g, '')
  if (!t) return null
  return /^\d+(\.\d+)?$/.test(t) && Number(t) <= 1e11 ? Number(t) : NaN
}

const count = (n: number) => Math.ceil(n).toLocaleString('en-IN')

export default function ProfitCalculator({ start }: { start: CalculatorStart }) {
  const initial: Record<Field, string> = {
    setup: show(start.setup),
    sales: show(start.sales),
    margin: show(start.marginPercent),
    price: show(start.units?.price),
    units: show(start.units?.perMonth),
    cost: show(start.units?.cost),
    rent: show(start.rent),
    bills: show(start.bills),
  }
  const [text, setText] = useState(initial)
  const unit = start.units?.name
  const changed = (Object.keys(initial) as Field[]).some((k) => text[k] !== initial[k])

  const value = (f: Field) => {
    const n = read(text[f])
    return n === null || Number.isNaN(n) || (f === 'margin' && n > 100) ? null : n
  }
  const error = (f: Field) => {
    const n = read(text[f])
    if (n !== null && Number.isNaN(n)) return 'Enter a number, such as 25000'
    if (f === 'margin' && n !== null && n > 100) return 'This cannot be more than ₹100'
    return null
  }

  const shared = { setup: value('setup'), rent: value('rent'), bills: value('bills') }
  const result = profit(
    unit
      ? { ...shared, kind: 'units', price: value('price'), units: value('units'), unitCost: value('cost') }
      : { ...shared, kind: 'sales', sales: value('sales'), marginPercent: value('margin') },
  )

  const field = (f: Field, label: string, opts: { money?: boolean; hint?: string } = {}) => (
    <NumberField
      label={label}
      hint={opts.hint}
      money={opts.money !== false}
      error={error(f)}
      value={text[f]}
      onChange={(v) => setText((t) => ({ ...t, [f]: v }))}
      onBlur={() => setText((t) => {
        const n = read(t[f])
        return n === null || Number.isNaN(n) ? t : { ...t, [f]: show(n) }
      })}
    />
  )

  return (
    <div className="grid gap-6 rounded-xl border border-line bg-surface p-4 dark:border-line-dark dark:bg-surface-dark sm:p-6 md:grid-cols-2 md:gap-8">
      <div className="space-y-4">
        {unit ? (
          <>
            {field('price', `Selling price per ${unit}`)}
            {field('units', 'Number sold in a month', { money: false })}
            {field('cost', `Materials and direct cost per ${unit}`)}
          </>
        ) : (
          <>
            {field('sales', 'Sales in a month')}
            {field('margin', 'What is left from ₹100 of sales', { hint: 'After materials and other direct costs' })}
          </>
        )}
        {field('rent', 'Rent in a month', { hint: 'Enter 0 if you work from home' })}
        {field('bills', 'Salaries, power, loan EMI and other bills in a month')}
        {field('setup', 'Money needed to set up')}
        {changed && (
          <button
            type="button"
            onClick={() => setText(initial)}
            className="btn-outline min-h-[44px]"
          >
            Reset figures
          </button>
        )}
      </div>

      <div aria-live="polite" className="border-t border-line pt-5 dark:border-line-dark md:border-l md:border-t-0 md:pl-8 md:pt-0">
        {result ? <Result r={result} unit={unit} setupKnown={shared.setup !== null} /> : (
          <p className="text-ink-soft dark:text-slate-300">
            {unit
              ? 'Fill in the price, number sold and cost to see the result.'
              : value('sales') === null ? 'Fill in your sales in a month to see the result.' : 'Fill in what is left from ₹100 of sales to see the result.'}
          </p>
        )}
      </div>
    </div>
  )
}

function Result({ r, unit, setupKnown }: { r: NonNullable<ReturnType<typeof profit>>; unit?: string; setupKnown: boolean }) {
  const rows: [string, string][] = []
  if (unit) rows.push(['Sales in a month', rupees(r.sales)])
  // Without rent and bills this figure is already the headline.
  if (r.fixed !== null) rows.push(['Left after direct costs', rupees(r.afterDirect)], ['Rent and bills', rupees(r.fixed)])
  if (r.unitsToCover !== null) rows.push(['Number to sell to avoid a loss', count(r.unitsToCover)])
  else if (r.salesToCover !== null) rows.push(['Sales needed to avoid a loss', rupees(r.salesToCover)])
  if (r.monthsToRecover !== null) rows.push(['Time to earn back the setup money', months(r.monthsToRecover)])

  return (
    <>
      {r.profit === null ? (
        <>
          <p className="text-sm text-ink-soft dark:text-slate-300">
            {r.afterDirect > 0 ? 'Most you can spend on rent and bills before you make a loss' : 'Nothing is left to pay rent and bills'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink dark:text-paper-dark">{rupees(r.afterDirect)} a month</p>
          <p className="mt-2 text-sm text-ink-soft dark:text-slate-300">Add your rent and bills to see your profit.</p>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-soft dark:text-slate-300">{r.profit < 0 ? 'Loss in a month' : 'Profit in a month'}</p>
          <p className={`mt-1 text-2xl font-bold tabular-nums ${r.profit < 0 ? 'text-alert dark:text-red-400' : 'text-positive dark:text-emerald-400'}`}>
            {rupees(Math.abs(r.profit))}
          </p>
          <p className="mt-2 text-sm text-ink-soft dark:text-slate-300">Before tax, and before you pay yourself.</p>
        </>
      )}
      {rows.length > 0 && <dl className="mt-5 divide-y divide-line border-t border-line text-sm dark:divide-line-dark dark:border-line-dark">
        {rows.map(([label, v]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-ink-soft dark:text-slate-300">{label}</dt>
            <dd className="shrink-0 text-right font-semibold tabular-nums text-ink dark:text-paper-dark">{v}</dd>
          </div>
        ))}
      </dl>}
      {r.profit !== null && r.profit <= 0 && setupKnown && (
        <p className="mt-3 text-sm text-ink-soft dark:text-slate-300">At these figures you would not earn back the setup money.</p>
      )}
    </>
  )
}

function months(n: number): string {
  if (n <= 24) return `${n} month${n === 1 ? '' : 's'}`
  const years = n / 12
  return years > 50 ? 'Over 50 years' : `About ${years.toFixed(1).replace(/\.0$/, '')} years`
}

function NumberField({ label, hint, money, error, value, onChange, onBlur }: {
  label: string
  hint?: string
  money: boolean
  error: string | null
  value: string
  onChange: (v: string) => void
  onBlur: () => void
}) {
  const id = useId()
  const n = read(value)
  // Long amounts are easy to misread by a zero, so say them in words too.
  const words = money && n !== null && n >= 1e5 ? rupees(n) : null
  const note = error ?? [words, hint].filter(Boolean).join('. ')
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink dark:text-paper-dark">{label}</label>
      <div className={`mt-1 flex min-h-[44px] items-center rounded-lg border bg-paper focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/30 dark:bg-ink-dark ${error ? 'border-alert' : 'border-line dark:border-line-dark'}`}>
        {money && <span className="pl-3 text-ink-soft dark:text-slate-300" aria-hidden="true">₹</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className="w-full min-w-0 bg-transparent px-3 py-2 text-base tabular-nums text-ink outline-none dark:text-paper-dark"
        />
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'text-alert dark:text-red-400' : 'text-ink-soft dark:text-slate-400'}`}>{note}</p>
      )}
    </div>
  )
}
