'use client'

import { useId, useRef, useState } from 'react'
import type { Incentive, SectorKey } from '@/lib/incentives'
import { incentiveFits } from '@/lib/idea-incentives'

type State = { status: 'idle' | 'loading' | 'failed' } | { status: 'ready'; items: Incentive[]; checkedOn: string }

/**
 * `states` are the ones with something to show for these sectors. The full list
 * is about 60 KB, so it is fetched only once a state is picked.
 */
export default function StateIncentives({ states, sectors }: { states: string[]; sectors: SectorKey[] }) {
  const id = useId()
  const latest = useRef('')
  const [picked, setPicked] = useState('')
  const [data, setData] = useState<State>({ status: 'idle' })

  async function pick(state: string) {
    latest.current = state
    setPicked(state)
    if (!state) return setData({ status: 'idle' })
    setData({ status: 'loading' })
    try {
      const { INCENTIVES, INCENTIVES_CHECKED } = await import('@/lib/incentives')
      if (latest.current !== state) return
      setData({
        status: 'ready',
        checkedOn: INCENTIVES_CHECKED,
        items: INCENTIVES.filter((i) => i.state === state && incentiveFits(i, sectors)),
      })
    } catch {
      if (latest.current === state) setData({ status: 'failed' })
    }
  }

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink dark:text-paper-dark">Your state</label>
      <select
        id={id}
        value={picked}
        onChange={(e) => pick(e.target.value)}
        className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-surface px-3 text-base text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30 dark:border-line-dark dark:bg-surface-dark dark:text-paper-dark sm:max-w-xs"
      >
        <option value="">Choose a state</option>
        {states.map((s) => <option key={s}>{s}</option>)}
      </select>

      <div aria-live="polite" className="mt-3 text-sm text-ink-soft dark:text-slate-300">
        {data.status === 'loading' && <p>Loading {picked} schemes…</p>}
        {data.status === 'failed' && <p>The list could not be loaded. Check your connection and pick the state again.</p>}
        {data.status === 'ready' && (
          <>
            <ul className="divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
              {data.items.map((i) => (
                <li key={i.id} className="py-3">
                  <p className="font-semibold text-ink dark:text-paper-dark">{i.name}</p>
                  <p className={`mt-0.5 font-medium ${i.status === 'checked' ? 'text-emerald-800 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-400'}`}>
                    {i.status === 'checked' ? 'Checked' : 'Not confirmed'}
                  </p>
                  <p className="mt-0.5">{i.amount}</p>
                  <p className="mt-0.5">Who: {i.eligibility}</p>
                  {i.note && <p className="mt-0.5">Note: {i.note}</p>}
                  <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-[44px] items-center text-brand-600 underline dark:text-indigo-400">{i.policyName}</a>
                </li>
              ))}
            </ul>
            <p className="mt-2">&quot;Checked&quot; means we confirmed the terms in an official document on {data.checkedOn}. Policies change, so confirm with the state industries department or your District Industries Centre before you count on the money.</p>
          </>
        )}
      </div>
    </div>
  )
}
